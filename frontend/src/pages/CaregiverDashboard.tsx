import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Activity,
  AlertTriangle,
  BellPlus,
  CheckCircle2,
  Circle,
  ClipboardList,
  FileText,
  Gamepad2,
  LayoutDashboard,
  MessageSquareHeart,
  Phone,
  Plus,
  Send,
  Smile,
  TrendingUp,
  UserCheck,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { RiskBadge } from '../components/common/RiskBadge'
import { StatCard } from '../components/common/StatCard'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import type { SidebarNavItem } from '../components/layout/DashboardLayout'
import { BehaviourTeachingPanel } from '../components/patient/BehaviourTeachingPanel'
import { useMemoryCare } from '../context/useMemoryCare'
import type {
  CaregiverNote,
  DailyTaskCategory,
  ReminderItem,
} from '../types/memoryCare'

export function CaregiverDashboard() {
  const {
    state,
    session,
    activePatient,
    selectPatient,
    logSymptom,
    addReminder,
    toggleReminder,
    addCaregiverNote,
    submitCaregiverReport,
    acknowledgeAlert,
    addDailyTask,
    toggleDailyTask,
  } = useMemoryCare()

  const [activeTab, setActiveTab] = useState('overview')

  // Assign daily task form
  const [assignTitle, setAssignTitle] = useState('')
  const [assignCategory, setAssignCategory] =
    useState<DailyTaskCategory>('Chair Yoga')
  const [assignTime, setAssignTime] = useState('10:00 AM')
  const [assignFeedback, setAssignFeedback] = useState('')

  // Symptom entry form
  const [memoryClarity, setMemoryClarity] = useState(4)
  const [sleepQuality, setSleepQuality] = useState(4)
  const [orientation, setOrientation] = useState(4)
  const [energyLevel, setEnergyLevel] = useState(3)
  const [symptomNotes, setSymptomNotes] = useState('')
  const [symptomFeedback, setSymptomFeedback] = useState('')

  // Reminder form
  const [remTitle, setRemTitle] = useState('')
  const [remTime, setRemTime] = useState('03:00 PM')
  const [remCategory, setRemCategory] =
    useState<ReminderItem['category']>('Routine')

  // Caregiver note form
  const [noteContent, setNoteContent] = useState('')
  const [noteCategory, setNoteCategory] =
    useState<CaregiverNote['category']>('Observation')

  // Caregiver summary report to doctor
  const [reportSummary, setReportSummary] = useState('')
  const [reportHighlights, setReportHighlights] = useState('')
  const [reportSentMsg, setReportSentMsg] = useState('')

  const caregiverName = session?.name || activePatient.primaryCaregiver
  const patientAlerts = state.alerts.filter((a) => a.patientId === activePatient.id)
  const unackCount = patientAlerts.filter((a) => !a.acknowledged).length

  const medsDone = activePatient.medications.filter((m) => m.taken).length
  const actsDone = activePatient.activities.filter((a) => a.completed).length
  const totalTasks = activePatient.medications.length + activePatient.activities.length
  const completionPct =
    totalTasks > 0 ? Math.round(((medsDone + actsDone) / totalTasks) * 100) : 0

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Care Overview', icon: LayoutDashboard },
    { id: 'engagement', label: 'Tasks, Moods & Activity', icon: Activity },
    { id: 'symptoms', label: 'Symptom Entry & Log', icon: ClipboardList },
    { id: 'reminders', label: 'Reminders & Notes', icon: BellPlus },
    { id: 'qa', label: 'Behaviour & Q&A', icon: MessageSquareHeart },
    { id: 'alerts', label: 'Progress & Alerts', icon: AlertTriangle, badge: unackCount },
  ]

  const handleAssignTask = (e: FormEvent) => {
    e.preventDefault()
    if (!assignTitle.trim()) return
    addDailyTask(activePatient.id, {
      title: assignTitle.trim(),
      category: assignCategory,
      scheduleTime: assignTime,
      durationMinutes: 15,
    })
    setAssignTitle('')
    setAssignFeedback(`Assigned task to ${activePatient.name}.`)
    setTimeout(() => setAssignFeedback(''), 3500)
  }

  const handleSymptomSubmit = (e: FormEvent) => {
    e.preventDefault()
    logSymptom(activePatient.id, {
      memoryClarity,
      sleepQuality,
      orientation,
      energyLevel,
      notes: symptomNotes,
      recordedBy: 'Caregiver',
    })
    setSymptomNotes('')
    setSymptomFeedback('Caregiver observation saved and synced with patient record.')
    setTimeout(() => setSymptomFeedback(''), 3500)
  }

  const handleAddReminder = (e: FormEvent) => {
    e.preventDefault()
    if (!remTitle.trim()) return
    addReminder(activePatient.id, remTitle, remTime, remCategory, caregiverName)
    setRemTitle('')
  }

  const handleAddNote = (e: FormEvent) => {
    e.preventDefault()
    if (!noteContent.trim()) return
    addCaregiverNote(activePatient.id, noteContent, noteCategory, caregiverName)
    setNoteContent('')
  }

  const handleSendReport = (e: FormEvent) => {
    e.preventDefault()
    if (!reportSummary.trim()) return
    submitCaregiverReport(activePatient.id, reportSummary, reportHighlights, caregiverName)
    setReportSummary('')
    setReportHighlights('')
    setReportSentMsg('Daily caregiver report shared with the Doctor Dashboard.')
    setTimeout(() => setReportSentMsg(''), 4000)
  }

  return (
    <DashboardLayout
      role="Caregiver"
      title="Caregiver Support Hub"
      subtitle={`Monitoring daily progress, reminders, and observations for ${activePatient.name}.`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerRight={
        <div className="flex items-center gap-2">
          <label htmlFor="caregiver-patient-select" className="text-xs font-medium text-gray-500">
            Patient:
          </label>
          <select
            id="caregiver-patient-select"
            value={activePatient.id}
            onChange={(e) => selectPatient(e.target.value)}
            className="rounded-xl border border-purple-200 bg-white px-3 py-1.5 text-sm font-semibold text-purple-800 outline-none focus:border-purple-600"
          >
            {state.patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      }
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Patient Info Banner */}
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-lg font-bold text-purple-800">
                  {activePatient.avatarInitials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-xl font-bold text-gray-900">{activePatient.name}</h2>
                    <RiskBadge level={activePatient.attentionLevel} />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Age {activePatient.age} · {activePatient.stageLabel} · Doctor:{' '}
                    {activePatient.primaryDoctor}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF9FF] px-3 py-2 font-medium">
                  <Phone size={14} className="text-purple-700" />
                  Emergency: {activePatient.emergencyContact}
                </span>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Daily Routine Progress"
              value={`${completionPct}%`}
              subtitle={`${medsDone + actsDone} of ${totalTasks} items done`}
              icon={UserCheck}
              tone="emerald"
            />
            <StatCard
              title="Wellness Score"
              value={`${activePatient.wellnessScore}/100`}
              subtitle={`Last check-in: ${activePatient.lastCheckIn}`}
              icon={TrendingUp}
              tone="purple"
            />
            <StatCard
              title="Open Reminders"
              value={activePatient.reminders.filter((r) => !r.completed).length}
              subtitle="Scheduled care cues"
              icon={BellPlus}
              tone="sky"
            />
            <StatCard
              title="Care Alerts"
              value={unackCount}
              subtitle="Non-diagnostic attention flags"
              icon={AlertTriangle}
              tone={unackCount > 0 ? 'rose' : 'emerald'}
            />
          </div>

          {/* Progress Chart + Risk Alerts */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-7">
              <h3 className="text-lg font-bold text-gray-900">Weekly Adherence & Wellness</h3>
              <p className="text-sm text-gray-500">
                Daily medication/activity completion (%) and wellness score
              </p>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activePatient.weeklyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                    <XAxis dataKey="day" stroke="#6b7280" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="#6b7280" fontSize={12} />
                    <Tooltip />
                    <Bar
                      dataKey="adherencePct"
                      name="Routine Adherence (%)"
                      fill="#7e22ce"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="wellnessScore"
                      name="Wellness Score"
                      fill="#a855f7"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">Care Alerts</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('alerts')}
                  className="text-xs font-semibold text-purple-700 hover:underline"
                >
                  Manage alerts
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {patientAlerts.length === 0 ? (
                  <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
                    No active alerts for {activePatient.name}.
                  </p>
                ) : (
                  patientAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`rounded-xl border p-4 ${
                        alert.acknowledged
                          ? 'border-gray-200 bg-gray-50 opacity-75'
                          : 'border-purple-100 bg-[#FAF9FF]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <RiskBadge level={alert.level} />
                        <span className="text-xs text-gray-500">{alert.timestamp}</span>
                      </div>
                      <p className="mt-2 font-semibold text-gray-900">{alert.title}</p>
                      <p className="mt-1 text-xs text-gray-600">{alert.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'symptoms' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSymptomSubmit}
            className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5"
          >
            <h2 className="text-lg font-bold text-gray-900">Daily Symptom Entry</h2>
            <p className="mt-1 text-sm text-gray-500">
              Record today&apos;s observations for {activePatient.name}.
            </p>

            <div className="mt-5 space-y-4">
              {[
                { label: 'Memory Clarity', val: memoryClarity, set: setMemoryClarity },
                { label: 'Sleep Quality', val: sleepQuality, set: setSleepQuality },
                { label: 'Orientation & Focus', val: orientation, set: setOrientation },
                { label: 'Energy & Engagement', val: energyLevel, set: setEnergyLevel },
              ].map((field) => (
                <div key={field.label} className="rounded-xl bg-[#FAF9FF] p-3">
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>{field.label}</span>
                    <span className="font-bold text-purple-700">{field.val}/5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={field.val}
                    onChange={(e) => field.set(Number(e.target.value))}
                    className="mt-2 w-full accent-purple-700"
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Observation Notes
                </label>
                <textarea
                  rows={3}
                  value={symptomNotes}
                  onChange={(e) => setSymptomNotes(e.target.value)}
                  placeholder="Describe appetite, restlessness, sleep, or positive moments..."
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] p-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              {symptomFeedback && (
                <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
                  {symptomFeedback}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-purple-700 py-3 text-sm font-semibold text-white transition hover:bg-purple-800"
              >
                Save Symptom Observation
              </button>
            </div>
          </form>

          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">7-Day Clarity & Sleep Trend</h3>
              <div className="mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activePatient.weeklyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                    <XAxis dataKey="day" stroke="#6b7280" fontSize={12} />
                    <YAxis domain={[1, 5]} stroke="#6b7280" fontSize={12} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="memoryClarity"
                      name="Memory Clarity"
                      stroke="#7e22ce"
                      strokeWidth={2.5}
                    />
                    <Line
                      type="monotone"
                      dataKey="sleepQuality"
                      name="Sleep Quality"
                      stroke="#0ea5e9"
                      strokeWidth={2.5}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">Symptom History</h3>
              <div className="mt-4 space-y-3">
                {activePatient.symptoms.map((sym) => (
                  <div
                    key={sym.id}
                    className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-purple-800">{sym.date}</span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-medium text-gray-600">
                        Recorded by {sym.recordedBy}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-800">{sym.notes}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                      <span className="rounded-lg bg-white px-2.5 py-1">
                        Memory: <strong>{sym.memoryClarity}/5</strong>
                      </span>
                      <span className="rounded-lg bg-white px-2.5 py-1">
                        Sleep: <strong>{sym.sleepQuality}/5</strong>
                      </span>
                      <span className="rounded-lg bg-white px-2.5 py-1">
                        Orientation: <strong>{sym.orientation}/5</strong>
                      </span>
                      <span className="rounded-lg bg-white px-2.5 py-1">
                        Energy: <strong>{sym.energyLevel}/5</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reminders' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Reminders */}
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Reminders & Care Cues</h2>
            <p className="mt-1 text-sm text-gray-500">
              Schedule gentle reminders for hydration, routines, and appointments.
            </p>

            <form onSubmit={handleAddReminder} className="mt-4 space-y-3 rounded-2xl bg-[#FAF9FF] p-4">
              <input
                type="text"
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                placeholder="Reminder title (e.g. Evening tea & puzzle)"
                className="w-full rounded-xl border border-purple-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-purple-600"
              />
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={remTime}
                  onChange={(e) => setRemTime(e.target.value)}
                  aria-label="Reminder time"
                  className="w-32 rounded-xl border border-purple-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-600"
                />
                <select
                  value={remCategory}
                  onChange={(e) =>
                    setRemCategory(e.target.value as ReminderItem['category'])
                  }
                  aria-label="Reminder category"
                  className="flex-1 rounded-xl border border-purple-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-600"
                >
                  <option value="Routine">Routine</option>
                  <option value="Medication">Medication</option>
                  <option value="Hydration">Hydration</option>
                  <option value="Appointment">Appointment</option>
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
                >
                  Add Reminder
                </button>
              </div>
            </form>

            <div className="mt-5 space-y-3">
              {activePatient.reminders.map((rem) => (
                <button
                  key={rem.id}
                  type="button"
                  onClick={() => toggleReminder(activePatient.id, rem.id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                    rem.completed
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-purple-100 bg-[#FAF9FF] hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {rem.completed ? (
                      <CheckCircle2 className="shrink-0 text-emerald-600" size={20} />
                    ) : (
                      <Circle className="shrink-0 text-purple-400" size={20} />
                    )}
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          rem.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                        }`}
                      >
                        {rem.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {rem.time} · {rem.category}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Caregiver Notes + Doctor Report */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <FileText className="text-purple-700" size={19} />
                <h2 className="text-lg font-bold text-gray-900">Caregiver Notes</h2>
              </div>

              <form onSubmit={handleAddNote} className="mt-4 space-y-3">
                <div className="flex gap-2">
                  <select
                    value={noteCategory}
                    onChange={(e) =>
                      setNoteCategory(e.target.value as CaregiverNote['category'])
                    }
                    aria-label="Note category"
                    className="rounded-xl border border-purple-200 bg-[#FAF9FF] px-3 py-2 text-sm outline-none focus:border-purple-600"
                  >
                    <option value="Observation">Observation</option>
                    <option value="Routine">Routine</option>
                    <option value="Follow-up">Follow-up</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write a quick note for family or shift handoff..."
                  className="w-full rounded-xl border border-purple-200 bg-[#FAF9FF] p-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
                >
                  Save Note
                </button>
              </form>

              <div className="mt-5 space-y-3">
                {activePatient.caregiverNotes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="font-semibold text-purple-700">{note.category}</span>
                      <span>
                        {note.date} · {note.time}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-gray-800">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSendReport}
              className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-gray-900">Share Update with Doctor</h3>
              <p className="mt-1 text-xs text-gray-500">
                Submits a summary card directly to the Doctor Dashboard&apos;s Caregiver Reports tab.
              </p>

              <div className="mt-4 space-y-3">
                <textarea
                  rows={2}
                  value={reportSummary}
                  onChange={(e) => setReportSummary(e.target.value)}
                  placeholder="Daily summary (e.g. Steady appetite, completed afternoon walk)..."
                  className="w-full rounded-xl border border-purple-200 bg-[#FAF9FF] p-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />
                <input
                  type="text"
                  value={reportHighlights}
                  onChange={(e) => setReportHighlights(e.target.value)}
                  placeholder="Key highlight or question for next visit"
                  className="w-full rounded-xl border border-purple-200 bg-[#FAF9FF] px-3.5 py-2.5 text-sm outline-none focus:border-purple-600 focus:bg-white"
                />

                {reportSentMsg && (
                  <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                    {reportSentMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Send size={15} />
                  Send Caregiver Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'engagement' && (
        <div className="space-y-6">
          {/* Assign Daily Task */}
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Assign Daily Task or Exercise — {activePatient.name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Tasks assigned here appear immediately in the patient&apos;s Daily Tasks &amp;
              Yoga tab and sync to MongoDB.
            </p>

            <form
              onSubmit={handleAssignTask}
              className="mt-4 grid gap-2.5 rounded-2xl bg-[#FAF9FF] p-4 sm:grid-cols-12"
            >
              <input
                type="text"
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                placeholder="Example: 10-min On-Chair Yoga or Afternoon Pattern Game"
                className="rounded-xl border border-purple-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-purple-600 sm:col-span-5"
              />
              <select
                value={assignCategory}
                onChange={(e) =>
                  setAssignCategory(e.target.value as DailyTaskCategory)
                }
                aria-label="Task category"
                className="rounded-xl border border-purple-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-600 sm:col-span-3"
              >
                <option value="Chair Yoga">Chair Yoga</option>
                <option value="Brain Exercise">Brain Exercise</option>
                <option value="Physical">Physical</option>
                <option value="Cognitive">Cognitive</option>
                <option value="Diet">Diet</option>
                <option value="Social">Social</option>
                <option value="Routine">Routine</option>
              </select>
              <input
                type="text"
                value={assignTime}
                onChange={(e) => setAssignTime(e.target.value)}
                aria-label="Schedule time"
                className="rounded-xl border border-purple-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-600 sm:col-span-2"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 sm:col-span-2"
              >
                <Plus size={16} />
                Assign
              </button>
            </form>

            {assignFeedback && (
              <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                {assignFeedback}
              </p>
            )}

            <div className="mt-5 space-y-2.5">
              {(activePatient.dailyTasks ?? []).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleDailyTask(activePatient.id, task.id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                    task.completed
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-purple-100 bg-[#FAF9FF] hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {task.completed ? (
                      <CheckCircle2 size={19} className="shrink-0 text-emerald-600" />
                    ) : (
                      <Circle size={19} className="shrink-0 text-purple-400" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          task.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {task.category} · {task.scheduleTime} · {task.dueDate}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      task.completed
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {task.completed ? 'Completed' : 'Assigned'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Mood Records + Activity History */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Smile className="text-purple-700" size={20} />
                <h3 className="text-lg font-bold text-gray-900">Patient Mood Records</h3>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Recent mood and emotional wellbeing check-ins with timestamps.
              </p>

              <div className="mt-4 space-y-3">
                {activePatient.moods.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-full bg-purple-100 px-2.5 py-0.5 font-semibold text-purple-800">
                        {m.mood}
                      </span>
                      <span className="text-gray-500">
                        {m.date} · {m.time}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-gray-800">{m.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Gamepad2 className="text-purple-700" size={20} />
                <h3 className="text-lg font-bold text-gray-900">
                  Brain Games, Chair Yoga & Exercise History
                </h3>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Persistent engagement log across games, exercises, diet, and breathing.
              </p>

              <div className="mt-4 space-y-3">
                {(activePatient.activityLogs ?? []).length === 0 ? (
                  <p className="rounded-xl bg-[#FAF9FF] p-4 text-sm text-gray-500">
                    No activity logs recorded yet for {activePatient.name}.
                  </p>
                ) : (
                  (activePatient.activityLogs ?? []).map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                          {log.type.replace('_', ' ')}
                        </span>
                        <span className="text-gray-500">
                          {log.date} · {log.time}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-gray-900">
                        {log.title}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-600">{log.detail}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'qa' && <BehaviourTeachingPanel />}

      {activeTab === 'alerts' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Patient Progress Snapshot</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-[#FAF9FF] p-4">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Medications Completed</span>
                  <span className="text-purple-700">
                    {medsDone}/{activePatient.medications.length}
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-purple-100">
                  <div
                    className="h-full rounded-full bg-purple-700 transition-all"
                    style={{
                      width: `${
                        activePatient.medications.length > 0
                          ? (medsDone / activePatient.medications.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF9FF] p-4">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Daily Activities Completed</span>
                  <span className="text-emerald-700">
                    {actsDone}/{activePatient.activities.length}
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{
                      width: `${
                        activePatient.activities.length > 0
                          ? (actsDone / activePatient.activities.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Care Attention Alerts</h2>
            <p className="mt-1 text-sm text-gray-500">
              Non-diagnostic reminders generated from recent check-ins and missed cues.
            </p>

            <div className="mt-4 space-y-3">
              {patientAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-100 bg-[#FAF9FF] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <RiskBadge level={alert.level} />
                      <span className="text-xs text-gray-500">{alert.timestamp}</span>
                    </div>
                    <p className="mt-2 font-semibold text-gray-900">{alert.title}</p>
                    <p className="mt-1 text-sm text-gray-600">{alert.description}</p>
                  </div>

                  {alert.acknowledged ? (
                    <span className="rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
                      Acknowledged
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
