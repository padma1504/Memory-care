import express from 'express'
import { z } from 'zod'
import {
  authenticate,
  authorizePatientAccess,
  authorizeRoles,
} from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { ActivityLog } from '../models/ActivityLog.js'
import { PatientProfile } from '../models/PatientProfile.js'
import { getCurrentTimeLabel, getTodayDate, hydratePatient } from '../utils/patientHydrator.js'

const router = express.Router()

const updateProfileSchema = z.object({
  emergencyContact: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(3).max(40).optional(),
  address: z.string().trim().min(3).max(200).optional(),
  preferredRoutine: z.string().trim().max(400).optional(),
  interests: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
  stageLabel: z.string().trim().max(100).optional(),
  hydrationGlasses: z.number().int().min(0).max(20).optional(),
  dietMealsCompleted: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
})

const gameScoreSchema = z.object({
  gameName: z.string().trim().min(2).max(100),
  score: z.number().min(0).max(1000),
  moves: z.number().int().min(1).max(500),
})

// GET /api/patients - returns assigned patients for Doctor/Caregiver, or own profile for Patient
router.get('/', authenticate, async (req, res, next) => {
  try {
    let query = {}
    if (req.user.role === 'Patient') {
      query = {
        $or: [
          { userId: req.user._id },
          ...(req.user.patientProfileId ? [{ _id: req.user.patientProfileId }] : []),
        ],
      }
    } else if (req.user.role === 'Caregiver') {
      query = {
        $or: [
          { caregiverIds: req.user._id },
          ...(req.user.assignedPatientIds?.length
            ? [{ _id: { $in: req.user.assignedPatientIds } }]
            : []),
        ],
      }
    } else if (req.user.role === 'Doctor') {
      query = {
        $or: [
          { doctorIds: req.user._id },
          ...(req.user.assignedPatientIds?.length
            ? [{ _id: { $in: req.user.assignedPatientIds } }]
            : []),
        ],
      }
    }

    const patients = await PatientProfile.find(query).sort({ createdAt: 1 })
    const hydrated = await Promise.all(patients.map(hydratePatient))
    res.json({ patients: hydrated })
  } catch (err) {
    next(err)
  }
})

// GET /api/patients/:id - get full hydrated patient record
router.get('/:id', authenticate, authorizePatientAccess, async (req, res, next) => {
  try {
    const patient = await hydratePatient(req.patient)
    res.json({ patient })
  } catch (err) {
    next(err)
  }
})

// PATCH /api/patients/:id - update patient profile details
router.patch(
  '/:id',
  authenticate,
  authorizeRoles('Patient', 'Caregiver', 'Doctor'),
  authorizePatientAccess,
  validateBody(updateProfileSchema),
  async (req, res, next) => {
    try {
      const updates = req.validatedBody
      Object.assign(req.patient, updates)
      await req.patient.save()
      const patient = await hydratePatient(req.patient)
      res.json({ patient })
    } catch (err) {
      next(err)
    }
  },
)

// POST /api/patients/:id/games - record memory game score
router.post(
  '/:id/games',
  authenticate,
  authorizePatientAccess,
  validateBody(gameScoreSchema),
  async (req, res, next) => {
    try {
      const { gameName, score, moves } = req.validatedBody
      req.patient.gameScores.unshift({
        gameName,
        score,
        moves,
        date: getTodayDate(),
      })
      await req.patient.save()

      await ActivityLog.create({
        patientId: req.patient._id,
        type: 'brain_game',
        title: gameName,
        detail: `Completed with score ${score} (${moves} moves)`,
        score,
        date: getTodayDate(),
        time: getCurrentTimeLabel(),
        recordedBy: req.user.role,
      })

      const patient = await hydratePatient(req.patient)
      res.status(201).json({ patient })
    } catch (err) {
      next(err)
    }
  },
)

export default router
