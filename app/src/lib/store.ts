import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Activity, Agent, Priority, Status, Ticket, WorklogEntry } from './domain'
import { slaDueFrom } from './domain'
import { CURRENT_AGENT_ID, SEED_AGENTS, buildSeedTickets } from './seed'

const STORAGE_KEY = 'cadence-itsm-v1'
const NEXT_ID_START = 1042

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

function nowISO(): string {
  return new Date().toISOString()
}

export type NewTicketInput = {
  subject: string
  description: string
  requesterName: string
  requesterEmail: string
  category: Ticket['category']
  priority: Priority
  assigneeId: string | null
  tags: string[]
}

// UI-only client state (filters, selection, dialogs) lives alongside the domain
// data here; the whole slice persists to localStorage so a refresh keeps state.
type DataState = {
  agents: Agent[]
  tickets: Ticket[]
  currentAgentId: string
  seededAt: string | null
}

type Actions = {
  ensureSeeded: () => void
  createTicket: (input: NewTicketInput) => Ticket
  setStatus: (ticketId: string, status: Status, note?: string) => void
  setPriority: (ticketId: string, priority: Priority) => void
  setAssignee: (ticketId: string, assigneeId: string | null) => void
  addTag: (ticketId: string, tag: string) => void
  addComment: (ticketId: string, body: string) => void
  addWorklog: (ticketId: string, body: string, minutesSpent: number) => void
  linkTicket: (ticketId: string, otherId: string) => void
  bulkAssign: (ticketIds: string[], assigneeId: string | null) => void
  bulkStatus: (ticketIds: string[], status: Status) => void
  bulkPriority: (ticketIds: string[], priority: Priority) => void
}

export type Store = DataState & Actions

function nextTicketId(tickets: Ticket[]): string {
  const nums = tickets
    .map((t) => Number.parseInt(t.id.replace(/\D/g, ''), 10))
    .filter((n) => !Number.isNaN(n))
  const max = nums.length ? Math.max(...nums) : NEXT_ID_START - 1
  return `INC-${max + 1}`
}

function activity(type: Activity['type'], actorId: string, message: string): Activity {
  return { id: uid('act'), type, actorId, message, at: nowISO() }
}

function agentName(agents: Agent[], id: string | null): string {
  if (!id) return 'Unassigned'
  return agents.find((a) => a.id === id)?.name ?? 'Unknown'
}

