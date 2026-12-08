export type Role = 'Patient' | 'Caregiver' | 'Doctor'

export type AttentionLevel = 'Low' | 'Moderate' | 'High'

export type MoodType = 'Happy' | 'Calm' | 'Tired' | 'Anxious' | 'Overwhelmed'

export interface SymptomEntry {
  id: string
  date: string
  memoryClarity: number // 1 (low) to 5 (clear)
  sleepQuality: number // 1 (poor) to 5 (restful)
  orientation: number // 1 (confused) to 5 (oriented)
  energyLevel: number // 1 (low) to 5 (high)
  recordedBy: Role
  notes: string
}

export interface MoodCheckIn {
  id: string
  date: string
  time: string
  mood: MoodOptionLabel
  note: string
}

export type MoodOptionLabel = MoodType

export interface MedicationItem {
  id: string
  name: string
  dosage: string
  scheduleTime: string
  period: 'Morning' | 'Afternoon' | 'Evening'
  taken: boolean
  instructions: string
}

export interface ActivityItem {
  id: string
  title: string
  time: string
  category: 'Cognitive' | 'Physical' | 'Social' | 'Routine'
  completed: boolean
}

export interface ReminderItem {
  id: string
  title: string
  time: string
  category: 'Medication' | 'Appointment' | 'Hydration' | 'Routine'
  completed: boolean
  createdBy: string
}

export interface CaregiverNote {
  id: string
  date: string
  time: string
  author: string
  category: 'Observation' | 'Routine' | 'Follow-up'
  content: string
}

export interface CareAlert {
  id: string
  patientId: string
  patientName: string
  title: string
  description: string
  level: AttentionLevel
  timestamp: string
  acknowledged: boolean
}

export interface GameScore {
  id: string
  gameName: string
  score: number
  moves: number
  date: string
}

export interface WeeklyTrendPoint {
  day: string
  wellnessScore: number
  memoryClarity: number
  sleepQuality: number
  adherencePct: number
}

export interface PatientRecord {
  id: string
  name: string
  age: number
  stageLabel: string
  avatarInitials: string
  primaryCaregiver: string
  primaryDoctor: string
  emergencyContact: string
  phone: string
  address: string
  preferredRoutine: string
  interests: string[]
  attentionLevel: AttentionLevel
  wellnessScore: number
  lastCheckIn: string
  symptoms: SymptomEntry[]
  moods: MoodCheckIn[]
  medications: MedicationItem[]
  activities: ActivityItem[]
  reminders: ReminderItem[]
  caregiverNotes: CaregiverNote[]
  gameScores: GameScore[]
  weeklyTrends: WeeklyTrendPoint[]
}

export interface CaregiverReport {
  id: string
  patientId: string
  patientName: string
  caregiverName: string
  date: string
  summary: string
  adherenceRate: number
  highlights: string
  attentionLevel: AttentionLevel
}

export interface AuthSession {
  role: Role
  name: string
  email: string
  loggedInAt: string
  token?: string
  mode?: 'api' | 'offline'
}

export interface MemoryCareState {
  patients: PatientRecord[]
  selectedPatientId: string
  alerts: CareAlert[]
  caregiverReports: CaregiverReport[]
}
