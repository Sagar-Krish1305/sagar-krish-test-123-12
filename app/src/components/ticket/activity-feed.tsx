import { CircleDot, Flag, UserCheck, MessageSquare, CheckCircle2, RotateCcw, Plus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Activity, ActivityType, Agent } from '@/lib/domain'
import { AgentAvatar } from '@/components/agent-avatar'
import { relativeTime } from '@/lib/format'

const ICONS: Record<ActivityType, LucideIcon> = {
  created: Plus,
  status: CircleDot,
  priority: Flag,
  assignment: UserCheck,
  comment: MessageSquare,
  resolved: CheckCircle2,
  reopened: RotateCcw,
}

export function ActivityFeed({ activity, agents }: { activity: Activity[]; agents: Agent[] }) {
  const items = [...activity].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
  const agentById = (id: string) => agents.find((a) => a.id === id)

  return (
    <ol className="space-y-4">
      {items.map((entry) => {
        const Icon = ICONS[entry.type]
        const actor = agentById(entry.actorId)
        const isComment = entry.type === 'comment'
        return (
          <li key={entry.id} className="flex gap-3">
            {isComment ? (
              <AgentAvatar agent={actor} className="mt-0.5 size-7" />
            ) : (
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Icon className="size-3.5" aria-hidden />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm text-foreground">
                {isComment ? (
                  <>
                    <span className="font-medium">{actor?.name ?? 'Someone'}</span> commented
                  </>
                ) : (
                  entry.message
                )}
              </p>
              {isComment && <p className="mt-0.5 text-sm text-muted-foreground">{entry.message}</p>}
              <p className="mt-0.5 text-xs text-muted-foreground">
                {!isComment && actor ? `${actor.name} · ` : ''}
                {relativeTime(entry.at)}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
