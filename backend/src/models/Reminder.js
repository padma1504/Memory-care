import mongoose from 'mongoose'

const reminderSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      required: true,
      index: true,
    },
    kind: {
      type: String,
      enum: ['medication', 'activity', 'reminder'],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    dosage: { type: String, default: '' },
    scheduleTime: { type: String, default: '09:00 AM' },
    period: {
      type: String,
      enum: ['Morning', 'Afternoon', 'Evening'],
      default: 'Morning',
    },
    instructions: { type: String, default: '' },
    category: {
      type: String,
      enum: [
        'Medication',
        'Appointment',
        'Hydration',
        'Routine',
        'Cognitive',
        'Physical',
        'Social',
      ],
      default: 'Routine',
    },
    completed: { type: Boolean, default: false },
    createdBy: { type: String, default: 'Care Team' },
  },
  { timestamps: true },
)

export const Reminder = mongoose.model('Reminder', reminderSchema)
