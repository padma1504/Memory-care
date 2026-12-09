import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, HeartHandshake, Pause, Play, ShieldCheck, Smile, Wind } from 'lucide-react'
import { useMemoryCare } from '../../context/useMemoryCare'
import { SUPPORT_RESOURCES } from '../../data/wellnessContent'
import type { MoodType } from '../../types/memoryCare'

const MOOD_OPTIONS: { label: MoodType; emoji: string; tone: string }[] = [
  { label: 'Happy', emoji: '😊', tone: 'border-emerald-300 bg-emerald-50 text-emerald-950' },
  { label: 'Calm', emoji: '😌', tone: 'border-sky-300 bg-sky-50 text-sky-950' },
  { label: 'Tired', emoji: '😴', tone: 'border-slate-300 bg-slate-100 text-slate-900' },
  { label: 'Anxious', emoji: '😟', tone: 'border-amber-300 bg-amber-50 text-amber-950' },
  { label: 'Overwhelmed', emoji: '😣', tone: 'border-rose-300 bg-rose-50 text-rose-950' },
]

const BREATH_PHASES = ['Breathe In Slowly', 'Hold Gently', 'Breathe Out Slowly'] as const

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
    setSavedBanner(`Thank you! Your "${selectedMood}" mood check-in is saved.`)
    setTimeout(() => setSavedBanner(''), 4000)
  }

  const handleCompleteBreathing = () => {
    setBreathingActive(false)
    logActivityEvent(activePatient.id, {
      type: 'breathing',
      title: '4-4-4 Calm Breathing Exercise',
      detail: 'Completed guided relaxation breathing session',
      durationMinutes: 3,
    })
    setSavedBanner('Well done! Your calm breathing session is saved.')
    setTimeout(() => setSavedBanner(''), 4000)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-sky-100 bg-gradient-to-r from-sky-50 via-white to-emerald-50 p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3.5 py-1 text-sm font-semibold text-sky-900">
          <HeartHandshake size={16} />
          Mood &amp; Calm Support
        </span>
        <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
          How Are You Feeling Today?
        </h2>
        <p className="mt-2 max-w-2xl text-base text-slate-700">
          Share how you feel, try a slow breathing pause, or read gentle ways to feel more
          at ease.
        </p>
      </div>

      {savedBanner && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-base font-bold text-emerald-900"
        >
          <CheckCircle2 size={22} className="shrink-0 text-emerald-700" />
          {savedBanner}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Mood & Emotional Check-in */}
        <form
          onSubmit={handleSubmitMood}
          className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7 lg:col-span-6"
        >
          <div className="flex items-center gap-2">
            <Smile className="text-sky-700" size={22} />
            <h3 className="text-xl font-bold text-slate-900">Tap How You Feel</h3>
          </div>
          <p className="mt-1 text-base text-slate-600">
            Your family and doctor can see this to help support you.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {MOOD_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSelectedMood(opt.label)}
                className={`flex min-h-[76px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-3 text-base font-bold transition ${
                  selectedMood === opt.label
                    ? opt.tone
                    : 'border-sky-100 bg-[#F4F9FC] text-slate-800 hover:border-sky-300'
                }`}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <span className="mt-1">{opt.label}</span>
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
            placeholder="Optional note (for example: Enjoyed tea on the porch)..."
            className="mt-4 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] p-3.5 text-base outline-none focus:border-sky-600 focus:bg-white"
          />

          <button
            type="submit"
            className="mt-4 min-h-[48px] w-full rounded-2xl bg-sky-700 py-3.5 text-base font-bold text-white hover:bg-sky-800"
          >
            Save My Mood
          </button>
        </form>

        {/* Guided Breathing Exercise */}
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7 lg:col-span-6">
          <div className="flex items-center gap-2">
            <Wind className="text-emerald-700" size={22} />
            <h3 className="text-xl font-bold text-slate-900">Calm Breathing Exercise</h3>
          </div>
          <p className="mt-1 text-base text-slate-600">
            How it works: Tap <strong>Start Breathing</strong> and follow the circle slowly.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-sky-100 bg-[#F4F9FC] p-6 text-center">
            <div
              className={`flex h-40 w-40 flex-col items-center justify-center rounded-full border-4 transition-all duration-700 ${
                breathingActive
                  ? 'scale-105 border-emerald-400 bg-emerald-50 text-emerald-950'
                  : 'border-sky-300 bg-white text-sky-900'
              }`}
            >
              <span className="text-3xl font-bold">{secondsInPhase}s</span>
              <span className="mt-1 px-3 text-sm font-bold">
                {BREATH_PHASES[phaseIdx]}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setBreathingActive((prev) => !prev)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-700 px-5 py-3 text-base font-bold text-white hover:bg-sky-800"
              >
                {breathingActive ? <Pause size={18} /> : <Play size={18} />}
                {breathingActive ? 'Pause' : 'Start Breathing'}
              </button>
              <button
                type="button"
                onClick={handleCompleteBreathing}
                className="min-h-[48px] rounded-2xl border-2 border-emerald-600 bg-emerald-50 px-5 py-3 text-base font-bold text-emerald-900 hover:bg-emerald-100"
              >
                I Finished
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Support Resources + Recent Mood History */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-3xl border border-sky-100 bg-white p-6 shadow-sm lg:col-span-7">
          <h3 className="text-xl font-bold text-slate-900">Helpful Support Ideas</h3>
          {SUPPORT_RESOURCES.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl border border-sky-100 bg-[#F4F9FC] p-4"
            >
              <h4 className="text-base font-bold text-slate-900">{res.title}</h4>
              <p className="mt-1 text-base text-slate-700">{res.description}</p>
              <p className="mt-2 text-sm font-bold text-sky-800">{res.actionTip}</p>
            </div>
          ))}
          <p className="flex items-center gap-2 pt-1 text-sm text-slate-600">
            <ShieldCheck size={16} className="text-sky-700" />
            For daily comfort and support — always reach out to your caregiver or doctor if
            you need extra help.
          </p>
        </div>

        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm lg:col-span-5">
          <h3 className="text-xl font-bold text-slate-900">Your Recent Moods</h3>
          <div className="mt-4 space-y-3">
            {activePatient.moods.slice(0, 5).map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-sky-100 bg-[#F4F9FC] p-4"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="rounded-full bg-sky-100 px-3 py-0.5 font-bold text-sky-900">
                    {m.mood}
                  </span>
                  <span className="text-slate-600">
                    {m.date} · {m.time}
                  </span>
                </div>
                <p className="mt-2 text-base text-slate-800">{m.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
