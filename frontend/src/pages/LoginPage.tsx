import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Eye,
  EyeOff,
  HeartPulse,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
  UsersRound,
} from 'lucide-react'
import { useMemoryCare } from '../context/useMemoryCare'
import { DEMO_USERS } from '../data/mockData'
import type { Role } from '../types/memoryCare'

const ROLE_META: Record<
  Role,
  {
    icon: typeof Brain
    badge: string
    headline: string
    description: string
    route: string
  }
> = {
  Patient: {
    icon: Brain,
    badge: 'Patient Wellness Portal',
    headline: 'Gentle daily check-ins, games & reminders',
    description:
      'Designed with calm colors and clear controls to support memory routines and daily wellness.',
    route: '/patient',
  },
  Caregiver: {
    icon: UsersRound,
    badge: 'Caregiver Support Hub',
    headline: 'Track daily routines, notes & care alerts',
    description:
      'Log observations, set helpful reminders, and keep the care team updated effortlessly.',
    route: '/caregiver',
  },
  Doctor: {
    icon: Stethoscope,
    badge: 'Clinician Overview Workspace',
    headline: 'Review longitudinal wellness trends & reports',
    description:
      'Monitor non-diagnostic attention indicators, caregiver updates, and multi-day patterns.',
    route: '/doctor',
  },
}

function parseRole(raw: string | null | undefined): Role {
  if (raw === 'Patient' || raw === 'Caregiver' || raw === 'Doctor') {
    return raw
  }
  return 'Patient'
}

