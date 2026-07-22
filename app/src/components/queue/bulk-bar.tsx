import { UserPlus, CircleDot, Flag, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { PRIORITIES, STATUSES } from '@/lib/domain'
import type { Agent } from '@/lib/domain'
import { useTicketActions } from '@/data'
import { useUiStore } from '@/lib/ui-store'

export function BulkBar({ agents, currentAgentId }: { agents: Agent[]; currentAgentId: string }) {
  const selectedIds = useUiStore((s) => s.selectedIds)
  const clearSelected = useUiStore((s) => s.clearSelected)
  const { bulkAssign, bulkStatus, bulkPriority } = useTicketActions()

  if (selectedIds.length === 0) return null
  const count = selectedIds.length
  const noun = count === 1 ? 'ticket' : 'tickets'

  return (
    <div className="sticky bottom-4 z-20 mx-auto flex w-fit max-w-full flex-wrap items-center gap-2 rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <span className="px-1 text-sm font-medium text-foreground">
        {count} {noun} selected
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <UserPlus className="size-3.5" /> Assign
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-72 overflow-y-auto">
          <DropdownMenuItem
            onSelect={() => {
              bulkAssign(selectedIds, currentAgentId)
              toast.success(`${count} ${noun} assigned to you`)
              clearSelected()
            }}
          >
            Assign to me
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              bulkAssign(selectedIds, null)
              toast.success(`${count} ${noun} unassigned`)
              clearSelected()
            }}
          >
            Unassign
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Agents</DropdownMenuLabel>
          {agents.map((a) => (
            <DropdownMenuItem
              key={a.id}
              onSelect={() => {
                bulkAssign(selectedIds, a.id)
                toast.success(`${count} ${noun} assigned to ${a.name}`)
                clearSelected()
              }}
            >
              {a.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <CircleDot className="size-3.5" /> Status
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {STATUSES.map((s) => (
            <DropdownMenuItem
              key={s}
              onSelect={() => {
                bulkStatus(selectedIds, s)
                toast.success(`${count} ${noun} set to ${s}`)
                clearSelected()
              }}
            >
              {s}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Flag className="size-3.5" /> Priority
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {PRIORITIES.map((p) => (
            <DropdownMenuItem
              key={p}
              onSelect={() => {
                bulkPriority(selectedIds, p)
                toast.success(`${count} ${noun} set to ${p}`)
                clearSelected()
              }}
            >
              {p}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Button variant="ghost" size="icon" className="size-8" onClick={clearSelected} aria-label="Clear selection">
        <X className="size-4" />
      </Button>
    </div>
  )
}
