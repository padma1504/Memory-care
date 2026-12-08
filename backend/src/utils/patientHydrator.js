import { ActivityLog } from '../models/ActivityLog.js'
import { CaregiverNote } from '../models/CaregiverNote.js'
import { DailyTask } from '../models/DailyTask.js'
import { MoodCheckIn } from '../models/MoodCheckIn.js'
import { Reminder } from '../models/Reminder.js'
import { SymptomRecord } from '../models/SymptomRecord.js'

export async function hydratePatient(patientDoc) {
  const patientId = patientDoc._id

  const [symptoms, moods, reminders, notes, dailyTasks, activityLogs] =
    await Promise.all([
      SymptomRecord.find({ patientId }).sort({ createdAt: -1 }).lean(),
      MoodCheckIn.find({ patientId }).sort({ createdAt: -1 }).lean(),
      Reminder.find({ patientId }).sort({ createdAt: -1 }).lean(),
      CaregiverNote.find({ patientId }).sort({ createdAt: -1 }).lean(),
      DailyTask.find({ patientId }).sort({ dueDate: -1, createdAt: -1 }).lean(),
      ActivityLog.find({ patientId }).sort({ createdAt: -1 }).limit(50).lean(),
    ])

  const medications = reminders
    .filter((r) => r.kind === 'medication')
    .map((m) => ({
      id: m._id.toString(),
      name: m.title,
      dosage: m.dosage || '1 dose',
      scheduleTime: m.scheduleTime,
      period: m.period || 'Morning',
      taken: m.completed,
      instructions: m.instructions || '',
    }))

  const activities = reminders
    .filter((r) => r.kind === 'activity')
    .map((a) => ({
      id: a._id.toString(),
      title: a.title,
      time: a.scheduleTime,
      category: a.category || 'Routine',
      completed: a.completed,
    }))

  const careReminders = reminders
    .filter((r) => r.kind === 'reminder')
    .map((r) => ({
      id: r._id.toString(),
      title: r.title,
      time: r.scheduleTime,
      category: r.category || 'Routine',
      completed: r.completed,
      createdBy: r.createdBy || 'Care Team',
    }))

  return {
    id: patientDoc._id.toString(),
    name: patientDoc.name,
    age: patientDoc.age,
    stageLabel: patientDoc.stageLabel,
    avatarInitials: patientDoc.avatarInitials,
    primaryCaregiver: patientDoc.primaryCaregiver,
    primaryDoctor: patientDoc.primaryDoctor,
    emergencyContact: patientDoc.emergencyContact,
    phone: patientDoc.phone,
    address: patientDoc.address,
    preferredRoutine: patientDoc.preferredRoutine,
    interests: patientDoc.interests || [],
    attentionLevel: patientDoc.attentionLevel,
    wellnessScore: patientDoc.wellnessScore,
    lastCheckIn: patientDoc.lastCheckIn,
    hydrationGlasses: patientDoc.hydrationGlasses ?? 4,
    dietMealsCompleted: patientDoc.dietMealsCompleted || ['breakfast'],
    symptoms: symptoms.map((s) => ({
      id: s._id.toString(),
      date: s.date,
      memoryClarity: s.memoryClarity,
      sleepQuality: s.sleepQuality,
      orientation: s.orientation,
      energyLevel: s.energyLevel,
      recordedBy: s.recordedBy,
      notes: s.notes || '',
    })),
    moods: moods.map((m) => ({
      id: m._id.toString(),
      date: m.date,
      time: m.time,
      mood: m.mood,
      note: m.note || '',
      createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : undefined,
    })),
    medications,
    activities,
    reminders: careReminders,
    dailyTasks: dailyTasks.map((t) => ({
      id: t._id.toString(),
      title: t.title,
      description: t.description || '',
      category: t.category,
      dueDate: t.dueDate,
      scheduleTime: t.scheduleTime,
      durationMinutes: t.durationMinutes,
      completed: t.completed,
      completedAt: t.completedAt ? new Date(t.completedAt).toISOString() : null,
      assignedBy: t.assignedBy,
      assignedByRole: t.assignedByRole,
    })),
    activityLogs: activityLogs.map((l) => ({
      id: l._id.toString(),
      type: l.type,
      title: l.title,
      detail: l.detail || '',
      score: l.score ?? null,
      durationMinutes: l.durationMinutes ?? null,
      date: l.date,
      time: l.time,
      recordedBy: l.recordedBy,
    })),
    caregiverNotes: notes.map((n) => ({
      id: n._id.toString(),
      date: n.date,
      time: n.time,
      author: n.author,
      category: n.category,
      content: n.content,
    })),
    gameScores: (patientDoc.gameScores || []).map((g) => ({
      id: g._id.toString(),
      gameName: g.gameName,
      score: g.score,
      moves: g.moves,
      date: g.date,
    })),
    weeklyTrends: patientDoc.weeklyTrends || [],
  }
}

export function getTodayDate() {
  return new Date().toISOString().slice(0, 10)
}

export function getCurrentTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function computeAttentionLevel(avgScore) {
  if (avgScore <= 2.6) return 'High'
  if (avgScore <= 3.7) return 'Moderate'
  return 'Low'
}