export function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { login, loginWithBackend, registerWithBackend, backendStatus } = useMemoryCare()

  const locationRole = (location.state as { role?: Role } | null)?.role
  const initialRole = parseRole(searchParams.get('role') ?? locationRole)

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [role, setRole] = useState<Role>(initialRole)
  const [name, setName] = useState(DEMO_USERS[initialRole].name)
  const [email, setEmail] = useState(DEMO_USERS[initialRole].email)
  const [password, setPassword] = useState('memorycare123')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleRoleSwitch = (nextRole: Role) => {
    setRole(nextRole)
    if (authMode === 'login') {
      setName(DEMO_USERS[nextRole].name)
      setEmail(DEMO_USERS[nextRole].email)
      setPassword('memorycare123')
    } else {
      setName('')
      setEmail('')
      setPassword('')
    }
    setError('')
    setSearchParams({ role: nextRole })
  }

  const handleModeSwitch = (nextMode: 'login' | 'register') => {
    setAuthMode(nextMode)
    setError('')
    if (nextMode === 'login') {
      setName(DEMO_USERS[role].name)
      setEmail(DEMO_USERS[role].email)
      setPassword('memorycare123')
    } else {
      setName('')
      setEmail('')
      setPassword('')
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (authMode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).')
      return
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.trim().length < 6) {
      setError('Please enter a password with at least 6 characters.')
      return
    }

    setSubmitting(true)
    setError('')

    if (authMode === 'register') {
      const result = await registerWithBackend(role, name.trim(), email.trim(), password)
      setSubmitting(false)
      if (!result.ok) {
        setError(
          result.error ||
            'Unable to register. Make sure the backend server and MongoDB are running.',
        )
        return
      }
      navigate(ROLE_META[role].route)
      return
    }

    const result = await loginWithBackend(role, email.trim(), password)
    setSubmitting(false)
    if (result.ok) {
      navigate(ROLE_META[role].route)
      return
    }

    // Only allow offline demo fallback when the backend server is genuinely offline
    if (
      backendStatus === 'offline' &&
      email.trim().toLowerCase() === DEMO_USERS[role].email.toLowerCase()
    ) {
      const fallback = await login(role, name, email)
      if (fallback.ok) {
        navigate(ROLE_META[role].route)
        return
      }
    }

    setError(result.error || 'Invalid credentials or backend server unreachable.')
  }

  const handleInstantDemo = async (targetRole: Role) => {
    const demo = DEMO_USERS[targetRole]
    setSubmitting(true)
    setError('')
    const result = await login(targetRole, demo.name, demo.email)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.error || 'Unable to sign in with backend demo account.')
      return
    }
    navigate(ROLE_META[targetRole].route)
  }

  const activeMeta = ROLE_META[role]
  const ActiveIcon = activeMeta.icon

  return (
    <div className="min-h-screen bg-[#FAF9FF] text-gray-800">
      <header className="flex items-center justify-between px-6 py-5 md:px-16">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-3 text-left transition hover:opacity-90"
        >
          <div className="rounded-xl bg-purple-100 p-2.5 text-purple-700">
            <HeartPulse size={26} />
          </div>
          <div>
            <p className="text-xl font-bold text-purple-800">MEMORY CARE</p>
            <p className="text-xs text-gray-500">Supporting Every Memory, Every Day.</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm font-semibold text-purple-700 transition hover:bg-purple-50"
        >
          <ArrowLeft size={16} />
          Back to Welcome
        </button>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-12 lg:items-center">
        {/* Left Role Context Panel */}
        <section className="rounded-3xl bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 p-8 text-white shadow-lg lg:col-span-5 lg:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide">
            <ActiveIcon size={15} />
            {activeMeta.badge}
          </span>

          <h1 className="mt-6 text-3xl font-bold leading-snug">
            {activeMeta.headline}
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-purple-100">
            {activeMeta.description}
          </p>

          <div className="mt-8 space-y-3 rounded-2xl bg-white/10 p-5 backdrop-blur-xs">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-200">
              <Sparkles size={14} />
              One-Click Demo Access
            </p>
            <p className="text-xs text-purple-100">
              Connects to MongoDB when the backend is running, or launches offline demo mode seamlessly.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1">
              {(['Patient', 'Caregiver', 'Doctor'] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleInstantDemo(r)}
                  className="rounded-xl bg-white/15 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25 disabled:opacity-60"
                >
                  {r} Demo
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex items-center gap-2 text-xs text-purple-200">
            <ShieldCheck size={16} className="shrink-0" />
            {backendStatus === 'online'
              ? 'Backend API & MongoDB Connected'
              : backendStatus === 'offline'
                ? 'Backend Offline — Demo Fallback Active'
                : 'Checking Backend Connection...'}
          </div>
        </section>

        {/* Right Sign-in / Register Form */}
        <section className="rounded-3xl border border-purple-100 bg-white p-7 shadow-sm sm:p-10 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {authMode === 'login' ? 'Sign in to Memory Care' : 'Create a Memory Care Account'}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {authMode === 'login'
                  ? 'Choose your role below and enter your credentials.'
                  : 'Register a new Patient, Caregiver, or Doctor account in MongoDB.'}
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-[#FAF9FF] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleModeSwitch('login')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  authMode === 'login'
                    ? 'bg-purple-700 text-white'
                    : 'text-gray-600 hover:text-purple-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('register')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  authMode === 'register'
                    ? 'bg-purple-700 text-white'
                    : 'text-gray-600 hover:text-purple-800'
                }`}
              >
                Register
              </button>
            </div>
          </div>

          {/* Role Switcher */}
          <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-[#FAF9FF] p-1.5">
            {(['Patient', 'Caregiver', 'Doctor'] as Role[]).map((item) => {
              const Icon = ROLE_META[item].icon
              const active = role === item
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleRoleSwitch(item)}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-purple-700 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-purple-50 hover:text-purple-800'
                  }`}
                >
                  <Icon size={16} />
                  {item}
                </button>
              )
            })}
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
            {authMode === 'register' && (
              <div>
                <label
                  htmlFor="login-name"
                  className="block text-sm font-medium text-gray-700"
                >
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="login-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-purple-200 bg-[#FAF9FF] py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-purple-600 focus:bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-gray-700"
              >
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-purple-200 bg-[#FAF9FF] py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-purple-600 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (min 6 characters)"
                  className="w-full rounded-xl border border-purple-200 bg-[#FAF9FF] py-3 pl-10 pr-11 text-sm text-gray-900 outline-none transition focus:border-purple-600 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 hover:text-purple-700"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-purple-800 disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : authMode === 'register'
                  ? `Register as ${role}`
                  : `Continue as ${role}`}
              <ArrowRight size={19} />
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}
