import mongoose from 'mongoose'

const caregiverNoteSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      required: true,
      index: true,
    },
    date: { type: String, required: true },
    time: { type: String, required: true },
    author: { type: String, required: true },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    category: {
      type: String,
      enum: ['Observation', 'Routine', 'Follow-up'],
      default: 'Observation',
    },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: true },
)

export const CaregiverNote = mongoose.model('CaregiverNote', caregiverNoteSchema)
