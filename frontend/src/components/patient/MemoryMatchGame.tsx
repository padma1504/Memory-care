import { useState } from 'react'
import {
  Coffee,
  Flower2,
  Heart,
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
        }, 750)
      }
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Memory Card Match</h3>
            <p className="text-sm text-gray-500">
              Tap two cards to find all 6 calming symbol pairs at your own pace.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-700 transition hover:bg-purple-100"
          >
            <RotateCcw size={16} />
            New Game
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-[#FAF9FF] px-3.5 py-1.5 font-medium text-gray-700">
            Pairs Matched: <strong className="text-purple-700">{matchedPairs}/6</strong>
          </span>
          <span className="rounded-full bg-[#FAF9FF] px-3.5 py-1.5 font-medium text-gray-700">
            Moves: <strong className="text-purple-700">{moves}</strong>
          </span>
        </div>

        {completed && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            <Sparkles size={20} className="shrink-0" />
            <div>
              <p className="font-semibold">Well done! You matched all pairs.</p>
              <p className="text-xs">
                Finished in {moves} moves — your score has been saved to your activity log.
              </p>
            </div>
          </div>
        )}

        <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon
            const isFaceUp = card.flipped || card.matched
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(card.uid)}
                className={`flex h-24 flex-col items-center justify-center rounded-2xl border text-sm font-semibold transition sm:h-28 ${
                  card.matched
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : isFaceUp
                      ? 'border-purple-300 bg-purple-50 text-purple-800 shadow-sm'
                      : 'border-purple-100 bg-[#FAF9FF] text-purple-300 hover:border-purple-300 hover:bg-purple-50/70'
                }`}
              >
                {isFaceUp ? (
                  <>
                    <Icon size={28} />
                    <span className="mt-1.5 text-xs">{card.label}</span>
                  </>
                ) : (
                  <span className="text-xl font-bold text-purple-300">?</span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900">Recent Game Scores</h3>
        <p className="mt-1 text-xs text-gray-500">
          Saved automatically to your browser so you can track gentle brain exercise.
        </p>

        <div className="mt-4 space-y-3">
          {recentScores.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-purple-100 bg-[#FAF9FF] px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-gray-800">{item.gameName}</p>
                <p className="text-xs text-gray-500">
                  {item.date} · {item.moves} moves
                </p>
              </div>
              <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
                {item.score} pts
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
