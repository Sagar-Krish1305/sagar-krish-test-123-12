import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import type { Agent, Ticket } from '@/lib/domain'
import { StatusBadge, PriorityBadge } from '@/components/status-badge'
import { SlaCountdown } from '@/components/sla-countdown'
import { AgentAvatar } from '@/components/agent-avatar'
import { useUiStore } from '@/lib/ui-store'

export type SortKey = 'id' | 'subject' | 'priority' | 'status' | 'sla' | 'updatedAt'
type Dir = 'asc' | 'desc'

function SortHeader({
  label,
  column,
  sortKey,
  dir,
  onSort,
  className,
}: {
  label: string
  column: SortKey
  sortKey: SortKey
  dir: Dir
  onSort: (k: SortKey) => void
  className?: string
}) {
  const active = sortKey === column
  return (
    <TableHead className={className}>
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          'inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide transition-colors',
          active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {label}
        {active ? (
          dir === 'asc' ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />
        ) : (
          <ChevronsUpDown className="size-3 opacity-50" />
        )}
      </button>
    </TableHead>
  )
}

export function TicketTable({
  tickets,
  agents,
  sortKey,
  dir,
  onSort,
}: {
  tickets: Ticket[]
  agents: Agent[]
  sortKey: SortKey
  dir: Dir
  onSort: (k: SortKey) => void
}) {
  const navigate = useNavigate()
  const selectedIds = useUiStore((s) => s.selectedIds)
  const toggleSelected = useUiStore((s) => s.toggleSelected)
  const setSelected = useUiStore((s) => s.setSelected)

  const agentById = (id: string | null) => agents.find((a) => a.id === id)
  const allSelected = tickets.length > 0 && tickets.every((t) => selectedIds.includes(t.id))
  const someSelected = tickets.some((t) => selectedIds.includes(t.id))

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-10">
              <Checkbox
                checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                onCheckedChange={(v) => setSelected(v ? tickets.map((t) => t.id) : [])}
                aria-label="Select all tickets"
              />
            </TableHead>
            <SortHeader label="ID" column="id" sortKey={sortKey} dir={dir} onSort={onSort} className="w-24" />
            <SortHeader label="Subject" column="subject" sortKey={sortKey} dir={dir} onSort={onSort} />
            <TableHead className="hidden text-xs font-semibold uppercase tracking-wide text-muted-foreground md:table-cell">
              Requester
            </TableHead>
            <SortHeader label="Priority" column="priority" sortKey={sortKey} dir={dir} onSort={onSort} />
            <SortHeader label="Status" column="status" sortKey={sortKey} dir={dir} onSort={onSort} />
            <TableHead className="hidden text-xs font-semibold uppercase tracking-wide text-muted-foreground lg:table-cell">
              Assignee
            </TableHead>
            <SortHeader label="SLA" column="sla" sortKey={sortKey} dir={dir} onSort={onSort} className="text-right" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((t) => {
            const selected = selectedIds.includes(t.id)
            const done = t.status === 'Resolved' || t.status === 'Closed'
            return (
              <TableRow
                key={t.id}
                data-state={selected ? 'selected' : undefined}
                className="cursor-pointer"
                onClick={() => navigate(`/tickets/${t.id}`)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    checked={selected}
                    onCheckedChange={() => toggleSelected(t.id)}
                    aria-label={`Select ${t.id}`}
                  />
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">{t.id}</TableCell>
                <TableCell className="max-w-sm">
                  <span className="line-clamp-1 font-medium text-foreground">{t.subject}</span>
                  <span className="text-xs text-muted-foreground">{t.category}</span>
                </TableCell>
                <TableCell className="hidden text-sm text-muted-foreground md:table-cell">{t.requesterName}</TableCell>
                <TableCell>
                  <PriorityBadge priority={t.priority} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={t.status} />
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  <span className="inline-flex items-center gap-2">
                    <AgentAvatar agent={agentById(t.assigneeId)} className="size-5" />
                    <span className={cn('text-sm', t.assigneeId ? 'text-foreground' : 'text-muted-foreground')}>
                      {agentById(t.assigneeId)?.name ?? 'Unassigned'}
                    </span>
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <SlaCountdown dueISO={t.slaDueAt} done={done} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
