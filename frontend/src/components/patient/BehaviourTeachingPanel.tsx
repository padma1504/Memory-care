import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  CheckCircle2,
  HelpCircle,
  MessageSquarePlus,
  Search,
  Send,
  ShieldAlert,
  UsersRound,
} from 'lucide-react'
import { useMemoryCare } from '../../context/useMemoryCare'
import { BEHAVIOUR_GUIDES } from '../../data/wellnessContent'
import type { GuidanceCategory } from '../../types/memoryCare'

export function BehaviourTeachingPanel() {
  const { state, session, askGuidanceQuestion, answerGuidanceQuestion } = useMemoryCare()

  const [qaSearch, setQaSearch] = useState('')
  const [questionText, setQuestionText] = useState('')
  const [questionCategory, setQuestionCategory] =
    useState<GuidanceCategory>('Communication')
  const [submittedNotice, setSubmittedNotice] = useState('')
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({})

  const questions = state.guidanceQuestions ?? []
  const canAnswer = session?.role === 'Caregiver' || session?.role === 'Doctor'

  const filteredQuestions = questions.filter((q) => {
    const term = qaSearch.toLowerCase().trim()
    if (!term) return true
    return (
      q.question.toLowerCase().includes(term) ||
      q.answer.toLowerCase().includes(term) ||
      q.category.toLowerCase().includes(term)
    )
  })

  const handleAsk = (e: FormEvent) => {
    e.preventDefault()
    if (questionText.trim().length < 5) return
    askGuidanceQuestion(questionText.trim(), questionCategory)
    setQuestionText('')
    setSubmittedNotice('Your question has been added to the Behaviour Care Q&A.')
    setTimeout(() => setSubmittedNotice(''), 3500)
  }

  const handlePostAnswer = (questionId: string) => {
    const draft = answerDrafts[questionId]?.trim()
    if (!draft) return
    answerGuidanceQuestion(questionId, draft)
    setAnswerDrafts((prev) => ({ ...prev, [questionId]: '' }))
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
              <UsersRound size={14} />
              Behaviour Teaching & Care Guidance
            </span>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              Understanding & Responding with Calm
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Learn supportive communication techniques for common memory-related
              behaviours, and browse or ask questions in the Q&A section below.
            </p>
          </div>
          <a
            href="#behaviour-qa"
            className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-800"
          >
            <HelpCircle size={15} />
            Jump to Questions & Answers
          </a>
        </div>
      </div>

      {/* Behaviour Guides Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {BEHAVIOUR_GUIDES.map((guide) => (
          <div
            key={guide.id}
            className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm"
          >
            <h3 className="text-lg font-bold text-gray-900">{guide.topic}</h3>
            <p className="mt-1 text-xs font-medium text-purple-700">{guide.situation}</p>

            <ul className="mt-4 space-y-2 text-sm text-gray-700">
              {guide.recommendedApproach.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <ShieldAlert size={16} className="mt-0.5 shrink-0 text-amber-700" />
              <div>
                <strong>Avoid saying:</strong> {guide.avoidSaying}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Q&A Section */}
      <div
        id="behaviour-qa"
        className="grid gap-6 rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="text-purple-700" size={20} />
            <h3 className="text-lg font-bold text-gray-900">Ask a Care Question (Q&A)</h3>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Submit a question about daily communication, routines, or behaviour support.
          </p>

          <form onSubmit={handleAsk} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600">Topic</label>
              <select
                value={questionCategory}
                onChange={(e) => setQuestionCategory(e.target.value as GuidanceCategory)}
                className="mt-1 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] px-3 py-2.5 text-sm outline-none focus:border-purple-600"
              >
                <option value="Communication">Communication</option>
                <option value="Repetition">Repetition</option>
                <option value="Sundowning">Sundowning</option>
                <option value="Daily Care">Daily Care</option>
                <option value="Mood & Anxiety">Mood & Anxiety</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600">
                Your Question
              </label>
              <textarea
                rows={3}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Example: What is a gentle way to encourage afternoon hydration?"
                className="mt-1 w-full rounded-xl border border-purple-200 bg-[#FAF9FF] p-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
              />
            </div>

            {submittedNotice && (
              <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                {submittedNotice}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
            >
              <Send size={15} />
              Submit Question
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-gray-900">
              Community & Care Team Q&A ({filteredQuestions.length})
            </h3>
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={qaSearch}
                onChange={(e) => setQaSearch(e.target.value)}
                placeholder="Search Q&A..."
                className="rounded-xl border border-purple-200 bg-[#FAF9FF] py-2 pl-8 pr-3 text-xs outline-none focus:border-purple-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {filteredQuestions.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-purple-100 bg-[#FAF9FF] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-purple-100 px-2.5 py-0.5 font-semibold text-purple-800">
                    {item.category}
                  </span>
                  <span className="text-gray-500">
                    Asked by {item.askedBy} ({item.askedByRole})
                  </span>
                </div>
                <p className="mt-2 font-semibold text-gray-900">{item.question}</p>

                {item.isAnswered && item.answer ? (
                  <div className="mt-2.5 rounded-xl bg-white p-3 text-sm text-gray-700">
                    <p>{item.answer}</p>
                    <p className="mt-1.5 text-xs font-semibold text-emerald-700">
                      Answered by {item.answeredBy || 'Care Team'}
                    </p>
                  </div>
                ) : (
                  <div className="mt-2.5">
                    <p className="text-xs italic text-amber-700">
                      Awaiting response from Caregiver or Doctor.
                    </p>
                    {canAnswer && (
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          value={answerDrafts[item.id] ?? ''}
                          onChange={(e) =>
                            setAnswerDrafts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Write a helpful response..."
                          className="flex-1 rounded-xl border border-purple-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-purple-600"
                        />
                        <button
                          type="button"
                          onClick={() => handlePostAnswer(item.id)}
                          className="rounded-xl bg-purple-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-800"
                        >
                          Post Answer
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
