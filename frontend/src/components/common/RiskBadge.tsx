import type { AttentionLevel } from '../../types/memoryCare'

interface RiskBadgeProps {
  level: AttentionLevel
  showLabel?: boolean
}

const LEVEL_STYLES: Record<AttentionLevel, string> = {
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
  High: 'bg-rose-50 text-rose-700 border-rose-200',
}

const LEVEL_DOT: Record<AttentionLevel, string> = {
  Low: 'bg-emerald-500',
  Moderate: 'bg-amber-500',
  High: 'bg-rose-500',
}

export function RiskBadge({ level, showLabel = true }: RiskBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${LEVEL_STYLES[level]}`}
    >
      <span className={`h-2 w-2 rounded-full ${LEVEL_DOT[level]}`} />
      {level} {showLabel ? 'Attention' : ''}
    </span>
  )
}
