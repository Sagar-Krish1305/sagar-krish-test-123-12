import type { Agent, Activity, Category, Priority, Status, Ticket, WorklogEntry } from './domain'
import { slaDueFrom } from './domain'

const HOUR = 3600_000
const DAY = 24 * HOUR

function avatar(seed: string): string {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}`
}

export const SEED_AGENTS: Agent[] = [
  { id: 'ag-dana', name: 'Dana Whitfield', email: 'dana.whitfield@acme.io', role: 'Lead', active: true, avatarUrl: avatar('Dana Whitfield') },
  { id: 'ag-marcus', name: 'Marcus Lee', email: 'marcus.lee@acme.io', role: 'Agent', active: true, avatarUrl: avatar('Marcus Lee') },
  { id: 'ag-priya', name: 'Priya Nair', email: 'priya.nair@acme.io', role: 'Agent', active: true, avatarUrl: avatar('Priya Nair') },
  { id: 'ag-sofia', name: 'Sofia Alvarez', email: 'sofia.alvarez@acme.io', role: 'Lead', active: true, avatarUrl: avatar('Sofia Alvarez') },
  { id: 'ag-tom', name: 'Tom Becker', email: 'tom.becker@acme.io', role: 'Agent', active: true, avatarUrl: avatar('Tom Becker') },
  { id: 'ag-aisha', name: 'Aisha Rahman', email: 'aisha.rahman@acme.io', role: 'Agent', active: true, avatarUrl: avatar('Aisha Rahman') },
  { id: 'ag-liam', name: 'Liam Foster', email: 'liam.foster@acme.io', role: 'Agent', active: true, avatarUrl: avatar('Liam Foster') },
  { id: 'ag-yuki', name: 'Yuki Tanaka', email: 'yuki.tanaka@acme.io', role: 'Admin', active: true, avatarUrl: avatar('Yuki Tanaka') },
  { id: 'ag-nadia', name: 'Nadia Petrov', email: 'nadia.petrov@acme.io', role: 'Agent', active: true, avatarUrl: avatar('Nadia Petrov') },
  { id: 'ag-omar', name: 'Omar Haddad', email: 'omar.haddad@acme.io', role: 'Agent', active: true, avatarUrl: avatar('Omar Haddad') },
]

// The signed-in agent for "me" filters and attribution when auth identity is unknown.
export const CURRENT_AGENT_ID = 'ag-dana'

type Requester = { name: string; email: string }
const REQUESTERS: Requester[] = [
  { name: 'Ellen Ripley', email: 'ellen.ripley@acme.io' },
  { name: 'Grace Hopper', email: 'grace.hopper@acme.io' },
  { name: 'Alan Turing', email: 'alan.turing@acme.io' },
  { name: 'Ada Lovelace', email: 'ada.lovelace@acme.io' },
  { name: 'Ken Thompson', email: 'ken.thompson@acme.io' },
  { name: 'Radia Perlman', email: 'radia.perlman@acme.io' },
  { name: 'Linus Vega', email: 'linus.vega@acme.io' },
  { name: 'Mira Costa', email: 'mira.costa@acme.io' },
  { name: 'Devon Park', email: 'devon.park@acme.io' },
  { name: 'Hana Kim', email: 'hana.kim@acme.io' },
]

type Template = { subject: string; category: Category; priority: Priority; desc: string; tags: string[] }
const TEMPLATES: Template[] = [
  { subject: 'VPN drops every few minutes', category: 'Network', priority: 'High', desc: 'The corporate VPN disconnects roughly every 3–5 minutes, forcing a reconnect and breaking active sessions. Started this morning after the client update.', tags: ['vpn', 'remote'] },
  { subject: "Laptop won't boot after update", category: 'Hardware', priority: 'Critical', desc: 'After last night’s Windows feature update the laptop hangs on the spinning-dots screen and never reaches the login prompt. Tried a hard reboot twice.', tags: ['laptop', 'boot'] },
  { subject: 'Access request: Finance shared drive', category: 'Access', priority: 'Normal', desc: 'Requesting read/write access to the Finance shared drive (\\\\files\\finance) for quarter-end reporting. Manager approval attached.', tags: ['access', 'finance'] },
  { subject: 'Outlook not syncing new mail', category: 'Email', priority: 'Normal', desc: 'Outlook desktop shows mail up to yesterday only. Webmail is current, so the account is fine — looks like a local sync issue.', tags: ['outlook', 'sync'] },
  { subject: 'Slack notifications not arriving', category: 'Software', priority: 'Low', desc: 'Desktop Slack no longer pops notifications for DMs or mentions even though badge counts update. Reinstall did not help.', tags: ['slack'] },
  { subject: 'Monitor flickering on dock', category: 'Hardware', priority: 'Normal', desc: 'External monitor flickers to black for a second every minute when connected through the USB-C dock. Direct HDMI is fine.', tags: ['monitor', 'dock'] },
  { subject: 'Cannot print to floor-3 printer', category: 'Hardware', priority: 'Low', desc: 'Jobs sent to HP-Floor3 sit in the queue and never print. Other users on the floor report the same.', tags: ['printer'] },
  { subject: 'Password reset for SAP', category: 'Access', priority: 'High', desc: 'Locked out of SAP after too many attempts. Need an urgent reset — blocking payroll run today.', tags: ['sap', 'password'] },
  { subject: 'Wi-Fi slow in east wing', category: 'Network', priority: 'Normal', desc: 'Download speeds in the east wing conference rooms drop below 2 Mbps during peak hours. Rest of the building is fine.', tags: ['wifi'] },
  { subject: 'Teams call audio cutting out', category: 'Software', priority: 'High', desc: 'Audio drops intermittently during Teams calls on the new headset. Video stays smooth. Affects client meetings.', tags: ['teams', 'audio'] },
  { subject: 'New hire laptop provisioning', category: 'Hardware', priority: 'Normal', desc: 'Please provision a standard developer laptop for a new engineer starting Monday — dock, monitor, and standard software image.', tags: ['onboarding'] },
  { subject: 'Phishing email reported', category: 'Email', priority: 'Critical', desc: 'User received and clicked a link in a suspected phishing email impersonating the CFO. Credentials may be compromised.', tags: ['security', 'phishing'] },
  { subject: 'Shared mailbox access', category: 'Email', priority: 'Low', desc: 'Requesting access to the support@ shared mailbox to help cover the queue during the holidays.', tags: ['mailbox'] },
  { subject: 'Two-factor device lost', category: 'Access', priority: 'High', desc: 'Lost the phone with the authenticator app. Cannot log into any SSO app until MFA is re-enrolled.', tags: ['mfa', 'sso'] },
  { subject: 'Excel crashes on large file', category: 'Software', priority: 'Normal', desc: 'Excel closes without warning when opening the 80MB regional-sales workbook. Smaller files open fine.', tags: ['excel'] },
  { subject: 'Docking station not charging', category: 'Hardware', priority: 'Normal', desc: 'Laptop no longer charges through the dock; battery drains during the day. Charging via wall adapter works.', tags: ['dock', 'charging'] },
  { subject: 'Guest Wi-Fi portal broken', category: 'Network', priority: 'Low', desc: 'Guests report the captive portal never loads, so they cannot accept terms and get online. Started after the weekend.', tags: ['wifi', 'guest'] },
  { subject: 'CRM login loop', category: 'Software', priority: 'High', desc: 'The CRM redirects back to the login page immediately after signing in. Clearing cookies did not help.', tags: ['crm', 'sso'] },
  { subject: 'Request: second monitor', category: 'Hardware', priority: 'Low', desc: 'Requesting an additional 27-inch monitor to improve productivity for spreadsheet-heavy work.', tags: ['monitor', 'request'] },
  { subject: 'Email delivery delayed', category: 'Email', priority: 'Normal', desc: 'Outbound emails to external partners are delayed 20–30 minutes. Internal mail is instant.', tags: ['email', 'delay'] },
]

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length]
}

// Deterministic-ish spread across statuses; produce 44 tickets.
const STATUS_PLAN: Status[] = [
  'New', 'New', 'New', 'New', 'New',
  'Open', 'Open', 'Open', 'Open', 'Open', 'Open', 'Open',
  'In Progress', 'In Progress', 'In Progress', 'In Progress', 'In Progress', 'In Progress',
  'On Hold', 'On Hold', 'On Hold',
  'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved',
  'Closed', 'Closed', 'Closed', 'Closed', 'Closed', 'Closed',
  'Open', 'In Progress', 'New', 'Resolved', 'Open', 'On Hold', 'In Progress', 'Open', 'New', 'Resolved',
]

function agentName(agents: Agent[], id: string | null): string {
  if (!id) return 'System'
  return agents.find((a) => a.id === id)?.name ?? 'System'
}

export function buildSeedTickets(now = Date.now()): Ticket[] {
  const tickets: Ticket[] = []
  const startNo = 1042

  STATUS_PLAN.forEach((status, i) => {
    const tpl = pick(TEMPLATES, i)
    const requester = pick(REQUESTERS, i + 3)
    // Spread creation across the last ~14 days.
    const ageDays = (i % 14) + (i % 3) * 0.3
    const createdMs = now - ageDays * DAY - (i % 5) * HOUR
    const createdAt = new Date(createdMs).toISOString()

    // Force some open tickets to breach SLA by making them older than target.
    const isTerminal = status === 'Resolved' || status === 'Closed'
    let priority: Priority = tpl.priority
    // A handful of deliberate breaches: high/critical, created long ago, still open.
    const forceBreach = !isTerminal && i % 7 === 0
    if (forceBreach) priority = i % 2 === 0 ? 'Critical' : 'High'

    const slaDueAt = slaDueFrom(createdAt, priority)

    // Assignment: leave New tickets and some others unassigned.
    const unassigned = status === 'New' || i % 6 === 0
    const assigneeId = unassigned ? null : SEED_AGENTS[i % SEED_AGENTS.length].id

    let resolvedAt: string | null = null
    let resolutionNote: string | null = null
    let updatedMs = createdMs + (1 + (i % 6)) * HOUR
    if (isTerminal) {
      const resMs = createdMs + (2 + (i % 10)) * HOUR
      resolvedAt = new Date(resMs).toISOString()
      updatedMs = resMs
      resolutionNote =
        i % 2 === 0
          ? 'Root cause identified and remediated. Verified with the requester before closing.'
          : 'Applied the standard fix and confirmed the issue no longer reproduces.'
    }
    // Make a few resolved tickets resolved *today* so the metric is alive.
    if (status === 'Resolved' && i % 3 === 0) {
      const todayMs = now - (i % 6) * HOUR
      resolvedAt = new Date(todayMs).toISOString()
      updatedMs = todayMs
    }
    const updatedAt = new Date(updatedMs).toISOString()

    const id = `INC-${startNo + i}`
    const activity: Activity[] = [
      {
        id: `${id}-a1`,
        type: 'created',
        actorId: assigneeId ?? SEED_AGENTS[0].id,
        message: `Ticket created by ${requester.name}`,
        at: createdAt,
      },
    ]
    if (assigneeId) {
      activity.push({
        id: `${id}-a2`,
        type: 'assignment',
        actorId: SEED_AGENTS[0].id,
        message: `Assigned to ${agentName(SEED_AGENTS, assigneeId)}`,
        at: new Date(createdMs + HOUR).toISOString(),
      })
    }
    if (status === 'In Progress' || status === 'On Hold' || isTerminal) {
      activity.push({
        id: `${id}-a3`,
        type: 'status',
        actorId: assigneeId ?? SEED_AGENTS[0].id,
        message: `Status changed to In Progress`,
        at: new Date(createdMs + 2 * HOUR).toISOString(),
      })
    }
    if (isTerminal && resolvedAt) {
      activity.push({
        id: `${id}-a4`,
        type: 'resolved',
        actorId: assigneeId ?? SEED_AGENTS[0].id,
        message: `Resolved: ${resolutionNote}`,
        at: resolvedAt,
      })
    }

    const worklog: WorklogEntry[] = []
    const logCount = i % 4
    for (let w = 0; w < logCount; w++) {
      worklog.push({
        id: `${id}-w${w}`,
        authorId: assigneeId ?? SEED_AGENTS[w % SEED_AGENTS.length].id,
        body: pick(
          [
            'Reproduced the issue and gathered logs.',
            'Contacted the requester for more detail.',
            'Applied a workaround; monitoring for recurrence.',
            'Escalated to the network team for review.',
          ],
          i + w,
        ),
        minutesSpent: 15 + ((i + w) % 4) * 15,
        at: new Date(createdMs + (2 + w) * HOUR).toISOString(),
      })
    }

    // Link a couple of related tickets together.
    const linkedTicketIds: string[] = i % 9 === 3 ? [`INC-${startNo + i - 1}`] : []

    tickets.push({
      id,
      subject: tpl.subject,
      description: tpl.desc,
      requesterName: requester.name,
      requesterEmail: requester.email,
      category: tpl.category,
      priority,
      status,
      assigneeId,
      tags: tpl.tags,
      createdAt,
      updatedAt,
      slaDueAt,
      resolvedAt,
      resolutionNote,
      linkedTicketIds,
      activity,
      worklog,
    })
  })

  return tickets
}
