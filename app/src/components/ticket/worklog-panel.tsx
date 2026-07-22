import { useState } from 'react'
import { Clock } from 'lucide-react'
import { toast } from 'sonner'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import type { Agent, WorklogEntry } from '@/lib/domain'
import { AgentAvatar } from '@/components/agent-avatar'
import { EmptyState } from '@/components/empty-state'
import { relativeTime, minutesToHm } from '@/lib/format'

export function WorklogPanel({
  worklog,
  agents,
  onAdd,
}: {
  worklog: WorklogEntry[]
  agents: Agent[]
  onAdd: (body: string, minutes: number) => void
}) {
  const [body, setBody] = useState('')
  const [minutes, setMinutes] = useState('30')
  const agentById = (id: string) => agents.find((a) => a.id === id)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const mins = Number.parseInt(minutes, 10)
    if (!body.trim() || Number.isNaN(mins) || mins <= 0) {
      toast.error('Add a note and a positive number of minutes.')
      return
    }
    onAdd(body.trim(), mins)
    setBody('')
    setMinutes('30')
    toast.success('Worklog added')
  }

  const total = worklog.reduce((sum, w) => sum + w.minutesSpent, 0)
  const entries = [...worklog].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="wl-body">Log work</Label>
          <Textarea
            id="wl-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What did you do?"
            rows={2}
          />
        </div>
        <div className="flex items-end gap-3">
          <div className="w-32 space-y-1.5">
            <Label htmlFor="wl-min">Minutes</Label>
            <Input
              id="wl-min"
              type="number"
              min={1}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm">
            Add entry
          </Button>
        </div>
      </form>

      {entries.length === 0 ? (
        <EmptyState icon={Clock} title="No work logged" description="Log time as you work this ticket." />
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground">Total logged: {minutesToHm(total)}</p>
          <ul className="space-y-3">
            {entries.map((w) => (
              <li key={w.id} className="flex gap-3">
                <AgentAvatar agent={agentById(w.authorId)} className="mt-0.5 size-7" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{agentById(w.authorId)?.name ?? 'Agent'}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{minutesToHm(w.minutesSpent)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{w.body}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{relativeTime(w.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
