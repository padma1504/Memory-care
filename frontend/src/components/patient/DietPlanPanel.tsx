import { CheckCircle2, Circle, Droplets, Minus, Plus, Utensils } from 'lucide-react'
import { useMemoryCare } from '../../context/useMemoryCare'
import { DIET_MEAL_PLANS } from '../../data/wellnessContent'

export function DietPlanPanel() {
  const { activePatient, updatePatientProfile, logActivityEvent } = useMemoryCare()

  const hydration = activePatient.hydrationGlasses ?? 4
  const completedMeals = activePatient.dietMealsCompleted ?? ['breakfast']

  const updateHydration = (delta: number) => {
    const next = Math.max(0, Math.min(12, hydration + delta))
    updatePatientProfile(activePatient.id, { hydrationGlasses: next })
    if (delta > 0) {
      logActivityEvent(activePatient.id, {
        type: 'diet_checkin',
        title: 'Hydration Check-In',
        detail: `Recorded ${next} / 8 glasses of water today`,
      })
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
        title: `Completed ${mealTitle}`,
        detail: 'Brain-healthy meal checked off',
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Utensils size={13} />
            MIND-Inspired Brain Nutrition
          </span>
          <h2 className="mt-3 text-2xl font-bold text-gray-900">
            Daily Brain-Healthy Diet Plan
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Balanced meals featuring leafy greens, berries, walnuts, whole grains, and
            omega-3 fats to support memory and energy.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-[#FAF9FF] px-3 py-1 font-semibold text-purple-800">
              Meals Checked: {completedMeals.length} / {DIET_MEAL_PLANS.length}
            </span>
          </div>
        </div>

        {/* Hydration Tracker */}
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                <Droplets size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Daily Hydration</h3>
                <p className="text-xs text-gray-500">Goal: 8 small glasses per day</p>
              </div>
            </div>
            <span className="text-2xl font-bold text-sky-700">{hydration}/8</span>
          </div>

          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-sky-100">
            <div
              className="h-full rounded-full bg-sky-600 transition-all"
              style={{ width: `${Math.min(100, (hydration / 8) * 100)}%` }}
            />
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateHydration(-1)}
              className="inline-flex items-center gap-1 rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-purple-50"
            >
              <Minus size={14} />
              Remove
            </button>
            <button
              type="button"
              onClick={() => updateHydration(1)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <Plus size={14} />
              Add 1 Glass of Water
            </button>
          </div>
        </div>
      </div>

      {/* Meals Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {DIET_MEAL_PLANS.map((meal) => {
          const done = completedMeals.includes(meal.id)
          return (
            <div
              key={meal.id}
              className={`rounded-2xl border p-6 shadow-sm transition ${
                done
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-purple-100 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-purple-100 px-3 py-0.5 text-xs font-semibold text-purple-800">
                    {meal.mealLabel} · {meal.time}
                  </span>
                  <h3 className="mt-2.5 text-lg font-bold text-gray-900">{meal.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => toggleMeal(meal.id, meal.mealLabel)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : 'border border-purple-200 bg-[#FAF9FF] text-purple-700 hover:bg-purple-50'
                  }`}
                >
                  {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                  {done ? 'Logged' : 'Mark Done'}
                </button>
              </div>

              <ul className="mt-3 space-y-1.5 text-sm text-gray-700">
                {meal.ingredients.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="mt-4 rounded-xl bg-[#FAF9FF] p-3 text-xs text-gray-600">
                <strong className="text-purple-800">Brain Benefit:</strong> {meal.brainBenefit}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
