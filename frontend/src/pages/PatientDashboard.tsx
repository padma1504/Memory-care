import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Activity,
  Brain,
  CheckCircle2,
  Circle,
  Gamepad2,
  Heart,
  LayoutDashboard,
  Pill,
  Plus,
  Smile,
  Sparkles,
  UserCircle,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { StatCard } from '../components/common/StatCard'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import type { SidebarNavItem } from '../components/layout/DashboardLayout'
import { MemoryMatchGame } from '../components/patient/MemoryMatchGame'
import { useMemoryCare } from '../context/useMemoryCare'
import type { ActivityItem, MoodType } from '../types/memoryCare'

const MOOD_OPTIONS: { label: MoodType; emoji: string; tone: string }[] = [
  { label: 'Happy', emoji: '😊', tone: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  { label: 'Calm', emoji: '😌', tone: 'border-purple-200 bg-purple-50 text-purple-800' },
  { label: 'Tired', emoji: '😴', tone: 'border-sky-200 bg-sky-50 text-sky-800' },
  { label: 'Anxious', emoji: '😟', tone: 'border-amber-200 bg-amber-50 text-amber-800' },
  { label: 'Overwhelmed', emoji: '😣', tone: 'border-rose-200 bg-rose-50 text-rose-800' },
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
  } = useMemoryCare()

  const patient = activePatient
  const [activeTab, setActiveTab] = useState('overview')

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

  const medsTaken = patient.medications.filter((m) => m.taken).length
  const activitiesDone = patient.activities.filter((a) => a.completed).length
  const latestMood = patient.moods[0]

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Daily Overview', icon: LayoutDashboard },
    { id: 'symptoms', label: 'Symptoms & Mood', icon: Smile },
    { id: 'routine', label: 'Meds & Checklist', icon: Pill },
    { id: 'games', label: 'Memory Games', icon: Gamepad2 },
    { id: 'profile', label: 'My Profile', icon: UserCircle },
  ]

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
    setSymptomSavedMsg('Your daily wellness check-in has been saved!')
    setTimeout(() => setSymptomSavedMsg(''), 3500)
  }

  const handleMoodSubmit = (e: FormEvent) => {
    e.preventDefault()
    logMood(patient.id, selectedMood, moodNote)
    setMoodNote('')
    setMoodSavedMsg(`Mood "${selectedMood}" recorded.`)
    setTimeout(() => setMoodSavedMsg(''), 3500)
  }

  const handleAddActivity = (e: FormEvent) => {
    e.preventDefault()
    if (!newActivityTitle.trim()) return
    addActivity(patient.id, newActivityTitle, newActivityTime, newActivityCategory)
    setNewActivityTitle('')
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
    setProfileSavedMsg('Personal profile updated.')
    setTimeout(() => setProfileSavedMsg(''), 3500)
  }

  return (
    <DashboardLayout
      role="Patient"
      title={`Welcome back, ${session?.name || patient.name}`}
      subtitle="Your calm daily space for routines, wellness check-ins, and memory exercises."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerRight={
        <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3.5 py-1.5 text-xs font-semibold text-purple-800">
          <Heart size={14} className="text-purple-700" />
          Caregiver: {patient.primaryCaregiver}
        </span>
      }
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Wellness Index"
              value={`${patient.wellnessScore}%`}
              subtitle={`Last check-in: ${patient.lastCheckIn}`}
              icon={Brain}
              tone="purple"
            />
            <StatCard
              title="Medications Today"
              value={`${medsTaken} / ${patient.medications.length}`}
              subtitle="Daily schedule progress"
              icon={Pill}
              tone="emerald"
            />
            <StatCard
              title="Daily Checklist"
              value={`${activitiesDone} / ${patient.activities.length}`}
              subtitle="Activities completed"
              icon={CheckCircle2}
              tone="sky"
            />
            <StatCard
              title="Latest Mood"
              value={latestMood ? latestMood.mood : 'Calm'}
              subtitle={latestMood ? latestMood.time : 'Ready to check in'}
              icon={Smile}
              tone="amber"
            />
          </div>

          {/* Quick Mood + Chart */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5">
              <h2 className="text-lg font-bold text-gray-900">Quick Mood Check-In</h2>
              <p className="mt-1 text-sm text-gray-500">
                How are you feeling right now? Tap one option below.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {MOOD_OPTIONS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => {
                      setSelectedMood(option.label)
                      logMood(patient.id, option.label, 'Quick overview check-in')
                      setMoodSavedMsg(`Saved mood: ${option.label}`)
                      setTimeout(() => setMoodSavedMsg(''), 3000)
                    }}
                    className={`flex flex-col items-center rounded-2xl border px-3 py-3 text-sm font-semibold transition hover:scale-[1.02] ${
                      latestMood?.mood === option.label
                        ? option.tone
                        : 'border-purple-100 bg-[#FAF9FF] text-gray-700 hover:border-purple-300'
                    }`}
                  >
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="mt-1">{option.label}</span>
                  </button>
                ))}
              </div>

              {moodSavedMsg && (
                <p className="mt-4 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                  {moodSavedMsg}
                </p>
              )}

              <div className="mt-5 rounded-xl bg-[#FAF9FF] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-purple-700">
                  Personal Routine Note
                </p>
                <p className="mt-1 text-sm text-gray-600">{patient.preferredRoutine}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">7-Day Wellness Rhythm</h2>
                  <p className="text-sm text-gray-500">
                    Your daily wellness & routine consistency over the past week
                  </p>
                </div>
                <Sparkles size={20} className="text-purple-600" />
              </div>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={patient.weeklyTrends}>
                    <defs>
                      <linearGradient id="patientWellnessFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7e22ce" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#7e22ce" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                    <XAxis dataKey="day" stroke="#6b7280" fontSize={12} />
                    <YAxis domain={[50, 100]} stroke="#6b7280" fontSize={12} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="wellnessScore"
                      name="Wellness Score"
                      stroke="#7e22ce"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#patientWellnessFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Today's Medications + Checklist Preview */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Today&apos;s Medication Reminders</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('routine')}
                  className="text-xs font-semibold text-purple-700 hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {patient.medications.map((med) => (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => toggleMedication(patient.id, med.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                      med.taken
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-purple-100 bg-[#FAF9FF] hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {med.taken ? (
                        <CheckCircle2 className="shrink-0 text-emerald-600" size={22} />
                      ) : (
                        <Circle className="shrink-0 text-purple-400" size={22} />
                      )}
                      <div>
                        <p className="font-semibold text-gray-900">{med.name}</p>
                        <p className="text-xs text-gray-500">
                          {med.dosage} · {med.scheduleTime} ({med.period})
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        med.taken
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {med.taken ? 'Taken' : 'Mark Taken'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Daily Activity Checklist</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('games')}
                  className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                >
                  <Gamepad2 size={14} />
                  Play Memory Game
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {patient.activities.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => toggleActivity(patient.id, act.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                      act.completed
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : 'border-purple-100 bg-[#FAF9FF] hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {act.completed ? (
                        <CheckCircle2 className="shrink-0 text-emerald-600" size={22} />
                      ) : (
                        <Circle className="shrink-0 text-purple-400" size={22} />
                      )}
                      <div>
                        <p
                          className={`font-semibold ${
                            act.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                          }`}
                        >
                          {act.title}
                        </p>
                        <p className="text-xs text-gray-500">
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

      {activeTab === 'symptoms' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Symptom Form */}
          <form
            onSubmit={handleSymptomSubmit}
            className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-6"
          >
            <div className="flex items-center gap-2">
              <Activity className="text-purple-700" size={20} />
              <h2 className="text-lg font-bold text-gray-900">Daily Symptom Check-In</h2>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Rate how your day feels from 1 (challenging) to 5 (very good).
            </p>

            <div className="mt-5 space-y-4">
              {[
                {
                  label: 'Memory Clarity',
                  value: memoryClarity,
                  setter: setMemoryClarity,
                },
                {
                  label: 'Sleep Quality',
                  value: sleepQuality,
                  setter: setSleepQuality,
                },
                {
                  label: 'Day & Time Orientation',
                  value: orientation,
                  setter: setOrientation,
                },
                {
                  label: 'Energy Level',
                  value: energyLevel,
                  setter: setEnergyLevel,
                },
              ].map((metric) => (
                <div key={metric.label} className="rounded-xl bg-[#FAF9FF] p-3.5">
                  <div className="flex items-center justify-between text-sm font-semibold text-gray-800">
                    <span>{metric.label}</span>
                    <span className="text-purple-700">{metric.value} / 5</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => metric.setter(num)}
                        className={`rounded-lg py-2 text-sm font-semibold transition ${
                          metric.value === num
                            ? 'bg-purple-700 text-white shadow-xs'
                            : 'border border-purple-100 bg-white text-gray-600 hover:bg-purple-50'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <label
                  htmlFor="patient-symptom-note"
                  className="block text-sm font-medium text-gray-700"
                >
                  Anything you&apos;d like to share?
                </label>
                <textarea
                  id="patient-symptom-note"
                  rows={3}
                  value={symptomNote}
                  onChange={(e) => setSymptomNote(e.target.value)}
                  placeholder="Example: Felt rested after morning walk..."
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] p-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              {symptomSavedMsg && (
                <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
                  {symptomSavedMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-purple-700 py-3 text-sm font-semibold text-white transition hover:bg-purple-800"
              >
                Save Daily Check-In
              </button>
            </div>
          </form>

          {/* Mood Check-In + Recent History */}
          <div className="space-y-6 lg:col-span-6">
            <form
              onSubmit={handleMoodSubmit}
              className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-bold text-gray-900">Mood Check-In</h2>
              <p className="mt-1 text-sm text-gray-500">
                Select your mood and add a short note if you want.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSelectedMood(opt.label)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                      selectedMood === opt.label
                        ? opt.tone
                        : 'border-purple-100 bg-[#FAF9FF] text-gray-700 hover:border-purple-300'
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
                placeholder="Optional note (e.g. Enjoyed listening to music)"
                className="mt-4 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] px-4 py-2.5 text-sm outline-none focus:border-purple-600 focus:bg-white"
              />

              {moodSavedMsg && (
                <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                  {moodSavedMsg}
                </p>
              )}

              <button
                type="submit"
                className="mt-4 rounded-xl bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
              >
                Log Mood
              </button>
            </form>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">Recent Entries</h3>
              <div className="mt-4 space-y-3">
                {patient.symptoms.slice(0, 4).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                      <span className="font-semibold text-purple-700">{entry.date}</span>
                      <span>Logged by {entry.recordedBy}</span>
                    </div>
                    <p className="mt-1 text-sm text-gray-800">{entry.notes}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
                      <span className="rounded-md bg-white px-2 py-0.5">
                        Clarity: {entry.memoryClarity}/5
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5">
                        Sleep: {entry.sleepQuality}/5
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5">
                        Orientation: {entry.orientation}/5
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'routine' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Medication Reminders</h2>
            <p className="mt-1 text-sm text-gray-500">
              Tap each card when you take your scheduled item.
            </p>
            <div className="mt-5 space-y-3">
              {patient.medications.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => toggleMedication(patient.id, med.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    med.taken
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-purple-100 bg-[#FAF9FF] hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {med.taken ? (
                        <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={22} />
                      ) : (
                        <Circle className="mt-0.5 shrink-0 text-purple-400" size={22} />
                      )}
                      <div>
                        <p className="font-semibold text-gray-900">{med.name}</p>
                        <p className="text-xs text-gray-600">
                          {med.dosage} · {med.scheduleTime} ({med.period})
                        </p>
                        <p className="mt-1 text-xs text-gray-500">{med.instructions}</p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                        med.taken
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {med.taken ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Daily Activity Checklist</h2>
            <p className="mt-1 text-sm text-gray-500">
              Keep your day balanced with gentle movement, hydration, and connection.
            </p>

            <form onSubmit={handleAddActivity} className="mt-4 flex flex-wrap gap-2">
              <input
                type="text"
                value={newActivityTitle}
                onChange={(e) => setNewActivityTitle(e.target.value)}
                placeholder="Add a daily activity..."
                className="min-w-44 flex-1 rounded-xl border border-purple-200 bg-[#FAF9FF] px-3.5 py-2.5 text-sm outline-none focus:border-purple-600 focus:bg-white"
              />
              <input
                type="text"
                value={newActivityTime}
                onChange={(e) => setNewActivityTime(e.target.value)}
                aria-label="Activity time"
                className="w-28 rounded-xl border border-purple-200 bg-[#FAF9FF] px-3 py-2.5 text-sm outline-none focus:border-purple-600 focus:bg-white"
              />
              <select
                value={newActivityCategory}
                onChange={(e) =>
                  setNewActivityCategory(e.target.value as ActivityItem['category'])
                }
                aria-label="Activity category"
                className="rounded-xl border border-purple-200 bg-[#FAF9FF] px-3 py-2.5 text-sm outline-none focus:border-purple-600 focus:bg-white"
              >
                <option value="Routine">Routine</option>
                <option value="Cognitive">Cognitive</option>
                <option value="Physical">Physical</option>
                <option value="Social">Social</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
              >
                <Plus size={16} />
                Add
              </button>
            </form>

            <div className="mt-5 space-y-3">
              {patient.activities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => toggleActivity(patient.id, act.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                    act.completed
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-purple-100 bg-[#FAF9FF] hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {act.completed ? (
                      <CheckCircle2 className="shrink-0 text-emerald-600" size={22} />
                    ) : (
                      <Circle className="shrink-0 text-purple-400" size={22} />
                    )}
                    <div>
                      <p
                        className={`font-semibold ${
                          act.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                        }`}
                      >
                        {act.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {act.time} · {act.category}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'games' && (
        <MemoryMatchGame
          recentScores={patient.gameScores}
          onGameComplete={(score, moves) =>
            recordGameScore(patient.id, 'Memory Card Match', score, moves)
          }
        />
      )}

      {activeTab === 'profile' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-xl font-bold text-purple-800">
                {patient.avatarInitials}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{patient.name}</h2>
                <p className="text-sm text-gray-500">
                  Age {patient.age} · {patient.stageLabel}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div className="rounded-xl bg-[#FAF9FF] p-3.5">
                <p className="text-xs font-semibold text-gray-500">Primary Caregiver</p>
                <p className="mt-0.5 font-semibold text-gray-900">{patient.primaryCaregiver}</p>
              </div>
              <div className="rounded-xl bg-[#FAF9FF] p-3.5">
                <p className="text-xs font-semibold text-gray-500">Care Specialist</p>
                <p className="mt-0.5 font-semibold text-gray-900">{patient.primaryDoctor}</p>
              </div>
              <div className="rounded-xl bg-[#FAF9FF] p-3.5">
                <p className="text-xs font-semibold text-gray-500">Home Address</p>
                <p className="mt-0.5 font-semibold text-gray-900">{patient.address}</p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Favorite Interests
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {patient.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleProfileSave}
            className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-7"
          >
            <h2 className="text-lg font-bold text-gray-900">Edit Personal Preferences</h2>
            <p className="mt-1 text-sm text-gray-500">
              Changes are saved directly in your browser.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Emergency Contact
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] px-4 py-2.5 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] px-4 py-2.5 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Preferred Daily Routine
                </label>
                <textarea
                  rows={3}
                  value={preferredRoutine}
                  onChange={(e) => setPreferredRoutine(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] p-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Interests (comma-separated)
                </label>
                <input
                  type="text"
                  value={interestsText}
                  onChange={(e) => setInterestsText(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] px-4 py-2.5 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              {profileSavedMsg && (
                <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
                  {profileSavedMsg}
                </p>
              )}

              <button
                type="submit"
                className="rounded-xl bg-purple-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-800"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  )
}
