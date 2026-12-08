import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { HeartHandshake, Pause, Play, ShieldCheck, Smile, Wind } from 'lucide-react'
import { useMemoryCare } from '../../context/useMemoryCare'
import { SUPPORT_RESOURCES } from '../../data/wellnessContent'
import type { MoodType } from '../../types/memoryCare'

const MOOD_OPTIONS: { label: MoodType; emoji: string; tone: string }[] = [
  { label: 'Happy', emoji: '😊', tone: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  { label: 'Calm', emoji: '😌', tone: 'border-purple-200 bg-purple-50 text-purple-800' },
  { label: 'Tired', emoji: '😴', tone: 'border-sky-200 bg-sky-50 text-sky-800' },
  { label: 'Anxious', emoji: '😟', tone: 'border-amber-200 bg-amber-50 text-amber-800' },
  { label: 'Overwhelmed', emoji: '😣', tone: 'border-rose-200 bg-rose-50 text-rose-800' },
]

const BREATH_PHASES = ['Breathe In Gently', 'Hold Softly', 'Breathe Out Slowly'] as const

export function EmotionalSupportPanel() {
  const { activePatient, logMood, logActivityEvent } = useMemoryCare()

  const [selectedMood, setSelectedMood] = useState<MoodType>('Calm')
  const [moodNote, setMoodNote] = useState('')
  const [savedBanner, setSavedBanner] = useState('')

  // Calm breathing exercise
  const [breathingActive, setBreathingActive] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [secondsInPhase, setSecondsInPhase] = useState(4)

  useEffect(() => {
    if (!breathingActive) return
    const interval = setInterval(() => {
      setSecondsInPhase((prev) => {
        if (prev <= 1) {
          setPhaseIdx((idx) => (idx + 1) % BREATH_PHASES.length)
          return 4
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [breathingActive])

  const handleSubmitMood = (e: FormEvent) => {
    e.preventDefault()
    logMood(activePatient.id, selectedMood, moodNote)
    setMoodNote('')
    setSavedBanner(`Mood "${selectedMood}" saved and shared with your care team.`)
    setTimeout(() => setSavedBanner(''), 3500)
  }

  const handleCompleteBreathing = () => {
    setBreathingActive(false)
    logActivityEvent(activePatient.id, {
      type: 'breathing',
      title: '4-4-4 Calm Breathing Exercise',
      detail: 'Completed guided anxiety & relaxation breathing session',
      durationMinutes: 3,
    })
    setSavedBanner('Calm breathing exercise logged to your activity history.')
    setTimeout(() => setSavedBanner(''), 3500)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-100 bg-gradient-to-r from-purple-50 via-white to-sky-50 p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
          <HeartHandshake size={14} />
          Depression & Anxiety Support
        </span>
        <h2 className="mt-3 text-2xl font-bold text-gray-900">
          Emotional Wellbeing & Calm Support
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-gray-600">
          Check in with how you are feeling today, practice a gentle breathing pause, and
          explore comforting strategies whenever stress or sadness arises.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Mood & Emotional Check-in */}
        <form
          onSubmit={handleSubmitMood}
          className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-6"
        >
          <div className="flex items-center gap-2">
            <Smile className="text-purple-700" size={20} />
            <h3 className="text-lg font-bold text-gray-900">
              Mood & Emotional Check-In
            </h3>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Saved in MongoDB with timestamp so caregivers and doctors can offer timely
            support.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {MOOD_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSelectedMood(opt.label)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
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

          <textarea
            rows={3}
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
            placeholder="Share a quick thought (e.g., Feeling calm after tea, or a little worried today)..."
            className="mt-4 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] p-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
          />

          {savedBanner && (
            <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
              {savedBanner}
            </p>
          )}

          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-purple-700 py-3 text-sm font-semibold text-white hover:bg-purple-800"
          >
            Save Mood Check-In
          </button>
        </form>

        {/* Guided Breathing Exercise */}
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center gap-2">
            <Wind className="text-sky-600" size={20} />
            <h3 className="text-lg font-bold text-gray-900">4-4-4 Calm Breathing</h3>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            A gentle 1-minute breathing rhythm to ease anxious or overwhelmed moments.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl bg-[#FAF9FF] p-6 text-center">
            <div
              className={`flex h-32 w-32 flex-col items-center justify-center rounded-full border-4 transition-all duration-700 ${
                breathingActive
                  ? 'scale-105 border-sky-400 bg-sky-50 text-sky-900'
                  : 'border-purple-200 bg-white text-purple-800'
              }`}
            >
              <span className="text-2xl font-bold">{secondsInPhase}s</span>
              <span className="mt-1 px-2 text-[11px] font-semibold">
                {BREATH_PHASES[phaseIdx]}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setBreathingActive((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                {breathingActive ? <Pause size={14} /> : <Play size={14} />}
                {breathingActive ? 'Pause Breathing' : 'Start Guided Breathing'}
              </button>
              <button
                type="button"
                onClick={handleCompleteBreathing}
                className="rounded-xl border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50"
              >
                Log Completed
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Support Resources + Recent Mood History */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-7">
          <h3 className="text-lg font-bold text-gray-900">Supportive Coping Resources</h3>
          {SUPPORT_RESOURCES.map((res) => (
            <div
              key={res.id}
              className="rounded-xl border border-purple-100 bg-[#FAF9FF] p-4"
            >
              <h4 className="font-bold text-gray-900">{res.title}</h4>
              <p className="mt-1 text-sm text-gray-600">{res.description}</p>
              <p className="mt-2 text-xs font-semibold text-purple-700">{res.actionTip}</p>
            </div>
          ))}
          <p className="flex items-center gap-1.5 pt-1 text-xs text-gray-500">
            <ShieldCheck size={14} className="text-purple-700" />
            Supportive wellness guidance only — not a substitute for clinical care.
          </p>
        </div>

        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5">
          <h3 className="text-lg font-bold text-gray-900">Recent Mood History</h3>
          <div className="mt-4 space-y-3">
            {activePatient.moods.slice(0, 6).map((m) => (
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
                <p className="mt-1.5 text-sm text-gray-700">{m.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
