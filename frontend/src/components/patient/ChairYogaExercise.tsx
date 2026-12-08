import { useEffect, useState } from 'react'
import { CheckCircle2, Pause, Play, RotateCcw, Sparkles } from 'lucide-react'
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

  const handleFinishSession = () => {
    setRunning(false)
    setCompletedBanner(true)
    onCompleteSession(5)
    setTimeout(() => setCompletedBanner(false), 4000)
  }

  return (
    <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles size={13} />
            Seated Brain-Health Exercise
          </span>
          <h3 className="mt-2 text-lg font-bold text-gray-900">
            Guided On-Chair Yoga Routine
          </h3>
          <p className="text-xs text-gray-500">
            Safe, gentle seated movements to boost circulation, calm breathing, and focus.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFinishSession}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <CheckCircle2 size={15} />
          Log Chair Yoga Complete
        </button>
      </div>

      {completedBanner && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          Chair Yoga session recorded in your activity history! Caregivers and doctors can see your engagement.
        </div>
      )}

      {/* Step Selector */}
      <div className="mt-4 flex flex-wrap gap-2">
        {CHAIR_YOGA_STEPS.map((step, idx) => (
          <button
            key={step.id}
            type="button"
            onClick={() => selectStep(idx)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              idx === stepIndex
                ? 'bg-purple-700 text-white'
                : 'border border-purple-100 bg-[#FAF9FF] text-gray-700 hover:border-purple-300'
            }`}
          >
            {idx + 1}. {step.title.split(' ').slice(0, 2).join(' ')}
          </button>
        ))}
      </div>

      {/* Active Step Card */}
      <div className="mt-4 rounded-2xl border border-purple-100 bg-[#FAF9FF] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-purple-700">
              Step {stepIndex + 1} of {CHAIR_YOGA_STEPS.length}
            </p>
            <h4 className="mt-1 text-base font-bold text-gray-900">{currentStep.title}</h4>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-white px-3.5 py-2 font-mono text-base font-bold text-purple-800 shadow-xs">
              00:{String(secondsLeft).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setRunning((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-xl bg-purple-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-purple-800"
            >
              {running ? <Pause size={14} /> : <Play size={14} />}
              {running ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={() => selectStep(stepIndex)}
              aria-label="Reset step timer"
              className="rounded-xl border border-purple-200 bg-white p-2 text-purple-700 hover:bg-purple-50"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-gray-700">
          {currentStep.instructions}
        </p>
        <p className="mt-2 text-xs font-medium text-emerald-700">
          Benefit: {currentStep.benefit}
        </p>
      </div>
    </div>
  )
}
