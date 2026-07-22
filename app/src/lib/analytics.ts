import { format, subDays, startOfDay, isSameDay } from 'date-fns'
import type { Category, Priority, Status, Ticket } from './domain'
import { CATEGORIES, PRIORITIES, STATUSES } from './domain'

const VOLUME_DAYS = 14

export function volumeSeries(tickets: Ticket[], now = new Date()): { day: string; created: number; resolved: number }[] {
  const days = Array.from({ length: VOLUME_DAYS }, (_, i) => startOfDay(subDays(now, VOLUME_DAYS - 1 - i)))
  return days.map((d) => ({
    day: format(d, 'MMM d'),
    created: tickets.filter((t) => isSameDay(new Date(t.createdAt), d)).length,
    resolved: tickets.filter((t) => t.resolvedAt != null && isSameDay(new Date(t.resolvedAt), d)).length,
  }))
}

export function byStatus(tickets: Ticket[]): { key: Status; count: number }[] {
  return STATUSES.map((key) => ({ key, count: tickets.filter((t) => t.status === key).length })).filter((r) => r.count > 0)
}

export function byPriority(tickets: Ticket[]): { key: Priority; count: number }[] {
  return PRIORITIES.map((key) => ({ key, count: tickets.filter((t) => t.priority === key).length }))
}

export function byCategory(tickets: Ticket[]): { key: Category; count: number }[] {
  return CATEGORIES.map((key) => ({ key, count: tickets.filter((t) => t.category === key).length })).filter((r) => r.count > 0)
}
