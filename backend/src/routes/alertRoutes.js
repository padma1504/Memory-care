import express from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import {
  authenticate,
  authorizePatientAccess,
  authorizeRoles,
} from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { Alert } from '../models/Alert.js'
import { PatientProfile } from '../models/PatientProfile.js'
import { getCurrentTimeLabel } from '../utils/patientHydrator.js'

const router = express.Router()

const updateRiskSchema = z.object({
  attentionLevel: z.enum(['Low', 'Moderate', 'High']),
  wellnessScore: z.number().min(0).max(100).optional(),
  reason: z.string().trim().max(300).optional(),
})

function serializeAlert(a) {
  return {
    id: a._id.toString(),
    patientId: a.patientId.toString(),
    patientName: a.patientName,
    title: a.title,
    description: a.description,
    level: a.level,
    timestamp: a.timestamp,
    acknowledged: a.acknowledged,
  }
}

// GET /api/alerts - list alerts for assigned patients
router.get('/alerts', authenticate, async (req, res, next) => {
  try {
    let patientQuery = {}
    if (req.user.role === 'Patient') {
      patientQuery = {
        $or: [
          { userId: req.user._id },
          ...(req.user.patientProfileId ? [{ _id: req.user.patientProfileId }] : []),
        ],
      }
    } else {
      const field = req.user.role === 'Caregiver' ? 'caregiverIds' : 'doctorIds'
      patientQuery = {
        $or: [
          { [field]: req.user._id },
          ...(req.user.assignedPatientIds?.length
            ? [{ _id: { $in: req.user.assignedPatientIds } }]
            : []),
        ],
      }
    }

    const patients = await PatientProfile.find(patientQuery).select('_id')
    const patientIds = patients.map((p) => p._id)
    const alerts = await Alert.find({ patientId: { $in: patientIds } })
      .sort({ createdAt: -1 })
      .lean()

    res.json({ alerts: alerts.map(serializeAlert) })
  } catch (err) {
    next(err)
  }
})

// GET /api/patients/:id/risk - get risk-level record & alerts for a patient
router.get(
  '/patients/:id/risk',
  authenticate,
  authorizePatientAccess,
  async (req, res, next) => {
    try {
      const alerts = await Alert.find({ patientId: req.patient._id })
        .sort({ createdAt: -1 })
        .lean()
      res.json({
        riskRecord: {
          patientId: req.patient._id.toString(),
          patientName: req.patient.name,
          attentionLevel: req.patient.attentionLevel,
          wellnessScore: req.patient.wellnessScore,
          lastCheckIn: req.patient.lastCheckIn,
          disclaimer:
            'Non-diagnostic care attention indicator based on recent wellness check-ins.',
          alerts: alerts.map(serializeAlert),
        },
      })
    } catch (err) {
      next(err)
    }
  },
)

// PATCH /api/patients/:id/risk - Doctor/Caregiver updates risk-level record
router.patch(
  '/patients/:id/risk',
  authenticate,
  authorizeRoles('Caregiver', 'Doctor'),
  authorizePatientAccess,
  validateBody(updateRiskSchema),
  async (req, res, next) => {
    try {
      const { attentionLevel, wellnessScore, reason } = req.validatedBody
      req.patient.attentionLevel = attentionLevel
      if (typeof wellnessScore === 'number') {
        req.patient.wellnessScore = wellnessScore
      }
      await req.patient.save()

      let createdAlert = null
      if (attentionLevel === 'High' || reason) {
        createdAlert = await Alert.create({
          patientId: req.patient._id,
          patientName: req.patient.name,
          title: `Attention Level Updated to ${attentionLevel}`,
          description:
            reason ||
            `Care team (${req.user.role}) updated attention indicator to ${attentionLevel}.`,
          level: attentionLevel,
          timestamp: `Today, ${getCurrentTimeLabel()}`,
          acknowledged: false,
        })
      }

      res.json({
        attentionLevel: req.patient.attentionLevel,
        wellnessScore: req.patient.wellnessScore,
        alert: createdAlert ? serializeAlert(createdAlert) : null,
      })
    } catch (err) {
      next(err)
    }
  },
)

// PATCH /api/alerts/:alertId/acknowledge - acknowledge alert
router.patch(
  '/alerts/:alertId/acknowledge',
  authenticate,
  authorizeRoles('Caregiver', 'Doctor'),
  async (req, res, next) => {
    try {
      const { alertId } = req.params
      if (!mongoose.Types.ObjectId.isValid(alertId)) {
        return res.status(400).json({ message: 'Invalid alert ID' })
      }

      const alert = await Alert.findById(alertId)
      if (!alert) {
        return res.status(404).json({ message: 'Alert not found' })
      }

      const patient = await PatientProfile.findById(alert.patientId)
      if (!patient) {
        return res.status(404).json({ message: 'Associated patient not found' })
      }

      const userId = req.user._id.toString()
      const field = req.user.role === 'Caregiver' ? 'caregiverIds' : 'doctorIds'
      const hasAccess =
        patient[field].some((id) => id.toString() === userId) ||
        req.user.assignedPatientIds.some(
          (id) => id.toString() === patient._id.toString(),
        )

      if (!hasAccess) {
        return res.status(403).json({ message: 'Access denied for this alert' })
      }

      alert.acknowledged = true
      alert.acknowledgedBy = req.user._id
      alert.acknowledgedAt = new Date()
      await alert.save()

      res.json({ alert: serializeAlert(alert) })
    } catch (err) {
      next(err)
    }
  },
)

export default router
