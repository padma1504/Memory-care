import { useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Database,
  HeartPulse,
  LogOut,
  Menu,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useMemoryCare } from '../../context/useMemoryCare'
import type { Role } from '../../types/memoryCare'

export interface SidebarNavItem {
  id: string
  label: string
  icon: LucideIcon
  badge?: number
}

interface DashboardLayoutProps {
  role: Role
  title: string
  subtitle: string
  navItems: SidebarNavItem[]
  activeTab: string
  onTabChange: (tabId: string) => void
  headerRight?: ReactNode
  children: ReactNode
}

const ROLE_PILL: Record<Role, string> = {
  Patient: 'bg-sky-100 text-sky-900 border border-sky-200',
  Caregiver: 'bg-emerald-100 text-emerald-900 border border-emerald-200',
  Doctor: 'bg-sky-100 text-sky-900 border border-sky-200',
}

export function DashboardLayout({
  role,
  title,
  subtitle,
  navItems,
  activeTab,
  onTabChange,
  headerRight,
  children,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { session, syncError, logout, resetDemoData } = useMemoryCare()

  const isPatient = role === 'Patient'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleSwitchRole = () => {
    navigate('/')
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div>
        <button
          type="button"
          onClick={handleSwitchRole}
          className="flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-left transition hover:bg-sky-50"
        >
          <div className="rounded-xl bg-sky-100 p-2.5 text-sky-700">
            <HeartPulse size={26} />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-sky-900">
              MEMORY CARE
            </p>
            <p className="text-xs text-slate-500">Gentle Daily Support</p>
          </div>
        </button>

        <div className="mt-5 rounded-2xl border border-sky-100 bg-[#F4F9FC] p-4">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${ROLE_PILL[role]}`}
            >
              {role} Portal
            </span>
          </div>
          <p className="mt-2 truncate text-base font-bold text-slate-900">
            {session?.name ?? `${role} Demo`}
          </p>
          {!isPatient && (
            <p className="truncate text-xs text-slate-500">
              {session?.email ?? 'demo@memorycare.app'}
            </p>
          )}
        </div>

        <nav className="mt-6 space-y-2" aria-label={`${role} dashboard navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id)
                  setMobileOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-2xl transition ${
                  isPatient ? 'px-4 py-3.5 text-base font-semibold' : 'px-3.5 py-2.5 text-sm font-medium'
                } ${
                  isActive
                    ? 'bg-sky-700 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-sky-50 hover:text-sky-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={isPatient ? 22 : 18} />
                  {item.label}
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-sky-100 pt-4">
        <div
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold ${
            session?.mode === 'api'
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-amber-50 text-amber-800'
          }`}
        >
          <Database size={14} />
          {session?.mode === 'api' ? 'Connected & Saved' : 'Offline Demo Mode'}
        </div>
        {syncError && (
          <p className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
            Notice: {syncError}
          </p>
        )}
        {!isPatient && (
          <button
            type="button"
            onClick={resetDemoData}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-500 transition hover:bg-sky-50 hover:text-sky-800"
          >
            <RotateCcw size={15} />
            Reset Demo Data
          </button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className={`flex w-full items-center gap-2.5 rounded-2xl px-4 font-semibold text-rose-700 transition hover:bg-rose-50 ${
            isPatient ? 'py-3 text-base' : 'py-2.5 text-sm'
          }`}
        >
          <LogOut size={isPatient ? 20 : 17} />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F4F9FC] text-slate-800 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-76 shrink-0 border-r border-sky-100 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] border-r border-sky-100 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 rounded-xl p-2 text-slate-600 hover:bg-sky-50"
            >
              <X size={22} />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-sky-100 bg-white/95 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-sm font-bold text-sky-800 hover:bg-sky-100 lg:hidden"
              >
                <Menu size={20} />
                <span>Menu</span>
              </button>
              <div>
                <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h1>
                <p className="text-sm text-slate-600">{subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">{headerRight}</div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-sky-100 bg-white px-6 py-4 text-xs text-slate-600">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sky-800">
              <ShieldCheck size={15} />
              Memory Care Wellness Support — Daily guidance and tracking, not a medical diagnosis.
            </span>
            <span>© 2026 MEMORY CARE</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
