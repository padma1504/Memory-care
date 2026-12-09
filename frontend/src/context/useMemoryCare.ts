import { createContext, useContext } from 'react'
import type {
  ActivityItem,
  ActivityLogType,
  AuthSession,
  CaregiverNote,
  DailyTaskCategory,
  GuidanceCategory,
  MemoryCareState,
  MoodType,
  PatientRecord,
  ReminderItem,
  Role,
} from '../types/memoryCare'

export interface SymptomInput {
  memoryClarity: number
  sleepQuality: number
  orientation: number
  energyLevel: number
  notes: string
  recordedBy: Role
}

export interface ProfileUpdates {
  emergencyContact?: string
  phone?: string
  preferredRoutine?: string
  interests?: string[]
  hydrationGlasses?: number
  dietMealsCompleted?: string[]
}

export interface DailyTaskInput {
  title: string
  description?: string
  category: DailyTaskCategory
  dueDate?: string
  scheduleTime?: string
  durationMinutes?: number
}

export interface AuthActionResult {
  ok: boolean
  error?: string
  mode?: 'api' | 'offline'
}

export interface MemoryCareContextValue {
  state: MemoryCareState
  session: AuthSession | null
  activePatient: PatientRecord
  isSyncing: boolean
  syncError: string | null
  backendStatus: 'checking' | 'online' | 'offline'
  login: (role: Role, name: string, email: string) => Promise<AuthActionResult>
  loginWithBackend: (
    role: Role,
    email: string,
    password: string,
  ) => Promise<AuthActionResult>
  registerWithBackend: (
    role: Role,
    name: string,
    email: string,
    password: string,
  ) => Promise<AuthActionResult>
  logout: () => void
  selectPatient: (patientId: string) => void
  logSymptom: (patientId: string, input: SymptomInput) => void
  logMood: (patientId: string, mood: MoodType, note: string) => void
  toggleMedication: (patientId: string, medicationId: string) => void
  toggleActivity: (patientId: string, activityId: string) => void
  addActivity: (
    patientId: string,
    title: string,
    time: string,
    category: ActivityItem['category'],
  ) => void
  addReminder: (
    patientId: string,
    title: string,
    time: string,
    category: ReminderItem['category'],
    createdBy: string,
  ) => void
  toggleReminder: (patientId: string, reminderId: string) => void
  addCaregiverNote: (
    patientId: string,
    content: string,
    category: CaregiverNote['category'],
    author: string,
  ) => void
  submitCaregiverReport: (
    patientId: string,
    summary: string,
    highlights: string,
    caregiverName: string,
  ) => void
  acknowledgeAlert: (alertId: string) => void
  updatePatientProfile: (patientId: string, updates: ProfileUpdates) => void
  recordGameScore: (
    patientId: string,
    gameName: string,
    score: number,
    moves: number,
  ) => void
  addDailyTask: (patientId: string, input: DailyTaskInput) => void
  toggleDailyTask: (patientId: string, taskId: string) => void
  deleteDailyTask: (patientId: string, taskId: string) => void
  logActivityEvent: (
    patientId: string,
    payload: {
      type: ActivityLogType
      title: string
      detail?: string
      score?: number | null
      durationMinutes?: number | null
    },
  ) => void
  askGuidanceQuestion: (question: string, category: GuidanceCategory) => void
  answerGuidanceQuestion: (questionId: string, answer: string) => void
  resetDemoData: () => void
}

export const MemoryCareContext = createContext<MemoryCareContextValue | undefined>(
  undefined,
)

export function useMemoryCare(): MemoryCareContextValue {
  const ctx = useContext(MemoryCareContext)
  if (!ctx) {
    throw new Error('useMemoryCare must be used inside MemoryCareProvider')
  }
  return ctx
}
