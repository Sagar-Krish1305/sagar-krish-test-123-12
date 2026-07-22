import { create } from 'zustand'
import type { Category, Priority, Status } from './domain'

export const PRESET_VIEWS = ['My open', 'Unassigned', 'Breaching SLA', 'All open', 'Recently resolved'] as const
export type PresetView = (typeof PRESET_VIEWS)[number]

// Ephemeral queue UI state — filters, search, selection, active preset tab.
// Not persisted: it is view state, not domain data.
type UiState = {
  preset: PresetView
  search: string
  statusFilter: Status | 'all'
  priorityFilter: Priority | 'all'
  categoryFilter: Category | 'all'
  assigneeFilter: string | 'all'
  selectedIds: string[]
}

type UiActions = {
  setPreset: (p: PresetView) => void
  setSearch: (s: string) => void
  setStatusFilter: (s: Status | 'all') => void
  setPriorityFilter: (p: Priority | 'all') => void
  setCategoryFilter: (c: Category | 'all') => void
  setAssigneeFilter: (id: string | 'all') => void
  clearFilters: () => void
  toggleSelected: (id: string) => void
  setSelected: (ids: string[]) => void
  clearSelected: () => void
}

const INITIAL: UiState = {
  preset: 'All open',
  search: '',
  statusFilter: 'all',
  priorityFilter: 'all',
  categoryFilter: 'all',
  assigneeFilter: 'all',
  selectedIds: [],
}

export const useUiStore = create<UiState & UiActions>((set) => ({
  ...INITIAL,
  setPreset: (preset) => set({ preset, selectedIds: [] }),
  setSearch: (search) => set({ search }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
  setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
  setAssigneeFilter: (assigneeFilter) => set({ assigneeFilter }),
  clearFilters: () =>
    set({ search: '', statusFilter: 'all', priorityFilter: 'all', categoryFilter: 'all', assigneeFilter: 'all' }),
  toggleSelected: (id) =>
    set((s) => ({
      selectedIds: s.selectedIds.includes(id)
        ? s.selectedIds.filter((x) => x !== id)
        : [...s.selectedIds, id],
    })),
  setSelected: (selectedIds) => set({ selectedIds }),
  clearSelected: () => set({ selectedIds: [] }),
}))
