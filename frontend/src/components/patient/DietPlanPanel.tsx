import { useState } from 'react'
import { CheckCircle2, Circle, Droplets, Minus, Plus, Utensils } from 'lucide-react'
import { useMemoryCare } from '../../context/useMemoryCare'
import { DIET_MEAL_PLANS } from '../../data/wellnessContent'

export function DietPlanPanel() {
  const { activePatient, updatePatientProfile, logActivityEvent } = useMemoryCare()
  const [successMsg, setSuccessMsg] = useState('')

  const hydration = activePatient.hydrationGlasses ?? 4
  const completedMeals = activePatient.dietMealsCompleted ?? ['breakfast']

  const showMessage = (msg: string) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(''), 3500)
  }

  const updateHydration = (delta: number) => {
    const next = Math.max(0, Math.min(12, hydration + delta))
    updatePatientProfile(activePatient.id, { hydrationGlasses: next })
    if (delta > 0) {
      logActivityEvent(activePatient.id, {
        type: 'diet_checkin',
        title: 'Water Check-In',
        detail: `Drank ${next} / 8 glasses of water today`,
      })
      showMessage(`Nice job! Water logged (${next} of 8 glasses today).`)
    }
  }

  const toggleMeal = (mealId: string, mealTitle: string) => {
    const exists = completedMeals.includes(mealId)
    const nextMeals = exists
      ? completedMeals.filter((id) => id !== mealId)
      : [...completedMeals, mealId]
    updatePatientProfile(activePatient.id, { dietMealsCompleted: nextMeals })
    if (!exists) {
      logActivityEvent(activePatient.id, {
        type: 'diet_checkin',
        title: `Ate ${mealTitle}`,
        detail: 'Healthy meal checked off',
      })
      showMessage(`Great! ${mealTitle} is marked as done.`)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7 lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1 text-sm font-semibold text-emerald-900">
            <Utensils size={15} />
            Healthy Eating Guide
          </span>
          <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
            Today&apos;s Brain-Healthy Diet Plan
          </h2>
          <p className="mt-2 text-base text-slate-700">
            Simple, nourishing meals with berries, leafy greens, nuts, and whole grains.
            Tap <strong>Mark Done</strong> after each meal.
          </p>
          <div className="mt-4">
            <span className="inline-block rounded-full bg-sky-50 px-4 py-1.5 text-sm font-bold text-sky-900">
              Meals Done Today: {completedMeals.length} of {DIET_MEAL_PLANS.length}
            </span>
          </div>
        </div>

        {/* Hydration Tracker */}
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-sky-100 p-3 text-sky-700">
                <Droplets size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Water Today</h3>
                <p className="text-sm text-slate-600">Goal: 8 small glasses</p>
              </div>
            </div>
            <span className="text-3xl font-bold text-sky-800">{hydration}/8</span>
          </div>

          <div className="mt-4 h-3.5 overflow-hidden rounded-full bg-sky-100">
            <div
              className="h-full rounded-full bg-sky-600 transition-all"
              style={{ width: `${Math.min(100, (hydration / 8) * 100)}%` }}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => updateHydration(-1)}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-sky-50"
            >
              <Minus size={16} />
              Remove 1
            </button>
            <button
              type="button"
              onClick={() => updateHydration(1)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-sky-700 px-5 py-2.5 text-base font-bold text-white hover:bg-sky-800"
            >
              <Plus size={18} />
              Add 1 Glass of Water
            </button>
          </div>
        </div>
      </div>

      {successMsg && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-base font-bold text-emerald-900"
        >
          <CheckCircle2 size={22} className="shrink-0 text-emerald-700" />
          {successMsg}
        </div>
      )}

      {/* Meals Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {DIET_MEAL_PLANS.map((meal) => {
          const done = completedMeals.includes(meal.id)
          return (
            <div
              key={meal.id}
              className={`rounded-3xl border p-6 shadow-sm transition ${
                done
                  ? 'border-emerald-300 bg-emerald-50/60'
                  : 'border-sky-100 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-sky-100 px-3.5 py-1 text-sm font-bold text-sky-900">
                    {meal.mealLabel} · {meal.time}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-slate-900">{meal.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => toggleMeal(meal.id, meal.mealLabel)}
                  className={`inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-base font-bold transition ${
                    done
                      ? 'bg-emerald-700 text-white'
                      : 'border-2 border-sky-300 bg-[#F4F9FC] text-sky-900 hover:bg-sky-50'
                  }`}
                >
                  {done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  {done ? 'Done' : 'Mark Done'}
                </button>
              </div>

              <ul className="mt-4 space-y-2 text-base text-slate-700">
                {meal.ingredients.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="mt-4 rounded-2xl bg-[#F4F9FC] p-3.5 text-sm text-slate-700">
                <strong className="text-sky-900">Why it helps:</strong> {meal.brainBenefit}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
