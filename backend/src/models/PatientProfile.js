import mongoose from 'mongoose'

const gameScoreSchema = new mongoose.Schema(
  {
    gameName: { type: String, required: true },
    score: { type: Number, required: true },
    moves: { type: Number, required: true },
    date: { type: String, required: true },
  },
  { _id: true },
)

const weeklyTrendSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    wellnessScore: { type: Number, required: true },
    memoryClarity: { type: Number, required: true },
    sleepQuality: { type: Number, required: true },
    adherencePct: { type: Number, required: true },
  },
  { _id: false },
)

const patientProfileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, default: 70, min: 1, max: 120 },
    stageLabel: { type: String, default: 'Cognitive Wellness Support' },
    avatarInitials: { type: String, default: 'MC' },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    caregiverIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    doctorIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    primaryCaregiver: { type: String, default: 'Assigned Caregiver' },
    primaryDoctor: { type: String, default: 'Assigned Care Specialist' },
    emergencyContact: { type: String, default: 'Not set' },
    phone: { type: String, default: 'Not set' },
    address: { type: String, default: 'Not set' },
    preferredRoutine: {
      type: String,
      default: 'Morning walk, hydration cues, and calm afternoon activities',
    },
    interests: { type: [String], default: ['Music', 'Walking'] },
    attentionLevel: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      default: 'Low',
    },
    wellnessScore: { type: Number, default: 80, min: 0, max: 100 },
    lastCheckIn: { type: String, default: 'Just joined' },
    hydrationGlasses: { type: Number, default: 4, min: 0, max: 20 },
    dietMealsCompleted: { type: [String], default: ['breakfast'] },
    gameScores: { type: [gameScoreSchema], default: [] },
    weeklyTrends: {
      type: [weeklyTrendSchema],
      default: () => [
        { day: 'Mon', wellnessScore: 80, memoryClarity: 4, sleepQuality: 4, adherencePct: 80 },
        { day: 'Tue', wellnessScore: 80, memoryClarity: 4, sleepQuality: 4, adherencePct: 85 },
        { day: 'Wed', wellnessScore: 80, memoryClarity: 4, sleepQuality: 4, adherencePct: 80 },
        { day: 'Thu', wellnessScore: 80, memoryClarity: 4, sleepQuality: 4, adherencePct: 85 },
        { day: 'Fri', wellnessScore: 80, memoryClarity: 4, sleepQuality: 4, adherencePct: 85 },
        { day: 'Sat', wellnessScore: 80, memoryClarity: 4, sleepQuality: 4, adherencePct: 85 },
        { day: 'Sun', wellnessScore: 80, memoryClarity: 4, sleepQuality: 4, adherencePct: 85 },
      ],
    },
  },
  { timestamps: true },
)

export const PatientProfile = mongoose.model('PatientProfile', patientProfileSchema)
