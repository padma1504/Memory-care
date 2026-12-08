import express from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import {
  authenticate,
  authorizePatientAccess,
  authorizeRoles,
  canUserAccessPatient,
} from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { ActivityLog } from '../models/ActivityLog.js'
import { DailyTask } from '../models/DailyTask.js'
import { PatientProfile } from '../models/PatientProfile.js'
import {
  getCurrentTimeLabel,
  getTodayDate,
  hydratePatient,
} from '../utils/patientHydrator.js'

const router = express.Router()

const createTaskSchema = z.object({
  title: z.string().trim().min(2, 'Task title is required').max(160),
  description: z.string().trim().max(400).optional().default(''),
  category: z
    .enum([
      'Chair Yoga',
      'Brain Exercise',
      'Physical',
      'Cognitive',
      'Social',
      'Routine',
      'Diet',
    ])
    .default('Routine'),
  dueDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD')
    .optional(),
  scheduleTime: z.string().trim().max(40).optional().default('09:00 AM'),
  durationMinutes: z.number().int().min(1).max(240).optional().default(15),
})

const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(400).optional(),
  category: z
    .enum([
      'Chair Yoga',
      'Brain Exercise',
      'Physical',
      'Cognitive',
      'Social',
      'Routine',
      'Diet',
    ])
    .optional(),
  dueDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  scheduleTime: z.string().trim().max(40).optional(),
  durationMinutes: z.number().int().min(1).max(240).optional(),
  completed: z.boolean().optional(),
})

function serializeTask(t) {
  return {
    id: t._id.toString(),
    title: t.title,
    description: t.description || '',
    category: t.category,
    dueDate: t.dueDate,
    scheduleTime: t.scheduleTime,
    durationMinutes: t.durationMinutes,
    completed: t.completed,
    completedAt: t.completedAt ? new Date(t.completedAt).toISOString() : null,
    assignedBy: t.assignedBy,
    assignedByRole: t.assignedByRole,
  }
}

// GET /api/patients/:id/tasks - retrieve daily tasks for an assigned patient
router.get('/patients/:id/tasks', authenticate, authorizePatientAccess, async (req, res, next) => {
  try {
    const query = { patientId: req.patient._id }
    if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
      query.dueDate = req.query.date
    }

    const tasks = await DailyTask.find(query).sort({ dueDate: -1, createdAt: -1 }).lean()
    res.json({ tasks: tasks.map(serializeTask) })
  } catch (err) {
    next(err)
  }
})

// POST /api/patients/:id/tasks - create or assign a daily task (Patient, Caregiver, Doctor)
router.post(
  '/patients/:id/tasks',
  authenticate,
  authorizeRoles('Patient', 'Caregiver', 'Doctor'),
  authorizePatientAccess,
  validateBody(createTaskSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody
      const task = await DailyTask.create({
        patientId: req.patient._id,
        title: data.title,
        description: data.description,
        category: data.category,
        dueDate: data.dueDate || getTodayDate(),
        scheduleTime: data.scheduleTime,
        durationMinutes: data.durationMinutes,
        completed: false,
        assignedBy: req.user.name,
        assignedByRole: req.user.role,
        assignedById: req.user._id,
      })

      const patient = await hydratePatient(req.patient)
      res.status(201).json({
        task: serializeTask(task),
        patient,
      })
    } catch (err) {
      next(err)
    }
  },
)

// PATCH /api/tasks/:taskId - update or complete/uncomplete a daily task
router.patch('/tasks/:taskId', authenticate, validateBody(updateTaskSchema), async (req, res, next) => {
  try {
    const { taskId } = req.params
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ message: 'Invalid task ID format' })
    }

    const task = await DailyTask.findById(taskId)
    if (!task) {
      return res.status(404).json({ message: 'Daily task not found' })
    }

    const patient = await PatientProfile.findById(task.patientId)
    if (!patient) {
      return res.status(404).json({ message: 'Associated patient not found' })
    }

    if (!canUserAccessPatient(req.user, patient)) {
      return res.status(403).json({ message: 'Access denied for this task' })
    }

    const wasCompleted = task.completed
    const updates = req.validatedBody

    Object.assign(task, updates)
    if (typeof updates.completed === 'boolean') {
      task.completedAt = updates.completed ? new Date() : null
    }
    await task.save()

    // Log persistent activity history when a task transitions to completed
    if (!wasCompleted && task.completed) {
      const logType =
        task.category === 'Chair Yoga'
          ? 'chair_yoga'
          : task.category === 'Diet'
            ? 'diet_checkin'
            : 'daily_exercise'
      await ActivityLog.create({
        patientId: patient._id,
        type: logType,
        title: task.title,
        detail: `${task.category} task completed (${task.durationMinutes} min)`,
        durationMinutes: task.durationMinutes,
        date: getTodayDate(),
        time: getCurrentTimeLabel(),
        recordedBy: req.user.role,
      })
    }

    const hydrated = await hydratePatient(patient)
    res.json({
      task: serializeTask(task),
      patient: hydrated,
    })
  } catch (err) {
    next(err)
  }
})

// DELETE /api/tasks/:taskId - delete a daily task
router.delete('/tasks/:taskId', authenticate, async (req, res, next) => {
  try {
    const { taskId } = req.params
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ message: 'Invalid task ID format' })
    }

    const task = await DailyTask.findById(taskId)
    if (!task) {
      return res.status(404).json({ message: 'Daily task not found' })
    }

    const patient = await PatientProfile.findById(task.patientId)
    if (!patient) {
      return res.status(404).json({ message: 'Associated patient not found' })
    }

    if (!canUserAccessPatient(req.user, patient)) {
      return res.status(403).json({ message: 'Access denied for this task' })
    }

    await task.deleteOne()
    const hydrated = await hydratePatient(patient)
    res.json({ patient: hydrated })
  } catch (err) {
    next(err)
  }
})

export default router
