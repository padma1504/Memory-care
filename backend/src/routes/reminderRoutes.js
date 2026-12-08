import express from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import { authenticate, authorizePatientAccess } from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { PatientProfile } from '../models/PatientProfile.js'
import { Reminder } from '../models/Reminder.js'
import { hydratePatient } from '../utils/patientHydrator.js'

const router = express.Router()

const createReminderSchema = z.object({
  kind: z.enum(['medication', 'activity', 'reminder']),
  title: z.string().trim().min(1, 'Title is required').max(150),
  dosage: z.string().trim().max(80).optional().default(''),
  scheduleTime: z.string().trim().max(40).optional().default('09:00 AM'),
  period: z.enum(['Morning', 'Afternoon', 'Evening']).optional().default('Morning'),
  instructions: z.string().trim().max(300).optional().default(''),
  category: z
    .enum([
      'Medication',
      'Appointment',
      'Hydration',
      'Routine',
      'Cognitive',
      'Physical',
      'Social',
    ])
    .optional()
    .default('Routine'),
})

async function verifyReminderOwnership(user, reminder) {
  const patient = await PatientProfile.findById(reminder.patientId)
  if (!patient) return { error: 404, message: 'Patient not found' }

  const userId = user._id.toString()
  let allowed = false
  if (user.role === 'Patient') {
    allowed =
      patient.userId?.toString() === userId ||
      user.patientProfileId?.toString() === patient._id.toString()
  } else if (user.role === 'Caregiver') {
    allowed =
      patient.caregiverIds.some((id) => id.toString() === userId) ||
      user.assignedPatientIds.some((id) => id.toString() === patient._id.toString())
  } else if (user.role === 'Doctor') {
    allowed =
      patient.doctorIds.some((id) => id.toString() === userId) ||
      user.assignedPatientIds.some((id) => id.toString() === patient._id.toString())
  }

  if (!allowed) {
    return { error: 403, message: 'Access denied for this reminder' }
  }
  return { patient }
}

// GET /api/patients/:id/reminders
router.get(
  '/patients/:id/reminders',
  authenticate,
  authorizePatientAccess,
  async (req, res, next) => {
    try {
      const reminders = await Reminder.find({ patientId: req.patient._id })
        .sort({ createdAt: -1 })
        .lean()
      res.json({
        reminders: reminders.map((r) => ({
          id: r._id.toString(),
          kind: r.kind,
          title: r.title,
          dosage: r.dosage,
          scheduleTime: r.scheduleTime,
          period: r.period,
          instructions: r.instructions,
          category: r.category,
          completed: r.completed,
          createdBy: r.createdBy,
        })),
      })
    } catch (err) {
      next(err)
    }
  },
)

// POST /api/patients/:id/reminders
router.post(
  '/patients/:id/reminders',
  authenticate,
  authorizePatientAccess,
  validateBody(createReminderSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody
      await Reminder.create({
        patientId: req.patient._id,
        ...data,
        completed: false,
        createdBy: req.user.name,
      })

      const patient = await hydratePatient(req.patient)
      res.status(201).json({ patient })
    } catch (err) {
      next(err)
    }
  },
)

// PATCH /api/reminders/:reminderId/toggle
router.patch('/reminders/:reminderId/toggle', authenticate, async (req, res, next) => {
  try {
    const { reminderId } = req.params
    if (!mongoose.Types.ObjectId.isValid(reminderId)) {
      return res.status(400).json({ message: 'Invalid reminder ID' })
    }

    const reminder = await Reminder.findById(reminderId)
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' })
    }

    const check = await verifyReminderOwnership(req.user, reminder)
    if (check.error) {
      return res.status(check.error).json({ message: check.message })
    }

    reminder.completed = !reminder.completed
    await reminder.save()

    const patient = await hydratePatient(check.patient)
    res.json({ patient })
  } catch (err) {
    next(err)
  }
})

// DELETE /api/reminders/:reminderId
router.delete('/reminders/:reminderId', authenticate, async (req, res, next) => {
  try {
    const { reminderId } = req.params
    if (!mongoose.Types.ObjectId.isValid(reminderId)) {
      return res.status(400).json({ message: 'Invalid reminder ID' })
    }

    const reminder = await Reminder.findById(reminderId)
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' })
    }

    const check = await verifyReminderOwnership(req.user, reminder)
    if (check.error) {
      return res.status(check.error).json({ message: check.message })
    }

    await reminder.deleteOne()
    const patient = await hydratePatient(check.patient)
    res.json({ patient })
  } catch (err) {
    next(err)
  }
})

export default router
