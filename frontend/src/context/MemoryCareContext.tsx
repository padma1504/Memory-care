import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { DEMO_USERS, INITIAL_MEMORY_CARE_STATE } from '../data/mockData'
import { memoryCareApi } from '../lib/api'
import { MemoryCareContext } from './useMemoryCare'
import type {
  AuthActionResult,
  DailyTaskInput,
  ProfileUpdates,
  SymptomInput,
} from './useMemoryCare'
import type {
  ActivityItem,
  ActivityLogItem,
  ActivityLogType,
  AttentionLevel,
  AuthSession,
  CareAlert,
  CaregiverNote,
  CaregiverReport,
  DailyTaskItem,
  GuidanceCategory,
  GuidanceQuestionItem,
  MemoryCareState,
  MoodType,
  PatientRecord,
  ReminderItem,
  Role,
  SymptomEntry,
} from '../types/memoryCare'

const STATE_STORAGE_KEY = 'memory_care_state_v1'
const SESSION_STORAGE_KEY = 'memory_care_session_v1'

function loadInitialState(): MemoryCareState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY)
    if (!raw) return INITIAL_MEMORY_CARE_STATE
    const parsed = JSON.parse(raw) as MemoryCareState
    if (!parsed || !Array.isArray(parsed.patients) || parsed.patients.length === 0) {
      return INITIAL_MEMORY_CARE_STATE
    }
    return parsed
  } catch {
    return INITIAL_MEMORY_CARE_STATE
  }
}

function loadInitialSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthSession
    if (!parsed || !parsed.role) return null
    return parsed
  } catch {
    return null
  }
}

function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10)
}

function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function computeAttentionLevel(avgScore: number): AttentionLevel {
  if (avgScore <= 2.6) return 'High'
  if (avgScore <= 3.7) return 'Moderate'
  return 'Low'
}

