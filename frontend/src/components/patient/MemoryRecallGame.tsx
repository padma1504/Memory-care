import { useState } from 'react'
import { CheckCircle2, Eye, Info, RotateCcw, Sparkles } from 'lucide-react'

interface RecallItem {
  id: string
  label: string
  emoji: string
}

const ALL_ITEMS: RecallItem[] = [
  { id: 'tea', label: 'Teacup', emoji: '🍵' },
  { id: 'rose', label: 'Rose', emoji: '🌹' },
  { id: 'book', label: 'Book', emoji: '📖' },
  { id: 'hat', label: 'Sunhat', emoji: '👒' },
  { id: 'key', label: 'Key', emoji: '🔑' },
  { id: 'music', label: 'Music', emoji: '🎵' },
  { id: 'apple', label: 'Apple', emoji: '🍎' },
  { id: 'clock', label: 'Clock', emoji: '🕰️' },
  { id: 'bird', label: 'Bird', emoji: '🐦' },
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
    <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Everyday Memory Recall</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            <Info size={16} className="shrink-0 text-sky-700" />
            How to play: Look at the 4 pictures first, then tap "I'm Ready" and pick the same
            4 pictures.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartNew}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-900 hover:bg-sky-100"
        >
          <RotateCcw size={16} />
          New Items
        </button>
      </div>

      {phase === 'study' && (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border border-sky-100 bg-[#F4F9FC] p-5">
            <p className="flex items-center gap-2 text-base font-bold text-sky-900">
              <Eye size={18} />
              Step 1: Take your time to remember these 4 items
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {targets.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col items-center rounded-2xl border border-sky-200 bg-white p-5 shadow-xs"
                >
                  <span className="text-4xl">{item.emoji}</span>
                  <span className="mt-2.5 text-base font-bold text-slate-900">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhase('recall')}
            className="min-h-[48px] rounded-2xl bg-sky-700 px-6 py-3.5 text-base font-bold text-white hover:bg-sky-800"
          >
            I&apos;m Ready to Pick
          </button>
        </div>
      )}

      {phase === 'recall' && (
        <div className="mt-6 space-y-5">
          <p className="text-base font-bold text-slate-900">
            Step 2: Tap the 4 items you saw ({selectedIds.length} picked)
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ALL_ITEMS.map((item) => {
              const chosen = selectedIds.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleSelect(item.id)}
                  className={`flex min-h-[92px] flex-col items-center justify-center rounded-2xl border-2 p-4 transition ${
                    chosen
                      ? 'border-sky-700 bg-sky-50 text-sky-950 shadow-xs'
                      : 'border-sky-100 bg-[#F4F9FC] text-slate-800 hover:border-sky-300'
                  }`}
                >
                  <span className="text-3xl">{item.emoji}</span>
                  <span className="mt-2 text-sm font-bold">{item.label}</span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleCheckRecall}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-emerald-700 px-6 py-3.5 text-base font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <CheckCircle2 size={18} />
            Check My Answers
          </button>
        </div>
      )}

      {phase === 'result' && (
        <div className="mt-6 space-y-4">
          <div
            role="status"
            className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5"
          >
            <div className="flex items-center gap-2 text-emerald-950">
              <Sparkles size={22} className="text-emerald-700" />
              <h4 className="text-xl font-bold">Well Done! Score: {lastScore}%</h4>
            </div>
            <p className="mt-1 text-sm text-emerald-900">
              Your Memory Recall game has been saved for today.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {targets.map((t) => {
                const remembered = selectedIds.includes(t.id)
                return (
                  <span
                    key={t.id}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${
                      remembered
                        ? 'bg-emerald-700 text-white'
                        : 'border border-emerald-200 bg-white text-slate-800'
                    }`}
                  >
                    {t.emoji} {t.label} {remembered ? '✓' : ''}
                  </span>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartNew}
            className="min-h-[48px] rounded-2xl bg-sky-700 px-6 py-3 text-base font-bold text-white hover:bg-sky-800"
          >
            Play Another Round
          </button>
        </div>
      )}
    </div>
  )
}
