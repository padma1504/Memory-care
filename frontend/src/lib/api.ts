import type {
  ActivityItem,
  ActivityLogItem,
  ActivityLogType,
  CareAlert,
  CaregiverNote,
  CaregiverReport,
  DailyTaskCategory,
  DailyTaskItem,
  GuidanceCategory,
  GuidanceQuestionItem,
  MoodType,
  PatientRecord,
  ReminderItem,
  Role,
} from '../types/memoryCare'

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api'

export interface ApiUser {
  id: string
  name: string
  email: string
  role: Role
  patientProfileId: string | null
  assignedPatientIds: string[]
}

export interface AuthResponse {
  token: string
  user: ApiUser
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message =
      typeof data?.message === 'string'
        ? data.message
        : `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return data as T
}

export const memoryCareApi = {
  health: () => request<{ status: string }>('/health'),

  login: (payload: { email: string; password: string; role?: Role }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  register: (payload: {
    name: string
    email: string
    password: string
    role: Role
    age?: number
  }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: (token: string) => request<{ user: ApiUser }>('/auth/me', {}, token),

  listPatients: (token: string) =>
    request<{ patients: PatientRecord[] }>('/patients', {}, token),

  updateProfile: (
    token: string,
    patientId: string,
    updates: {
      emergencyContact?: string
      phone?: string
      preferredRoutine?: string
      interests?: string[]
      hydrationGlasses?: number
      dietMealsCompleted?: string[]
    },
  ) =>
    request<{ patient: PatientRecord }>(
      `/patients/${patientId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(updates),
      },
      token,
    ),

  recordGameScore: (
    token: string,
    patientId: string,
    payload: { gameName: string; score: number; moves: number },
  ) =>
    request<{ patient: PatientRecord }>(
      `/patients/${patientId}/games`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  logSymptom: (
    token: string,
    patientId: string,
    payload: {
      memoryClarity: number
      sleepQuality: number
      orientation: number
      energyLevel: number
      notes: string
    },
  ) =>
    request<{ patient: PatientRecord; alert: CareAlert | null }>(
      `/patients/${patientId}/symptoms`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  logMood: (
    token: string,
    patientId: string,
    payload: { mood: MoodType; note: string },
  ) =>
    request<{ patient: PatientRecord }>(
      `/patients/${patientId}/moods`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  createReminder: (
    token: string,
    patientId: string,
    payload: {
      kind: 'medication' | 'activity' | 'reminder'
      title: string
      scheduleTime: string
      category: ReminderItem['category'] | ActivityItem['category']
    },
  ) =>
    request<{ patient: PatientRecord }>(
      `/patients/${patientId}/reminders`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  toggleReminder: (token: string, reminderId: string) =>
    request<{ patient: PatientRecord }>(
      `/reminders/${reminderId}/toggle`,
      { method: 'PATCH' },
      token,
    ),

  addCaregiverNote: (
    token: string,
    patientId: string,
    payload: { content: string; category: CaregiverNote['category'] },
  ) =>
    request<{ patient: PatientRecord }>(
      `/patients/${patientId}/notes`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  listReports: (token: string) =>
    request<{ reports: CaregiverReport[] }>('/reports', {}, token),

  submitReport: (
    token: string,
    patientId: string,
    payload: { summary: string; highlights: string },
  ) =>
    request<{ report: CaregiverReport }>(
      `/patients/${patientId}/reports`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  listAlerts: (token: string) =>
    request<{ alerts: CareAlert[] }>('/alerts', {}, token),

  acknowledgeAlert: (token: string, alertId: string) =>
    request<{ alert: CareAlert }>(
      `/alerts/${alertId}/acknowledge`,
      { method: 'PATCH' },
      token,
    ),

  resetDemoSeed: () =>
    request<{ seeded: boolean; message: string }>('/seed/reset', {
      method: 'POST',
    }),

  createDailyTask: (
    token: string,
    patientId: string,
    payload: {
      title: string
      description?: string
      category: DailyTaskCategory
      dueDate?: string
      scheduleTime?: string
      durationMinutes?: number
    },
  ) =>
    request<{ task: DailyTaskItem; patient: PatientRecord }>(
      `/patients/${patientId}/tasks`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  updateDailyTask: (
    token: string,
    taskId: string,
    updates: { completed?: boolean; title?: string; scheduleTime?: string },
  ) =>
    request<{ task: DailyTaskItem; patient: PatientRecord }>(
      `/tasks/${taskId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(updates),
      },
      token,
    ),

  deleteDailyTask: (token: string, taskId: string) =>
    request<{ patient: PatientRecord }>(
      `/tasks/${taskId}`,
      { method: 'DELETE' },
      token,
    ),

  logActivityEvent: (
    token: string,
    patientId: string,
    payload: {
      type: ActivityLogType
      title: string
      detail?: string
      score?: number | null
      durationMinutes?: number | null
    },
  ) =>
    request<{ activityLog: ActivityLogItem; patient: PatientRecord }>(
      `/patients/${patientId}/activity-logs`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  listGuidanceQuestions: (token: string) =>
    request<{ questions: GuidanceQuestionItem[] }>('/guidance/qa', {}, token),

  askGuidanceQuestion: (
    token: string,
    payload: { question: string; category: GuidanceCategory },
  ) =>
    request<{ question: GuidanceQuestionItem }>(
      '/guidance/qa',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    ),

  answerGuidanceQuestion: (
    token: string,
    questionId: string,
    answer: string,
  ) =>
    request<{ question: GuidanceQuestionItem }>(
      `/guidance/qa/${questionId}/answer`,
      {
        method: 'PATCH',
        body: JSON.stringify({ answer }),
      },
      token,
    ),
}
