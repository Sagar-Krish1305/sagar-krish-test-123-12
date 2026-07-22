import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { AgentAvatar } from '@/components/agent-avatar'
import { useAgents, useTickets } from '@/data'
import { useUiStore } from '@/lib/ui-store'
import type { Agent, Ticket } from '@/lib/domain'
import { isOpen } from '@/lib/domain'
import { minutesToHm } from '@/lib/format'

type AgentStat = {
  agent: Agent
  openCount: number
  resolvedCount: number
  avgResolutionMin: number
}

function computeStats(agents: Agent[], tickets: Ticket[]): AgentStat[] {
  return agents.map((agent) => {
    const own = tickets.filter((t) => t.assigneeId === agent.id)
    const resolved = own.filter((t) => t.resolvedAt != null)
    const durations = resolved.map(
      (t) => (new Date(t.resolvedAt as string).getTime() - new Date(t.createdAt).getTime()) / 60000,
    )
    const avg = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0
    return {
      agent,
      openCount: own.filter((t) => isOpen(t.status)).length,
      resolvedCount: resolved.length,
      avgResolutionMin: avg,
    }
  })
}

const LOAD_TARGET = 8

export default function Agents() {
  const { data: agents, loading } = useAgents()
  const { data: tickets } = useTickets()
  const navigate = useNavigate()
  const setAssigneeFilter = useUiStore((s) => s.setAssigneeFilter)
  const setPreset = useUiStore((s) => s.setPreset)
  const clearFilters = useUiStore((s) => s.clearFilters)

  const stats = useMemo(() => computeStats(agents, tickets), [agents, tickets])

  const openAgentQueue = (id: string) => {
    clearFilters()
    setPreset('All open')
    setAssigneeFilter(id)
    navigate('/')
  }

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">Agents & workload</h1>
        <p className="text-sm text-muted-foreground">Balance dispatch across the team.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ agent, openCount, resolvedCount, avgResolutionMin }) => (
          <button
            key={agent.id}
            type="button"
            onClick={() => openAgentQueue(agent.id)}
            className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 text-left transition-colors hover:bg-accent/40"
          >
            <div className="flex items-center gap-3">
              <AgentAvatar agent={agent} className="size-10" />
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{agent.name}</p>
                <p className="truncate text-xs text-muted-foreground">{agent.role} · {agent.email}</p>
              </div>
            </div>

            {openCount === 0 ? (
              <p className="text-sm text-muted-foreground">No open tickets</p>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Open load</span>
                  <span className="font-medium tabular-nums text-foreground">{openCount}</span>
                </div>
                <Progress value={Math.min(100, (openCount / LOAD_TARGET) * 100)} />
              </div>
            )}

            <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Resolved</dt>
                <dd className="font-medium tabular-nums text-foreground">{resolvedCount}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Avg. resolution</dt>
                <dd className="font-medium tabular-nums text-foreground">
                  {avgResolutionMin > 0 ? minutesToHm(avgResolutionMin) : '—'}
                </dd>
              </div>
            </dl>
          </button>
        ))}
      </div>
    </div>
  )
}
