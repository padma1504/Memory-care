import { useEffect, useState } from 'react'
import { CheckCircle2, ChevronRight, Pause, Play, RotateCcw, Sparkles } from 'lucide-react'
import { CHAIR_YOGA_STEPS } from '../../data/wellnessContent'

interface ChairYogaExerciseProps {
  onCompleteSession: (durationMinutes: number) => void
}

export function ChairYogaExercise({ onCompleteSession }: ChairYogaExerciseProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(CHAIR_YOGA_STEPS[0].durationSeconds)
  const [running, setRunning] = useState(false)
  const [completedBanner, setCompletedBanner] = useState(false)

  const currentStep = CHAIR_YOGA_STEPS[stepIndex]

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [running])

  const selectStep = (idx: number) => {
    setRunning(false)
    setStepIndex(idx)
    setSecondsLeft(CHAIR_YOGA_STEPS[idx].durationSeconds)
  }

  const handleNextStep = () => {
    if (stepIndex + 1 < CHAIR_YOGA_STEPS.length) {
      selectStep(stepIndex + 1)
    } else {
      handleFinishSession()
    }
  }

  const handleFinishSession = () => {
    setRunning(false)
    setCompletedBanner(true)
    onCompleteSession(5)
    setTimeout(() => setCompletedBanner(false), 5000)
  }

  return (
    <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-sm font-semibold text-emerald-900">
            <Sparkles size={15} />
            Seated Exercise
          </span>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            Gentle On-Chair Yoga
          </h3>
          <p className="mt-1 text-base text-slate-600">
            Sit comfortably in a sturdy chair. Follow each step at your own pace.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFinishSession}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-base font-bold text-white shadow-sm hover:bg-emerald-800"
        >
          <CheckCircle2 size={20} />
          I Finished Chair Yoga
        </button>
      </div>

      {completedBanner && (
        <div
          role="status"
          className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-base font-bold text-emerald-900"
        >
          <CheckCircle2 size={22} className="shrink-0 text-emerald-700" />
          Well done! Your Chair Yoga session is saved for today.
        </div>
      )}

      {/* Step Selector */}
      <div className="mt-5 flex flex-wrap gap-2.5">
        {CHAIR_YOGA_STEPS.map((step, idx) => (
          <button
            key={step.id}
            type="button"
            onClick={() => selectStep(idx)}
            className={`min-h-[44px] rounded-2xl px-4 py-2 text-sm font-bold transition ${
              idx === stepIndex
                ? 'bg-sky-700 text-white shadow-xs'
                : 'border border-sky-200 bg-[#F4F9FC] text-slate-800 hover:bg-sky-50'
            }`}
          >
            Step {idx + 1}
          </button>
        ))}
      </div>

      {/* Active Step Card */}
      <div className="mt-5 rounded-3xl border border-sky-200 bg-[#F4F9FC] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-sky-800">
              Step {stepIndex + 1} of {CHAIR_YOGA_STEPS.length}
            </p>
            <h4 className="mt-1 text-xl font-bold text-slate-900">{currentStep.title}</h4>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-2xl border border-sky-200 bg-white px-4 py-2.5 font-mono text-xl font-bold text-sky-900">
              00:{String(secondsLeft).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setRunning((prev) => !prev)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-700 px-5 py-2.5 text-base font-bold text-white hover:bg-sky-800"
            >
              {running ? <Pause size={18} /> : <Play size={18} />}
              {running ? 'Pause' : 'Start Timer'}
            </button>
            <button
              type="button"
              onClick={() => selectStep(stepIndex)}
              aria-label="Reset step timer"
              className="min-h-[48px] rounded-2xl border border-sky-200 bg-white px-3.5 py-2.5 text-sky-800 hover:bg-sky-50"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        <p className="mt-4 text-lg leading-relaxed text-slate-800">
          {currentStep.instructions}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-emerald-800">
            Why this helps: {currentStep.benefit}
          </p>
          <button
            type="button"
            onClick={handleNextStep}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-900 hover:bg-sky-50"
          >
            {stepIndex + 1 < CHAIR_YOGA_STEPS.length ? 'Next Step' : 'Finish Routine'}
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  )
}
