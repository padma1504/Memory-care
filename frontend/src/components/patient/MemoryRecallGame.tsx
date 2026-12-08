import { useState } from 'react'
import { CheckCircle2, Eye, RotateCcw, Sparkles } from 'lucide-react'

interface RecallItem {
  id: string
  label: string
  emoji: string
}

const ALL_ITEMS: RecallItem[] = [
  { id: 'tea', label: 'Teacup', emoji: '🍵' },
  { id: 'rose', label: 'Garden Rose', emoji: '🌹' },
  { id: 'book', label: 'Storybook', emoji: '📖' },
  { id: 'hat', label: 'Sunhat', emoji: '👒' },
  { id: 'key', label: 'House Key', emoji: '🔑' },
  { id: 'music', label: 'Piano Notes', emoji: '🎵' },
  { id: 'apple', label: 'Red Apple', emoji: '🍎' },
  { id: 'clock', label: 'Wall Clock', emoji: '🕰️' },
  { id: 'bird', label: 'Songbird', emoji: '🐦' },
  { id: 'umbrella', label: 'Umbrella', emoji: '☂️' },
]

function pickRandomTargets(count: number): RecallItem[] {
  const copy = [...ALL_ITEMS]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy.slice(0, count)
}

interface MemoryRecallGameProps {
  onGameComplete: (gameName: string, score: number, moves: number) => void
}

export function MemoryRecallGame({ onGameComplete }: MemoryRecallGameProps) {
  const [targets, setTargets] = useState<RecallItem[]>(() => pickRandomTargets(4))
  const [phase, setPhase] = useState<'study' | 'recall' | 'result'>('study')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [lastScore, setLastScore] = useState(0)

  const handleStartNew = () => {
    setTargets(pickRandomTargets(4))
    setPhase('study')
    setSelectedIds([])
    setLastScore(0)
  }

  const toggleSelect = (id: string) => {
    if (phase !== 'recall') return
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleCheckRecall = () => {
    const targetSet = new Set(targets.map((t) => t.id))
    const correctPicks = selectedIds.filter((id) => targetSet.has(id)).length
    const extraWrongPicks = selectedIds.filter((id) => !targetSet.has(id)).length
    const rawScore = Math.max(
      40,
      Math.round(((correctPicks - extraWrongPicks * 0.5) / targets.length) * 100),
    )
    const boundedScore = Math.min(100, rawScore)
    setLastScore(boundedScore)
    setPhase('result')
    onGameComplete('Memory Recall', boundedScore, selectedIds.length || 1)
  }

  return (
    <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Everyday Memory Recall</h3>
          <p className="text-sm text-gray-500">
            Look closely at the 4 items below, then recall which ones you saw.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartNew}
          className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-100"
        >
          <RotateCcw size={15} />
          New Items
        </button>
      </div>

      {phase === 'study' && (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl bg-[#FAF9FF] p-5">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-purple-700">
              <Eye size={15} />
              Step 1: Remember these 4 items
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {targets.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col items-center rounded-2xl border border-purple-200 bg-white p-4 shadow-xs"
                >
                  <span className="text-3xl">{item.emoji}</span>
                  <span className="mt-2 text-sm font-semibold text-gray-800">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhase('recall')}
            className="rounded-xl bg-purple-700 px-6 py-3 text-sm font-semibold text-white hover:bg-purple-800"
          >
            I&apos;m Ready to Recall
          </button>
        </div>
      )}

      {phase === 'recall' && (
        <div className="mt-6 space-y-5">
          <p className="text-sm font-semibold text-gray-800">
            Step 2: Tap the 4 items you studied ({selectedIds.length} selected)
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ALL_ITEMS.map((item) => {
              const chosen = selectedIds.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleSelect(item.id)}
                  className={`flex flex-col items-center rounded-2xl border p-4 transition ${
                    chosen
                      ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-xs'
                      : 'border-purple-100 bg-[#FAF9FF] text-gray-700 hover:border-purple-300'
                  }`}
                >
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="mt-1.5 text-xs font-semibold">{item.label}</span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleCheckRecall}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-6 py-3 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50"
          >
            <CheckCircle2 size={16} />
            Check Recall
          </button>
        </div>
      )}

      {phase === 'result' && (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-2 text-emerald-900">
              <Sparkles size={20} />
              <h4 className="text-lg font-bold">Recall Score: {lastScore}%</h4>
            </div>
            <p className="mt-1 text-xs text-emerald-800">
              Your Memory Recall session has been saved to your activity log.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {targets.map((t) => {
                const remembered = selectedIds.includes(t.id)
                return (
                  <span
                    key={t.id}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      remembered
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-gray-700'
                    }`}
                  >
                    {t.emoji} {t.label} {remembered ? '✓' : '(missed)'}
                  </span>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartNew}
            className="rounded-xl bg-purple-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-purple-800"
          >
            Try Another Round
          </button>
        </div>
      )}
    </div>
  )
}
