import bcrypt from 'bcrypt'
import express from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { env } from '../config/env.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { PatientProfile } from '../models/PatientProfile.js'
import { Reminder } from '../models/Reminder.js'
import { User } from '../models/User.js'

const router = express.Router()

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['Patient', 'Caregiver', 'Doctor']),
  age: z.number().int().min(1).max(120).optional(),
})

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['Patient', 'Caregiver', 'Doctor']).optional(),
})

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  )
}

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    patientProfileId: user.patientProfileId?.toString() || null,
    assignedPatientIds: (user.assignedPatientIds || []).map((id) => id.toString()),
  }
}

router.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password, role, age } = req.validatedBody

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
    })

    if (role === 'Patient') {
      const initials = name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()

      const patientProfile = await PatientProfile.create({
        name,
        age: age || 72,
        avatarInitials: initials || 'MC',
        userId: user._id,
        primaryCaregiver: 'Not yet assigned',
        primaryDoctor: 'Not yet assigned',
      })

      // Provide starter wellness activities for a newly registered patient
      await Reminder.create([
        {
          patientId: patientProfile._id,
          kind: 'activity',
          title: '15-minute morning stretch & walk',
          scheduleTime: '08:30 AM',
          category: 'Physical',
          completed: false,
          createdBy: name,
        },
        {
          patientId: patientProfile._id,
          kind: 'medication',
          title: 'Daily Wellness Vitamin',
          dosage: '1 tablet',
          scheduleTime: '08:00 AM',
          period: 'Morning',
          instructions: 'Take with breakfast.',
          category: 'Medication',
          completed: false,
          createdBy: name,
        },
      ])

      user.patientProfileId = patientProfile._id
      await user.save()
    } else {
      // Caregivers and Doctors can view existing demo/unassigned patients or newly assigned ones
      const samplePatients = await PatientProfile.find({}).limit(3)
      if (samplePatients.length > 0) {
        const field = role === 'Caregiver' ? 'caregiverIds' : 'doctorIds'
        await Promise.all(
          samplePatients.map((p) => {
            p[field].addToSet(user._id)
            return p.save()
          }),
        )
        user.assignedPatientIds = samplePatients.map((p) => p._id)
        await user.save()
      }
    }

    const token = signToken(user)
    res.status(201).json({
      token,
      user: serializeUser(user),
    })
  } catch (err) {
    next(err)
  }
})

router.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password, role } = req.validatedBody

    const user = await User.findOne({ email }).select('+passwordHash')
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    if (role && user.role !== role) {
      return res.status(403).json({
        message: `This account is registered under the ${user.role} role`,
      })
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const token = signToken(user)
    res.json({
      token,
      user: serializeUser(user),
    })
  } catch (err) {
    next(err)
  }
})

router.get('/me', authenticate, (req, res) => {
  res.json({ user: serializeUser(req.user) })
})

export default router
