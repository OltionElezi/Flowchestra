# Backend

REST-ish JSON API (or RPC via the BaaS). Every request carries a verified JWT whose `tenant_id` + `role` claims set the RLS context. All list endpoints are implicitly tenant-scoped.

## API surface (representative)

```
# Auth & tenancy
POST   /auth/login                      → session
GET    /me                              → user + memberships (for the tenant switcher)
POST   /tenants/:id/switch              → re-issue JWT with active tenant_id

# Intake & events
POST   /event-requests                  { raw_text, channel }     → parsed request (AI)
GET    /event-requests?status=new
POST   /events/:id/match                → ranked space recommendations
POST   /events                          → create from a matched request
GET    /events?status=scheduled
POST   /events/:id/transition           { to: "approved" }        → advances workflow

# Quotes
POST   /events/:id/quote                → generated quote + line items
POST   /quotes/:id/send                 → render PDF, email client

# Assets & inventory
GET    /assets?type=chairs&available_between=...
POST   /assets/:code/move               { to_space_id }           → appends location log
POST   /events/:id/reserve              { items:[{type,qty}] }     → reservations (atomic)
GET    /availability?type=...&from=...&to=...

# Operations
GET    /events/:id/tasks
PATCH  /tasks/:id                       { done }
GET    /conflicts?status=open

# Copilot
POST   /copilot/ask                     { question }              → structured answer (tool-calling)

# Realtime channels (websocket): events:{tenant}, notifications:{membership}
```

## Event workflow state machine

The `event.status` column is governed by an explicit, audited state machine. Illegal transitions are rejected; every transition writes an `audit_log` row.

```
 inquiry ─► review ─► proposal ─► approved ─► scheduled ─► setup ─► live ─► completed
    │          │          │
    └──────────┴──────► declined / cancelled (terminal)
```

| Transition | Guard |
|---|---|
| inquiry → review | request parsed (or manually triaged) |
| review → proposal | a space is matched & selected |
| proposal → approved | quote accepted by client |
| approved → scheduled | assets reserved, **no open conflicts** |
| scheduled → setup | within setup window, task plan exists |
| setup → live | event start time reached |
| live → completed | event end + teardown tasks done |

## Atomicity & concurrency

- **Reservations** are created in a transaction that re-checks availability under a row lock, so two simultaneous approvals can't oversell the same 250 chairs.
- **Conflict detection** runs both **synchronously** on reserve/transition (fast guard) and as a **scheduled re-scan** (catches changes to shared assets across tenants' own events).
- **Holds expire**: unconfirmed `reservation.status='held'` is released by a job after N hours, freeing inventory.

## AI services

- **Intake parser** — LLM with a strict JSON schema; returns `parsed` + `confidence`. Below a threshold, the UI falls back to a structured form pre-filled with whatever was extracted.
- **Proposal generator** — turns the quote + event into branded prose for the PDF.
- **Copilot** — tool-calling agent. Tools are thin wrappers over the *same* read endpoints (availability, matching, conflicts), so answers are grounded in live tenant data and respect RLS. It never writes directly — it proposes an action the user confirms.

## Jobs (scheduled)
`reservation-expiry` · `conflict-rescan` · `readiness-recompute` · `qr-generate` · `digest-notifications`.
