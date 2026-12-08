import { env } from '../config/env.js'

export function notFound(req, res, next) {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  err.statusCode = 404
  next(err)
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal server error'

  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ')
  } else if (err.name === 'CastError') {
    statusCode = 400
    message = `Invalid identifier for ${err.path}`
  } else if (err.code === 11000) {
    statusCode = 409
    message = 'An account with this email already exists'
  }

  res.status(statusCode).json({
    message,
    ...(env.nodeEnv === 'development' && statusCode === 500 ? { stack: err.stack } : {}),
  })
}
