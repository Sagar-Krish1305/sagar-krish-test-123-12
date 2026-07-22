import type { Ticket } from './domain'
import { STATUSES, isBreaching, isOpen } from './domain'
import { resolvedToday } from './format'
import type { PresetView } from './ui-store'

export function applyPreset(tickets: Ticket[], preset: PresetView, currentAgentId: string): Ticket[] {
  switch (preset) {
    case 'My open':
      return tickets.filter((t) => isOpen(t.status) && t.assigneeId === currentAgentId)
    case 'Unassigned':
      return tickets.filter((t) => isOpen(t.status) && t.assigneeId == null)
    case 'Breaching SLA':
      return tickets.filter((t) => isBreaching(t))
    case 'All open':
      // use the same isOpen predicate the other presets use, so "open" can only ever
      // mean one thing — this branch was the lone caller reading OPEN_STATUSES directly
      return tickets.filter((t) => isOpen(t.status))
    case 'Recently resolved':
      return tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed')
    default:
      return tickets
  }
}

export type Filters = {
  search: string
  statusFilter: string
  priorityFilter: string
  categoryFilter: string
  assigneeFilter: string
}

export function applyFilters(tickets: Ticket[], f: Filters): Ticket[] {
  const q = f.search.trim().toLowerCase()
  return tickets.filter((t) => {
    if (f.statusFilter !== 'all' && t.status !== f.statusFilter) return false
    if (f.priorityFilter !== 'all' && t.priority !== f.priorityFilter) return false
    if (f.categoryFilter !== 'all' && t.category !== f.categoryFilter) return false
    if (f.assigneeFilter !== 'all') {
      if (f.assigneeFilter === 'unassigned' && t.assigneeId != null) return false
      if (f.assigneeFilter !== 'unassigned' && t.assigneeId !== f.assigneeFilter) return false
    }
    if (q) {
      const hay = `${t.id} ${t.subject} ${t.requesterName} ${t.requesterEmail}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function sortTickets(tickets: Ticket[], key: string, dir: 'asc' | 'desc'): Ticket[] {
  const mul = dir === 'asc' ? 1 : -1
  const copy = [...tickets]
  copy.sort((a, b) => {
    let av: string | number = ''
    let bv: string | number = ''
    switch (key) {
      case 'id':
        av = a.id
        bv = b.id
        break
      case 'subject':
        av = a.subject.toLowerCase()
        bv = b.subject.toLowerCase()
        break
      case 'priority': {
        const order = { Critical: 0, High: 1, Normal: 2, Low: 3 }
        av = order[a.priority]
        bv = order[b.priority]
        break
      }
      case 'status':
        // sort by lifecycle order (New → Closed), not alphabetically — alphabetical
        // put "Closed" before "New" and read as random to anyone scanning the queue
        av = STATUSES.indexOf(a.status)
        bv = STATUSES.indexOf(b.status)
        break
      case 'sla':
        av = new Date(a.slaDueAt).getTime()
        bv = new Date(b.slaDueAt).getTime()
        break
      case 'updatedAt':
      default:
        av = new Date(a.updatedAt).getTime()
        bv = new Date(b.updatedAt).getTime()
    }
    if (av < bv) return -1 * mul
    if (av > bv) return 1 * mul
    return 0
  })
  return copy
}

// Dashboard metric helpers.
export function countOpen(tickets: Ticket[]): number {
  return tickets.filter((t) => isOpen(t.status)).length
}
export function countUnassigned(tickets: Ticket[]): number {
  return tickets.filter((t) => isOpen(t.status) && t.assigneeId == null).length
}
export function countBreaching(tickets: Ticket[]): number {
  return tickets.filter((t) => isBreaching(t)).length
}
export function countResolvedToday(tickets: Ticket[]): number {
  return tickets.filter((t) => resolvedToday(t.resolvedAt)).length
}
