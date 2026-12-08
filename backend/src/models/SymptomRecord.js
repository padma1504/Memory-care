import mongoose from 'mongoose'

const symptomRecordSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      required: true,
      index: true,
    },
    date: { type: String, required: true },
    memoryClarity: { type: Number, required: true, min: 1, max: 5 },
    sleepQuality: { type: Number, required: true, min: 1, max: 5 },
    orientation: { type: Number, required: true, min: 1, max: 5 },
    energyLevel: { type: Number, required: true, min: 1, max: 5 },
    recordedBy: {
      type: String,
      enum: ['Patient', 'Caregiver', 'Doctor'],
      required: true,
    },
    recordedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
)

export const SymptomRecord = mongoose.model('SymptomRecord', symptomRecordSchema)
