import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import type { Agent, Ticket, Status } from '@/lib/domain'
import { PRIORITIES, STATUS_TRANSITIONS } from '@/lib/domain'
import { useTicketActions } from '@/data'
import { SlaCountdown } from '@/components/sla-countdown'
import { absoluteTime, minutesToHm } from '@/lib/format'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

export function TicketSidebar({ ticket, agents }: { ticket: Ticket; agents: Agent[] }) {
  const { setStatus, setPriority, setAssignee } = useTicketActions()
  const [resolveOpen, setResolveOpen] = useState(false)
  const [note, setNote] = useState('')

  const done = ticket.status === 'Resolved' || ticket.status === 'Closed'
  const nextStatuses = STATUS_TRANSITIONS[ticket.status]
  const totalLogged = ticket.worklog.reduce((s, w) => s + w.minutesSpent, 0)

  const handleStatusChange = (next: Status) => {
    if (next === 'Resolved') {
      setResolveOpen(true)
      return
    }
    setStatus(ticket.id, next)
    toast.success(`Status set to ${next}`)
  }

  return (
    <div className="space-y-5 rounded-lg border border-border bg-card p-5">
      <Field label="Status">
        <Select value={ticket.status} onValueChange={(v) => handleStatusChange(v as Status)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ticket.status}>{ticket.status}</SelectItem>
            {nextStatuses.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field label="Priority">
        <Select
          value={ticket.priority}
          onValueChange={(v) => {
            setPriority(ticket.id, v as Ticket['priority'])
            toast.success(`Priority set to ${v}`)
          }}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {PRIORITIES.map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field label="Assignee">
        <Select
          value={ticket.assigneeId ?? 'unassigned'}
          onValueChange={(v) => {
            const id = v === 'unassigned' ? null : v
            setAssignee(ticket.id, id)
            toast.success(id ? 'Assignee updated' : 'Ticket unassigned')
          }}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {agents.map((a) => (
              <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Separator />

      <div className="space-y-2">
        <Label className="text-xs uppercase tracking-wide text-muted-foreground">SLA</Label>
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Target</dt>
            <dd className="tabular-nums">{absoluteTime(ticket.slaDueAt)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Remaining</dt>
            <dd><SlaCountdown dueISO={ticket.slaDueAt} done={done} /></dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Time logged</dt>
            <dd className="tabular-nums">{minutesToHm(totalLogged)}</dd>
          </div>
        </dl>
      </div>

      <Separator />

      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Requester</dt>
          <dd className="truncate text-right">{ticket.requesterName}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Email</dt>
          <dd className="truncate text-right text-muted-foreground">{ticket.requesterEmail}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Category</dt>
          <dd>{ticket.category}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Created</dt>
          <dd className="text-right tabular-nums">{absoluteTime(ticket.createdAt)}</dd>
        </div>
      </dl>

      {ticket.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {ticket.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {ticket.linkedTicketIds.length > 0 && (
        <>
          <Separator />
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Linked tickets</Label>
            <div className="flex flex-col gap-1">
              {ticket.linkedTicketIds.map((id) => (
                <Link key={id} to={`/tickets/${id}`} className="font-mono text-sm text-primary hover:underline">
                  {id}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      <AlertDialog open={resolveOpen} onOpenChange={setResolveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resolve this ticket?</AlertDialogTitle>
            <AlertDialogDescription>
              Add a short resolution note so the next agent understands what fixed it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="How was this resolved?"
            rows={3}
            aria-label="Resolution note"
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setNote('')}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setStatus(ticket.id, 'Resolved', note.trim() || undefined)
                setNote('')
                toast.success('Ticket resolved')
              }}
            >
              Resolve
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
