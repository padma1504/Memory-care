import express from 'express'
import { z } from 'zod'
import {
  authenticate,
  authorizePatientAccess,
  authorizeRoles,
} from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { CaregiverNote } from '../models/CaregiverNote.js'
import { CaregiverReport } from '../models/CaregiverReport.js'
import { PatientProfile } from '../models/PatientProfile.js'
import { Reminder } from '../models/Reminder.js'
import {
  getCurrentTimeLabel,
  getTodayDate,
  hydratePatient,
} from '../utils/patientHydrator.js'

const router = express.Router()

const createNoteSchema = z.object({
  content: z.string().trim().min(1, 'Note content is required').max(600),
  category: z.enum(['Observation', 'Routine', 'Follow-up']).default('Observation'),
})

const createReportSchema = z.object({
  summary: z.string().trim().min(3, 'Summary is required').max(600),
  highlights: z.string().trim().max(400).optional().default(''),
})

// POST /api/patients/:id/notes - Caregiver or Doctor adds a care note
router.post(
  '/patients/:id/notes',
  authenticate,
  authorizeRoles('Caregiver', 'Doctor'),
  authorizePatientAccess,
  validateBody(createNoteSchema),
  async (req, res, next) => {
    try {
      const { content, category } = req.validatedBody
      await CaregiverNote.create({
        patientId: req.patient._id,
        date: getTodayDate(),
        time: getCurrentTimeLabel(),
        author: req.user.name,
        authorId: req.user._id,
        category,
        content,
      })

      const patient = await hydratePatient(req.patient)
      res.status(201).json({ patient })
    } catch (err) {
      next(err)
    }
  },
)

// GET /api/reports - Doctor/Caregiver view reports for assigned patients
router.get(
  '/reports',
  authenticate,
  authorizeRoles('Caregiver', 'Doctor'),
  async (req, res, next) => {
    try {
      const filterField = req.user.role === 'Caregiver' ? 'caregiverIds' : 'doctorIds'
      const patients = await PatientProfile.find({
        $or: [
          { [filterField]: req.user._id },
          ...(req.user.assignedPatientIds?.length
            ? [{ _id: { $in: req.user.assignedPatientIds } }]
            : []),
        ],
      }).select('_id')

      const patientIds = patients.map((p) => p._id)
      const reports = await CaregiverReport.find({ patientId: { $in: patientIds } })
        .sort({ createdAt: -1 })
        .lean()

      res.json({
        reports: reports.map((r) => ({
          id: r._id.toString(),
          patientId: r.patientId.toString(),
          patientName: r.patientName,
          caregiverName: r.caregiverName,
          date: r.date,
          summary: r.summary,
          adherenceRate: r.adherenceRate,
          highlights: r.highlights,
          attentionLevel: r.attentionLevel,
        })),
      })
    } catch (err) {
      next(err)
    }
  },
)

// POST /api/patients/:id/reports - Caregiver submits summary report for doctor
router.post(
  '/patients/:id/reports',
  authenticate,
  authorizeRoles('Caregiver'),
  authorizePatientAccess,
  validateBody(createReportSchema),
  async (req, res, next) => {
    try {
      const { summary, highlights } = req.validatedBody
      const reminders = await Reminder.find({
        patientId: req.patient._id,
        kind: { $in: ['medication', 'activity'] },
      })
      const done = reminders.filter((r) => r.completed).length
      const adherenceRate =
        reminders.length > 0 ? Math.round((done / reminders.length) * 100) : 85

      const report = await CaregiverReport.create({
        patientId: req.patient._id,
        patientName: req.patient.name,
        caregiverId: req.user._id,
        caregiverName: req.user.name,
        date: getTodayDate(),
        summary,
        adherenceRate,
        highlights: highlights || 'Routine daily observations shared with care team.',
        attentionLevel: req.patient.attentionLevel,
      })

      res.status(201).json({
        report: {
          id: report._id.toString(),
          patientId: report.patientId.toString(),
          patientName: report.patientName,
          caregiverName: report.caregiverName,
          date: report.date,
          summary: report.summary,
          adherenceRate: report.adherenceRate,
          highlights: report.highlights,
          attentionLevel: report.attentionLevel,
        },
      })
    } catch (err) {
      next(err)
    }
  },
)

export default router
