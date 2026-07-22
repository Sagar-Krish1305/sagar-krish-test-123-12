import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CATEGORIES, PRIORITIES, SLA_HOURS } from '@/lib/domain'
import type { Category, Priority } from '@/lib/domain'
import { useAgents, useTicketActions } from '@/data'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UNASSIGNED = 'unassigned'

type Errors = Partial<Record<'subject' | 'requesterName' | 'requesterEmail' | 'description', string>>

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

export default function NewTicket() {
  const navigate = useNavigate()
  const { data: agents } = useAgents()
  const { createTicket } = useTicketActions()

  const [subject, setSubject] = useState('')
  const [requesterName, setRequesterName] = useState('')
  const [requesterEmail, setRequesterEmail] = useState('')
  const [category, setCategory] = useState<Category>('Software')
  const [priority, setPriority] = useState<Priority>('Normal')
  const [assigneeId, setAssigneeId] = useState<string>(UNASSIGNED)
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  const validate = (): Errors => {
    const next: Errors = {}
    if (!subject.trim()) next.subject = 'Subject is required.'
    if (!requesterName.trim()) next.requesterName = 'Requester name is required.'
    if (!requesterEmail.trim()) next.requesterEmail = 'Requester email is required.'
    else if (!EMAIL_RE.test(requesterEmail.trim())) next.requesterEmail = 'Enter a valid email address.'
    if (!description.trim()) next.description = 'A description helps agents triage.'
    return next
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      toast.error('Please fix the highlighted fields.')
      return
    }
    const ticket = createTicket({
      subject: subject.trim(),
      description: description.trim(),
      requesterName: requesterName.trim(),
      requesterEmail: requesterEmail.trim(),
      category,
      priority,
      assigneeId: assigneeId === UNASSIGNED ? null : assigneeId,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    })
    toast.success(`${ticket.id} created`)
    navigate(`/tickets/${ticket.id}`)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-24">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to queue
      </Link>

      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">New ticket</h1>
        <p className="text-sm text-muted-foreground">
          The SLA target is set from priority — Critical {SLA_HOURS.Critical}h, High {SLA_HOURS.High}h, Normal{' '}
          {SLA_HOURS.Normal}h, Low {SLA_HOURS.Low}h.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1.5">
          <Label htmlFor="subject">Subject</Label>
          <Input
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Short summary of the issue"
            aria-invalid={Boolean(errors.subject)}
          />
          <FieldError message={errors.subject} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="req-name">Requester name</Label>
            <Input
              id="req-name"
              value={requesterName}
              onChange={(e) => setRequesterName(e.target.value)}
              placeholder="Full name"
              aria-invalid={Boolean(errors.requesterName)}
            />
            <FieldError message={errors.requesterName} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="req-email">Requester email</Label>
            <Input
              id="req-email"
              type="email"
              value={requesterEmail}
              onChange={(e) => setRequesterEmail(e.target.value)}
              placeholder="name@company.com"
              aria-invalid={Boolean(errors.requesterEmail)}
            />
            <FieldError message={errors.requesterEmail} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Assignee</Label>
            <Select value={assigneeId} onValueChange={setAssigneeId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
                {agents.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is happening, what was expected, and any steps to reproduce."
            rows={5}
            aria-invalid={Boolean(errors.description)}
          />
          <FieldError message={errors.description} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Comma-separated, e.g. vpn, remote"
          />
        </div>

        <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-border bg-background/90 px-4 py-3 backdrop-blur">
          <Button type="button" variant="ghost" onClick={() => navigate('/')}>
            Cancel
          </Button>
          <Button type="submit">Create ticket</Button>
        </div>
      </form>
    </div>
  )
}