export function MemoryCareProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MemoryCareState>(loadInitialState)
  const [session, setSession] = useState<AuthSession | null>(loadInitialSession)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>(
    'checking',
  )

  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota issues
    }
  }, [state])

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY)
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [session])

  const syncFromBackend = useCallback(async (token: string, role: Role) => {
    setIsSyncing(true)
    setSyncError(null)
    try {
      const [patientsRes, alertsRes, reportsRes, qaRes] = await Promise.all([
        memoryCareApi.listPatients(token),
        memoryCareApi.listAlerts(token),
        role === 'Caregiver' || role === 'Doctor'
          ? memoryCareApi.listReports(token)
          : Promise.resolve({ reports: [] as CaregiverReport[] }),
        memoryCareApi.listGuidanceQuestions(token),
      ])

      if (patientsRes.patients.length > 0) {
        setState((prev) => {
          const keepSelected = patientsRes.patients.some(
            (p) => p.id === prev.selectedPatientId,
          )
          return {
            patients: patientsRes.patients,
            selectedPatientId: keepSelected
              ? prev.selectedPatientId
              : patientsRes.patients[0].id,
            alerts: alertsRes.alerts,
            caregiverReports:
              role === 'Caregiver' || role === 'Doctor'
                ? reportsRes.reports
                : prev.caregiverReports,
            guidanceQuestions: qaRes.questions,
          }
        })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sync with backend'
      setSyncError(msg)
    } finally {
      setIsSyncing(false)
    }
  }, [])

  useEffect(() => {
    if (session?.mode !== 'api' || !session.token) return
    let cancelled = false
    const token = session.token
    const role = session.role

    Promise.all([
      memoryCareApi.listPatients(token),
      memoryCareApi.listAlerts(token),
      role === 'Caregiver' || role === 'Doctor'
        ? memoryCareApi.listReports(token)
        : Promise.resolve({ reports: [] as CaregiverReport[] }),
      memoryCareApi.listGuidanceQuestions(token),
    ])
      .then(([patientsRes, alertsRes, reportsRes, qaRes]) => {
        if (cancelled) return
        setSyncError(null)
        if (patientsRes.patients.length > 0) {
          setState((prev) => {
            const keepSelected = patientsRes.patients.some(
              (p) => p.id === prev.selectedPatientId,
            )
            return {
              patients: patientsRes.patients,
              selectedPatientId: keepSelected
                ? prev.selectedPatientId
                : patientsRes.patients[0].id,
              alerts: alertsRes.alerts,
              caregiverReports:
                role === 'Caregiver' || role === 'Doctor'
                  ? reportsRes.reports
                  : prev.caregiverReports,
              guidanceQuestions: qaRes.questions,
            }
          })
        }
      })
      .catch((err) => {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : 'Unable to sync with backend'
        setSyncError(msg)
      })

    return () => {
      cancelled = true
    }
  }, [session?.mode, session?.token, session?.role])

  // Detect live backend availability and automatically upgrade stale offline demo sessions
  useEffect(() => {
    let cancelled = false

    memoryCareApi
      .health()
      .then(async () => {
        if (cancelled) return
        setBackendStatus('online')

        // If an earlier browser session was saved as 'offline' before backend started, reconnect automatically
        if (session?.mode === 'offline') {
          const demoEntry = DEMO_USERS[session.role]
          if (session.email.toLowerCase() === demoEntry.email.toLowerCase()) {
            try {
              const res = await memoryCareApi.login({
                email: demoEntry.email,
                password: 'memorycare123',
                role: session.role,
              })
              if (cancelled) return
              setSession({
                role: res.user.role,
                name: res.user.name,
                email: res.user.email,
                loggedInAt: new Date().toISOString(),
                token: res.token,
                mode: 'api',
              })
            } catch {
              // Keep existing session if auto-reconnect fails
            }
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBackendStatus('offline')
        }
      })

    return () => {
      cancelled = true
    }
  }, [session?.mode, session?.role, session?.email])

  const replacePatientInState = useCallback((updatedPatient: PatientRecord) => {
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === updatedPatient.id ? updatedPatient : p,
      ),
    }))
  }, [])

  const activePatient =
    state.patients.find((p) => p.id === state.selectedPatientId) ?? state.patients[0]

  const loginWithBackend = async (
    role: Role,
    email: string,
    password: string,
  ): Promise<AuthActionResult> => {
    try {
      setSyncError(null)
      const res = await memoryCareApi.login({ email, password, role })
      const nextSession: AuthSession = {
        role: res.user.role,
        name: res.user.name,
        email: res.user.email,
        loggedInAt: new Date().toISOString(),
        token: res.token,
        mode: 'api',
      }
      setSession(nextSession)
      await syncFromBackend(res.token, res.user.role)
      return { ok: true, mode: 'api' }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      return { ok: false, error: message }
    }
  }

  const registerWithBackend = async (
    role: Role,
    name: string,
    email: string,
    password: string,
  ): Promise<AuthActionResult> => {
    try {
      setSyncError(null)
      const res = await memoryCareApi.register({ name, email, password, role })
      const nextSession: AuthSession = {
        role: res.user.role,
        name: res.user.name,
        email: res.user.email,
        loggedInAt: new Date().toISOString(),
        token: res.token,
        mode: 'api',
      }
      setSession(nextSession)
      await syncFromBackend(res.token, res.user.role)
      return { ok: true, mode: 'api' }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed'
      return { ok: false, error: message }
    }
  }

  // Demo login connects to the real backend whenever available; only uses offline mode if backend is unreachable
  const login = async (
    role: Role,
    name: string,
    email: string,
  ): Promise<AuthActionResult> => {
    const fallback = DEMO_USERS[role]
    const targetEmail = email.trim() || fallback.email

    let isBackendOnline = false
    try {
      await memoryCareApi.health()
      isBackendOnline = true
      setBackendStatus('online')
    } catch {
      setBackendStatus('offline')
    }

    if (isBackendOnline) {
      try {
        setSyncError(null)
        const res = await memoryCareApi.login({
          email: targetEmail,
          password: 'memorycare123',
          role,
        })
        const nextSession: AuthSession = {
          role: res.user.role,
          name: res.user.name,
          email: res.user.email,
          loggedInAt: new Date().toISOString(),
          token: res.token,
          mode: 'api',
        }
        setSession(nextSession)
        await syncFromBackend(res.token, res.user.role)
        return { ok: true, mode: 'api' }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to sign in with backend'
        return { ok: false, error: message }
      }
    }

    setState(INITIAL_MEMORY_CARE_STATE)
    setSession({
      role,
      name: name.trim() || fallback.name,
      email: targetEmail,
      loggedInAt: new Date().toISOString(),
      mode: 'offline',
    })
    return { ok: true, mode: 'offline' }
  }

  const logout = () => {
    setSession(null)
    setSyncError(null)
  }

  const selectPatient = (patientId: string) => {
    setState((prev) => ({
      ...prev,
      selectedPatientId: patientId,
    }))
  }

  const logSymptom = (patientId: string, input: SymptomInput) => {
    if (session?.mode === 'api' && session.token) {
      const token = session.token
      void memoryCareApi
        .logSymptom(token, patientId, {
          memoryClarity: input.memoryClarity,
          sleepQuality: input.sleepQuality,
          orientation: input.orientation,
          energyLevel: input.energyLevel,
          notes: input.notes,
        })
        .then((res) => {
          replacePatientInState(res.patient)
          if (res.alert) {
            const newAlert = res.alert
            setState((prev) => ({ ...prev, alerts: [newAlert, ...prev.alerts] }))
          }
        })
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to save symptom')
        })
      return
    }

    const avg =
      (input.memoryClarity + input.sleepQuality + input.orientation + input.energyLevel) / 4
    const attention = computeAttentionLevel(avg)
    const wellnessScore = Math.round(avg * 20)
    const nowTime = getCurrentTimeLabel()

    const newEntry: SymptomEntry = {
      id: `sym-${Date.now()}`,
      date: getTodayDate(),
      memoryClarity: input.memoryClarity,
      sleepQuality: input.sleepQuality,
      orientation: input.orientation,
      energyLevel: input.energyLevel,
      recordedBy: input.recordedBy,
      notes: input.notes.trim() || 'Routine daily wellness observation logged.',
    }

    setState((prev) => {
      const targetPatient = prev.patients.find((p) => p.id === patientId)
      const shouldRaiseAlert = avg <= 2.8 && targetPatient

      const newAlert: CareAlert | null = shouldRaiseAlert
        ? {
            id: `alt-${Date.now()}`,
            patientId,
            patientName: targetPatient.name,
            title: 'Low Wellness Observation Logged',
            description: `Recent ${input.recordedBy.toLowerCase()} check-in reported lower clarity or sleep scores (${avg.toFixed(1)}/5). Care team follow-up suggested.`,
            level: attention,
            timestamp: `Today, ${nowTime}`,
            acknowledged: false,
          }
        : null

      return {
        ...prev,
        patients: prev.patients.map((patient) => {
          if (patient.id !== patientId) return patient
          const updatedTrends = [...patient.weeklyTrends]
          if (updatedTrends.length > 0) {
            const last = updatedTrends[updatedTrends.length - 1]
            updatedTrends[updatedTrends.length - 1] = {
              ...last,
              wellnessScore,
              memoryClarity: input.memoryClarity,
              sleepQuality: input.sleepQuality,
            }
          }
          return {
            ...patient,
            attentionLevel: attention,
            wellnessScore,
            lastCheckIn: `Today, ${nowTime}`,
            symptoms: [newEntry, ...patient.symptoms],
            weeklyTrends: updatedTrends,
          }
        }),
        alerts: newAlert ? [newAlert, ...prev.alerts] : prev.alerts,
      }
    })
  }

  const logMood = (patientId: string, mood: MoodType, note: string) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .logMood(session.token, patientId, { mood, note })
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to save mood')
        })
      return
    }

    const time = getCurrentTimeLabel()
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        return {
          ...patient,
          lastCheckIn: `Today, ${time}`,
          moods: [
            {
              id: `mood-${Date.now()}`,
              date: getTodayDate(),
              time,
              mood,
              note: note.trim() || `Checked in feeling ${mood.toLowerCase()}.`,
            },
            ...patient.moods,
          ],
        }
      }),
    }))
  }

  const toggleMedication = (patientId: string, medicationId: string) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .toggleReminder(session.token, medicationId)
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to update medication')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        return {
          ...patient,
          medications: patient.medications.map((med) =>
            med.id === medicationId ? { ...med, taken: !med.taken } : med,
          ),
        }
      }),
    }))
  }

  const toggleActivity = (patientId: string, activityId: string) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .toggleReminder(session.token, activityId)
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to update activity')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        return {
          ...patient,
          activities: patient.activities.map((act) =>
            act.id === activityId ? { ...act, completed: !act.completed } : act,
          ),
        }
      }),
    }))
  }

  const addActivity = (
    patientId: string,
    title: string,
    time: string,
    category: ActivityItem['category'],
  ) => {
    if (!title.trim()) return
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .createReminder(session.token, patientId, {
          kind: 'activity',
          title: title.trim(),
          scheduleTime: time.trim() || 'Flexible',
          category,
        })
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to add activity')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        return {
          ...patient,
          activities: [
            ...patient.activities,
            {
              id: `act-${Date.now()}`,
              title: title.trim(),
              time: time.trim() || 'Flexible',
              category,
              completed: false,
            },
          ],
        }
      }),
    }))
  }

  const addReminder = (
    patientId: string,
    title: string,
    time: string,
    category: ReminderItem['category'],
    createdBy: string,
  ) => {
    if (!title.trim()) return
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .createReminder(session.token, patientId, {
          kind: 'reminder',
          title: title.trim(),
          scheduleTime: time.trim() || '09:00 AM',
          category,
        })
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to add reminder')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        return {
          ...patient,
          reminders: [
            {
              id: `rem-${Date.now()}`,
              title: title.trim(),
              time: time.trim() || '09:00 AM',
              category,
              completed: false,
              createdBy,
            },
            ...patient.reminders,
          ],
        }
      }),
    }))
  }

  const toggleReminder = (patientId: string, reminderId: string) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .toggleReminder(session.token, reminderId)
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to update reminder')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        return {
          ...patient,
          reminders: patient.reminders.map((rem) =>
            rem.id === reminderId ? { ...rem, completed: !rem.completed } : rem,
          ),
        }
      }),
    }))
  }

  const addCaregiverNote = (
    patientId: string,
    content: string,
    category: CaregiverNote['category'],
    author: string,
  ) => {
    if (!content.trim()) return
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .addCaregiverNote(session.token, patientId, {
          content: content.trim(),
          category,
        })
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to save note')
        })
      return
    }

    const time = getCurrentTimeLabel()
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        return {
          ...patient,
          caregiverNotes: [
            {
              id: `note-${Date.now()}`,
              date: getTodayDate(),
              time,
              author,
              category,
              content: content.trim(),
            },
            ...patient.caregiverNotes,
          ],
        }
      }),
    }))
  }

  const submitCaregiverReport = (
    patientId: string,
    summary: string,
    highlights: string,
    caregiverName: string,
  ) => {
    if (!summary.trim()) return
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .submitReport(session.token, patientId, {
          summary: summary.trim(),
          highlights: highlights.trim(),
        })
        .then((res) => {
          setState((prev) => ({
            ...prev,
            caregiverReports: [res.report, ...prev.caregiverReports],
          }))
        })
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to submit report')
        })
      return
    }

    setState((prev) => {
      const patient = prev.patients.find((p) => p.id === patientId)
      if (!patient) return prev
      const totalItems = patient.medications.length + patient.activities.length
      const doneItems =
        patient.medications.filter((m) => m.taken).length +
        patient.activities.filter((a) => a.completed).length
      const adherenceRate = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 85

      const report: CaregiverReport = {
        id: `rep-${Date.now()}`,
        patientId,
        patientName: patient.name,
        caregiverName,
        date: getTodayDate(),
        summary: summary.trim(),
        adherenceRate,
        highlights: highlights.trim() || 'Routine daily observations shared with care team.',
        attentionLevel: patient.attentionLevel,
      }
      return {
        ...prev,
        caregiverReports: [report, ...prev.caregiverReports],
      }
    })
  }

  const acknowledgeAlert = (alertId: string) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .acknowledgeAlert(session.token, alertId)
        .then((res) => {
          setState((prev) => ({
            ...prev,
            alerts: prev.alerts.map((a) => (a.id === alertId ? res.alert : a)),
          }))
        })
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to acknowledge alert')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((alert) =>
        alert.id === alertId ? { ...alert, acknowledged: true } : alert,
      ),
    }))
  }

  const updatePatientProfile = (patientId: string, updates: ProfileUpdates) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .updateProfile(session.token, patientId, updates)
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to update profile')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        return {
          ...patient,
          ...updates,
        }
      }),
    }))
  }

  const recordGameScore = (
    patientId: string,
    gameName: string,
    score: number,
    moves: number,
  ) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .recordGameScore(session.token, patientId, { gameName, score, moves })
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to record game score')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        const newLog: ActivityLogItem = {
          id: `al-${Date.now()}`,
          type: 'brain_game',
          title: gameName,
          detail: `Completed with score ${score} (${moves} moves)`,
          score,
          durationMinutes: null,
          date: getTodayDate(),
          time: getCurrentTimeLabel(),
          recordedBy: session?.role ?? 'Patient',
        }
        return {
          ...patient,
          gameScores: [
            {
              id: `gs-${Date.now()}`,
              gameName,
              score,
              moves,
              date: getTodayDate(),
            },
            ...patient.gameScores,
          ],
          activityLogs: [newLog, ...(patient.activityLogs ?? [])],
        }
      }),
    }))
  }

  const addDailyTask = (patientId: string, input: DailyTaskInput) => {
    if (!input.title.trim()) return
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .createDailyTask(session.token, patientId, input)
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to create daily task')
        })
      return
    }

    const newTask: DailyTaskItem = {
      id: `dt-${Date.now()}`,
      title: input.title.trim(),
      description: input.description?.trim() || '',
      category: input.category,
      dueDate: input.dueDate || getTodayDate(),
      scheduleTime: input.scheduleTime?.trim() || '09:00 AM',
      durationMinutes: input.durationMinutes || 15,
      completed: false,
      completedAt: null,
      assignedBy: session?.name || 'Care Team',
      assignedByRole: session?.role || 'Caregiver',
    }
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) =>
        patient.id === patientId
          ? { ...patient, dailyTasks: [newTask, ...(patient.dailyTasks ?? [])] }
          : patient,
      ),
    }))
  }

  const toggleDailyTask = (patientId: string, taskId: string) => {
    const targetPatient = state.patients.find((p) => p.id === patientId)
    const targetTask = (targetPatient?.dailyTasks ?? []).find((t) => t.id === taskId)
    const nextCompleted = targetTask ? !targetTask.completed : true

    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .updateDailyTask(session.token, taskId, { completed: nextCompleted })
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to update daily task')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) => {
        if (patient.id !== patientId) return patient
        const updatedTasks = (patient.dailyTasks ?? []).map((t) =>
          t.id === taskId
            ? {
                ...t,
                completed: nextCompleted,
                completedAt: nextCompleted ? new Date().toISOString() : null,
              }
            : t,
        )
        let updatedLogs = patient.activityLogs ?? []
        if (nextCompleted && targetTask) {
          const logType: ActivityLogType =
            targetTask.category === 'Chair Yoga'
              ? 'chair_yoga'
              : targetTask.category === 'Diet'
                ? 'diet_checkin'
                : 'daily_exercise'
          updatedLogs = [
            {
              id: `al-${Date.now()}`,
              type: logType,
              title: targetTask.title,
              detail: `${targetTask.category} task completed (${targetTask.durationMinutes} min)`,
              score: null,
              durationMinutes: targetTask.durationMinutes,
              date: getTodayDate(),
              time: getCurrentTimeLabel(),
              recordedBy: session?.role ?? 'Patient',
            },
            ...updatedLogs,
          ]
        }
        return {
          ...patient,
          dailyTasks: updatedTasks,
          activityLogs: updatedLogs,
        }
      }),
    }))
  }

  const deleteDailyTask = (patientId: string, taskId: string) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .deleteDailyTask(session.token, taskId)
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to delete daily task')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) =>
        patient.id === patientId
          ? {
              ...patient,
              dailyTasks: (patient.dailyTasks ?? []).filter((t) => t.id !== taskId),
            }
          : patient,
      ),
    }))
  }

  const logActivityEvent = (
    patientId: string,
    payload: {
      type: ActivityLogType
      title: string
      detail?: string
      score?: number | null
      durationMinutes?: number | null
    },
  ) => {
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .logActivityEvent(session.token, patientId, payload)
        .then((res) => replacePatientInState(res.patient))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to log activity')
        })
      return
    }

    const time = getCurrentTimeLabel()
    const newLog: ActivityLogItem = {
      id: `al-${Date.now()}`,
      type: payload.type,
      title: payload.title,
      detail: payload.detail || '',
      score: payload.score ?? null,
      durationMinutes: payload.durationMinutes ?? null,
      date: getTodayDate(),
      time,
      recordedBy: session?.role ?? 'Patient',
    }
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) =>
        patient.id === patientId
          ? {
              ...patient,
              lastCheckIn: `Today, ${time}`,
              activityLogs: [newLog, ...(patient.activityLogs ?? [])],
            }
          : patient,
      ),
    }))
  }

  const askGuidanceQuestion = (question: string, category: GuidanceCategory) => {
    if (!question.trim()) return
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .askGuidanceQuestion(session.token, { question: question.trim(), category })
        .then((res) => {
          setState((prev) => ({
            ...prev,
            guidanceQuestions: [res.question, ...(prev.guidanceQuestions ?? [])],
          }))
        })
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to submit question')
        })
      return
    }

    const newItem: GuidanceQuestionItem = {
      id: `qa-${Date.now()}`,
      question: question.trim(),
      answer: '',
      category,
      askedBy: session?.name || 'Care Member',
      askedByRole: session?.role || 'Patient',
      answeredBy: '',
      isAnswered: false,
      createdAt: new Date().toISOString(),
    }
    setState((prev) => ({
      ...prev,
      guidanceQuestions: [newItem, ...(prev.guidanceQuestions ?? [])],
    }))
  }

  const answerGuidanceQuestion = (questionId: string, answer: string) => {
    if (!answer.trim()) return
    if (session?.mode === 'api' && session.token) {
      void memoryCareApi
        .answerGuidanceQuestion(session.token, questionId, answer.trim())
        .then((res) => {
          setState((prev) => ({
            ...prev,
            guidanceQuestions: (prev.guidanceQuestions ?? []).map((q) =>
              q.id === questionId ? res.question : q,
            ),
          }))
        })
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to post answer')
        })
      return
    }

    setState((prev) => ({
      ...prev,
      guidanceQuestions: (prev.guidanceQuestions ?? []).map((q) =>
        q.id === questionId
          ? {
              ...q,
              answer: answer.trim(),
              answeredBy: session?.name || 'Care Team',
              isAnswered: true,
            }
          : q,
      ),
    }))
  }

  const resetDemoData = () => {
    if (session?.mode === 'api' && session.token) {
      const currentRole = session.role
      const currentEmail = session.email
      void memoryCareApi
        .resetDemoSeed()
        .then(() =>
          memoryCareApi.login({
            email: currentEmail,
            password: 'memorycare123',
            role: currentRole,
          }),
        )
        .then((res) => {
          setSession({
            role: res.user.role,
            name: res.user.name,
            email: res.user.email,
            loggedInAt: new Date().toISOString(),
            token: res.token,
            mode: 'api',
          })
          return syncFromBackend(res.token, res.user.role)
        })
        .catch(() => {
          setState(INITIAL_MEMORY_CARE_STATE)
        })
      return
    }

    setState(INITIAL_MEMORY_CARE_STATE)
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(INITIAL_MEMORY_CARE_STATE))
  }

  return (
    <MemoryCareContext.Provider
      value={{
        state,
        session,
        activePatient,
        isSyncing,
        syncError,
        backendStatus,
        login,
        loginWithBackend,
        registerWithBackend,
        logout,
        selectPatient,
        logSymptom,
        logMood,
        toggleMedication,
        toggleActivity,
        addActivity,
        addReminder,
        toggleReminder,
        addCaregiverNote,
        submitCaregiverReport,
        acknowledgeAlert,
        updatePatientProfile,
        recordGameScore,
        addDailyTask,
        toggleDailyTask,
        deleteDailyTask,
        logActivityEvent,
        askGuidanceQuestion,
        answerGuidanceQuestion,
        resetDemoData,
      }}
    >
      {children}
    </MemoryCareContext.Provider>
  )
}
