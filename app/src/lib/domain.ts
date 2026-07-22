// ITSM domain model — types and constants. No enums (build rejects them):
// `as const` objects + union types throughout.

export const CATEGORIES = ['Hardware', 'Software', 'Network', 'Access', 'Email', 'Other'] as const
export type Category = (typeof CATEGORIES)[number]

export const PRIORITIES = ['Critical', 'High', 'Normal', 'Low'] as const
export type Priority = (typeof PRIORITIES)[number]

export const STATUSES = ['New', 'Open', 'In Progress', 'On Hold', 'Resolved', 'Closed'] as const
export type Status = (typeof STATUSES)[number]

export const ROLES = ['Agent', 'Lead', 'Admin'] as const
export type Role = (typeof ROLES)[number]

export const ACTIVITY_TYPES = [
  'created',
  'status',
  'priority',
  'assignment',
  'comment',
  'resolved',
  'reopened',
] as const
export type ActivityType = (typeof ACTIVITY_TYPES)[number]

// SLA target hours by priority.
export const SLA_HOURS: Record<Priority, number> = {
  Critical: 4,
  High: 8,
  Normal: 24,
  Low: 72,
}

// Open (non-terminal) statuses — used for load counts and "open" filters.
export const OPEN_STATUSES: readonly Status[] = ['New', 'Open', 'In Progress', 'On Hold']
export const TERMINAL_STATUSES: readonly Status[] = ['Resolved', 'Closed']

// Valid lifecycle transitions. Reopen returns Resolved/Closed to Open.
export const STATUS_TRANSITIONS: Record<Status, readonly Status[]> = {
  New: ['Open', 'In Progress', 'On Hold', 'Resolved'],
  Open: ['In Progress', 'On Hold', 'Resolved'],
  'In Progress': ['On Hold', 'Open', 'Resolved'],
  'On Hold': ['In Progress', 'Open', 'Resolved'],
  Resolved: ['Closed', 'Open'],
  Closed: ['Open'],
}

// Each status / priority maps to a chart token so color carries meaning consistently.
// Returned as CSS var references; consumers use them for fill / tinted backgrounds.
export const STATUS_CHART_VAR: Record<Status, string> = {
  New: 'var(--chart-3)', // info blue
  Open: 'var(--primary)', // neutral-active green
  'In Progress': 'var(--chart-2)', // amber
  'On Hold': 'var(--chart-4)', // violet
  Resolved: 'var(--chart-1)', // green
  Closed: 'var(--muted-foreground)',
}

export const PRIORITY_CHART_VAR: Record<Priority, string> = {
  Critical: 'var(--chart-5)', // red
  High: 'var(--chart-2)', // amber
  Normal: 'var(--chart-3)', // blue
  Low: 'var(--muted-foreground)',
}

export interface Agent {
  id: string
  name: string
  email: string
  role: Role
  avatarUrl: string
  active: boolean
}

export interface Activity {
  id: string
  type: ActivityType
  actorId: string
  message: string
  at: string
}

export interface WorklogEntry {
  id: string
  authorId: string
  body: string
  minutesSpent: number
  at: string
}

export interface Ticket {
  id: string
  subject: string
  description: string
  requesterName: string
  requesterEmail: string
  category: Category
  priority: Priority
  status: Status
  assigneeId: string | null
  tags: string[]
  createdAt: string
  updatedAt: string
  slaDueAt: string
  resolvedAt: string | null
  resolutionNote: string | null
  linkedTicketIds: string[]
  activity: Activity[]
  worklog: WorklogEntry[]
}

export function slaDueFrom(createdISO: string, priority: Priority): string {
  const created = new Date(createdISO).getTime()
  return new Date(created + SLA_HOURS[priority] * 3600_000).toISOString()
}

export function isOpen(status: Status): boolean {
  return OPEN_STATUSES.includes(status)
}

// A ticket is breaching SLA when it is still open and past its due time.
export function isBreaching(ticket: Ticket, now = Date.now()): boolean {
  return isOpen(ticket.status) && new Date(ticket.slaDueAt).getTime() < now
}
