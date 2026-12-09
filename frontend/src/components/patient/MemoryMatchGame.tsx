import { useState } from 'react'
import {
  Coffee,
  Flower2,
  Heart,
  Info,
  Music,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { GameScore } from '../../types/memoryCare'

interface CardItem {
  uid: number
  pairKey: string
  label: string
  icon: LucideIcon
  flipped: boolean
  matched: boolean
}

const SYMBOLS: { pairKey: string; label: string; icon: LucideIcon }[] = [
  { pairKey: 'sun', label: 'Sunshine', icon: Sun },
  { pairKey: 'flower', label: 'Garden', icon: Flower2 },
  { pairKey: 'heart', label: 'Care', icon: Heart },
  { pairKey: 'music', label: 'Music', icon: Music },
  { pairKey: 'coffee', label: 'Tea Time', icon: Coffee },
  { pairKey: 'star', label: 'Star', icon: Star },
]

function createShuffledDeck(): CardItem[] {
  const doubled = [...SYMBOLS, ...SYMBOLS].map((item, idx) => ({
    uid: idx + 1,
    pairKey: item.pairKey,
    label: item.label,
    icon: item.icon,
    flipped: false,
    matched: false,
  }))
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = doubled[i]
    doubled[i] = doubled[j]
    doubled[j] = temp
  }
  return doubled
}

interface MemoryMatchGameProps {
  recentScores: GameScore[]
  onGameComplete: (score: number, moves: number) => void
}

export function MemoryMatchGame({
  recentScores,
  onGameComplete,
}: MemoryMatchGameProps) {
  const [cards, setCards] = useState<CardItem[]>(createShuffledDeck)
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)
  const [completed, setCompleted] = useState(false)

  const matchedPairs = cards.filter((c) => c.matched).length / 2

  const handleRestart = () => {
    setCards(createShuffledDeck())
    setSelectedIds([])
    setMoves(0)
    setLocked(false)
    setCompleted(false)
  }

  const handleFlip = (uid: number) => {
    if (locked || completed) return
    const target = cards.find((c) => c.uid === uid)
    if (!target || target.flipped || target.matched) return

    const updatedCards = cards.map((c) =>
      c.uid === uid ? { ...c, flipped: true } : c,
    )
    const nextSelected = [...selectedIds, uid]
    setCards(updatedCards)
    setSelectedIds(nextSelected)

    if (nextSelected.length === 2) {
      const nextMoves = moves + 1
      setMoves(nextMoves)
      setLocked(true)

      const [firstId, secondId] = nextSelected
      const firstCard = updatedCards.find((c) => c.uid === firstId)
      const secondCard = updatedCards.find((c) => c.uid === secondId)

      if (firstCard && secondCard && firstCard.pairKey === secondCard.pairKey) {
        const matchedDeck = updatedCards.map((c) =>
          c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c,
        )
        setCards(matchedDeck)
        setSelectedIds([])
        setLocked(false)

        if (matchedDeck.every((c) => c.matched)) {
          setCompleted(true)
          const score = Math.max(60, 110 - nextMoves * 2)
          onGameComplete(score, nextMoves)
        }
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstId || c.uid === secondId
                ? { ...c, flipped: false }
                : c,
            ),
          )
          setSelectedIds([])
          setLocked(false)
        }, 900)
      }
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Memory Card Match</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
              <Info size={16} className="shrink-0 text-sky-700" />
              How to play: Tap any two cards to turn them over and match all 6 picture pairs.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-900 transition hover:bg-sky-100"
          >
            <RotateCcw size={16} />
            New Game
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-base">
          <span className="rounded-full bg-[#F4F9FC] px-4 py-1.5 font-semibold text-slate-800">
            Pairs Found: <strong className="text-sky-800">{matchedPairs} of 6</strong>
          </span>
          <span className="rounded-full bg-[#F4F9FC] px-4 py-1.5 font-semibold text-slate-800">
            Turns: <strong className="text-sky-800">{moves}</strong>
          </span>
        </div>

        {completed && (
          <div
            role="status"
            className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900"
          >
            <Sparkles size={24} className="shrink-0 text-emerald-700" />
            <div>
              <p className="text-base font-bold">Well done! You matched all 6 pairs.</p>
              <p className="text-sm">
                Finished in {moves} turns — your score is saved!
              </p>
            </div>
          </div>
        )}

        <div className="mt-5 grid grid-cols-3 gap-3.5 sm:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon
            const isFaceUp = card.flipped || card.matched
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(card.uid)}
                className={`flex h-26 flex-col items-center justify-center rounded-2xl border-2 text-base font-bold transition sm:h-28 ${
                  card.matched
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : isFaceUp
                      ? 'border-sky-400 bg-sky-50 text-sky-900 shadow-sm'
                      : 'border-sky-200 bg-[#F4F9FC] text-sky-500 hover:border-sky-400 hover:bg-sky-50'
                }`}
              >
                {isFaceUp ? (
                  <>
                    <Icon size={32} />
                    <span className="mt-1.5 text-sm">{card.label}</span>
                  </>
                ) : (
                  <span className="text-2xl font-bold text-sky-400">?</span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold text-slate-900">Your Recent Scores</h3>
        <p className="mt-1 text-sm text-slate-600">
          Saved automatically after each finished game.
        </p>

        <div className="mt-4 space-y-3">
          {recentScores.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl border border-sky-100 bg-[#F4F9FC] px-4 py-3.5"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{item.gameName}</p>
                <p className="text-xs text-slate-600">
                  {item.date} · {item.moves} moves
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-900">
                {item.score} pts
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
