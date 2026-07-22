# PLAN.md

## APP
- Name: Cadence
- An ITSM incident-and-request console where IT support agents work a live ticket queue —
  triage, assign, drive tickets through their lifecycle, log work, and stay inside SLA.
- Target users: service-desk agents and team leads/dispatchers in a single IT organization.
- Primary device: desktop (dense queue work); fully responsive down to tablet/mobile for
  on-call triage.

## FEATURES

1. **Ticket queue**
   The primary workspace. A dense, sortable table of tickets showing ticket ID, subject,
   requester, category, priority, status, assignee, and a live SLA countdown. Column-sort,
   multi-select rows, and a sticky toolbar with search + filters.
   - Acceptance: table lists all tickets; clicking a row opens the ticket detail; sorting by
     any column works; a live "time to SLA breach" value renders per row and turns to the
     `error` color when overdue; row selection enables bulk actions.

2. **Filtering & saved views**
   Filter the queue by status, priority, assignee (incl. "Unassigned" and "Assigned to me"),
   and category, plus a free-text search over subject/requester/ID. Filter state is
   reflected in the toolbar as removable chips. Ship preset views as tabs: "My open",
   "Unassigned", "Breaching SLA", "All open", "Recently resolved".
   - Acceptance: each filter narrows the table immediately; active filters show as
     dismissable chips with a "Clear all"; switching preset tabs updates the result set and
     the visible count; an empty result shows a real empty state, not a blank table.

3. **Ticket detail & lifecycle**
   Full incident record on its own route: subject, rich description, requester, category,
   priority, assignee, tags, created/updated timestamps, linked tickets, an activity
   timeline, and a worklog. Status moves through a defined lifecycle:
   `New → Open → In Progress → On Hold → Resolved → Closed` (plus reopen from Resolved/Closed
   back to Open). Changing status, priority, or assignee writes an entry to the activity
   timeline.
   - Acceptance: every field is editable inline or via a control; only valid status
     transitions are offered; each change appends a timestamped, attributed activity entry;
     resolving prompts for a resolution note; the SLA panel shows target, elapsed, and
     remaining time.

4. **Create ticket**
   Structured intake form: requester (name + email), subject, category, priority,
   description, optional assignee and tags. Validates required fields and email format;
   assigns the next sequential ticket ID and default status `New`; computes an SLA due time
   from priority.
   - Acceptance: submitting with invalid/missing fields shows inline errors and blocks save;
     a valid submit creates the ticket, toasts success, and navigates to its detail; priority
     drives the SLA target (e.g. Critical 4h, High 8h, Normal 24h, Low 72h).

5. **Assignment & bulk actions**
   Assign/reassign a ticket to an agent from the detail view and from the queue. Queue bulk
   actions on selected rows: assign to agent, change status, change priority, add tag.
   - Acceptance: assigning updates the ticket, the agent's open load, and the timeline; bulk
     action applies to all selected rows and toasts a summary ("6 tickets assigned to Dana");
     "Assign to me" uses the signed-in agent.

6. **Operations dashboard**
   At-a-glance operational health: metric tiles (open, unassigned, breaching SLA, resolved
   today), a ticket-volume-over-time area chart (created vs resolved, last 14 days), a
   tickets-by-status donut, a by-priority bar, and a by-category breakdown.
   - Acceptance: every metric derives from live ticket data; charts use the chart tokens and
     re-render as tickets change; each tile deep-links into the matching filtered queue view.

7. **Agents & workload**
   The team roster: each agent's avatar, name, role, current open load, resolved count, and
   average resolution time, plus a small per-agent status breakdown. Used to balance
   dispatch.
   - Acceptance: metrics compute from tickets; clicking an agent filters the queue to their
     tickets; an agent with no open tickets shows a clear "No open tickets" state.

8. **Authentication (login)**
   Agents sign in before using the console. The signed-in agent identity drives "Assigned to
   me", "Assign to me", and activity attribution.
   - Acceptance: unauthenticated users see the login page; after sign-in they land on the
     Queue; the current agent appears in the sidebar footer with a sign-out action.

## SCREENS

- **Login** (`/login`) — template auth surface. Product name/logo, sign-in form, quiet
  branded background. (Built per the authentication skill.)
