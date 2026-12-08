import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['Patient', 'Caregiver', 'Doctor'],
      required: [true, 'Role is required'],
    },
    patientProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PatientProfile',
      default: null,
    },
    assignedPatientIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PatientProfile',
      },
    ],
  },
  { timestamps: true },
)

export const User = mongoose.model('User', userSchema)
