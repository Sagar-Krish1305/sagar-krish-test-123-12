import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Inbox, Plus, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/empty-state'
import { FilterBar } from '@/components/queue/filter-bar'
import { BulkBar } from '@/components/queue/bulk-bar'
import { TicketTable, type SortKey } from '@/components/queue/ticket-table'
import { useAgents, useTickets, useCurrentAgent } from '@/data'
import { useUiStore, PRESET_VIEWS, type PresetView } from '@/lib/ui-store'
import { applyFilters, applyPreset, sortTickets } from '@/lib/filter'

export default function Queue() {
  const { data: tickets, loading, isEmpty } = useTickets()
  const { data: agents } = useAgents()
  const currentAgent = useCurrentAgent()
  const currentAgentId = currentAgent?.id ?? ''

  const preset = useUiStore((s) => s.preset)
  const setPreset = useUiStore((s) => s.setPreset)
  const search = useUiStore((s) => s.search)
  const statusFilter = useUiStore((s) => s.statusFilter)
  const priorityFilter = useUiStore((s) => s.priorityFilter)
  const categoryFilter = useUiStore((s) => s.categoryFilter)
  const assigneeFilter = useUiStore((s) => s.assigneeFilter)

  const [sortKey, setSortKey] = useState<SortKey>('sla')
  const [dir, setDir] = useState<'asc' | 'desc'>('asc')

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setDir('asc')
    }
  }

  const visible = useMemo(() => {
    const byPreset = applyPreset(tickets, preset, currentAgentId)
    const filtered = applyFilters(byPreset, {
      search,
      statusFilter,
      priorityFilter,
      categoryFilter,
      assigneeFilter,
    })
    return sortTickets(filtered, sortKey, dir)
  }, [tickets, preset, currentAgentId, search, statusFilter, priorityFilter, categoryFilter, assigneeFilter, sortKey, dir])

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all' ||
    assigneeFilter !== 'all'

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Ticket queue</h1>
          <p className="text-sm text-muted-foreground">
            {loading ? 'Loading…' : `${visible.length} of ${tickets.length} tickets`}
          </p>
        </div>
        <Button asChild size="sm">
          <Link to="/tickets/new">
            <Plus className="size-4" /> New ticket
          </Link>
        </Button>
      </div>

      <Tabs value={preset} onValueChange={(v) => setPreset(v as PresetView)}>
        <TabsList className="flex-wrap">
          {PRESET_VIEWS.map((v) => (
            <TabsTrigger key={v} value={v}>
              {v}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <FilterBar agents={agents} />

      {loading ? (
        <div className="space-y-2 rounded-lg border border-border p-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : isEmpty ? (
        <div className="rounded-lg border border-border">
          <EmptyState
            icon={Inbox}
            title="No tickets yet"
            description="Create the first ticket to start working the queue."
            action={
              <Button asChild size="sm">
                <Link to="/tickets/new">
                  <Plus className="size-4" /> New ticket
                </Link>
              </Button>
            }
          />
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-lg border border-border">
          <EmptyState
            icon={SearchX}
            title="No tickets match"
            description={
              hasActiveFilters
                ? 'No tickets match these filters. Try clearing some to widen the results.'
                : `The "${preset}" view is empty right now.`
            }
          />
        </div>
      ) : (
        <TicketTable tickets={visible} agents={agents} sortKey={sortKey} dir={dir} onSort={handleSort} />
      )}

      <BulkBar agents={agents} currentAgentId={currentAgentId} />
    </div>
  )
}
