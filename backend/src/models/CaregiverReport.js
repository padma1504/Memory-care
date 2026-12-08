import mongoose from 'mongoose'

const caregiverReportSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      required: true,
      index: true,
    },
    patientName: { type: String, required: true },
    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    caregiverName: { type: String, required: true },
    date: { type: String, required: true },
    summary: { type: String, required: true, trim: true },
    adherenceRate: { type: Number, default: 85, min: 0, max: 100 },
    highlights: { type: String, default: '' },
    attentionLevel: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      default: 'Low',
    },
  },
  { timestamps: true },
)

export const CaregiverReport = mongoose.model('CaregiverReport', caregiverReportSchema)
