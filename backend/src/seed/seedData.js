import bcrypt from 'bcrypt'
import { pathToFileURL } from 'node:url'
import { connectDB } from '../config/db.js'
import { ActivityLog } from '../models/ActivityLog.js'
import { Alert } from '../models/Alert.js'
import { CaregiverNote } from '../models/CaregiverNote.js'
import { CaregiverReport } from '../models/CaregiverReport.js'
import { DailyTask } from '../models/DailyTask.js'
import { GuidanceQuestion } from '../models/GuidanceQuestion.js'
import { MoodCheckIn } from '../models/MoodCheckIn.js'
import { PatientProfile } from '../models/PatientProfile.js'
import { Reminder } from '../models/Reminder.js'
import { SymptomRecord } from '../models/SymptomRecord.js'
import { User } from '../models/User.js'

export async function seedDatabase({ forceReset = false } = {}) {
  const existingUsers = await User.countDocuments()
  if (existingUsers > 0 && !forceReset) {
    return { seeded: false, message: 'Database already contains data' }
  }

  await Promise.all([
    User.deleteMany({}),
    PatientProfile.deleteMany({}),
    SymptomRecord.deleteMany({}),
    MoodCheckIn.deleteMany({}),
    Reminder.deleteMany({}),
    CaregiverNote.deleteMany({}),
    CaregiverReport.deleteMany({}),
    Alert.deleteMany({}),
    DailyTask.deleteMany({}),
    ActivityLog.deleteMany({}),
    GuidanceQuestion.deleteMany({}),
  ])

  const passwordHash = await bcrypt.hash('memorycare123', 10)

  const [patientUser, caregiverUser, doctorUser] = await User.create([
    {
      name: 'Eleanor Vance',
      email: 'eleanor.vance@memorycare.demo',
      passwordHash,
      role: 'Patient',
    },
    {
      name: 'Maya Vance',
      email: 'maya.caregiver@memorycare.demo',
      passwordHash,
      role: 'Caregiver',
    },
    {
      name: 'Dr. Julian Patel',
      email: 'dr.patel@memorycare.demo',
      passwordHash,
      role: 'Doctor',
    },
  ])

  const [eleanor, arthur, clara] = await PatientProfile.create([
    {
      name: 'Eleanor Vance',
      age: 74,
      stageLabel: 'Mild Cognitive Support',
      avatarInitials: 'EV',
      userId: patientUser._id,
      caregiverIds: [caregiverUser._id],
      doctorIds: [doctorUser._id],
      primaryCaregiver: 'Maya Vance (Daughter)',
      primaryDoctor: 'Dr. Julian Patel',
      emergencyContact: 'Maya Vance · (555) 234-8910',
      phone: '(555) 234-8901',
      address: '418 Willow Creek Ln, Portland, OR',
      preferredRoutine:
        'Morning walk at 8:30 AM, puzzles after lunch, calm music at 7:00 PM',
      interests: ['Gardening', 'Classical Music', 'Crosswords', 'Family Photos'],
      attentionLevel: 'Low',
      wellnessScore: 84,
      lastCheckIn: 'Today, 9:15 AM',
      gameScores: [
        { gameName: 'Memory Card Match', score: 92, moves: 10, date: '2026-12-06' },
        { gameName: 'Memory Card Match', score: 85, moves: 13, date: '2026-12-04' },
      ],
      weeklyTrends: [
        { day: 'Mon', wellnessScore: 78, memoryClarity: 3.8, sleepQuality: 3.5, adherencePct: 80 },
        { day: 'Tue', wellnessScore: 80, memoryClarity: 4.0, sleepQuality: 4.0, adherencePct: 85 },
        { day: 'Wed', wellnessScore: 79, memoryClarity: 3.6, sleepQuality: 4.2, adherencePct: 80 },
        { day: 'Thu', wellnessScore: 85, memoryClarity: 4.6, sleepQuality: 4.8, adherencePct: 95 },
        { day: 'Fri', wellnessScore: 81, memoryClarity: 3.9, sleepQuality: 4.0, adherencePct: 85 },
        { day: 'Sat', wellnessScore: 83, memoryClarity: 4.2, sleepQuality: 3.6, adherencePct: 90 },
        { day: 'Sun', wellnessScore: 84, memoryClarity: 4.3, sleepQuality: 4.2, adherencePct: 90 },
      ],
    },
    {
      name: 'Arthur Pendelton',
      age: 79,
      stageLabel: 'Moderate Routine Support',
      avatarInitials: 'AP',
      caregiverIds: [caregiverUser._id],
      doctorIds: [doctorUser._id],
      primaryCaregiver: 'David Pendelton (Son)',
      primaryDoctor: 'Dr. Julian Patel',
      emergencyContact: 'David Pendelton · (555) 789-4412',
      phone: '(555) 789-4400',
      address: '92 Maple Ridge Ave, Portland, OR',
      preferredRoutine:
        'Structured morning cues, visual labels in kitchen, quiet afternoon rest',
      interests: ['Woodworking', 'Jazz Radio', 'Bird Watching'],
      attentionLevel: 'High',
      wellnessScore: 63,
      lastCheckIn: 'Today, 8:05 AM',
      gameScores: [
        { gameName: 'Memory Card Match', score: 74, moves: 16, date: '2026-12-05' },
      ],
      weeklyTrends: [
        { day: 'Mon', wellnessScore: 71, memoryClarity: 3.2, sleepQuality: 3.4, adherencePct: 75 },
        { day: 'Tue', wellnessScore: 70, memoryClarity: 3.1, sleepQuality: 3.0, adherencePct: 75 },
        { day: 'Wed', wellnessScore: 68, memoryClarity: 3.0, sleepQuality: 2.8, adherencePct: 70 },
        { day: 'Thu', wellnessScore: 67, memoryClarity: 2.8, sleepQuality: 2.7, adherencePct: 72 },
        { day: 'Fri', wellnessScore: 66, memoryClarity: 2.9, sleepQuality: 2.5, adherencePct: 68 },
        { day: 'Sat', wellnessScore: 64, memoryClarity: 2.6, sleepQuality: 2.4, adherencePct: 70 },
        { day: 'Sun', wellnessScore: 63, memoryClarity: 2.4, sleepQuality: 2.2, adherencePct: 65 },
      ],
    },
    {
      name: 'Clara Morales',
      age: 71,
      stageLabel: 'Early Cognitive Wellness',
      avatarInitials: 'CM',
      caregiverIds: [caregiverUser._id],
      doctorIds: [doctorUser._id],
      primaryCaregiver: 'Sofia Morales (Niece)',
      primaryDoctor: 'Dr. Julian Patel',
      emergencyContact: 'Sofia Morales · (555) 612-3309',
      phone: '(555) 612-3300',
      address: '1504 Cedar Grove Ct, Portland, OR',
      preferredRoutine: 'Morning watercolor painting, afternoon community walk',
      interests: ['Watercolor Art', 'Baking', 'Spanish Podcasts'],
      attentionLevel: 'Moderate',
      wellnessScore: 75,
      lastCheckIn: 'Yesterday, 6:40 PM',
      gameScores: [
        { gameName: 'Memory Card Match', score: 88, moves: 11, date: '2026-12-06' },
      ],
      weeklyTrends: [
        { day: 'Mon', wellnessScore: 76, memoryClarity: 3.6, sleepQuality: 4.0, adherencePct: 82 },
        { day: 'Tue', wellnessScore: 77, memoryClarity: 3.7, sleepQuality: 4.1, adherencePct: 85 },
        { day: 'Wed', wellnessScore: 74, memoryClarity: 3.4, sleepQuality: 3.8, adherencePct: 78 },
        { day: 'Thu', wellnessScore: 76, memoryClarity: 3.5, sleepQuality: 4.0, adherencePct: 80 },
        { day: 'Fri', wellnessScore: 75, memoryClarity: 3.4, sleepQuality: 3.9, adherencePct: 79 },
        { day: 'Sat', wellnessScore: 75, memoryClarity: 3.5, sleepQuality: 4.0, adherencePct: 80 },
        { day: 'Sun', wellnessScore: 75, memoryClarity: 3.5, sleepQuality: 4.0, adherencePct: 82 },
      ],
    },
  ])

  patientUser.patientProfileId = eleanor._id
  caregiverUser.assignedPatientIds = [eleanor._id, arthur._id, clara._id]
  doctorUser.assignedPatientIds = [eleanor._id, arthur._id, clara._id]
  await Promise.all([patientUser.save(), caregiverUser.save(), doctorUser.save()])

  await SymptomRecord.create([
    {
      patientId: eleanor._id,
      date: '2026-12-07',
      memoryClarity: 4,
      sleepQuality: 4,
      orientation: 5,
      energyLevel: 4,
      recordedBy: 'Patient',
      recordedByUserId: patientUser._id,
      notes: 'Felt rested after breakfast and remembered morning schedule easily.',
    },
    {
      patientId: eleanor._id,
      date: '2026-12-06',
      memoryClarity: 4,
      sleepQuality: 3,
      orientation: 4,
      energyLevel: 3,
      recordedBy: 'Caregiver',
      recordedByUserId: caregiverUser._id,
      notes: 'Mild afternoon tiredness; responded well to hydration and short walk.',
    },
    {
      patientId: arthur._id,
      date: '2026-12-07',
      memoryClarity: 2,
      sleepQuality: 2,
      orientation: 3,
      energyLevel: 2,
      recordedBy: 'Caregiver',
      recordedByUserId: caregiverUser._id,
      notes: 'Woke up twice overnight; needed gentle reminders for morning routine.',
    },
    {
      patientId: clara._id,
      date: '2026-12-06',
      memoryClarity: 3,
      sleepQuality: 4,
      orientation: 4,
      energyLevel: 3,
      recordedBy: 'Caregiver',
      recordedByUserId: caregiverUser._id,
      notes: 'Misplaced reading glasses twice, otherwise cheerful and engaged.',
    },
  ])

  await MoodCheckIn.create([
    {
      patientId: eleanor._id,
      date: '2026-12-07',
      time: '09:15 AM',
      mood: 'Calm',
      note: 'Enjoyed tea on the porch.',
    },
    {
      patientId: eleanor._id,
      date: '2026-12-06',
      time: '04:30 PM',
      mood: 'Happy',
      note: 'Listened to favorite piano album.',
    },
    {
      patientId: arthur._id,
      date: '2026-12-07',
      time: '08:15 AM',
      mood: 'Tired',
      note: 'Short night of sleep.',
    },
    {
      patientId: clara._id,
      date: '2026-12-06',
      time: '06:30 PM',
      mood: 'Happy',
      note: 'Baked oatmeal cookies with Sofia.',
    },
  ])

  await Reminder.create([
    {
      patientId: eleanor._id,
      kind: 'medication',
      title: 'Morning Vitamin D3 & B12',
      dosage: '1 tablet',
      scheduleTime: '08:00 AM',
      period: 'Morning',
      instructions: 'Take with breakfast and a full glass of water.',
      category: 'Medication',
      completed: true,
      createdBy: 'Maya Vance',
    },
    {
      patientId: eleanor._id,
      kind: 'medication',
      title: 'Daily Wellness Supplement',
      dosage: '10 mg',
      scheduleTime: '01:00 PM',
      period: 'Afternoon',
      instructions: 'Take right after lunch.',
      category: 'Medication',
      completed: false,
      createdBy: 'Maya Vance',
    },
    {
      patientId: eleanor._id,
      kind: 'medication',
      title: 'Evening Omega-3 Support',
      dosage: '1 softgel',
      scheduleTime: '07:30 PM',
      period: 'Evening',
      instructions: 'Take with evening meal.',
      category: 'Medication',
      completed: false,
      createdBy: 'Maya Vance',
    },
    {
      patientId: eleanor._id,
      kind: 'activity',
      title: '15-minute morning stretch & walk',
      scheduleTime: '08:30 AM',
      category: 'Physical',
      completed: true,
      createdBy: 'Maya Vance',
    },
    {
      patientId: eleanor._id,
      kind: 'activity',
      title: 'Play 1 round of Memory Match',
      scheduleTime: '02:00 PM',
      category: 'Cognitive',
      completed: false,
      createdBy: 'Maya Vance',
    },
    {
      patientId: eleanor._id,
      kind: 'reminder',
      title: 'Afternoon hydration check (250ml water)',
      scheduleTime: '02:30 PM',
      category: 'Hydration',
      completed: false,
      createdBy: 'Maya Vance',
    },
    {
      patientId: arthur._id,
      kind: 'medication',
      title: 'Morning Wellness Tablet',
      dosage: '1 tablet',
      scheduleTime: '08:00 AM',
      period: 'Morning',
      instructions: 'With breakfast.',
      category: 'Medication',
      completed: true,
      createdBy: 'David Pendelton',
    },
    {
      patientId: clara._id,
      kind: 'activity',
      title: '20 minutes of watercolor sketching',
      scheduleTime: '10:00 AM',
      category: 'Cognitive',
      completed: true,
      createdBy: 'Sofia Morales',
    },
  ])

  await CaregiverNote.create([
    {
      patientId: eleanor._id,
      date: '2026-12-07',
      time: '09:30 AM',
      author: 'Maya Vance',
      authorId: caregiverUser._id,
      category: 'Routine',
      content: 'Appetite was strong at breakfast. Slept 7.5 hours without waking.',
    },
    {
      patientId: arthur._id,
      date: '2026-12-07',
      time: '08:20 AM',
      author: 'David Pendelton',
      authorId: caregiverUser._id,
      category: 'Follow-up',
      content: 'Two consecutive nights of fragmented sleep. Requesting care team review.',
    },
  ])

  await CaregiverReport.create([
    {
      patientId: eleanor._id,
      patientName: eleanor.name,
      caregiverId: caregiverUser._id,
      caregiverName: 'Maya Vance',
      date: '2026-12-07',
      summary:
        'Strong morning appetite and steady mood. Completed morning walk and vitamin routine.',
      adherenceRate: 90,
      highlights: 'Responded very positively to afternoon classical music and puzzle time.',
      attentionLevel: 'Low',
    },
    {
      patientId: arthur._id,
      patientName: arthur.name,
      caregiverId: caregiverUser._id,
      caregiverName: 'David Pendelton',
      date: '2026-12-07',
      summary: 'Fragmented overnight sleep caused morning fatigue and extra cueing needs.',
      adherenceRate: 68,
      highlights: 'Jazz radio helped ease late-afternoon restlessness; requesting sleep routine tips.',
      attentionLevel: 'High',
    },
    {
      patientId: clara._id,
      patientName: clara.name,
      caregiverId: caregiverUser._id,
      caregiverName: 'Sofia Morales',
      date: '2026-12-06',
      summary: 'Overall upbeat week; occasional short-term misplacement of personal items.',
      adherenceRate: 82,
      highlights: 'Enjoyed painting and baking; visual tray label added for reading glasses.',
      attentionLevel: 'Moderate',
    },
  ])

  await Alert.create([
    {
      patientId: arthur._id,
      patientName: arthur.name,
      title: 'Sleep & Orientation Dip Noted',
      description:
        'Two consecutive nights of fragmented sleep logged by caregiver; attention level elevated.',
      level: 'High',
      timestamp: 'Today, 8:20 AM',
      acknowledged: false,
    },
    {
      patientId: clara._id,
      patientName: clara.name,
      title: 'Missed Afternoon Check-In',
      description:
        'No patient check-in logged yet today; caregiver noted misplaced glasses yesterday.',
      level: 'Moderate',
      timestamp: 'Today, 11:00 AM',
      acknowledged: false,
    },
    {
      patientId: eleanor._id,
      patientName: eleanor.name,
      title: 'Afternoon Medication Reminder Pending',
      description: 'Daily Wellness Supplement scheduled for 1:00 PM is waiting to be checked off.',
      level: 'Low',
      timestamp: 'Today, 1:15 PM',
      acknowledged: false,
    },
  ])

  const today = new Date().toISOString().slice(0, 10)
  await DailyTask.create([
    {
      patientId: eleanor._id,
      title: 'Gentle On-Chair Yoga (Seated Neck & Shoulder Stretch)',
      description: 'Follow the 4-step seated breathing and shoulder mobility routine.',
      category: 'Chair Yoga',
      dueDate: today,
      scheduleTime: '09:00 AM',
      durationMinutes: 10,
      completed: true,
      completedAt: new Date(),
      assignedBy: 'Maya Vance',
      assignedByRole: 'Caregiver',
      assignedById: caregiverUser._id,
    },
    {
      patientId: eleanor._id,
      title: '10-Minute Morning Sudoku or Pattern Puzzle',
      description: 'Complete one gentle brain game round after breakfast.',
      category: 'Brain Exercise',
      dueDate: today,
      scheduleTime: '10:30 AM',
      durationMinutes: 10,
      completed: false,
      assignedBy: 'Maya Vance',
      assignedByRole: 'Caregiver',
      assignedById: caregiverUser._id,
    },
    {
      patientId: eleanor._id,
      title: 'Afternoon Berry & Walnut Brain Snack',
      description: 'Enjoy a bowl of blueberries and walnuts with water.',
      category: 'Diet',
      dueDate: today,
      scheduleTime: '03:00 PM',
      durationMinutes: 15,
      completed: false,
      assignedBy: 'Maya Vance',
      assignedByRole: 'Caregiver',
      assignedById: caregiverUser._id,
    },
    {
      patientId: arthur._id,
      title: 'Seated Ankle & Arm Mobility Chair Yoga',
      description: 'Light seated stretches to ease morning stiffness.',
      category: 'Chair Yoga',
      dueDate: today,
      scheduleTime: '09:30 AM',
      durationMinutes: 10,
      completed: false,
      assignedBy: 'Maya Vance',
      assignedByRole: 'Caregiver',
      assignedById: caregiverUser._id,
    },
  ])

  await ActivityLog.create([
    {
      patientId: eleanor._id,
      type: 'chair_yoga',
      title: 'Gentle On-Chair Yoga Session',
      detail: 'Completed seated neck, shoulder, and deep breathing routine',
      durationMinutes: 10,
      date: today,
      time: '09:10 AM',
      recordedBy: 'Patient',
    },
    {
      patientId: eleanor._id,
      type: 'brain_game',
      title: 'Memory Card Match',
      detail: 'Completed with score 92 (10 moves)',
      score: 92,
      date: '2026-12-06',
      time: '02:15 PM',
      recordedBy: 'Patient',
    },
  ])

  await GuidanceQuestion.create([
    {
      question: 'How should I respond if my loved one asks the same question several times?',
      answer:
        'Stay calm and reassuring. Answer patiently in short sentences, then gently redirect attention to a pleasant activity such as tea, music, or looking at a photo album.',
      category: 'Repetition',
      askedBy: 'Maya Vance',
      askedByRole: 'Caregiver',
      answeredBy: 'Dr. Julian Patel',
      isAnswered: true,
    },
    {
      question: 'What helps reduce late-afternoon restlessness (sundowning)?',
      answer:
        'Keep rooms well lit before dusk, limit caffeine after lunch, play soft familiar music, and follow a predictable calm evening routine.',
      category: 'Sundowning',
      askedBy: 'David Pendelton',
      askedByRole: 'Caregiver',
      answeredBy: 'Dr. Julian Patel',
      isAnswered: true,
    },
  ])

  return { seeded: true, message: 'Demo users and patient records seeded successfully' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  connectDB()
    .then(async () => {
      const result = await seedDatabase({ forceReset: true })
      console.log(result.message)
      process.exit(0)
    })
    .catch((err) => {
      console.error('Seed failed:', err)
      process.exit(1)
    })
}
