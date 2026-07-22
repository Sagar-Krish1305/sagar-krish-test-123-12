import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { Agent } from '@/lib/domain'
import { initials } from '@/lib/format'

export function AgentAvatar({ agent, className }: { agent: Agent | undefined; className?: string }) {
  if (!agent) {
    return (
      <Avatar className={cn('size-6', className)}>
        <AvatarFallback className="text-[0.625rem] text-muted-foreground">?</AvatarFallback>
      </Avatar>
    )
  }
  return (
    <Avatar className={cn('size-6', className)}>
      <AvatarImage src={agent.avatarUrl} alt={agent.name} />
      <AvatarFallback className="text-[0.625rem]">{initials(agent.name)}</AvatarFallback>
    </Avatar>
  )
}

export function AssigneeLabel({ agent, className }: { agent: Agent | undefined; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 whitespace-nowrap', className)}>
      <AgentAvatar agent={agent} className="size-5" />
      <span className={cn('text-sm', agent ? 'text-foreground' : 'text-muted-foreground')}>
        {agent ? agent.name : 'Unassigned'}
      </span>
    </span>
  )
}
