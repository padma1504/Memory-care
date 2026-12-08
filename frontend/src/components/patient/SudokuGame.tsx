import { useState } from 'react'
import { CheckCircle2, Eraser, Lightbulb, RotateCcw, Sparkles } from 'lucide-react'

interface SudokuPreset {
  size: 4 | 6
  boxRows: number
  boxCols: number
  puzzle: number[][]
  solution: number[][]
}

const PRESETS: SudokuPreset[] = [
  {
    size: 4,
    boxRows: 2,
    boxCols: 2,
    puzzle: [
      [1, 0, 0, 4],
      [0, 4, 1, 0],
      [0, 1, 4, 0],
      [4, 0, 0, 1],
    ],
    solution: [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
      [4, 3, 2, 1],
    ],
  },
  {
    size: 4,
    boxRows: 2,
    boxCols: 2,
    puzzle: [
      [0, 2, 4, 0],
      [4, 0, 0, 2],
      [2, 0, 0, 4],
      [0, 4, 2, 0],
    ],
    solution: [
      [1, 2, 4, 3],
      [4, 3, 1, 2],
      [2, 1, 3, 4],
      [3, 4, 2, 1],
    ],
  },
  {
    size: 6,
    boxRows: 2,
    boxCols: 3,
    puzzle: [
      [1, 0, 3, 0, 5, 0],
      [0, 5, 0, 1, 0, 3],
      [2, 0, 1, 0, 6, 0],
      [0, 6, 0, 2, 0, 1],
      [3, 0, 2, 0, 4, 0],
      [0, 4, 0, 3, 0, 2],
    ],
    solution: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 1, 5, 6, 4],
      [5, 6, 4, 2, 3, 1],
      [3, 1, 2, 6, 4, 5],
      [6, 4, 5, 3, 1, 2],
    ],
  },
]

interface SudokuGameProps {
  onGameComplete: (gameName: string, score: number, moves: number) => void
}

function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row])
}

