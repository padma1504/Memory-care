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
  { id: 'match', label: 'Matching Game', subtitle: 'Find picture pairs', icon: Layers },
  { id: 'sudoku', label: 'Sudoku', subtitle: 'Easy number puzzle', icon: Grid3X3 },
  { id: 'pattern', label: 'Pattern Game', subtitle: 'Pick what comes next', icon: Puzzle },
  { id: 'recall', label: 'Memory Recall', subtitle: 'Remember 4 items', icon: Brain },
]

export function BrainGamesHub({ recentScores, onRecordScore }: BrainGamesHubProps) {
  const [activeGame, setActiveGame] = useState<GameId>('match')

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3.5 py-1 text-sm font-semibold text-sky-900">
            <Sparkles size={15} />
            Brain Games
          </span>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            Choose a Fun Game to Play
          </h2>
          <p className="mt-1 text-base text-slate-600">
            Tap any game card below. Take your time—there is no rush.
          </p>
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {GAMES.map((game) => {
            const Icon = game.icon
            const active = activeGame === game.id
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => setActiveGame(game.id)}
                className={`flex min-h-[76px] items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-sky-700 bg-sky-700 text-white shadow-sm'
                    : 'border-sky-200 bg-[#F4F9FC] text-slate-900 hover:border-sky-400 hover:bg-sky-50'
                }`}
              >
                <div
                  className={`rounded-xl p-2.5 ${
                    active ? 'bg-white/20 text-white' : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  <Icon size={24} />
                </div>
                <div>
                  <p className="text-base font-bold">{game.label}</p>
                  <p className={`text-sm ${active ? 'text-sky-100' : 'text-slate-600'}`}>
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
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">Your Recent Game Scores</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentScores.slice(0, 8).map((item) => (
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
