import { useState } from 'react'
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react'

interface PatternRound {
  id: string
  prompt: string
  sequence: string[]
  options: string[]
  answer: string
  explanation: string
}

const PATTERN_ROUNDS: PatternRound[] = [
  {
    id: 'pat-1',
    prompt: 'What comes next in this color & shape rhythm?',
    sequence: ['🟣', '🔵', '🟣', '🔵', '🟣'],
    options: ['🟣', '🔵', '🟢', '🟡'],
    answer: '🔵',
    explanation: 'The sequence alternates purple circle, blue circle.',
  },
  {
    id: 'pat-2',
    prompt: 'Find the missing next number in the gentle step pattern:',
    sequence: ['2', '4', '6', '8', '10'],
    options: ['11', '12', '14', '15'],
    answer: '12',
    explanation: 'Each step adds 2.',
  },
  {
    id: 'pat-3',
    prompt: 'Complete the nature pattern:',
    sequence: ['🌻', '🌻', '🌿', '🌻', '🌻'],
    options: ['🌻', '🌿', '🌸', '🍃'],
    answer: '🌿',
    explanation: 'Two sunflowers followed by one green leaf.',
  },
  {
    id: 'pat-4',
    prompt: 'What number continues this growing pattern?',
    sequence: ['5', '10', '15', '20'],
    options: ['22', '24', '25', '30'],
    answer: '25',
    explanation: 'Count up by 5 each step.',
  },
  {
    id: 'pat-5',
    prompt: 'Finish the repeating morning-to-night cycle:',
    sequence: ['☀️', '⛅', '🌙', '☀️', '⛅'],
    options: ['☀️', '⛅', '🌙', '⭐'],
    answer: '🌙',
    explanation: 'Sun, clouds, moon repeats in order.',
  },
]

interface PatternGameProps {
  onGameComplete: (gameName: string, score: number, moves: number) => void
}

export function PatternGame({ onGameComplete }: PatternGameProps) {
  const [roundIdx, setRoundIdx] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)

  const round = PATTERN_ROUNDS[roundIdx]

  const handleChoose = (option: string) => {
    if (selected || finished) return
    setSelected(option)
    const isCorrect = option === round.answer
    if (isCorrect) {
      setCorrectCount((prev) => prev + 1)
    }
  }

  const handleNext = () => {
    const nextIdx = roundIdx + 1
    if (nextIdx >= PATTERN_ROUNDS.length) {
      setFinished(true)
      const score = Math.round((correctCount / PATTERN_ROUNDS.length) * 100)
      onGameComplete('Pattern Recognition', score, PATTERN_ROUNDS.length)
      return
    }
    setRoundIdx(nextIdx)
    setSelected(null)
  }

  const handleRestart = () => {
    setRoundIdx(0)
    setSelected(null)
    setCorrectCount(0)
    setFinished(false)
  }

  return (
    <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Pattern Recognition</h3>
          <p className="text-sm text-gray-500">
            Spot the repeating sequence and select the item that comes next.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-100"
        >
          <RotateCcw size={15} />
          Restart
        </button>
      </div>

      {finished ? (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <Sparkles size={28} className="mx-auto text-emerald-600" />
          <h4 className="mt-2 text-xl font-bold text-emerald-900">
            Pattern Session Complete!
          </h4>
          <p className="mt-1 text-sm text-emerald-800">
            You answered <strong>{correctCount}</strong> out of{' '}
            <strong>{PATTERN_ROUNDS.length}</strong> patterns accurately. Score saved!
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Play Again
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
            <span>
              Round {roundIdx + 1} of {PATTERN_ROUNDS.length}
            </span>
            <span className="text-purple-700">Correct: {correctCount}</span>
          </div>

          <div className="rounded-2xl bg-[#FAF9FF] p-5">
            <p className="text-sm font-semibold text-gray-800">{round.prompt}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {round.sequence.map((item, idx) => (
                <div
                  key={idx}
                  className="flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-200 bg-white text-2xl font-bold text-purple-900 shadow-xs"
                >
                  {item}
                </div>
              ))}
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-dashed border-purple-400 bg-purple-50 text-xl font-bold text-purple-700">
                {selected ? selected : '?'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {round.options.map((opt) => {
              const isChosen = selected === opt
              const isAnswer = opt === round.answer
              let style =
                'border-purple-200 bg-white text-gray-900 hover:border-purple-400 hover:bg-purple-50'
              if (selected) {
                if (isAnswer) {
                  style = 'border-emerald-300 bg-emerald-50 text-emerald-900'
                } else if (isChosen) {
                  style = 'border-amber-300 bg-amber-50 text-amber-900'
                } else {
                  style = 'border-gray-200 bg-gray-50 text-gray-400'
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`rounded-2xl border py-4 text-2xl font-bold transition ${style}`}
                >
                  {opt}
                </button>
              )
            })}
          </div>

          {selected && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-100 bg-[#FAF9FF] p-4">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <CheckCircle2
                  size={18}
                  className={
                    selected === round.answer ? 'text-emerald-600' : 'text-amber-600'
                  }
                />
                <span>
                  <strong>
                    {selected === round.answer ? 'Nice job!' : `Answer: ${round.answer}.`}
                  </strong>{' '}
                  {round.explanation}
                </span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
              >
                {roundIdx + 1 === PATTERN_ROUNDS.length ? 'Finish Session' : 'Next Pattern'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
