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
    setSubmittedNotice('Thank you! Your question has been saved to Questions & Answers.')
    setTimeout(() => setSubmittedNotice(''), 4000)
  }

  const handlePostAnswer = (questionId: string) => {
    const draft = answerDrafts[questionId]?.trim()
    if (!draft) return
    answerGuidanceQuestion(questionId, draft)
    setAnswerDrafts((prev) => ({ ...prev, [questionId]: '' }))
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-sky-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3.5 py-1.5 text-sm font-semibold text-sky-900">
              <UsersRound size={16} />
              Behaviour Teaching &amp; Support
            </span>
            <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              Helpful Ways to Respond Calmly
            </h2>
            <p className="mt-2 text-base text-slate-700">
              Simple everyday ideas for patience, calm conversation, and feeling comfortable.
            </p>
          </div>
          <a
            href="#behaviour-qa"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-700 px-5 py-3 text-base font-bold text-white hover:bg-sky-800"
          >
            <HelpCircle size={18} />
            Go to Questions &amp; Answers
          </a>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {BEHAVIOUR_GUIDES.map((guide) => (
          <div
            key={guide.id}
            className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7"
          >
            <h3 className="text-xl font-bold text-slate-900">{guide.topic}</h3>
            <p className="mt-1.5 text-base font-medium text-sky-800">{guide.situation}</p>

            <ul className="mt-4 space-y-2.5 text-base text-slate-700">
              {guide.recommendedApproach.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 size={20} className="mt-1 shrink-0 text-emerald-700" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-700" />
              <div>
                <strong>Try not to say:</strong> {guide.avoidSaying}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        id="behaviour-qa"
        className="grid gap-6 rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="text-sky-700" size={22} />
            <h3 className="text-xl font-bold text-slate-900">Ask a Question</h3>
          </div>
          <p className="mt-1.5 text-base text-slate-600">
            Have a question about daily care or routines? Write it here and your care team
            can reply.
          </p>

          <form onSubmit={handleAsk} className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700">Topic</label>
              <select
                value={questionCategory}
                onChange={(e) => setQuestionCategory(e.target.value as GuidanceCategory)}
                className="mt-1.5 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] px-4 py-3 text-base outline-none focus:border-sky-600 focus:bg-white"
              >
                <option value="Communication">Communication</option>
                <option value="Repetition">Repeated Questions</option>
                <option value="Sundowning">Evening Restlessness</option>
                <option value="Daily Care">Daily Care</option>
                <option value="Mood & Anxiety">Mood &amp; Worry</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700">
                Your Question
              </label>
              <textarea
                rows={3}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Type your question here..."
                className="mt-1.5 w-full rounded-2xl border border-sky-200 bg-[#F4F9FC] p-3.5 text-base outline-none focus:border-sky-600 focus:bg-white"
              />
            </div>

            {submittedNotice && (
              <p
                role="status"
                className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900"
              >
                {submittedNotice}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-sky-700 py-3 text-base font-bold text-white hover:bg-sky-800"
            >
              <Send size={17} />
              Send Question
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-bold text-slate-900">
              Questions &amp; Answers ({filteredQuestions.length})
            </h3>
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={qaSearch}
                onChange={(e) => setQaSearch(e.target.value)}
                placeholder="Search questions..."
                className="rounded-2xl border border-sky-200 bg-[#F4F9FC] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-sky-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {filteredQuestions.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-sky-100 bg-[#F4F9FC] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-sky-100 px-3 py-1 font-bold text-sky-900">
                    {item.category}
                  </span>
                  <span className="text-slate-600">
                    Asked by {item.askedBy}
                  </span>
                </div>
                <p className="mt-2.5 text-base font-bold text-slate-900">{item.question}</p>

                {item.isAnswered && item.answer ? (
                  <div className="mt-3 rounded-2xl bg-white p-4 text-base text-slate-800">
                    <p>{item.answer}</p>
                    <p className="mt-2 text-xs font-bold text-emerald-700">
                      Answered by {item.answeredBy || 'Care Team'}
                    </p>
                  </div>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm italic text-amber-800">
                      Waiting for a reply from your caregiver or doctor.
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
                          placeholder="Write a helpful answer..."
                          className="flex-1 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-sky-600"
                        />
                        <button
                          type="button"
                          onClick={() => handlePostAnswer(item.id)}
                          className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-bold text-white hover:bg-sky-800"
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
