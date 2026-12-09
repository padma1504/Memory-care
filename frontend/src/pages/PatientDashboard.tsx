import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Gamepad2,
  Heart,
  HeartHandshake,
  Home,
  MessageSquareHeart,
  Pill,
  Plus,
  Smile,
  Trash2,
  UserCircle,
  Utensils,
} from 'lucide-react'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import type { SidebarNavItem } from '../components/layout/DashboardLayout'
import { BehaviourTeachingPanel } from '../components/patient/BehaviourTeachingPanel'
import { BrainGamesHub } from '../components/patient/BrainGamesHub'
import { ChairYogaExercise } from '../components/patient/ChairYogaExercise'
import { CognitiveGuidelinesPanel } from '../components/patient/CognitiveGuidelinesPanel'
import { DietPlanPanel } from '../components/patient/DietPlanPanel'
import { EmotionalSupportPanel } from '../components/patient/EmotionalSupportPanel'
import { useMemoryCare } from '../context/useMemoryCare'
import type {
  ActivityItem,
  DailyTaskCategory,
  MoodType,
} from '../types/memoryCare'

const MOOD_OPTIONS: { label: MoodType; emoji: string; tone: string }[] = [
  { label: 'Happy', emoji: '😊', tone: 'border-emerald-300 bg-emerald-50 text-emerald-950' },
  { label: 'Calm', emoji: '😌', tone: 'border-sky-300 bg-sky-50 text-sky-950' },
  { label: 'Tired', emoji: '😴', tone: 'border-slate-300 bg-slate-100 text-slate-900' },
  { label: 'Anxious', emoji: '😟', tone: 'border-amber-300 bg-amber-50 text-amber-950' },
  { label: 'Overwhelmed', emoji: '😣', tone: 'border-rose-300 bg-rose-50 text-rose-950' },
]