- **Queue** (`/`) — app shell (sidebar + top bar) with the ticket table, preset-view tabs,
  search, filter controls, active-filter chips, and bulk-action bar when rows are selected.
  - Loading: skeleton rows. Empty (no tickets at all): "No tickets yet — create the first."
    Empty (filtered): "No tickets match these filters" + Clear all. Error: inline retry card.
- **Ticket detail** (`/tickets/:id`) — two-column: left = subject, description, activity
  timeline, worklog composer; right = status/priority/assignee controls, SLA panel, metadata,
  linked tickets. Back-to-queue link/breadcrumb.
  - Loading: skeleton. Not found: "Ticket #### not found" with a link back to the queue.
- **New ticket** (`/tickets/new`) — the intake form in a focused single-column layout with
  inline validation and a sticky save bar.
- **Dashboard** (`/dashboard`) — metric tiles row, then chart grid.
  - Loading: skeleton tiles + chart placeholders. Empty: "No data yet" per chart.
- **Agents** (`/agents`) — roster grid of agent cards with workload stats.
  - Loading: skeleton cards. Empty per-agent: "No open tickets".
- **404 / not-found** — friendly fallback with a link home.

Global: left **sidebar** nav (Queue, Dashboard, Agents, + New ticket CTA), agent identity +
sign-out in the footer; top bar with global search and a light/dark toggle (dark default).

## DATA MODEL & STATE

- **PERSISTENCE: local** — all data lives in the browser via localStorage, managed through a
  zustand store in `src/lib/store.ts`. No backend. Seed the store on first run with plentiful
  realistic data; the store owns tickets, agents, and derived selectors. Data hooks in
  `src/data/` wrap the store to expose loading/empty/error-shaped reads to views.
- **AUTH: login** — the app has a sign-in; the builder builds the `/login` route via the
  authentication skill. The signed-in agent is the current user for attribution and "me"
  filters.

### Entities

**Agent**
- `id` (string), `name` (string), `email` (string), `role` (`"Agent" | "Lead" | "Admin"`),
  `avatarUrl` (string), `active` (boolean).

**Ticket**
- `id` (string, e.g. `"INC-1042"`), `subject` (string), `description` (string),
- `requesterName` (string), `requesterEmail` (string),
- `category` (`"Hardware" | "Software" | "Network" | "Access" | "Email" | "Other"`),
- `priority` (`"Critical" | "High" | "Normal" | "Low"`),
- `status` (`"New" | "Open" | "In Progress" | "On Hold" | "Resolved" | "Closed"`),
- `assigneeId` (string | null),
- `tags` (string[]),
- `createdAt` (ISO string), `updatedAt` (ISO string), `slaDueAt` (ISO string),
  `resolvedAt` (ISO string | null), `resolutionNote` (string | null),
- `linkedTicketIds` (string[]),
- `activity` (Activity[]) — timeline entries,
- `worklog` (WorklogEntry[]).

**Activity** — `id`, `type` (`"created" | "status" | "priority" | "assignment" | "comment" | "resolved" | "reopened"`), `actorId` (string), `message` (string), `at` (ISO string).

**WorklogEntry** — `id`, `authorId`, `body` (string), `minutesSpent` (number), `at` (ISO string).

- Use `as const` objects + union types for CATEGORIES, PRIORITIES, STATUSES, and the SLA-hour
  map (Critical 4 / High 8 / Normal 24 / Low 72). No `enum`.

### Seed data requirements
- **~10 agents** with realistic names, roles (mostly Agent, 2 Leads, 1 Admin), emails, and
  avatars.
- **40+ tickets** spread realistically across all statuses, priorities, and categories; a
  believable mix of assigned/unassigned; timestamps spanning the last ~14 days so the volume
  chart and "resolved today" are alive; several deliberately breaching SLA (past `slaDueAt`,
  still open) and several resolved with resolution notes; each ticket has 2–6 activity entries
  and 0–3 worklog entries. Realistic IT subjects ("VPN drops every few minutes",
  "Laptop won't boot after update", "Access request: Finance shared drive").

## COMPONENTS
- **Shell/nav**: Sidebar, Sheet (mobile nav), Button, Avatar, DropdownMenu, Separator, Tooltip.
- **Queue**: Table, Checkbox (row select), Tabs (preset views), Input (search),
  Select/DropdownMenu (filters), Badge (status/priority chips), Popover, ScrollArea.
