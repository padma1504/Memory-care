import { useState } from 'react'
import { Brain, Grid3X3, Layers, Puzzle, Sparkles } from 'lucide-react'
import type { GameScore } from '../../types/memoryCare'
import { MemoryMatchGame } from './MemoryMatchGame'
import { MemoryRecallGame } from './MemoryRecallGame'
import { PatternGame } from './PatternGame'
import { SudokuGame } from './SudokuGame'

type GameId = 'match' | 'sudoku' | 'pattern' | 'recall'

interface BrainGamesHubProps {
  recentScores: GameScore[]
  onRecordScore: (gameName: string, score: number, moves: number) => void
}

const GAMES: { id: GameId; label: string; subtitle: string; icon: typeof Brain }[] = [
  { id: 'match', label: 'Matching Game', subtitle: 'Calming symbol pairs', icon: Layers },
  { id: 'sudoku', label: 'Sudoku', subtitle: '4×4 & 6×6 number logic', icon: Grid3X3 },
  { id: 'pattern', label: 'Pattern Recognition', subtitle: 'Sequence & visual logic', icon: Puzzle },
  { id: 'recall', label: 'Memory Recall', subtitle: 'Short-term item recall', icon: Brain },
]

export function BrainGamesHub({ recentScores, onRecordScore }: BrainGamesHubProps) {
  const [activeGame, setActiveGame] = useState<GameId>('match')

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
              <Sparkles size={13} />
              Interactive Cognitive Training
            </span>
            <h2 className="mt-2 text-2xl font-bold text-gray-900">Brain Games Hub</h2>
            <p className="text-sm text-gray-500">
              Choose any interactive game below. Completed sessions are saved to your
              activity history for you and your care team.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GAMES.map((game) => {
            const Icon = game.icon
            const active = activeGame === game.id
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => setActiveGame(game.id)}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-purple-600 bg-purple-700 text-white shadow-sm'
                    : 'border-purple-100 bg-[#FAF9FF] text-gray-800 hover:border-purple-300'
                }`}
              >
                <div
                  className={`rounded-xl p-2 ${
                    active ? 'bg-white/15 text-white' : 'bg-purple-100 text-purple-700'
                  }`}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold">{game.label}</p>
                  <p className={`text-xs ${active ? 'text-purple-100' : 'text-gray-500'}`}>
                    {game.subtitle}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {activeGame === 'match' && (
        <MemoryMatchGame
          recentScores={recentScores}
          onGameComplete={(score, moves) =>
            onRecordScore('Memory Card Match', score, moves)
          }
        />
      )}

      {activeGame === 'sudoku' && <SudokuGame onGameComplete={onRecordScore} />}
      {activeGame === 'pattern' && <PatternGame onGameComplete={onRecordScore} />}
      {activeGame === 'recall' && <MemoryRecallGame onGameComplete={onRecordScore} />}

      {activeGame !== 'match' && recentScores.length > 0 && (
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
          <h3 className="text-base font-bold text-gray-900">Recent Brain Game Scores</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentScores.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-purple-100 bg-[#FAF9FF] px-4 py-3"
              >
                <div>
                  <p className="text-xs font-bold text-gray-900">{item.gameName}</p>
                  <p className="text-[11px] text-gray-500">
                    {item.date} · {item.moves} moves
                  </p>
                </div>
                <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-bold text-purple-800">
                  {item.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
