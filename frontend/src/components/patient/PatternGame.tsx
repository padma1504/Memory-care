import { useState } from 'react'
import { CheckCircle2, Info, RotateCcw, Sparkles } from 'lucide-react'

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
    prompt: 'Which picture comes next?',
    sequence: ['🔵', '🟢', '🔵', '🟢', '🔵'],
    options: ['🔵', '🟢', '🟡', '🟣'],
    answer: '🟢',
    explanation: 'The pattern goes blue, green, blue, green.',
  },
  {
    id: 'pat-2',
    prompt: 'Which number comes next?',
    sequence: ['2', '4', '6', '8', '10'],
    options: ['11', '12', '14', '15'],
    answer: '12',
    explanation: 'Each number goes up by 2.',
  },
  {
    id: 'pat-3',
    prompt: 'Complete the garden pattern:',
    sequence: ['🌻', '🌻', '🌿', '🌻', '🌻'],
    options: ['🌻', '🌿', '🌸', '🍃'],
    answer: '🌿',
    explanation: 'Two sunflowers followed by one green leaf.',
  },
  {
    id: 'pat-4',
    prompt: 'Which number comes next?',
    sequence: ['5', '10', '15', '20'],
    options: ['22', '24', '25', '30'],
    answer: '25',
    explanation: 'Count up by 5 each step.',
  },
  {
    id: 'pat-5',
    prompt: 'Finish the morning-to-night pattern:',
    sequence: ['☀️', '⛅', '🌙', '☀️', '⛅'],
    options: ['☀️', '⛅', '🌙', '⭐'],
    answer: '🌙',
    explanation: 'Sun, cloud, moon repeats in order.',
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
    if (option === round.answer) {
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
    <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Pattern Recognition</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            <Info size={16} className="shrink-0 text-sky-700" />
            How to play: Look at the order of items, then tap the one that belongs in the
            question box.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-900 hover:bg-sky-100"
        >
          <RotateCcw size={16} />
          Start Over
        </button>
      </div>

      {finished ? (
        <div
          role="status"
          className="mt-6 rounded-3xl border border-emerald-300 bg-emerald-50 p-6 text-center"
        >
          <Sparkles size={32} className="mx-auto text-emerald-700" />
          <h4 className="mt-2 text-2xl font-bold text-emerald-950">
            Great Job! All 5 Rounds Done
          </h4>
          <p className="mt-1 text-base text-emerald-900">
            You got <strong>{correctCount}</strong> out of{' '}
            <strong>{PATTERN_ROUNDS.length}</strong> right. Your score is saved!
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="mt-5 min-h-[48px] rounded-2xl bg-emerald-700 px-6 py-3 text-base font-bold text-white hover:bg-emerald-800"
          >
            Play Again
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="flex items-center justify-between text-sm font-bold text-slate-600">
            <span>
              Question {roundIdx + 1} of {PATTERN_ROUNDS.length}
            </span>
            <span className="text-emerald-800">Right Answers: {correctCount}</span>
          </div>

          <div className="rounded-2xl border border-sky-100 bg-[#F4F9FC] p-5">
            <p className="text-lg font-bold text-slate-900">{round.prompt}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {round.sequence.map((item, idx) => (
                <div
                  key={idx}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-200 bg-white text-3xl font-bold text-slate-900 shadow-xs"
                >
                  {item}
                </div>
              ))}
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-sky-500 bg-sky-50 text-2xl font-bold text-sky-900">
                {selected ? selected : '?'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {round.options.map((opt) => {
              const isChosen = selected === opt
              const isAnswer = opt === round.answer
              let style =
                'border-sky-200 bg-white text-slate-900 hover:border-sky-400 hover:bg-sky-50'
              if (selected) {
                if (isAnswer) {
                  style = 'border-emerald-400 bg-emerald-50 text-emerald-950'
                } else if (isChosen) {
                  style = 'border-amber-300 bg-amber-50 text-amber-950'
                } else {
                  style = 'border-slate-200 bg-slate-50 text-slate-400'
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`min-h-[68px] rounded-2xl border-2 py-4 text-3xl font-bold transition ${style}`}
                >
                  {opt}
                </button>
              )
            })}
          </div>

          {selected && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-200 bg-[#F4F9FC] p-4">
              <div className="flex items-center gap-2.5 text-base text-slate-800">
                <CheckCircle2
                  size={22}
                  className={
                    selected === round.answer ? 'text-emerald-700' : 'text-amber-600'
                  }
                />
                <span>
                  <strong>
                    {selected === round.answer ? 'Nice job!' : `The answer is ${round.answer}.`}
                  </strong>{' '}
                  {round.explanation}
                </span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[46px] rounded-2xl bg-sky-700 px-5 py-2.5 text-base font-bold text-white hover:bg-sky-800"
              >
                {roundIdx + 1 === PATTERN_ROUNDS.length ? 'Finish Game' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
