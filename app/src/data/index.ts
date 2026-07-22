// Data layer — hooks that wrap the zustand store and expose read-shaped
// results (loading/error/empty) to views. Domain mutations are exposed as
// stable action references from the store. Components import from '@/data'.
import { useMemo } from 'react'
import { useStore } from '@/lib/store'
import type { Agent, Ticket } from '@/lib/domain'

export type Async<T> = { data: T; loading: boolean; error: unknown; isEmpty: boolean }

export function useAgents(): Async<Agent[]> {
  const seededAt = useStore((s) => s.seededAt)
  const agents = useStore((s) => s.agents)
  return { data: agents, loading: !seededAt, error: undefined, isEmpty: agents.length === 0 }
}

export function useTickets(): Async<Ticket[]> {
  const seededAt = useStore((s) => s.seededAt)
  const tickets = useStore((s) => s.tickets)
  return { data: tickets, loading: !seededAt, error: undefined, isEmpty: tickets.length === 0 }
}

export function useTicket(id: string | undefined): Async<Ticket | undefined> {
  const seededAt = useStore((s) => s.seededAt)
  const tickets = useStore((s) => s.tickets)
  const data = useMemo(() => tickets.find((t) => t.id === id), [tickets, id])
  return { data, loading: !seededAt, error: undefined, isEmpty: !data }
}

export function useCurrentAgent(): Agent | undefined {
  const currentAgentId = useStore((s) => s.currentAgentId)
  const agents = useStore((s) => s.agents)
  return useMemo(() => agents.find((a) => a.id === currentAgentId), [agents, currentAgentId])
}

// Stable mutation actions — pulled individually so references stay identical.
export function useTicketActions() {
  return {
    createTicket: useStore((s) => s.createTicket),
    setStatus: useStore((s) => s.setStatus),
    setPriority: useStore((s) => s.setPriority),
    setAssignee: useStore((s) => s.setAssignee),
    addTag: useStore((s) => s.addTag),
    addComment: useStore((s) => s.addComment),
    addWorklog: useStore((s) => s.addWorklog),
    linkTicket: useStore((s) => s.linkTicket),
    bulkAssign: useStore((s) => s.bulkAssign),
    bulkStatus: useStore((s) => s.bulkStatus),
    bulkPriority: useStore((s) => s.bulkPriority),
  }
}