export function PatientDashboard() {
  const {
    activePatient,
    session,
    logSymptom,
    logMood,
    toggleMedication,
    toggleActivity,
    addActivity,
    updatePatientProfile,
    recordGameScore,
    addDailyTask,
    toggleDailyTask,
    deleteDailyTask,
    logActivityEvent,
  } = useMemoryCare()

  const patient = activePatient
  const [activeTab, setActiveTab] = useState('overview')

  // Daily task form state
  const [taskTitle, setTaskTitle] = useState('')
  const [taskCategory, setTaskCategory] =
    useState<DailyTaskCategory>('Brain Exercise')
  const [taskTime, setTaskTime] = useState('10:00 AM')
  const [taskSavedMsg, setTaskSavedMsg] = useState('')

  // Symptom check-in state
  const [memoryClarity, setMemoryClarity] = useState(4)
  const [sleepQuality, setSleepQuality] = useState(4)
  const [orientation, setOrientation] = useState(4)
  const [energyLevel, setEnergyLevel] = useState(4)
  const [symptomNote, setSymptomNote] = useState('')
  const [symptomSavedMsg, setSymptomSavedMsg] = useState('')

  // Mood check-in state
  const [selectedMood, setSelectedMood] = useState<MoodType>('Calm')
  const [moodNote, setMoodNote] = useState('')
  const [moodSavedMsg, setMoodSavedMsg] = useState('')

  // Add activity state
  const [newActivityTitle, setNewActivityTitle] = useState('')
  const [newActivityTime, setNewActivityTime] = useState('03:30 PM')
  const [newActivityCategory, setNewActivityCategory] =
    useState<ActivityItem['category']>('Routine')

  // Profile edit state
  const [emergencyContact, setEmergencyContact] = useState(patient.emergencyContact)
  const [phone, setPhone] = useState(patient.phone)
  const [preferredRoutine, setPreferredRoutine] = useState(patient.preferredRoutine)
  const [interestsText, setInterestsText] = useState(patient.interests.join(', '))
  const [profileSavedMsg, setProfileSavedMsg] = useState('')

  // Medicine feedback
  const [medSavedMsg, setMedSavedMsg] = useState('')

  const latestMood = patient.moods[0]

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Home', icon: Home },
    { id: 'routine', label: 'Daily Tasks & Yoga', icon: Pill },
    { id: 'games', label: 'Brain Games', icon: Gamepad2 },
    { id: 'support', label: 'Mood & Calm Support', icon: HeartHandshake },
    { id: 'diet', label: 'Diet Plan', icon: Utensils },
    { id: 'guidelines', label: 'Cognitive Guidelines', icon: BookOpen },
    { id: 'behaviour', label: 'Behaviour & Q&A', icon: MessageSquareHeart },
    { id: 'symptoms', label: 'Daily Health Check', icon: Smile },
    { id: 'profile', label: 'My Profile', icon: UserCircle },
  ]

  const homeCards = [
    {
      id: 'games',
      title: 'Brain Games',
      description: 'Play Matching, Sudoku, Pattern, and Memory Recall games.',
      icon: Gamepad2,
      tone: 'bg-sky-100 text-sky-800',
    },
    {
      id: 'routine',
      title: 'Daily Tasks & Yoga',
      description: 'Do gentle On-Chair Yoga and check off today’s tasks.',
      icon: Pill,
      tone: 'bg-emerald-100 text-emerald-800',
    },
    {
      id: 'support',
      title: 'Mood & Calm Support',
      description: 'Share how you feel and try a slow breathing pause.',
      icon: HeartHandshake,
      tone: 'bg-sky-100 text-sky-800',
    },
    {
      id: 'diet',
      title: 'Diet Plan',
      description: 'See healthy daily meals and count your glasses of water.',
      icon: Utensils,
      tone: 'bg-emerald-100 text-emerald-800',
    },
    {
      id: 'guidelines',
      title: 'Cognitive Guidelines',
      description: 'Read easy daily tips to keep your mind active and calm.',
      icon: BookOpen,
      tone: 'bg-sky-100 text-sky-800',
    },
    {
      id: 'behaviour',
      title: 'Behaviour & Q&A',
      description: 'Read helpful care advice and ask your care team questions.',
      icon: MessageSquareHeart,
      tone: 'bg-emerald-100 text-emerald-800',
    },
    {
      id: 'symptoms',
      title: 'Daily Health Check',
      description: 'Rate your memory, sleep, and energy for today.',
      icon: Smile,
      tone: 'bg-sky-100 text-sky-800',
    },
    {
      id: 'profile',
      title: 'My Profile',
      description: 'See or update your phone number and daily routine.',
      icon: UserCircle,
      tone: 'bg-emerald-100 text-emerald-800',
    },
  ]

  const handleAddDailyTask = (e: FormEvent) => {
    e.preventDefault()
    if (!taskTitle.trim()) return
    addDailyTask(patient.id, {
      title: taskTitle.trim(),
      category: taskCategory,
      scheduleTime: taskTime,
      durationMinutes: 15,
    })
    setTaskTitle('')
    setTaskSavedMsg('Nice job! Your new daily task has been added.')
    setTimeout(() => setTaskSavedMsg(''), 3500)
  }

  const handleToggleMed = (medId: string, medName: string, currentlyTaken: boolean) => {
    toggleMedication(patient.id, medId)
    if (!currentlyTaken) {
      setMedSavedMsg(`Great job! "${medName}" marked as taken.`)
      setTimeout(() => setMedSavedMsg(''), 3500)
    }
  }

  const handleSymptomSubmit = (e: FormEvent) => {
    e.preventDefault()
    logSymptom(patient.id, {
      memoryClarity,
      sleepQuality,
      orientation,
      energyLevel,
      notes: symptomNote,
      recordedBy: 'Patient',
    })
    setSymptomNote('')
    setSymptomSavedMsg('Thank you! Your daily health check is saved.')
    setTimeout(() => setSymptomSavedMsg(''), 4000)
  }

  const handleMoodSubmit = (e: FormEvent) => {
    e.preventDefault()
    logMood(patient.id, selectedMood, moodNote)
    setMoodNote('')
    setMoodSavedMsg(`Thank you! Your mood "${selectedMood}" is saved.`)
    setTimeout(() => setMoodSavedMsg(''), 4000)
  }

  const handleAddActivity = (e: FormEvent) => {
    e.preventDefault()
    if (!newActivityTitle.trim()) return
    addActivity(patient.id, newActivityTitle, newActivityTime, newActivityCategory)
    setNewActivityTitle('')
    setTaskSavedMsg('Activity added to your checklist.')
    setTimeout(() => setTaskSavedMsg(''), 3500)
  }

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault()
    const parsedInterests = interestsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
    updatePatientProfile(patient.id, {
      emergencyContact,
      phone,
      preferredRoutine,
      interests: parsedInterests,
    })
    setProfileSavedMsg('Your personal details have been saved.')
    setTimeout(() => setProfileSavedMsg(''), 4000)
  }

  return (
    <DashboardLayout
      role="Patient"
      title={`Hello, ${session?.name || patient.name}`}
      subtitle="Everything here is easy to tap and goes at your own pace."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerRight={
        <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-900">
          <Heart size={16} className="text-emerald-700" />
          Caregiver: {patient.primaryCaregiver}
        </span>
      }
    >
      {activeTab !== 'overview' && (
        <div className="mb-5">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border-2 border-sky-200 bg-white px-5 py-2.5 text-base font-bold text-sky-900 shadow-xs transition hover:bg-sky-50"
          >
            <ArrowLeft size={20} />
            Back to Home
          </button>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Calm Welcome Banner */}
          <div className="rounded-3xl border border-sky-200 bg-gradient-to-r from-sky-50 via-white to-emerald-50 p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              What would you like to do today?
            </h2>
            <p className="mt-2 text-lg text-slate-700">
              Tap any big card below to open an activity, or check off your mood and
              medicines right here.
            </p>
          </div>

          {/* 8 Large Senior-Friendly Module Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {homeCards.map((card) => {
              const Icon = card.icon
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveTab(card.id)}
                  className="flex flex-col justify-between rounded-3xl border border-sky-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
                >
                  <div>
                    <div className={`inline-flex rounded-2xl p-3.5 ${card.tone}`}>
                      <Icon size={28} />
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-slate-900">{card.title}</h3>
                    <p className="mt-1.5 text-base text-slate-600">{card.description}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-2 text-base font-bold text-sky-800">
                    Open
                    <ArrowRight size={18} />
                  </span>
                </button>
              )
            })}
          </div>

          {/* Simple Quick Actions: Mood + Medicines */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7">
              <h2 className="text-xl font-bold text-slate-900">How Are You Feeling?</h2>
              <p className="mt-1 text-base text-slate-600">
                Tap one face below to save your mood for today.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {MOOD_OPTIONS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => {
                      setSelectedMood(option.label)
                      logMood(patient.id, option.label, 'Quick home check-in')
                      setMoodSavedMsg(`Thank you! Mood "${option.label}" saved.`)
                      setTimeout(() => setMoodSavedMsg(''), 3500)
                    }}
                    className={`flex min-h-[76px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-3 text-base font-bold transition ${
                      latestMood?.mood === option.label
                        ? option.tone
                        : 'border-sky-100 bg-[#F4F9FC] text-slate-800 hover:border-sky-300'
                    }`}
                  >
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="mt-1">{option.label}</span>
                  </button>
                ))}
              </div>

              {moodSavedMsg && (
                <p
                  role="status"
                  className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-900"
                >
                  {moodSavedMsg}
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900">Today&apos;s Medicines</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('routine')}
                  className="text-base font-bold text-sky-800 hover:underline"
                >
                  See all tasks
                </button>
              </div>
              <p className="mt-1 text-base text-slate-600">
                Tap a medicine box when you have taken it.
              </p>

              {medSavedMsg && (
                <p
                  role="status"
                  className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-900"
                >
                  {medSavedMsg}
                </p>
              )}

              <div className="mt-4 space-y-3">
                {patient.medications.map((med) => (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => handleToggleMed(med.id, med.name, med.taken)}
                    className={`flex min-h-[64px] w-full items-center justify-between rounded-2xl border-2 p-4 text-left transition ${
                      med.taken
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-sky-100 bg-[#F4F9FC] hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {med.taken ? (
                        <CheckCircle2 className="shrink-0 text-emerald-700" size={24} />
                      ) : (
                        <Circle className="shrink-0 text-sky-600" size={24} />
                      )}
                      <div>
                        <p className="text-base font-bold text-slate-900">{med.name}</p>
                        <p className="text-sm text-slate-600">
                          {med.dosage} · {med.scheduleTime} ({med.period})
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${
                        med.taken
                          ? 'bg-emerald-700 text-white'
                          : 'bg-sky-100 text-sky-900'
                      }`}
                    >
                      {med.taken ? 'Taken' : 'Mark Taken'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'guidelines' && (
        <CognitiveGuidelinesPanel onNavigateTab={setActiveTab} />
      )}

      {activeTab === 'behaviour' && <BehaviourTeachingPanel />}

      {activeTab === 'routine' && (
        <div className="space-y-6">
          <ChairYogaExercise
            onCompleteSession={(minutes) =>
              logActivityEvent(patient.id, {
                type: 'chair_yoga',
                title: 'Guided On-Chair Yoga Session',
                detail: `Completed 5-step seated chair yoga (${minutes} min)`,
                durationMinutes: minutes,
              })
            }
          />

          {/* Daily Task Management */}
          <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Daily Tasks &amp; Exercises
                </h2>
                <p className="mt-1 text-base text-slate-600">
                  Tap any task to mark it finished, or add a new task below.
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-900">
                {(patient.dailyTasks ?? []).filter((t) => t.completed).length} of{' '}
                {(patient.dailyTasks ?? []).length} Done
              </span>
            </div>

            {taskSavedMsg && (
              <p
                role="status"
                className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-900"
              >
                {taskSavedMsg}
              </p>
            )}

            <form
              onSubmit={handleAddDailyTask}
              className="mt-4 grid gap-3 rounded-2xl border border-sky-100 bg-[#F4F9FC] p-4 sm:grid-cols-12"
            >
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Write a new task (e.g., Afternoon walk)..."
                className="rounded-2xl border border-sky-200 bg-white px-4 py-3 text-base outline-none focus:border-sky-600 sm:col-span-5"
              />
              <select
                value={taskCategory}
                onChange={(e) =>
                  setTaskCategory(e.target.value as DailyTaskCategory)
                }
                aria-label="Task category"
                className="rounded-2xl border border-sky-200 bg-white px-3.5 py-3 text-base outline-none focus:border-sky-600 sm:col-span-3"
              >
                <option value="Chair Yoga">Chair Yoga</option>
                <option value="Brain Exercise">Brain Exercise</option>
                <option value="Physical">Movement</option>
                <option value="Cognitive">Thinking</option>
                <option value="Diet">Healthy Food</option>
                <option value="Social">Family &amp; Friends</option>
                <option value="Routine">Daily Habit</option>
              </select>
              <input
                type="text"
                value={taskTime}
                onChange={(e) => setTaskTime(e.target.value)}
                aria-label="Task time"
                className="rounded-2xl border border-sky-200 bg-white px-3.5 py-3 text-base outline-none focus:border-sky-600 sm:col-span-2"
              />
              <button
                type="submit"
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-sky-700 px-4 py-3 text-base font-bold text-white hover:bg-sky-800 sm:col-span-2"
              >
                <Plus size={18} />
                Add Task
              </button>
            </form>

            <div className="mt-5 space-y-3">
              {(patient.dailyTasks ?? []).map((task) => (
                <div
                  key={task.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 p-4 transition ${
                    task.completed
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : 'border-sky-100 bg-[#F4F9FC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      toggleDailyTask(patient.id, task.id)
                      if (!task.completed) {
                        setTaskSavedMsg(`Great job completing "${task.title}"!`)
                        setTimeout(() => setTaskSavedMsg(''), 3500)
                      }
                    }}
                    className="flex flex-1 items-start gap-3 text-left"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={24} />
                    ) : (
                      <Circle className="mt-0.5 shrink-0 text-sky-600" size={24} />
                    )}
                    <div>
                      <p
                        className={`text-base font-bold ${
                          task.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {task.category} · {task.scheduleTime} · {task.dueDate}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteDailyTask(patient.id, task.id)}
                    aria-label="Delete task"
                    className="rounded-xl p-2.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Medicine Reminders</h2>
              <p className="mt-1 text-base text-slate-600">
                Tap each box when you take your medicine.
              </p>
              <div className="mt-5 space-y-3">
                {patient.medications.map((med) => (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => handleToggleMed(med.id, med.name, med.taken)}
                    className={`w-full rounded-2xl border-2 p-4 text-left transition ${
                      med.taken
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-sky-100 bg-[#F4F9FC] hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        {med.taken ? (
                          <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={24} />
                        ) : (
                          <Circle className="mt-0.5 shrink-0 text-sky-600" size={24} />
                        )}
                        <div>
                          <p className="text-base font-bold text-slate-900">{med.name}</p>
                          <p className="text-sm text-slate-700">
                            {med.dosage} · {med.scheduleTime} ({med.period})
                          </p>
                          <p className="mt-1 text-sm text-slate-600">{med.instructions}</p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-bold ${
                          med.taken
                            ? 'bg-emerald-700 text-white'
                            : 'bg-sky-100 text-sky-900'
                        }`}
                      >
                        {med.taken ? 'Taken' : 'Mark Taken'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Daily Checklist</h2>
              <p className="mt-1 text-base text-slate-600">
                Simple everyday habits to stay active and hydrated.
              </p>

              <form onSubmit={handleAddActivity} className="mt-4 flex flex-wrap gap-2.5">
                <input
                  type="text"
                  value={newActivityTitle}
                  onChange={(e) => setNewActivityTitle(e.target.value)}
                  placeholder="Add an activity..."
                  className="min-w-44 flex-1 rounded-2xl border border-sky-200 bg-[#F4F9FC] px-4 py-3 text-base outline-none focus:border-sky-600 focus:bg-white"
                />
                <input
                  type="text"
                  value={newActivityTime}
                  onChange={(e) => setNewActivityTime(e.target.value)}
                  aria-label="Activity time"
                  className="w-28 rounded-2xl border border-sky-200 bg-[#F4F9FC] px-3 py-3 text-base outline-none focus:border-sky-600 focus:bg-white"
                />
                <select
                  value={newActivityCategory}
                  onChange={(e) =>
                    setNewActivityCategory(e.target.value as ActivityItem['category'])
                  }
                  aria-label="Activity category"
                  className="rounded-2xl border border-sky-200 bg-[#F4F9FC] px-3 py-3 text-base outline-none focus:border-sky-600 focus:bg-white"
                >
                  <option value="Routine">Routine</option>
                  <option value="Cognitive">Thinking</option>
                  <option value="Physical">Movement</option>
                  <option value="Social">Social</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-sky-700 px-5 py-3 text-base font-bold text-white hover:bg-sky-800"
                >
                  <Plus size={18} />
                  Add
                </button>
              </form>

              <div className="mt-5 space-y-3">
                {patient.activities.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => toggleActivity(patient.id, act.id)}
                    className={`flex min-h-[60px] w-full items-center justify-between rounded-2xl border-2 p-4 text-left transition ${
                      act.completed
                        ? 'border-emerald-300 bg-emerald-50/70'
                        : 'border-sky-100 bg-[#F4F9FC] hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {act.completed ? (
                        <CheckCircle2 className="shrink-0 text-emerald-700" size={24} />
                      ) : (
                        <Circle className="shrink-0 text-sky-600" size={24} />
                      )}
                      <div>
                        <p
                          className={`text-base font-bold ${
                            act.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {act.title}
                        </p>
                        <p className="text-sm text-slate-600">
                          {act.time} · {act.category}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'games' && (
        <BrainGamesHub
          recentScores={patient.gameScores}
          onRecordScore={(gameName, score, moves) =>
            recordGameScore(patient.id, gameName, score, moves)
          }
        />
      )}

      {activeTab === 'support' && <EmotionalSupportPanel />}

      {activeTab === 'diet' && <DietPlanPanel />}

      {activeTab === 'symptoms' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Symptom Form */}
          <form
            onSubmit={handleSymptomSubmit}
            className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7 lg:col-span-6"
          >
            <div className="flex items-center gap-2">
              <Activity className="text-sky-700" size={22} />
              <h2 className="text-xl font-bold text-slate-900">Daily Health Check</h2>
            </div>
            <p className="mt-1.5 text-base text-slate-600">
              Tap a number from <strong>1 (Hard)</strong> to <strong>5 (Very Good)</strong>{' '}
              for each item.
            </p>

            <div className="mt-5 space-y-4">
              {[
                {
                  label: 'How clear was your memory today?',
                  value: memoryClarity,
                  setter: setMemoryClarity,
                },
                {
                  label: 'How well did you sleep last night?',
                  value: sleepQuality,
                  setter: setSleepQuality,
                },
                {
                  label: 'How easy was it to remember the day and plans?',
                  value: orientation,
                  setter: setOrientation,
                },
                {
                  label: 'How is your energy today?',
                  value: energyLevel,
                  setter: setEnergyLevel,
                },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-sky-100 bg-[#F4F9FC] p-4"
                >
                  <div className="flex items-center justify-between text-base font-bold text-slate-900">
                    <span>{metric.label}</span>
                    <span className="text-sky-800">{metric.value} / 5</span>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-2.5">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => metric.setter(num)}
                        className={`min-h-[48px] rounded-xl py-2.5 text-lg font-bold transition ${
                          metric.value === num
                            ? 'bg-sky-700 text-white shadow-xs'
                            : 'border border-sky-200 bg-white text-slate-800 hover:bg-sky-50'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                  <div className="mt-1.5 flex justify-between text-xs font-medium text-slate-500">
                    <span>1 = Hard</span>
                    <span>3 = Okay</span>
                    <span>5 = Very Good</span>
                  </div>
                </div>
              ))}

              <div>
                <label
                  htmlFor="patient-symptom-note"
                  className="block text-base font-bold text-slate-800"
                >
                  Any notes you want to share? (Optional)
                </label>
                <textarea
                  id="patient-symptom-note"
                  rows={3}
                  value={symptomNote}
                  onChange={(e) => setSymptomNote(e.target.value)}
                  placeholder="Example: Felt rested after my morning walk..."
                  className="mt-2 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] p-3.5 text-base outline-none focus:border-sky-600 focus:bg-white"
                />
              </div>

              {symptomSavedMsg && (
                <p
                  role="status"
                  className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-900"
                >
                  {symptomSavedMsg}
                </p>
              )}

              <button
                type="submit"
                className="min-h-[50px] w-full rounded-2xl bg-sky-700 py-3.5 text-base font-bold text-white transition hover:bg-sky-800"
              >
                Save Daily Health Check
              </button>
            </div>
          </form>

          {/* Mood Check-In + Recent History */}
          <div className="space-y-6 lg:col-span-6">
            <form
              onSubmit={handleMoodSubmit}
              className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7"
            >
              <h2 className="text-xl font-bold text-slate-900">Quick Mood Check-In</h2>
              <p className="mt-1 text-base text-slate-600">
                Pick how you feel and add a short note if you like.
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {MOOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSelectedMood(opt.label)}
                    className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-base font-bold transition ${
                      selectedMood === opt.label
                        ? opt.tone
                        : 'border-sky-100 bg-[#F4F9FC] text-slate-800 hover:border-sky-300'
                    }`}
                  >
                    <span>{opt.emoji}</span>
                    {opt.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={moodNote}
                onChange={(e) => setMoodNote(e.target.value)}
                placeholder="Optional note (e.g. Listened to favorite music)"
                className="mt-4 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] px-4 py-3 text-base outline-none focus:border-sky-600 focus:bg-white"
              />

              {moodSavedMsg && (
                <p
                  role="status"
                  className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900"
                >
                  {moodSavedMsg}
                </p>
              )}

              <button
                type="submit"
                className="mt-4 min-h-[48px] rounded-2xl bg-sky-700 px-6 py-3 text-base font-bold text-white transition hover:bg-sky-800"
              >
                Save Mood
              </button>
            </form>

            <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900">Your Recent Entries</h3>
              <div className="mt-4 space-y-3">
                {patient.symptoms.slice(0, 4).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-sky-100 bg-[#F4F9FC] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                      <span className="font-bold text-sky-900">{entry.date}</span>
                      <span>Saved by {entry.recordedBy}</span>
                    </div>
                    <p className="mt-1.5 text-base text-slate-800">{entry.notes}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2 text-sm text-slate-700">
                      <span className="rounded-lg bg-white px-2.5 py-1">
                        Memory: <strong>{entry.memoryClarity}/5</strong>
                      </span>
                      <span className="rounded-lg bg-white px-2.5 py-1">
                        Sleep: <strong>{entry.sleepQuality}/5</strong>
                      </span>
                      <span className="rounded-lg bg-white px-2.5 py-1">
                        Day Plans: <strong>{entry.orientation}/5</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7 lg:col-span-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-2xl font-bold text-sky-900">
                {patient.avatarInitials}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{patient.name}</h2>
                <p className="text-base text-slate-600">
                  Age {patient.age} · {patient.stageLabel}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 text-base">
              <div className="rounded-2xl bg-[#F4F9FC] p-4">
                <p className="text-sm font-bold text-slate-600">Your Caregiver</p>
                <p className="mt-0.5 font-bold text-slate-900">{patient.primaryCaregiver}</p>
              </div>
              <div className="rounded-2xl bg-[#F4F9FC] p-4">
                <p className="text-sm font-bold text-slate-600">Your Doctor</p>
                <p className="mt-0.5 font-bold text-slate-900">{patient.primaryDoctor}</p>
              </div>
              <div className="rounded-2xl bg-[#F4F9FC] p-4">
                <p className="text-sm font-bold text-slate-600">Home Address</p>
                <p className="mt-0.5 font-bold text-slate-900">{patient.address}</p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-sm font-bold text-slate-600">Things You Enjoy</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {patient.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-emerald-100 px-3.5 py-1.5 text-sm font-bold text-emerald-900"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleProfileSave}
            className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7 lg:col-span-7"
          >
            <h2 className="text-xl font-bold text-slate-900">Update Your Details</h2>
            <p className="mt-1 text-base text-slate-600">
              Change your contact information or daily routine below, then tap Save.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-base font-bold text-slate-800">
                  Who to Call in an Emergency
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] px-4 py-3 text-base outline-none focus:border-sky-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-base font-bold text-slate-800">
                  Your Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] px-4 py-3 text-base outline-none focus:border-sky-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-base font-bold text-slate-800">
                  Your Favorite Daily Routine
                </label>
                <textarea
                  rows={3}
                  value={preferredRoutine}
                  onChange={(e) => setPreferredRoutine(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] p-3.5 text-base outline-none focus:border-sky-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-base font-bold text-slate-800">
                  Hobbies &amp; Interests (separated by commas)
                </label>
                <input
                  type="text"
                  value={interestsText}
                  onChange={(e) => setInterestsText(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] px-4 py-3 text-base outline-none focus:border-sky-600 focus:bg-white"
                />
              </div>

              {profileSavedMsg && (
                <p
                  role="status"
                  className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-900"
                >
                  {profileSavedMsg}
                </p>
              )}

              <button
                type="submit"
                className="min-h-[48px] rounded-2xl bg-sky-700 px-6 py-3 text-base font-bold text-white transition hover:bg-sky-800"
              >
                Save My Details
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  )
}
