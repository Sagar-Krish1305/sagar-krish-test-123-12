import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileWarning, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { EmptyState } from '@/components/empty-state'
import { StatusBadge, PriorityBadge } from '@/components/status-badge'
import { ActivityFeed } from '@/components/ticket/activity-feed'
import { WorklogPanel } from '@/components/ticket/worklog-panel'
import { TicketSidebar } from '@/components/ticket/ticket-sidebar'
import { useAgents, useTicket, useTicketActions } from '@/data'

function CommentComposer({ ticketId }: { ticketId: string }) {
  const { addComment } = useTicketActions()
  const [body, setBody] = useState('')
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!body.trim()) return
    addComment(ticketId, body.trim())
    setBody('')
    toast.success('Comment added')
  }
  return (
    <form onSubmit={handleSubmit} className="mb-6 space-y-2">
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Add a comment to the timeline…"
        rows={2}
        aria-label="Add a comment"
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={!body.trim()}>
          <Send className="size-4" /> Comment
        </Button>
      </div>
    </form>
  )
}

export default function TicketDetail() {
  const { id } = useParams<{ id: string }>()
  const { data: ticket, loading } = useTicket(id)
  const { data: agents } = useAgents()
  const { addWorklog } = useTicketActions()

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    )
  }

  if (!ticket) {
    return (
      <div className="rounded-lg border border-border">
        <EmptyState
          icon={FileWarning}
          title={`Ticket ${id} not found`}
          description="This ticket may have been removed or the link is incorrect."
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/">Back to queue</Link>
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to queue
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm text-muted-foreground">{ticket.id}</span>
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
          <h1 className="max-w-2xl font-heading text-2xl font-bold tracking-tight text-balance">{ticket.subject}</h1>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-card p-5">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Description</h2>
            <p className="text-sm leading-relaxed text-foreground">{ticket.description}</p>
            {ticket.resolutionNote && (
              <div className="mt-4 rounded-md bg-muted p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Resolution</p>
                <p className="mt-1 text-sm text-foreground">{ticket.resolutionNote}</p>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <Tabs defaultValue="activity">
              <TabsList>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="worklog">Worklog</TabsTrigger>
              </TabsList>
              <TabsContent value="activity" className="mt-4">
                <CommentComposer ticketId={ticket.id} />
                <ActivityFeed activity={ticket.activity} agents={agents} />
              </TabsContent>
              <TabsContent value="worklog" className="mt-4">
                <WorklogPanel
                  worklog={ticket.worklog}
                  agents={agents}
                  onAdd={(body, minutes) => addWorklog(ticket.id, body, minutes)}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <TicketSidebar ticket={ticket} agents={agents} />
      </div>
    </div>
  )
}
