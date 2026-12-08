import mongoose from 'mongoose'

const guidanceQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 400 },
    answer: { type: String, default: '', trim: true, maxlength: 1000 },
    category: {
      type: String,
      enum: ['Communication', 'Sundowning', 'Repetition', 'Daily Care', 'Mood & Anxiety'],
      default: 'Daily Care',
    },
    askedBy: { type: String, required: true, trim: true },
    askedByRole: {
      type: String,
      enum: ['Patient', 'Caregiver', 'Doctor'],
      default: 'Caregiver',
    },
    answeredBy: { type: String, default: '' },
    isAnswered: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const GuidanceQuestion = mongoose.model('GuidanceQuestion', guidanceQuestionSchema)
