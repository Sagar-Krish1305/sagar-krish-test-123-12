import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { slaCountdown } from '@/lib/format'

const TICK_MS = 30_000

// Live SLA countdown. Ticks on an interval (an external system → useEffect is correct).
// Turns to the destructive color when over. When the ticket is terminal we show a
// static resolved marker instead of a live countdown.
export function SlaCountdown({ dueISO, done = false, className }: { dueISO: string; done?: boolean; className?: string }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (done) return
    const id = window.setInterval(() => setNow(Date.now()), TICK_MS)
    return () => window.clearInterval(id)
  }, [done])

  if (done) {
    return <span className={cn('text-xs text-muted-foreground tabular-nums', className)}>—</span>
  }

  const { label, over } = slaCountdown(dueISO, now)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium tabular-nums',
        over ? 'text-destructive' : 'text-muted-foreground',
        className,
      )}
    >
      <Clock className="size-3" aria-hidden />
      {label}
    </span>
  )
}