- **Ticket detail**: Card, Badge, Select, Textarea, Button, Tabs (Activity/Worklog),
  Avatar, Separator, AlertDialog (reopen/close confirm), Dialog (link ticket).
- **Create/edit**: Form primitives (Label, Input, Textarea, Select), inline error text.
- **Dashboard**: Card (metric tiles), recharts (AreaChart, PieChart/donut, BarChart) via
  `var(--chart-1..5)`.
- **Agents**: Card, Avatar, Progress (load), Badge.
- **Feedback/states**: Skeleton (loading), empty-state component, Sonner toasts, Badge.

## DESIGN SYSTEM

- **Color mode: dark (default).** Scene: a service-desk agent works a dense ticket queue in
  an open-plan IT ops room, eyes on the screen for hours across a shift, triaging by
  priority and watching SLA countdowns. Long-dwell, monitoring-adjacent work under mixed
  fluorescent light forces a low-eyestrain dark console. Light mode ships as a full toggle.
- **Color strategy: restrained, with a committed status system.** Tinted near-black neutrals
  carry the surface; operational **green** is the single brand/action color (primary buttons,
  active nav, focus ring, "healthy"), and a deliberate multi-hue chart ramp encodes ticket
  state — this is where color earns its keep in an ops tool.
- **Brand hue: green, OKLCH hue 150** (seed `oklch(0.60 0.158 150)`), reading as
  operational/uptime rather than earthy. Neutrals tinted ~0.008–0.012 chroma toward 150.
- **Palette (dark, primary tokens):**
  - background `oklch(0.17 0.008 150)`, card/popover `oklch(0.21 0.010 150)`,
    sidebar `oklch(0.15 0.008 150)`.
  - foreground `oklch(0.95 0.006 150)`, muted-foreground `oklch(0.72 0.012 150)`.
  - primary `oklch(0.70 0.145 150)` with primary-foreground `oklch(0.18 0.020 150)`
    (dark text on bright green — the readable, conventional pairing).
  - border/input `oklch(0.28 0.010 150)`, ring = primary.
  - destructive `oklch(0.62 0.200 25)`.
  - Full light + dark token sets are in `theme.json` (source of truth).
- **Semantic / status colors** (mapped to real ticket state, encoded via chart ramp + badges):
  - New → info blue `chart-3` (h 245); In Progress → amber `chart-2` (h 80);
    On Hold → violet `chart-4` (h 300); Open → primary green (neutral-active);
    Resolved/Closed → green `chart-1` (h 150); **Breaching SLA / Critical → red**
    `chart-5`/destructive (h 25). Priority uses the same red→amber→neutral scale.
- **Contrast (WCAG AA):** body `foreground` on `background` ≈ 12:1; `muted-foreground`
  ≈ 4.5:1+ (secondary text, not placeholders). Status badges use tinted-fill + same-hue text
  or dark text on the bright green primary. No muted-gray body text on tinted surfaces.
- **Font:** headings **Archivo** (a mechanical, signage-grade grotesque — control-room
  labeling), body/UI **Public Sans** (a highly legible humanist sans built for dense forms
  and tables). Paired on a contrast axis (industrial grotesque vs humanist sans), not two
  similar sans. Numeric data uses `tabular-nums`. Not a mono display face.
- **Layout:** persistent left sidebar (collapses to a Sheet on mobile) + top bar; dense
  table-first content zones with comfortable 12–16px cell padding; airier dashboard grid.
  Dark-mode strategy: swap the full token set via the `.dark` class (both sets in
  `theme.json`), never per-component color overrides.
- **Corner radius: `0.25rem`** — crisp and instrument-like; a control console reads as
  precise, not friendly-rounded. Full-pill only on small status/priority badges.
- Avoid AI tells: no purple gradients, no gradient text, no cream/beige body bg, no colored
  side-stripe borders (use full hairline borders + tinted fills for status), no ghost-card
  (1px border + wide soft shadow) pattern.

## NOTES
- v1 is agent-facing only — no end-user self-service portal, no knowledge base, no change
  management or CMDB (deferred; the data model leaves room to add them).
- "SLA breach" is computed client-side by comparing `slaDueAt` to now; no notifications/email.
- Ticket IDs are sequential `INC-####`; created via the intake form increment the max.
- All data is local to the browser (localStorage); clearing storage resets to seed data.
- Resolved vs Closed: Resolved is agent-confirmed fix (reopenable); Closed is final.
