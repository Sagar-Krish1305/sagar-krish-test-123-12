import { format, subDays, startOfDay } from 'date-fns'
import type { Category, Priority, Status, Ticket } from './domain'
import { CATEGORIES, PRIORITIES, STATUSES } from './domain'

const VOLUME_DAYS = 14

export function volumeSeries(tickets: Ticket[], now = new Date()): { day: string; created: number; resolved: number }[] {
  const days = Array.from({ length: VOLUME_DAYS }, (_, i) => startOfDay(subDays(now, VOLUME_DAYS - 1 - i)))

  // bucket once by day key instead of re-scanning every ticket for each of the 14
  // days (that was 28 full passes per render, and this runs on every dashboard filter)
  const created = new Map<string, number>()
  const resolved = new Map<string, number>()
  const bump = (bucket: Map<string, number>, iso: string) => {
    const key = format(startOfDay(new Date(iso)), 'yyyy-MM-dd')
    bucket.set(key, (bucket.get(key) ?? 0) + 1)
  }
  for (const ticket of tickets) {
    bump(created, ticket.createdAt)
    if (ticket.resolvedAt != null) bump(resolved, ticket.resolvedAt)
  }

  return days.map((day) => {
    const key = format(day, 'yyyy-MM-dd')
    return {
      day: format(day, 'MMM d'),
      created: created.get(key) ?? 0,
      resolved: resolved.get(key) ?? 0,
    }
  })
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
