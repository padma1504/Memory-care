import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Brain,
  HeartPulse,
  UsersRound,
  Stethoscope,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'
import type { Role } from '../types/memoryCare'

export function HomePage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const navigate = useNavigate()

  const roles = [
    {
      name: 'Patient' as Role,
      description: 'Explore brain games, daily activities and wellness.',
      icon: Brain,
    },
    {
      name: 'Caregiver' as Role,
      description: 'Support patients and monitor their daily progress.',
      icon: UsersRound,
    },
    {
      name: 'Doctor' as Role,
      description: 'Review patient activities and health reports.',
      icon: Stethoscope,
    },
  ]

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role)
    navigate(`/login?role=${role}`, { state: { role } })
  }

  return (
    <div className="min-h-screen bg-[#FAF9FF] text-gray-800">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 md:px-16">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3">
            <HeartPulse className="text-purple-700" size={30} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-purple-800">
              MEMORY CARE
            </h1>
            <p className="text-sm text-gray-500">
              Supporting Every Memory, Every Day.
            </p>
          </div>
        </div>

        <span className="hidden items-center gap-2 text-sm text-purple-700 md:flex">
          <ShieldCheck size={20} />
          Your wellness matters
        </span>
      </header>

      {/* Welcome Section */}
      <main className="mx-auto max-w-6xl px-6 py-12">
        <section className="rounded-3xl bg-gradient-to-r from-purple-100 via-white to-blue-100 px-8 py-14 text-center shadow-sm md:px-16">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white shadow">
            <Brain size={44} className="text-purple-700" />
          </div>

          <p className="mb-3 font-semibold text-purple-700">
            A HEALTHIER MIND, A HAPPIER LIFE
          </p>

          <h2 className="text-4xl font-bold leading-tight text-gray-800 md:text-5xl">
            Every Memory <br />
            Deserves Care
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-gray-600">
            A supportive platform for cognitive wellness,
            daily activities, healthy habits and caregiver support.
          </p>

          <button
            type="button"
            onClick={() =>
              document.getElementById('roles')?.scrollIntoView({
                behavior: 'smooth',
              })
            }
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-purple-700 px-7 py-4 text-lg font-semibold text-white shadow-md transition hover:bg-purple-800"
          >
            Get Started
            <ArrowRight size={22} />
          </button>
        </section>

        {/* Role Selection */}
        <section id="roles" className="py-16">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-gray-800">
              Welcome to MEMORY CARE
            </h2>

            <p className="mt-3 text-lg text-gray-500">
              Select how you would like to access the platform.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {roles.map((role) => {
              const Icon = role.icon

              return (
                <div
                  key={role.name}
                  className="rounded-2xl border border-purple-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 inline-flex rounded-2xl bg-purple-100 p-4">
                    <Icon size={36} className="text-purple-700" />
                  </div>

                  <h3 className="text-2xl font-bold">{role.name}</h3>

                  <p className="my-4 min-h-14 text-gray-600">
                    {role.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleSelectRole(role.name)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-4 text-lg font-semibold text-white transition hover:bg-purple-800"
                  >
                    Continue
                    <ArrowRight size={20} />
                  </button>
                </div>
              )
            })}
          </div>

          {selectedRole && (
            <div
              role="status"
              className="mt-8 rounded-xl bg-purple-100 p-5 text-center text-lg font-semibold text-purple-800"
            >
              Opening {selectedRole} login...
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-purple-100 bg-white px-6 py-8 text-center">
        <p className="text-gray-600">
          Made with care for healthier minds and happier lives.
        </p>
        <p className="mt-2 text-sm text-gray-400">
          © 2026 MEMORY CARE
        </p>
      </footer>
    </div>
  )
}
