import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useTickets } from '@/data'
import { useUiStore } from '@/lib/ui-store'
import { STATUS_CHART_VAR, PRIORITY_CHART_VAR } from '@/lib/domain'
import { countBreaching, countOpen, countResolvedToday, countUnassigned } from '@/lib/filter'
import { byCategory, byPriority, byStatus, volumeSeries } from '@/lib/analytics'

const CATEGORY_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

function Metric({
  label,
  value,
  accent,
  onClick,
}: {
  label: string
  value: number
  accent?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-border bg-card p-5 text-left transition-colors hover:bg-accent/40"
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={cn('mt-2 font-heading text-3xl font-bold tabular-nums', accent && value > 0 ? 'text-destructive' : 'text-foreground')}>
        {value}
      </p>
    </button>
  )
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      {children}
    </div>
  )
}

const AXIS = { fontSize: 12, fill: 'var(--muted-foreground)' }
const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: '0.375rem',
  fontSize: '0.8125rem',
  color: 'var(--popover-foreground)',
}

export default function Dashboard() {
  const { data: tickets, loading } = useTickets()
  const navigate = useNavigate()
  const { setPreset, clearFilters, setStatusFilter, setPriorityFilter } = useUiStore()

  const metrics = useMemo(
    () => ({
      open: countOpen(tickets),
      unassigned: countUnassigned(tickets),
      breaching: countBreaching(tickets),
      resolvedToday: countResolvedToday(tickets),
    }),
    [tickets],
  )
  const volume = useMemo(() => volumeSeries(tickets), [tickets])
  const statusData = useMemo(() => byStatus(tickets), [tickets])
  const priorityData = useMemo(() => byPriority(tickets), [tickets])
  const categoryData = useMemo(() => byCategory(tickets), [tickets])

  const goto = (setup: () => void) => {
    clearFilters()
    setup()
    navigate('/')
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">Operations dashboard</h1>
        <p className="text-sm text-muted-foreground">Live health of the service desk.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Open tickets" value={metrics.open} onClick={() => goto(() => setPreset('All open'))} />
        <Metric label="Unassigned" value={metrics.unassigned} onClick={() => goto(() => setPreset('Unassigned'))} />
        <Metric label="Breaching SLA" value={metrics.breaching} accent onClick={() => goto(() => setPreset('Breaching SLA'))} />
        <Metric label="Resolved today" value={metrics.resolvedToday} onClick={() => goto(() => { setPreset('Recently resolved'); setStatusFilter('Resolved') })} />
      </div>

      <ChartCard title="Ticket volume — last 14 days">
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={volume} margin={{ left: -16, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gResolved" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="day" tick={AXIS} tickLine={false} axisLine={false} interval={1} />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} width={32} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" dataKey="created" name="Created" stroke="var(--chart-3)" fill="url(#gCreated)" strokeWidth={2} />
            <Area type="monotone" dataKey="resolved" name="Resolved" stroke="var(--chart-1)" fill="url(#gResolved)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard title="By status">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusData} dataKey="count" nameKey="key" innerRadius={52} outerRadius={80} paddingAngle={2}>
                {statusData.map((d) => (
                  <Cell key={d.key} fill={STATUS_CHART_VAR[d.key]} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="By priority">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={priorityData} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="key" tick={AXIS} tickLine={false} axisLine={false} />
              <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} width={32} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'var(--muted)' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {priorityData.map((d) => (
                  <Cell
                    key={d.key}
                    fill={PRIORITY_CHART_VAR[d.key]}
                    className="cursor-pointer"
                    onClick={() => goto(() => setPriorityFilter(d.key as never))}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="By category">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categoryData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="key" tick={AXIS} tickLine={false} axisLine={false} width={72} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'var(--muted)' }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {categoryData.map((d, i) => (
                  <Cell key={d.key} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
