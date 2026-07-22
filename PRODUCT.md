# Product — Cadence

## Register
product

## What it is
Cadence is an ITSM incident-and-request console for IT support agents and service-desk
teams. It centers on a live ticket queue: agents triage incoming incidents, assign and
own tickets, move them through a defined lifecycle, log work, and keep every ticket
inside its SLA. It is the tool an agent keeps open all shift — dense, fast, and calm
under fluorescent light. The full build spec lives in `PLAN.md`.

## Who it's for
- **Service-desk agents** — work the queue, pick up and resolve tickets, log activity.
- **Team leads / dispatchers** — triage unassigned tickets, balance load across agents,
  watch SLA breaches.
- Single-tenant workspace (one IT org). No end-user self-service portal in v1 — this is
  the agent-facing side.

## Core screens
1. **Queue** — the primary workspace: filterable, sortable ticket list with priority,
   status, assignee, SLA countdown; bulk actions and saved views.
2. **Ticket detail** — full incident record: description, activity timeline, worklog,
   status/priority/assignee controls, SLA panel, linked tickets.
3. **Dashboard** — operational overview: open/breaching counts, volume over time,
   tickets by status/priority/category, agent workload.
4. **Agents** — the team: each agent's open load, resolved count, avg resolution time.
5. **New ticket** — structured intake form (requester, category, priority, description).

## Tone / identity
An operations control console — steady, operational, exact. Dark, low-eyestrain surface
built for hours of queue-watching. Operational green signals health and primary action;
a multi-hue status system encodes ticket state at a glance. Nothing decorative; every
pixel serves triage. A professional control-room instrument, not a cheerful SaaS.

## Persistence & auth
- PERSISTENCE: local (localStorage via zustand) — UI-only, no backend in v1.
- AUTH: login — agents sign in; tickets carry ownership and per-agent workload.

## Notes
- Do not stop to "initialize project context" — the context is already set up here.
- Never scaffold, install dependencies, or run a dev server; the platform owns the
  build and preview.
