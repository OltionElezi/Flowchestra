# Architecture

## Multi-tenancy model

Flowchestra is **shared-database, shared-schema** multi-tenant: every tenant-scoped row carries a `tenant_id`, and isolation is enforced at the database layer with **PostgreSQL Row-Level Security (RLS)** — not just in application code. This is the cheapest model to operate and the safest default when paired with RLS.

```
                         ┌───────────────────────────────────────────┐
                         │                 Clients                    │
   marketing site ───────┤  Public intake widget · Management console │
   (Next.js, SEO)        │  · Mobile floor app (PWA / RN)             │
                         └───────────────┬───────────────────────────┘
                                         │  HTTPS / JWT (tenant_id claim)
                         ┌───────────────▼───────────────┐
                         │        API / Edge layer        │
                         │  • Auth & tenant resolution     │
                         │  • Business services (below)    │
                         │  • Rate limiting, validation    │
                         └───────────────┬───────────────┘
        ┌───────────────┬────────────────┼────────────────┬───────────────┐
        ▼               ▼                ▼                ▼               ▼
  Intake (AI)     Matching        Quoting         Reservation       Operations
  parse request   score spaces    price event     hold assets       task plans
        │               │                │                │               │
        └──────┬────────┴───────┬────────┴──────┬─────────┴───────┬───────┘
               ▼                ▼               ▼                 ▼
        ┌──────────────────────────────────────────────────────────────┐
        │   PostgreSQL  ·  RLS by tenant_id  ·  Realtime  ·  Storage     │
        └──────────────────────────────────────────────────────────────┘
               ▲                                              ▲
        Conflict engine (triggers + scheduled checks)   Audit log (append-only)
```

## Tenant resolution

1. **Marketing / public** (`flowchestra.com`) — no tenant; the public intake widget posts to a tenant resolved by a venue's public slug.
2. **App** — tenant resolved from the signed-in user's session. A user can belong to several tenants (e.g. an operations group managing multiple venues); the **org/tenant switcher** sets the active `tenant_id`, which is embedded as a JWT claim and used by every query.
3. **Custom domains / subdomains** — `pyramid.flowchestra.com` maps a host to a tenant for white-label deployments.

## Services

- **Intake (AI):** LLM parses free text / email / form into a structured `event_request` (type, attendees, dates, duration, layout, equipment). Deterministic fallback form for low-confidence parses.
- **Matching:** scores each `space` by capacity fit, availability window, required-equipment coverage and historical event-type fit → ranked recommendation with confidence.
- **Quoting:** composes venue + equipment + staffing + cleaning + optional line items into a `quote`; renders a branded PDF proposal.
- **Reservation:** on approval, atomically reserves `assets` (and a `space` time-slot) for the event; decrements live availability.
- **Conflict engine:** DB triggers + scheduled scans detect venue / equipment / staff conflicts and emit `notifications` with a suggested remediation.
- **Operations planner:** expands an approved event into `tasks` across phases (T-7, T-2, event day, post-event), auto-assigned by role/team.
- **Copilot:** tool-calling LLM with read access (scoped by RLS) to answer "can we host X?" and propose next actions.

## Realtime & jobs

- **Realtime:** the management console's "Mission Control" and the mobile alerts subscribe to row changes (events, reservations, notifications) over websockets, scoped to the active tenant.
- **Scheduled jobs:** nightly conflict re-scan, reservation expiry for unconfirmed holds, readiness-score recompute, QR-tag generation.

## Why this shape

- **One source of truth** — every team reads/writes the same records; no email/Excel drift.
- **Tenant isolation without per-tenant infra** — RLS gives strong isolation on shared tables; scales to many venues cheaply.
- **AI is additive, not load-bearing** — every AI action maps to a structured record a human can review and override.