export function SudokuGame({ onGameComplete }: SudokuGameProps) {
  const [presetIdx, setPresetIdx] = useState(0)
  const preset = PRESETS[presetIdx]

  const [board, setBoard] = useState<number[][]>(() => cloneGrid(preset.puzzle))
  const [selected, setSelected] = useState<[number, number] | null>(null)
  const [moves, setMoves] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [solved, setSolved] = useState(false)

  const loadPreset = (idx: number) => {
    const next = PRESETS[idx]
    setPresetIdx(idx)
    setBoard(cloneGrid(next.puzzle))
    setSelected(null)
    setMoves(0)
    setHintsUsed(0)
    setFeedback('')
    setSolved(false)
  }

  const checkSolved = (nextBoard: number[][]) => {
    for (let r = 0; r < preset.size; r++) {
      for (let c = 0; c < preset.size; c++) {
        if (nextBoard[r][c] !== preset.solution[r][c]) return false
      }
    }
    return true
  }

  const handlePlaceNumber = (val: number) => {
    if (!selected || solved) return
    const [r, c] = selected
    if (preset.puzzle[r][c] !== 0) return

    const nextBoard = cloneGrid(board)
    nextBoard[r][c] = val
    const nextMoves = moves + 1
    setBoard(nextBoard)
    setMoves(nextMoves)
    setFeedback('')

    if (checkSolved(nextBoard)) {
      setSolved(true)
      const score = Math.max(65, 100 - hintsUsed * 5)
      setFeedback('Puzzle solved! Your score has been saved.')
      onGameComplete(`Sudoku (${preset.size}x${preset.size})`, score, nextMoves)
    }
  }

  const handleHint = () => {
    if (solved) return
    for (let r = 0; r < preset.size; r++) {
      for (let c = 0; c < preset.size; c++) {
        if (board[r][c] !== preset.solution[r][c]) {
          const nextBoard = cloneGrid(board)
          nextBoard[r][c] = preset.solution[r][c]
          setBoard(nextBoard)
          setSelected([r, c])
          setHintsUsed((prev) => prev + 1)
          setFeedback(`Hint placed at row ${r + 1}, column ${c + 1}.`)
          if (checkSolved(nextBoard)) {
            setSolved(true)
            const score = Math.max(60, 100 - (hintsUsed + 1) * 5)
            onGameComplete(`Sudoku (${preset.size}x${preset.size})`, score, moves + 1)
          }
          return
        }
      }
    }
  }

  const handleCheckProgress = () => {
    let filled = 0
    let wrong = 0
    for (let r = 0; r < preset.size; r++) {
      for (let c = 0; c < preset.size; c++) {
        if (board[r][c] !== 0) {
          filled++
          if (board[r][c] !== preset.solution[r][c]) wrong++
        }
      }
    }
    if (wrong === 0 && filled === preset.size * preset.size) {
      setSolved(true)
      setFeedback('Every number is correct!')
    } else if (wrong === 0) {
      setFeedback('Looking great so far—no mistakes found!')
    } else {
      setFeedback(`${wrong} cell(s) do not match yet. Take your time or tap Hint.`)
    }
  }

  const numbers = Array.from({ length: preset.size }, (_, i) => i + 1)

  return (
    <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            Gentle Sudoku ({preset.size}×{preset.size})
          </h3>
          <p className="text-sm text-gray-500">
            Fill every row, column, and box with numbers 1–{preset.size} without repeating.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => loadPreset(idx)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                idx === presetIdx
                  ? 'bg-purple-700 text-white'
                  : 'border border-purple-200 bg-[#FAF9FF] text-purple-700 hover:bg-purple-50'
              }`}
            >
              {p.size}×{p.size} #{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 lg:flex-row lg:items-start">
        {/* Grid */}
        <div
          className="grid gap-1 rounded-2xl border-2 border-purple-300 bg-purple-100 p-2"
          style={{
            gridTemplateColumns: `repeat(${preset.size}, minmax(0, 1fr))`,
          }}
        >
          {board.map((row, r) =>
            row.map((val, c) => {
              const isClue = preset.puzzle[r][c] !== 0
              const isSelected = selected?.[0] === r && selected?.[1] === c
              const boxRight = (c + 1) % preset.boxCols === 0 && c + 1 < preset.size
              const boxBottom = (r + 1) % preset.boxRows === 0 && r + 1 < preset.size
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => setSelected([r, c])}
                  className={`flex h-12 w-12 items-center justify-center rounded-lg text-lg font-bold transition sm:h-14 sm:w-14 ${
                    boxRight ? 'mr-1.5' : ''
                  } ${boxBottom ? 'mb-1.5' : ''} ${
                    isSelected
                      ? 'bg-purple-700 text-white ring-2 ring-purple-300'
                      : isClue
                        ? 'bg-purple-50 text-purple-900'
                        : val !== 0
                          ? 'bg-white text-indigo-700 hover:bg-purple-50'
                          : 'bg-white text-gray-400 hover:bg-purple-50'
                  }`}
                >
                  {val === 0 ? '' : val}
                </button>
              )
            }),
          )}
        </div>

        {/* Controls */}
        <div className="w-full max-w-sm space-y-4">
          <div className="rounded-2xl bg-[#FAF9FF] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Tap a cell, then choose a number
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {numbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handlePlaceNumber(num)}
                  className="rounded-xl border border-purple-200 bg-white py-3 text-base font-bold text-purple-800 transition hover:bg-purple-50"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handlePlaceNumber(0)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-purple-200 bg-white py-3 text-xs font-semibold text-gray-600 hover:bg-purple-50"
              >
                <Eraser size={15} />
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCheckProgress}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-800"
            >
              <CheckCircle2 size={15} />
              Check
            </button>
            <button
              type="button"
              onClick={handleHint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2.5 text-xs font-semibold text-purple-700 hover:bg-purple-100"
            >
              <Lightbulb size={15} />
              Hint
            </button>
            <button
              type="button"
              onClick={() => loadPreset(presetIdx)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-purple-50"
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-xl p-3 text-xs font-semibold ${
                solved
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border border-purple-200 bg-purple-50 text-purple-800'
              }`}
            >
              {solved && <Sparkles size={16} />}
              {feedback}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
