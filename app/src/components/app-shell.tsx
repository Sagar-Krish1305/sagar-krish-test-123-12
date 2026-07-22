import { useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Inbox, LayoutDashboard, Users, Plus, Search, Moon, Sun, LogOut, Activity } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useStore } from '@/lib/store'
import { useTheme } from '@/lib/theme'
import { useUiStore } from '@/lib/ui-store'
import { useCurrentAgent } from '@/data'
import { AgentAvatar } from '@/components/agent-avatar'

const NAV = [
  { to: '/', label: 'Queue', icon: Inbox, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: false },
  { to: '/agents', label: 'Agents', icon: Users, end: false },
] as const

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-sidebar-primary/12 text-sidebar-primary'
                : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground',
            )
          }
        >
          <Icon className="size-4" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2 px-1">
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Activity className="size-4" aria-hidden />
      </span>
      <span className="font-heading text-lg font-bold tracking-tight text-sidebar-foreground">Cadence</span>
    </Link>
  )
}

function AgentFooter() {
  const agent = useCurrentAgent()
  const navigate = useNavigate()
  if (!agent) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left transition-colors hover:bg-sidebar-accent"
        >
          <AgentAvatar agent={agent} className="size-8" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-sidebar-foreground">{agent.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{agent.role}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-56">
        <DropdownMenuItem onSelect={() => navigate('/login')}>
          <LogOut className="size-4" aria-hidden />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SidebarInner() {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Brand />
      <Button asChild size="sm" className="justify-start gap-2">
        <Link to="/tickets/new">
          <Plus className="size-4" aria-hidden />
          New ticket
        </Link>
      </Button>
      <div className="flex-1">
        <NavItems />
      </div>
      <AgentFooter />
    </div>
  )
}

function TopSearch() {
  const search = useUiStore((s) => s.search)
  const setSearch = useUiStore((s) => s.setSearch)
  const setPreset = useUiStore((s) => s.setPreset)
  const navigate = useNavigate()
  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value)
          setPreset('All open')
          navigate('/')
        }}
        placeholder="Search tickets, requesters…"
        aria-label="Search tickets"
        className="pl-9"
      />
    </div>
  )
}

function ThemeToggle() {
  const theme = useTheme((s) => s.theme)
  const toggle = useTheme((s) => s.toggle)
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
      {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  )
}

export function AppShell() {
  const ensureSeeded = useStore((s) => s.ensureSeeded)
  const applyTheme = useTheme((s) => s.apply)

  useEffect(() => {
    ensureSeeded()
    applyTheme()
  }, [ensureSeeded, applyTheme])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-border bg-sidebar lg:block">
        <SidebarInner />
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                <Inbox className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 bg-sidebar p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SidebarInner />
            </SheetContent>
          </Sheet>
          <TopSearch />
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