function patchTicket(
  state: Store,
  ticketId: string,
  patch: (t: Ticket, actorId: string, agents: Agent[]) => Partial<Ticket> & { activity?: Activity[] },
): Ticket[] {
  return state.tickets.map((t) => {
    if (t.id !== ticketId) return t
    const changes = patch(t, state.currentAgentId, state.agents)
    const extraActivity = changes.activity ?? []
    return {
      ...t,
      ...changes,
      activity: [...t.activity, ...extraActivity],
      updatedAt: nowISO(),
    }
  })
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      agents: [],
      tickets: [],
      currentAgentId: CURRENT_AGENT_ID,
      seededAt: null,

      ensureSeeded: () => {
        if (get().seededAt) return
        set({ agents: SEED_AGENTS, tickets: buildSeedTickets(), seededAt: nowISO() })
      },

      createTicket: (input) => {
        const state = get()
        const createdAt = nowISO()
        const id = nextTicketId(state.tickets)
        const ticket: Ticket = {
          id,
          ...input,
          status: 'New',
          createdAt,
          updatedAt: createdAt,
          slaDueAt: slaDueFrom(createdAt, input.priority),
          resolvedAt: null,
          resolutionNote: null,
          linkedTicketIds: [],
          activity: [
            activity('created', state.currentAgentId, `Ticket created by ${input.requesterName}`),
            ...(input.assigneeId
              ? [activity('assignment', state.currentAgentId, `Assigned to ${agentName(state.agents, input.assigneeId)}`)]
              : []),
          ],
          worklog: [],
        }
        set({ tickets: [ticket, ...state.tickets] })
        return ticket
      },

      setStatus: (ticketId, status, note) =>
        set((state) => ({
          tickets: patchTicket(state, ticketId, (t, actorId) => {
            const resolving = status === 'Resolved'
            const reopening = (t.status === 'Resolved' || t.status === 'Closed') && status === 'Open'
            const acts: Activity[] = []
            if (resolving) {
              acts.push(activity('resolved', actorId, note ? `Resolved: ${note}` : 'Ticket resolved'))
            } else if (reopening) {
              acts.push(activity('reopened', actorId, 'Ticket reopened'))
            } else {
              acts.push(activity('status', actorId, `Status changed to ${status}`))
            }
            return {
              status,
              resolvedAt: resolving ? nowISO() : reopening ? null : t.resolvedAt,
              resolutionNote: resolving ? note ?? t.resolutionNote : reopening ? null : t.resolutionNote,
              activity: acts,
            }
          }),
        })),

      setPriority: (ticketId, priority) =>
        set((state) => ({
          tickets: patchTicket(state, ticketId, (t, actorId) => ({
            priority,
            slaDueAt: slaDueFrom(t.createdAt, priority),
            activity: [activity('priority', actorId, `Priority changed to ${priority}`)],
          })),
        })),

      setAssignee: (ticketId, assigneeId) =>
        set((state) => ({
          tickets: patchTicket(state, ticketId, (_t, actorId, agents) => ({
            assigneeId,
            activity: [
              activity(
                'assignment',
                actorId,
                assigneeId ? `Assigned to ${agentName(agents, assigneeId)}` : 'Unassigned',
              ),
            ],
          })),
        })),

      addTag: (ticketId, tag) =>
        set((state) => ({
          tickets: patchTicket(state, ticketId, (t) =>
            t.tags.includes(tag) ? {} : { tags: [...t.tags, tag] },
          ),
        })),

      addComment: (ticketId, body) =>
        set((state) => ({
          tickets: patchTicket(state, ticketId, (_t, actorId) => ({
            activity: [activity('comment', actorId, body)],
          })),
        })),

      addWorklog: (ticketId, body, minutesSpent) =>
        set((state) => ({
          tickets: state.tickets.map((t) => {
            if (t.id !== ticketId) return t
            const entry: WorklogEntry = {
              id: uid('wl'),
              authorId: state.currentAgentId,
              body,
              minutesSpent,
              at: nowISO(),
            }
            return { ...t, worklog: [...t.worklog, entry], updatedAt: nowISO() }
          }),
        })),

      linkTicket: (ticketId, otherId) =>
        set((state) => ({
          tickets: patchTicket(state, ticketId, (t) =>
            t.linkedTicketIds.includes(otherId) || otherId === ticketId
              ? {}
              : { linkedTicketIds: [...t.linkedTicketIds, otherId] },
          ),
        })),

      bulkAssign: (ticketIds, assigneeId) =>
        set((state) => ({
          tickets: state.tickets.map((t) =>
            ticketIds.includes(t.id)
              ? {
                  ...t,
                  assigneeId,
                  updatedAt: nowISO(),
                  activity: [
                    ...t.activity,
                    activity(
                      'assignment',
                      state.currentAgentId,
                      assigneeId ? `Assigned to ${agentName(state.agents, assigneeId)}` : 'Unassigned',
                    ),
                  ],
                }
              : t,
          ),
        })),

      bulkStatus: (ticketIds, status) =>
        set((state) => ({
          tickets: state.tickets.map((t) =>
            ticketIds.includes(t.id)
              ? {
                  ...t,
                  status,
                  resolvedAt: status === 'Resolved' ? nowISO() : t.resolvedAt,
                  updatedAt: nowISO(),
                  activity: [
                    ...t.activity,
                    activity('status', state.currentAgentId, `Status changed to ${status}`),
                  ],
                }
              : t,
          ),
        })),

      bulkPriority: (ticketIds, priority) =>
        set((state) => ({
          tickets: state.tickets.map((t) =>
            ticketIds.includes(t.id)
              ? {
                  ...t,
                  priority,
                  slaDueAt: slaDueFrom(t.createdAt, priority),
                  updatedAt: nowISO(),
                  activity: [
                    ...t.activity,
                    activity('priority', state.currentAgentId, `Priority changed to ${priority}`),
                  ],
                }
              : t,
          ),
        })),
    }),
    { name: STORAGE_KEY },
  ),
)
