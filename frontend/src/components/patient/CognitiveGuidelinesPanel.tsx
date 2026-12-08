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

  const pillars = ['All', ...COGNITIVE_GUIDELINES.map((g) => g.pillar)]
  const visibleGuidelines =
    selectedPillar === 'All'
      ? COGNITIVE_GUIDELINES
      : COGNITIVE_GUIDELINES.filter((g) => g.pillar === selectedPillar)

  const toggleTip = (tipKey: string) => {
    setCheckedTips((prev) => ({ ...prev, [tipKey]: !prev[tipKey] }))
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-100 bg-gradient-to-r from-purple-50 via-white to-blue-50 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
              <BookOpen size={14} />
              Cognitive Health Education
            </span>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              Daily Cognitive Guidelines
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Practical, gentle habits designed to support attention, routine orientation,
              and everyday brain wellness.
            </p>
          </div>

          {onNavigateTab && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('games')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-800"
              >
                <Sparkles size={14} />
                Try Brain Games
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('routine')}
                className="rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-xs font-semibold text-purple-700 hover:bg-purple-50"
              >
                Open Chair Yoga & Tasks
              </button>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {pillars.map((pillar) => (
            <button
              key={pillar}
              type="button"
              onClick={() => setSelectedPillar(pillar)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedPillar === pillar
                  ? 'bg-purple-700 text-white'
                  : 'border border-purple-200 bg-white text-gray-700 hover:bg-purple-50'
              }`}
            >
              {pillar}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {visibleGuidelines.map((guide) => (
          <div
            key={guide.id}
            className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
              <Lightbulb size={13} />
              {guide.pillar}
            </span>
            <h3 className="mt-3 text-lg font-bold text-gray-900">{guide.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{guide.summary}</p>

            <div className="mt-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                Actionable Daily Steps (tap to check off)
              </p>
              {guide.dailyTips.map((tip, idx) => {
                const key = `${guide.id}-${idx}`
                const done = Boolean(checkedTips[key])
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleTip(key)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition ${
                      done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-purple-100 bg-[#FAF9FF] text-gray-700 hover:border-purple-300'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle size={18} className="mt-0.5 shrink-0 text-purple-400" />
                    )}
                    <span className={done ? 'line-through opacity-75' : ''}>{tip}</span>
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
