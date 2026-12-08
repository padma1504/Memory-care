import mongoose from 'mongoose'

const moodCheckInSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      required: true,
      index: true,
    },
    date: { type: String, required: true },
    time: { type: String, required: true },
    mood: {
      type: String,
      enum: ['Happy', 'Calm', 'Tired', 'Anxious', 'Overwhelmed'],
      required: true,
    },
    note: { type: String, default: '' },
  },
  { timestamps: true },
)

export const MoodCheckIn = mongoose.model('MoodCheckIn', moodCheckInSchema)
