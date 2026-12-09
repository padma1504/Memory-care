import { useState } from 'react'
import { CheckCircle2, Eraser, Info, Lightbulb, RotateCcw, Sparkles } from 'lucide-react'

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
      setFeedback('Well done! You solved the puzzle and your score is saved.')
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
      setFeedback('Every number is right! Great job!')
    } else if (wrong === 0) {
      setFeedback('Looking good so far—no mistakes found!')
    } else {
      setFeedback(`${wrong} square(s) need a different number. Tap Hint anytime.`)
    }
  }

  const numbers = Array.from({ length: preset.size }, (_, i) => i + 1)

  return (
    <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Gentle Sudoku ({preset.size}×{preset.size})
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            <Info size={16} className="shrink-0 text-sky-700" />
            How to play: Tap an empty square, then tap a number (1 to {preset.size}) so each
            row and column has every number once.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => loadPreset(idx)}
              className={`min-h-[42px] rounded-2xl px-4 py-2 text-sm font-bold transition ${
                idx === presetIdx
                  ? 'bg-sky-700 text-white'
                  : 'border border-sky-200 bg-[#F4F9FC] text-sky-900 hover:bg-sky-50'
              }`}
            >
              {p.size}×{p.size} #{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 lg:flex-row lg:items-start">
        <div
          className="grid gap-1.5 rounded-2xl border-2 border-sky-300 bg-sky-100 p-2.5"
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
                  className={`flex h-13 w-13 items-center justify-center rounded-xl text-xl font-bold transition sm:h-15 sm:w-15 ${
                    boxRight ? 'mr-1.5' : ''
                  } ${boxBottom ? 'mb-1.5' : ''} ${
                    isSelected
                      ? 'bg-sky-700 text-white ring-2 ring-sky-300'
                      : isClue
                        ? 'bg-sky-50 text-sky-950'
                        : val !== 0
                          ? 'bg-white text-emerald-800 hover:bg-sky-50'
                          : 'bg-white text-slate-400 hover:bg-sky-50'
                  }`}
                >
                  {val === 0 ? '' : val}
                </button>
              )
            }),
          )}
        </div>

        <div className="w-full max-w-sm space-y-4">
          <div className="rounded-2xl border border-sky-100 bg-[#F4F9FC] p-5">
            <p className="text-sm font-bold text-slate-800">
              1. Tap a blank square &nbsp;→&nbsp; 2. Tap a number:
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {numbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handlePlaceNumber(num)}
                  className="min-h-[52px] rounded-2xl border border-sky-200 bg-white py-3 text-xl font-bold text-sky-900 transition hover:bg-sky-50"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handlePlaceNumber(0)}
                className="inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border border-sky-200 bg-white py-3 text-sm font-bold text-slate-700 hover:bg-sky-50"
              >
                <Eraser size={17} />
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCheckProgress}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-800"
            >
              <CheckCircle2 size={17} />
              Check
            </button>
            <button
              type="button"
              onClick={handleHint}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-2.5 text-sm font-bold text-sky-900 hover:bg-sky-100"
            >
              <Lightbulb size={17} />
              Give Hint
            </button>
            <button
              type="button"
              onClick={() => loadPreset(presetIdx)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-sky-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-sky-50"
            >
              <RotateCcw size={17} />
              Start Over
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-bold ${
                solved
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-sky-200 bg-sky-50 text-sky-900'
              }`}
            >
              {solved && <Sparkles size={18} className="shrink-0 text-emerald-700" />}
              {feedback}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
