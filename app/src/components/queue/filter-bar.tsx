import { X } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { CATEGORIES, PRIORITIES, STATUSES } from '@/lib/domain'
import type { Agent } from '@/lib/domain'
import { useUiStore } from '@/lib/ui-store'

const ALL = 'all'
const UNASSIGNED = 'unassigned'

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-[9.5rem]" aria-label={label}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{label}: All</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function FilterBar({ agents }: { agents: Agent[] }) {
  const {
    statusFilter,
    priorityFilter,
    categoryFilter,
    assigneeFilter,
    setStatusFilter,
    setPriorityFilter,
    setCategoryFilter,
    setAssigneeFilter,
    clearFilters,
    search,
    setSearch,
  } = useUiStore()

  const chips: { key: string; label: string; clear: () => void }[] = []
  if (statusFilter !== ALL) chips.push({ key: 's', label: `Status: ${statusFilter}`, clear: () => setStatusFilter('all') })
  if (priorityFilter !== ALL) chips.push({ key: 'p', label: `Priority: ${priorityFilter}`, clear: () => setPriorityFilter('all') })
  if (categoryFilter !== ALL) chips.push({ key: 'c', label: `Category: ${categoryFilter}`, clear: () => setCategoryFilter('all') })
  if (assigneeFilter !== ALL) {
    const name = assigneeFilter === UNASSIGNED ? 'Unassigned' : agents.find((a) => a.id === assigneeFilter)?.name ?? assigneeFilter
    chips.push({ key: 'a', label: `Assignee: ${name}`, clear: () => setAssigneeFilter('all') })
  }
  if (search.trim()) chips.push({ key: 'q', label: `Search: "${search}"`, clear: () => setSearch('') })

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={(v) => setStatusFilter(v as never)}
          options={STATUSES.map((s) => ({ value: s, label: s }))}
        />
        <FilterSelect
          label="Priority"
          value={priorityFilter}
          onChange={(v) => setPriorityFilter(v as never)}
          options={PRIORITIES.map((p) => ({ value: p, label: p }))}
        />
        <FilterSelect
          label="Category"
          value={categoryFilter}
          onChange={(v) => setCategoryFilter(v as never)}
          options={CATEGORIES.map((c) => ({ value: c, label: c }))}
        />
        <FilterSelect
          label="Assignee"
          value={assigneeFilter}
          onChange={setAssigneeFilter}
          options={[{ value: UNASSIGNED, label: 'Unassigned' }, ...agents.map((a) => ({ value: a.id, label: a.name }))]}
        />
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              {chip.label}
              <X className="size-3" aria-hidden />
            </button>
          ))}
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={clearFilters}>
            Clear all
          </Button>
        </div>
      )}
    </div>
  )
}
