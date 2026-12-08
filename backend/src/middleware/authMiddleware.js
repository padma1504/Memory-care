import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { PatientProfile } from '../models/PatientProfile.js'
import { User } from '../models/User.js'

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || ''
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' })
    }

    const token = authHeader.slice(7).trim()
    const payload = jwt.verify(token, env.jwtSecret)

    const user = await User.findById(payload.sub).select('-passwordHash')
    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired session' })
    }

    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication token' })
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You do not have permission to perform this action',
      })
    }
    next()
  }
}

export async function authorizePatientAccess(req, res, next) {
  try {
    const patientId = req.params.id || req.params.patientId
    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ message: 'Invalid patient ID format' })
    }

    const patient = await PatientProfile.findById(patientId)
    if (!patient) {
      return res.status(404).json({ message: 'Patient record not found' })
    }

    const userId = req.user._id.toString()
    let hasAccess = false

    if (req.user.role === 'Patient') {
      hasAccess =
        patient.userId?.toString() === userId ||
        req.user.patientProfileId?.toString() === patientId
    } else if (req.user.role === 'Caregiver') {
      hasAccess =
        patient.caregiverIds.some((id) => id.toString() === userId) ||
        req.user.assignedPatientIds.some((id) => id.toString() === patientId)
    } else if (req.user.role === 'Doctor') {
      hasAccess =
        patient.doctorIds.some((id) => id.toString() === userId) ||
        req.user.assignedPatientIds.some((id) => id.toString() === patientId)
    }

    if (!hasAccess) {
      return res.status(403).json({
        message: 'Access denied: patient is not assigned to your account',
      })
    }

    req.patient = patient
    next()
  } catch (err) {
    next(err)
  }
}
