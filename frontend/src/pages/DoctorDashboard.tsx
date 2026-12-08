import { useState } from 'react'
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Gamepad2,
  LayoutDashboard,
  Search,
  ShieldAlert,
  Smile,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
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
import { useMemoryCare } from '../context/useMemoryCare'
import type { AttentionLevel } from '../types/memoryCare'

export function DoctorDashboard() {
  const { state, activePatient, selectPatient, acknowledgeAlert } = useMemoryCare()
  const [activeTab, setActiveTab] = useState('overview')
  const [searchQuery, setSearchQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState<'All' | AttentionLevel>('All')

  const unacknowledgedAlerts = state.alerts.filter((a) => !a.acknowledged)
  const highAttentionCount = state.patients.filter(
    (p) => p.attentionLevel === 'High',
  ).length
  const avgWellness = Math.round(
    state.patients.reduce((acc, p) => acc + p.wellnessScore, 0) /
      Math.max(1, state.patients.length),
  )

  const filteredPatients = state.patients.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.primaryCaregiver.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLevel =
      levelFilter === 'All' || p.attentionLevel === levelFilter
    return matchesSearch && matchesLevel
  })

  const patientComparisonData = state.patients.map((p) => ({
    name: p.name.split(' ')[0],
    wellnessScore: p.wellnessScore,
    adherence:
      p.weeklyTrends[p.weeklyTrends.length - 1]?.adherencePct ?? 80,
  }))

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Clinical Overview', icon: LayoutDashboard },
    { id: 'patients', label: 'Patient List & History', icon: Users },
    { id: 'trends', label: 'Wellness Trends & Risk', icon: TrendingUp },
    { id: 'reports', label: 'Caregiver Reports', icon: ClipboardCheck },
    {
      id: 'alerts',
      label: 'Attention Alerts',
      icon: AlertCircle,
      badge: unacknowledgedAlerts.length,
    },
  ]

  const inspectPatient = (patientId: string, targetTab: string) => {
    selectPatient(patientId)
    setActiveTab(targetTab)
  }

  return (
    <DashboardLayout
      role="Doctor"
      title="Doctor Review & Monitoring"
      subtitle="Longitudinal wellness observations, caregiver reports, and attention indicators (non-diagnostic)."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerRight={
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-gray-500 sm:inline">Active Patient:</span>
          <select
            aria-label="Select patient"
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
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Monitored Patients"
              value={state.patients.length}
              subtitle="Active care plans"
              icon={Users}
              tone="purple"
            />
            <StatCard
              title="Average Wellness Index"
              value={`${avgWellness}%`}
              subtitle="Across all active patients"
              icon={Activity}
              tone="emerald"
            />
            <StatCard
              title="High Attention Indicators"
              value={highAttentionCount}
              subtitle="Recommended for follow-up"
              icon={ShieldAlert}
              tone={highAttentionCount > 0 ? 'rose' : 'emerald'}
            />
            <StatCard
              title="Open Alerts"
              value={unacknowledgedAlerts.length}
              subtitle={`${state.caregiverReports.length} caregiver reports logged`}
              icon={AlertCircle}
              tone="amber"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-7">
              <h2 className="text-lg font-bold text-gray-900">
                Patient Wellness & Adherence Comparison
              </h2>
              <p className="text-sm text-gray-500">
                Current wellness score vs. daily routine adherence (%)
              </p>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={patientComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="#6b7280" fontSize={12} />
                    <Tooltip />
                    <Bar
                      dataKey="wellnessScore"
                      name="Wellness Score"
                      fill="#7e22ce"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="adherence"
                      name="Adherence (%)"
                      fill="#0ea5e9"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Priority Attention Queue</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('alerts')}
                  className="text-xs font-semibold text-purple-700 hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {state.alerts.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-gray-900">
                        {alert.patientName}
                      </span>
                      <RiskBadge level={alert.level} />
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-purple-800">
                      {alert.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-600">{alert.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => inspectPatient(alert.patientId, 'patients')}
                        className="text-xs font-semibold text-purple-700 hover:underline"
                      >
                        Inspect Patient History →
                      </button>
                      {!alert.acknowledged && (
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="rounded-lg bg-purple-700 px-3 py-1 text-xs font-semibold text-white hover:bg-purple-800"
                        >
                          Acknowledge
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'patients' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Patient Directory</h2>
                <p className="text-sm text-gray-500">
                  Select any patient to inspect symptom history and daily trends.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search patient or caregiver..."
                    className="rounded-xl border border-purple-200 bg-[#FAF9FF] py-2 pl-9 pr-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
                  />
                </div>

                <select
                  aria-label="Filter by attention level"
                  value={levelFilter}
                  onChange={(e) =>
                    setLevelFilter(e.target.value as 'All' | AttentionLevel)
                  }
                  className="rounded-xl border border-purple-200 bg-[#FAF9FF] px-3 py-2 text-sm outline-none focus:border-purple-600"
                >
                  <option value="All">All Levels</option>
                  <option value="High">High Attention</option>
                  <option value="Moderate">Moderate Attention</option>
                  <option value="Low">Low Attention</option>
                </select>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-purple-100 text-xs uppercase text-gray-500">
                    <th className="py-3 pr-4">Patient</th>
                    <th className="py-3 pr-4">Primary Caregiver</th>
                    <th className="py-3 pr-4">Wellness Score</th>
                    <th className="py-3 pr-4">Attention Level</th>
                    <th className="py-3 pr-4">Last Check-In</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50">
                  {filteredPatients.map((p) => {
                    const isSelected = p.id === activePatient.id
                    return (
                      <tr
                        key={p.id}
                        className={isSelected ? 'bg-purple-50/60' : 'hover:bg-[#FAF9FF]'}
                      >
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-gray-900">{p.name}</p>
                          <p className="text-xs text-gray-500">
                            Age {p.age} · {p.stageLabel}
                          </p>
                        </td>
                        <td className="py-3.5 pr-4 text-gray-700">{p.primaryCaregiver}</td>
                        <td className="py-3.5 pr-4 font-bold text-purple-800">
                          {p.wellnessScore}%
                        </td>
                        <td className="py-3.5 pr-4">
                          <RiskBadge level={p.attentionLevel} />
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-gray-500">{p.lastCheckIn}</td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => selectPatient(p.id)}
                            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                              isSelected
                                ? 'bg-purple-700 text-white'
                                : 'border border-purple-200 bg-white text-purple-700 hover:bg-purple-50'
                            }`}
                          >
                            {isSelected ? 'Viewing' : 'Select'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected Patient Symptom History */}
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Symptom History — {activePatient.name}
                </h3>
                <p className="text-sm text-gray-500">
                  Combined patient & caregiver wellness logs (non-diagnostic observation history)
                </p>
              </div>
              <RiskBadge level={activePatient.attentionLevel} />
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {activePatient.symptoms.map((sym) => (
                <div
                  key={sym.id}
                  className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-4"
                >
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-bold text-purple-800">{sym.date}</span>
                    <span>By {sym.recordedBy}</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-800">{sym.notes}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                    <span className="rounded-md bg-white px-2.5 py-1">
                      Clarity: <strong>{sym.memoryClarity}/5</strong>
                    </span>
                    <span className="rounded-md bg-white px-2.5 py-1">
                      Sleep: <strong>{sym.sleepQuality}/5</strong>
                    </span>
                    <span className="rounded-md bg-white px-2.5 py-1">
                      Orientation: <strong>{sym.orientation}/5</strong>
                    </span>
                    <span className="rounded-md bg-white px-2.5 py-1">
                      Energy: <strong>{sym.energyLevel}/5</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Patient Mood Records & Activity Engagement */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Smile className="text-purple-700" size={20} />
                <h3 className="text-lg font-bold text-gray-900">
                  Mood Check-In History — {activePatient.name}
                </h3>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Timestamped emotional wellbeing check-ins recorded by patient.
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
                  Brain Games, Chair Yoga &amp; Task Engagement
                </h3>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Completed brain games, seated exercises, and daily task activity.
              </p>
              <div className="mt-4 space-y-3">
                {(activePatient.activityLogs ?? []).length === 0 ? (
                  <p className="rounded-xl bg-[#FAF9FF] p-4 text-sm text-gray-500">
                    No activity logs recorded yet for this patient.
                  </p>
                ) : (
                  (activePatient.activityLogs ?? []).map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs">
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

      {activeTab === 'trends' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                7-Day Wellness Index — {activePatient.name}
              </h2>
              <p className="text-sm text-gray-500">Composite daily wellness indicator (0–100)</p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activePatient.weeklyTrends}>
                    <defs>
                      <linearGradient id="doctorWellnessFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7e22ce" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#7e22ce" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                    <XAxis dataKey="day" stroke="#6b7280" fontSize={12} />
                    <YAxis domain={[40, 100]} stroke="#6b7280" fontSize={12} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="wellnessScore"
                      name="Wellness Score"
                      stroke="#7e22ce"
                      strokeWidth={2.5}
                      fill="url(#doctorWellnessFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                Cognitive Clarity & Sleep Pattern
              </h2>
              <p className="text-sm text-gray-500">1–5 daily observation scale</p>
              <div className="mt-4 h-64 w-full">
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
                      stroke="#0284c7"
                      strokeWidth={2.5}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900">
              Attention-Level Monitoring (Non-Diagnostic)
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Indicates which patients may benefit from an extra caregiver check-in or routine review.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {state.patients.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-purple-100 bg-[#FAF9FF] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-gray-900">{p.name}</p>
                    <RiskBadge level={p.attentionLevel} />
                  </div>
                  <p className="mt-2 text-xs text-gray-600">
                    Wellness Score: <strong>{p.wellnessScore}%</strong> · Caregiver:{' '}
                    {p.primaryCaregiver}
                  </p>
                  <button
                    type="button"
                    onClick={() => inspectPatient(p.id, 'patients')}
                    className="mt-3 text-xs font-semibold text-purple-700 hover:underline"
                  >
                    Open Symptom Logs →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Caregiver Reports</h2>
          <p className="mt-1 text-sm text-gray-500">
            Daily summaries submitted by family and care partners.
          </p>

          <div className="mt-5 space-y-4">
            {state.caregiverReports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-2xl border border-purple-100 bg-[#FAF9FF] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      {rep.patientName}{' '}
                      <span className="text-xs font-normal text-gray-500">
                        · Reported by {rep.caregiverName} on {rep.date}
                      </span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
                      Adherence: {rep.adherenceRate}%
                    </span>
                    <RiskBadge level={rep.attentionLevel} />
                  </div>
                </div>
                <p className="mt-3 text-sm text-gray-800">{rep.summary}</p>
                <p className="mt-2 text-xs text-gray-600">
                  <strong>Highlights:</strong> {rep.highlights}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Alerts for Patients Requiring Attention
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Wellness observation alerts requiring review or caregiver coordination.
          </p>

          <div className="mt-5 space-y-3">
            {state.alerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
                  alert.acknowledged
                    ? 'border-gray-200 bg-gray-50 opacity-80'
                    : 'border-purple-100 bg-[#FAF9FF]'
                }`}
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-bold text-gray-900">{alert.patientName}</span>
                    <RiskBadge level={alert.level} />
                    <span className="text-xs text-gray-500">{alert.timestamp}</span>
                  </div>
                  <p className="mt-2 font-semibold text-purple-800">{alert.title}</p>
                  <p className="mt-1 text-sm text-gray-600">{alert.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => inspectPatient(alert.patientId, 'patients')}
                    className="rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50"
                  >
                    View Patient
                  </button>
                  {alert.acknowledged ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 size={14} />
                      Reviewed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
                    >
                      Mark Reviewed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
