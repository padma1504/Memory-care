import mongoose from 'mongoose'

const alertSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      required: true,
      index: true,
    },
    patientName: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    level: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      default: 'Moderate',
    },
    timestamp: { type: String, required: true },
    acknowledged: { type: Boolean, default: false },
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    acknowledgedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

export const Alert = mongoose.model('Alert', alertSchema)
