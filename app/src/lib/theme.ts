import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'dark' | 'light'

type ThemeStore = {
  theme: Theme
  toggle: () => void
  apply: () => void
}

function setClass(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
}

// Dark is the default console mode; the choice persists across reloads.
export const useTheme = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      toggle: () => {
        const next: Theme = get().theme === 'dark' ? 'light' : 'dark'
        setClass(next)
        set({ theme: next })
      },
      apply: () => setClass(get().theme),
    }),
    { name: 'cadence-theme' },
  ),
)
