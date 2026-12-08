import { CaregiverNote } from '../models/CaregiverNote.js'
import { MoodCheckIn } from '../models/MoodCheckIn.js'
import { Reminder } from '../models/Reminder.js'
import { SymptomRecord } from '../models/SymptomRecord.js'

export async function hydratePatient(patientDoc) {
  const patientId = patientDoc._id

  const [symptoms, moods, reminders, notes] = await Promise.all([
    SymptomRecord.find({ patientId }).sort({ createdAt: -1 }).lean(),
    MoodCheckIn.find({ patientId }).sort({ createdAt: -1 }).lean(),
    Reminder.find({ patientId }).sort({ createdAt: -1 }).lean(),
    CaregiverNote.find({ patientId }).sort({ createdAt: -1 }).lean(),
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
    })),
    medications,
    activities,
    reminders: careReminders,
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
