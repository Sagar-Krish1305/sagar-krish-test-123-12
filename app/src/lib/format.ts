import { formatDistanceToNowStrict, format, isToday } from 'date-fns'

// date-fns throws on an unparseable date and `format` happily prints "Invalid Date";
// a malformed timestamp from the API should degrade to an em dash, not blow up a row.
function parse(iso: string): Date | null {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

export function relativeTime(iso: string): string {
  const date = parse(iso)
  return date ? `${formatDistanceToNowStrict(date)} ago` : '—'
}

export function absoluteTime(iso: string): string {
  const date = parse(iso)
  return date ? format(date, 'MMM d, yyyy · h:mm a') : '—'
}

export function shortDate(iso: string): string {
  const date = parse(iso)
  return date ? format(date, 'MMM d') : '—'
}

export function resolvedToday(iso: string | null): boolean {
  return iso != null && isToday(new Date(iso))
}

// Signed, human countdown to a due time: "2h 15m left" or "1h 3m over".
export function slaCountdown(dueISO: string, now = Date.now()): { label: string; over: boolean } {
  const diffMs = new Date(dueISO).getTime() - now
  const over = diffMs < 0
  const totalMin = Math.floor(Math.abs(diffMs) / 60000)
  const days = Math.floor(totalMin / (60 * 24))
  const hours = Math.floor((totalMin % (60 * 24)) / 60)
  const mins = totalMin % 60
  const parts = days > 0 ? `${days}d ${hours}h` : hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  return { label: over ? `${parts} over` : `${parts} left`, over }
}

export function minutesToHm(total: number): string {
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

export function initials(name: string): string {
  // split on any whitespace run and drop empties — a double space or a trailing
  // space used to yield an undefined segment, so "Ada  Lovelace" rendered "A"
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
