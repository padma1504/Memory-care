import express from 'express'
import { z } from 'zod'
import { authenticate, authorizePatientAccess } from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { Alert } from '../models/Alert.js'
import { MoodCheckIn } from '../models/MoodCheckIn.js'
import { SymptomRecord } from '../models/SymptomRecord.js'
import {
  computeAttentionLevel,
  getCurrentTimeLabel,
  getTodayDate,
  hydratePatient,
} from '../utils/patientHydrator.js'

const router = express.Router()

const createSymptomSchema = z.object({
  memoryClarity: z.number().int().min(1).max(5),
  sleepQuality: z.number().int().min(1).max(5),
  orientation: z.number().int().min(1).max(5),
  energyLevel: z.number().int().min(1).max(5),
  notes: z.string().trim().max(500).optional().default(''),
})

const createMoodSchema = z.object({
  mood: z.enum(['Happy', 'Calm', 'Tired', 'Anxious', 'Overwhelmed']),
  note: z.string().trim().max(300).optional().default(''),
})

// GET /api/patients/:id/symptoms - symptom history for assigned patient
router.get('/:id/symptoms', authenticate, authorizePatientAccess, async (req, res, next) => {
  try {
    const records = await SymptomRecord.find({ patientId: req.patient._id })
      .sort({ createdAt: -1 })
      .lean()
    res.json({
      symptoms: records.map((s) => ({
        id: s._id.toString(),
        date: s.date,
        memoryClarity: s.memoryClarity,
        sleepQuality: s.sleepQuality,
        orientation: s.orientation,
        energyLevel: s.energyLevel,
        recordedBy: s.recordedBy,
        notes: s.notes,
      })),
    })
  } catch (err) {
    next(err)
  }
})

// POST /api/patients/:id/symptoms - log daily symptom record + update attention level & alert
router.post(
  '/:id/symptoms',
  authenticate,
  authorizePatientAccess,
  validateBody(createSymptomSchema),
  async (req, res, next) => {
    try {
      const { memoryClarity, sleepQuality, orientation, energyLevel, notes } =
        req.validatedBody
      const avg = (memoryClarity + sleepQuality + orientation + energyLevel) / 4
      const attentionLevel = computeAttentionLevel(avg)
      const wellnessScore = Math.round(avg * 20)
      const nowTime = getCurrentTimeLabel()

      await SymptomRecord.create({
        patientId: req.patient._id,
        date: getTodayDate(),
        memoryClarity,
        sleepQuality,
        orientation,
        energyLevel,
        recordedBy: req.user.role,
        recordedByUserId: req.user._id,
        notes: notes || 'Routine daily wellness observation logged.',
      })

      req.patient.attentionLevel = attentionLevel
      req.patient.wellnessScore = wellnessScore
      req.patient.lastCheckIn = `Today, ${nowTime}`

      if (req.patient.weeklyTrends.length > 0) {
        const lastIdx = req.patient.weeklyTrends.length - 1
        req.patient.weeklyTrends[lastIdx].wellnessScore = wellnessScore
        req.patient.weeklyTrends[lastIdx].memoryClarity = memoryClarity
        req.patient.weeklyTrends[lastIdx].sleepQuality = sleepQuality
      }
      await req.patient.save()

      let createdAlert = null
      if (avg <= 2.8) {
        createdAlert = await Alert.create({
          patientId: req.patient._id,
          patientName: req.patient.name,
          title: 'Low Wellness Observation Logged',
          description: `Recent ${req.user.role.toLowerCase()} check-in reported lower clarity or sleep scores (${avg.toFixed(1)}/5). Care team follow-up suggested.`,
          level: attentionLevel,
          timestamp: `Today, ${nowTime}`,
          acknowledged: false,
        })
      }

      const patient = await hydratePatient(req.patient)
      res.status(201).json({
        patient,
        alert: createdAlert
          ? {
              id: createdAlert._id.toString(),
              patientId: createdAlert.patientId.toString(),
              patientName: createdAlert.patientName,
              title: createdAlert.title,
              description: createdAlert.description,
              level: createdAlert.level,
              timestamp: createdAlert.timestamp,
              acknowledged: createdAlert.acknowledged,
            }
          : null,
      })
    } catch (err) {
      next(err)
    }
  },
)

// GET /api/patients/:id/moods - mood check-in history with timestamps
router.get('/:id/moods', authenticate, authorizePatientAccess, async (req, res, next) => {
  try {
    const records = await MoodCheckIn.find({ patientId: req.patient._id })
      .sort({ createdAt: -1 })
      .lean()
    res.json({
      moods: records.map((m) => ({
        id: m._id.toString(),
        date: m.date,
        time: m.time,
        mood: m.mood,
        note: m.note || '',
        createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : undefined,
      })),
    })
  } catch (err) {
    next(err)
  }
})

// POST /api/patients/:id/moods - record mood check-in
router.post(
  '/:id/moods',
  authenticate,
  authorizePatientAccess,
  validateBody(createMoodSchema),
  async (req, res, next) => {
    try {
      const { mood, note } = req.validatedBody
      const time = getCurrentTimeLabel()

      await MoodCheckIn.create({
        patientId: req.patient._id,
        date: getTodayDate(),
        time,
        mood,
        note: note || `Checked in feeling ${mood.toLowerCase()}.`,
      })

      req.patient.lastCheckIn = `Today, ${time}`
      await req.patient.save()

      const patient = await hydratePatient(req.patient)
      res.status(201).json({ patient })
    } catch (err) {
      next(err)
    }
  },
)

export default router
