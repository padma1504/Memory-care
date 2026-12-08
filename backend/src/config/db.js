import mongoose from 'mongoose'
import { env } from './env.js'

export async function connectDB() {
  try {
    const conn = await mongoose.connect(env.mongoUri)
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`)
    return conn
  } catch (err) {
    console.error('MongoDB connection error:', err.message)
    throw err
  }
}
