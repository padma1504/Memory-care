import mongoose from 'mongoose'

const activityLogSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['brain_game', 'chair_yoga', 'daily_exercise', 'diet_checkin', 'breathing'],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    detail: { type: String, default: '', trim: true, maxlength: 300 },
    score: { type: Number, default: null },
    durationMinutes: { type: Number, default: null },
    date: { type: String, required: true },
    time: { type: String, required: true },
    recordedBy: {
      type: String,
      enum: ['Patient', 'Caregiver', 'Doctor'],
      default: 'Patient',
    },
  },
  { timestamps: true },
)

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema)
