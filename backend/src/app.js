import cors from 'cors'
import express from 'express'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorMiddleware.js'
import activityLogRoutes from './routes/activityLogRoutes.js'
import alertRoutes from './routes/alertRoutes.js'
import authRoutes from './routes/authRoutes.js'
import dailyTaskRoutes from './routes/dailyTaskRoutes.js'
import guidanceRoutes from './routes/guidanceRoutes.js'
import noteReportRoutes from './routes/noteReportRoutes.js'
import patientRoutes from './routes/patientRoutes.js'
import reminderRoutes from './routes/reminderRoutes.js'
import symptomRoutes from './routes/symptomRoutes.js'
import { seedDatabase } from './seed/seedData.js'

export function createApp() {
  const app = express()

  const allowedOrigins = env.clientOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  if (env.nodeEnv !== 'production' && !allowedOrigins.includes('http://127.0.0.1:5173')) {
    allowedOrigins.push('http://127.0.0.1:5173')
  }

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '1mb' }))

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'memory-care-backend',
      timestamp: new Date().toISOString(),
    })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/patients', patientRoutes)
  app.use('/api/patients', symptomRoutes)
  app.use('/api/patients', activityLogRoutes)
  app.use('/api', dailyTaskRoutes)
  app.use('/api/guidance', guidanceRoutes)
  app.use('/api', reminderRoutes)
  app.use('/api', noteReportRoutes)
  app.use('/api', alertRoutes)

  if (env.nodeEnv !== 'production') {
    app.post('/api/seed/reset', async (_req, res, next) => {
      try {
        const result = await seedDatabase({ forceReset: true })
        res.json(result)
      } catch (err) {
        next(err)
      }
    })
  }

  app.use(notFound)
  app.use(errorHandler)

  return app
}
