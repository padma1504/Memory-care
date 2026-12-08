import express from 'express'
import { z } from 'zod'
import { authenticate, authorizePatientAccess } from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { ActivityLog } from '../models/ActivityLog.js'
import {
  getCurrentTimeLabel,
  getTodayDate,
  hydratePatient,
} from '../utils/patientHydrator.js'

const router = express.Router()

const createActivityLogSchema = z.object({
  type: z.enum(['brain_game', 'chair_yoga', 'daily_exercise', 'diet_checkin', 'breathing']),
  title: z.string().trim().min(2, 'Activity title is required').max(160),
  detail: z.string().trim().max(300).optional().default(''),
  score: z.number().min(0).max(1000).nullable().optional(),
  durationMinutes: z.number().int().min(1).max(240).nullable().optional(),
})

// GET /api/patients/:id/activity-logs - retrieve patient activity history
router.get(
  '/:id/activity-logs',
  authenticate,
  authorizePatientAccess,
  async (req, res, next) => {
    try {
      const logs = await ActivityLog.find({ patientId: req.patient._id })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean()
      res.json({
        activityLogs: logs.map((l) => ({
          id: l._id.toString(),
          type: l.type,
          title: l.title,
          detail: l.detail || '',
          score: l.score ?? null,
          durationMinutes: l.durationMinutes ?? null,
          date: l.date,
          time: l.time,
          recordedBy: l.recordedBy,
        })),
      })
    } catch (err) {
      next(err)
    }
  },
)

// POST /api/patients/:id/activity-logs - record completed exercise, chair yoga, brain game, or breathing
router.post(
  '/:id/activity-logs',
  authenticate,
  authorizePatientAccess,
  validateBody(createActivityLogSchema),
  async (req, res, next) => {
    try {
      const { type, title, detail, score, durationMinutes } = req.validatedBody
      const nowTime = getCurrentTimeLabel()
      const log = await ActivityLog.create({
        patientId: req.patient._id,
        type,
        title,
        detail,
        score: score ?? null,
        durationMinutes: durationMinutes ?? null,
        date: getTodayDate(),
        time: nowTime,
        recordedBy: req.user.role,
      })

      req.patient.lastCheckIn = `Today, ${nowTime}`
      await req.patient.save()

      const patient = await hydratePatient(req.patient)
      res.status(201).json({
        activityLog: {
          id: log._id.toString(),
          type: log.type,
          title: log.title,
          detail: log.detail || '',
          score: log.score ?? null,
          durationMinutes: log.durationMinutes ?? null,
          date: log.date,
          time: log.time,
          recordedBy: log.recordedBy,
        },
        patient,
      })
    } catch (err) {
      next(err)
    }
  },
)

export default router
