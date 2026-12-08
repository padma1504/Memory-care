import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  subtitle: string
  icon: LucideIcon
  tone?: 'purple' | 'emerald' | 'amber' | 'rose' | 'sky'
}

const TONE_STYLES: Record<NonNullable<StatCardProps['tone']>, string> = {
  purple: 'bg-purple-50 text-purple-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  sky: 'bg-sky-50 text-sky-700',
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'purple',
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-purple-100/80 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
          <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
        </div>
        <div className={`rounded-xl p-3 ${TONE_STYLES[tone]}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}
