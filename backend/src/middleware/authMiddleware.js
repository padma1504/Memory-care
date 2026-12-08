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

export function canUserAccessPatient(user, patient) {
  if (!user || !patient) return false
  const userId = user._id.toString()
  const patientId = patient._id.toString()

  if (user.role === 'Patient') {
    return (
      patient.userId?.toString() === userId ||
      user.patientProfileId?.toString() === patientId
    )
  }
  if (user.role === 'Caregiver') {
    return (
      patient.caregiverIds.some((id) => id.toString() === userId) ||
      user.assignedPatientIds.some((id) => id.toString() === patientId)
    )
  }
  if (user.role === 'Doctor') {
    return (
      patient.doctorIds.some((id) => id.toString() === userId) ||
      user.assignedPatientIds.some((id) => id.toString() === patientId)
    )
  }
  return false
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

    if (!canUserAccessPatient(req.user, patient)) {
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
