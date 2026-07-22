import { cn } from '@/lib/utils'
import type { Priority, Status } from '@/lib/domain'
import { PRIORITY_CHART_VAR, STATUS_CHART_VAR } from '@/lib/domain'

// A tinted-fill pill: background is an 18% wash of the hue, text/dot the full hue.
// This keeps status color meaningful without side-stripes or gray-on-color.
function Pill({ colorVar, children, className }: { colorVar: string; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        className,
      )}
      style={{
        backgroundColor: `color-mix(in oklch, ${colorVar} 16%, transparent)`,
        color: colorVar === 'var(--muted-foreground)' ? 'var(--muted-foreground)' : `color-mix(in oklch, ${colorVar} 82%, var(--foreground))`,
      }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: colorVar }} aria-hidden />
      {children}
    </span>
  )
}

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <Pill colorVar={STATUS_CHART_VAR[status]} className={className}>
      {status}
    </Pill>
  )
}

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  return (
    <Pill colorVar={PRIORITY_CHART_VAR[priority]} className={className}>
      {priority}
    </Pill>
  )
}
