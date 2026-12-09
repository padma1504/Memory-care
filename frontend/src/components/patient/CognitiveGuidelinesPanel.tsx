import { useState } from 'react'
import { BookOpen, CheckCircle2, Circle, Lightbulb, Sparkles } from 'lucide-react'
import { COGNITIVE_GUIDELINES } from '../../data/wellnessContent'

interface CognitiveGuidelinesPanelProps {
  onNavigateTab?: (tabId: string) => void
}

export function CognitiveGuidelinesPanel({
  onNavigateTab,
}: CognitiveGuidelinesPanelProps) {
  const [selectedPillar, setSelectedPillar] = useState<string>('All')
  const [checkedTips, setCheckedTips] = useState<Record<string, boolean>>({})
  const [successMsg, setSuccessMsg] = useState('')

  const pillars = ['All', ...COGNITIVE_GUIDELINES.map((g) => g.pillar)]
  const visibleGuidelines =
    selectedPillar === 'All'
      ? COGNITIVE_GUIDELINES
      : COGNITIVE_GUIDELINES.filter((g) => g.pillar === selectedPillar)

  const toggleTip = (tipKey: string) => {
    const nextValue = !checkedTips[tipKey]
    setCheckedTips((prev) => ({ ...prev, [tipKey]: nextValue }))
    if (nextValue) {
      setSuccessMsg('Great job! You completed a daily brain-health tip.')
      setTimeout(() => setSuccessMsg(''), 3500)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-sky-200 bg-gradient-to-r from-sky-50 via-white to-emerald-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3.5 py-1.5 text-sm font-semibold text-sky-900">
              <BookOpen size={16} />
              Cognitive Guidelines
            </span>
            <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              Simple Tips for a Healthy Mind
            </h2>
            <p className="mt-2 text-base text-slate-700">
              Read one tip at a time and tap any box below when you finish it today.
            </p>
          </div>

          {onNavigateTab && (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('games')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-700 px-5 py-3 text-base font-bold text-white shadow-sm hover:bg-sky-800"
              >
                <Sparkles size={18} />
                Play Brain Games
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('routine')}
                className="min-h-[48px] rounded-2xl border-2 border-sky-300 bg-white px-5 py-3 text-base font-bold text-sky-900 hover:bg-sky-50"
              >
                Open Chair Yoga
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5">
          {pillars.map((pillar) => (
            <button
              key={pillar}
              type="button"
              onClick={() => setSelectedPillar(pillar)}
              className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-bold transition ${
                selectedPillar === pillar
                  ? 'bg-sky-700 text-white shadow-xs'
                  : 'border border-sky-200 bg-white text-slate-800 hover:bg-sky-50'
              }`}
            >
              {pillar}
            </button>
          ))}
        </div>
      </div>

      {successMsg && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-base font-bold text-emerald-900"
        >
          <CheckCircle2 size={22} className="shrink-0 text-emerald-700" />
          {successMsg}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {visibleGuidelines.map((guide) => (
          <div
            key={guide.id}
            className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-sm font-semibold text-emerald-800">
              <Lightbulb size={15} />
              {guide.pillar}
            </span>
            <h3 className="mt-3 text-xl font-bold text-slate-900">{guide.title}</h3>
            <p className="mt-2 text-base leading-relaxed text-slate-700">{guide.summary}</p>

            <div className="mt-5 space-y-3">
              <p className="text-sm font-bold text-slate-600">
                Tap a step to mark it done:
              </p>
              {guide.dailyTips.map((tip, idx) => {
                const key = `${guide.id}-${idx}`
                const done = Boolean(checkedTips[key])
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleTip(key)}
                    className={`flex min-h-[54px] w-full items-start gap-3 rounded-2xl border p-4 text-left text-base transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                        : 'border-sky-100 bg-[#F4F9FC] text-slate-800 hover:border-sky-300'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-emerald-700" />
                    ) : (
                      <Circle size={22} className="mt-0.5 shrink-0 text-sky-600" />
                    )}
                    <span className={done ? 'line-through opacity-80' : ''}>{tip}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
