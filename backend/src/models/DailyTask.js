import mongoose from 'mongoose'

const dailyTaskSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 400 },
    category: {
      type: String,
      enum: [
        'Chair Yoga',
        'Brain Exercise',
        'Physical',
        'Cognitive',
        'Social',
        'Routine',
        'Diet',
      ],
      default: 'Routine',
    },
    dueDate: { type: String, required: true },
    scheduleTime: { type: String, default: '09:00 AM' },
    durationMinutes: { type: Number, default: 15, min: 1, max: 240 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    assignedBy: { type: String, default: 'Care Team' },
    assignedByRole: {
      type: String,
      enum: ['Patient', 'Caregiver', 'Doctor'],
      default: 'Caregiver',
    },
    assignedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true },
)

export const DailyTask = mongoose.model('DailyTask', dailyTaskSchema)
