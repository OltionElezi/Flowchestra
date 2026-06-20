# Flowchestra — system

## What it is

Flowchestra is a multi-tenant, AI-assisted event-operations platform. Venues that host events — conferences, exhibitions, workshops, performances, community gatherings — run their back-of-house on emails, spreadsheets, phone calls and WhatsApp. A simple request triggers hours of back-and-forth: which space fits, is it free, what does it cost, do we have enough chairs and mics, where are they, who sets up, what conflicts exist. There is no single source of truth.

Flowchestra turns one plain-language request into a fully executable operational plan in minutes, and keeps every team reading and writing the same records. AI is additive, never load-bearing: every AI action maps to a structured record a human can review and override.

## The seven capabilities

| # | Capability | What it does |
|---|---|---|
| 1 | **AI intake** | Free text (or an email/form) is parsed into a structured `event_request` — type, attendees, dates, duration, layout, equipment — with a confidence score. Below a confidence threshold the client falls back to a structured form pre-filled with whatever was extracted. |
| 2 | **Smart space matching** | Each `space` is scored against the request (capacity fit, availability window, equipment coverage) and returned as a ranked recommendation. |
| 3 | **Instant quote** | A `quote` composes venue + AV/equipment + staffing + cleaning line items into a total, rendered as a branded PDF proposal. |
| 4 | **Asset reservation + live availability** | On reserve, assets are held atomically for the event's window; availability is derived live from `reservation` rows, so two approvals can't oversell the same stock. |
| 5 | **Conflict detection** | Venue / equipment / staff conflicts are flagged with a severity and a suggested fix — synchronously on reserve/transition and again on a scheduled re-scan. |
| 6 | **Operations planner** | An approved event auto-generates a `task` plan across four phases — T-7, T-2, event day, post-event — assigned by team. |
| 7 | **Copilot** | A read-only, RLS-scoped Q&A surface answers "can we host 220 next Friday?" grounded in the workspace's live inventory and spaces. It never writes — it proposes an action the user confirms. |

## Multi-tenancy & isolation

Flowchestra is **shared-database, shared-schema** multi-tenant. Every tenant-scoped row carries a `tenant_id`, and isolation is enforced at the database layer with PostgreSQL **Row-Level Security (RLS)** — not just in application code.

- A user signs in once and can belong to several workspaces. `/me` returns every membership; the **workspace switcher** calls `/tenants/:id/switch`, which re-issues an access token whose `tenant_id` and `role` claims set the RLS context for every subsequent query.
- `app.tenant_id` is set per request only from the verified token claim, never from a client body or header. A bug in application code cannot leak cross-tenant rows.
- Writes are additionally checked against the caller's membership role in RLS `with check` policies. The UI hides actions a role can't perform, but the server is the source of truth.
- The `tenant` and `user` tables are global (not tenant-scoped); when a handler touches them it filters by the active tenant explicitly as a defense-in-depth layer.

The fourteen tenant-scoped tables (each gets an RLS policy) are: `membership`, `space`, `asset_type`, `asset`, `asset_location_log`, `event_request`, `event`, `quote`, `quote_line`, `reservation`, `task`, `conflict`, `notification`, `audit_log`.

## Data model

All ids are `uuid`; tenant-scoped tables carry `tenant_id` plus `created_at` / `updated_at`.

| Table | Holds | Relates to |
|---|---|---|
| `tenant` | A workspace: `name`, `slug`, `plan`, `branding(accent, logo_url)`, `currency`, `timezone`, `status`. | Parent of everything tenant-scoped. |
| `user` | Global identity: `email`, `name`, `password_hash`, `is_platform_admin`. | Joins to tenants via `membership`. |
| `membership` | The join that scopes a user to a tenant and grants a `role` (`owner`/`admin`/`ops`/`crew`/`viewer`) and a `status` (`active`/`invited`/`suspended`). Unique `(tenant_id, user_id)`. | `tenant` ↔ `user`. |
| `space` | A space in the building: `name`, `kind` (`hall`/`corridor`/`entrance`/`outdoor`/`unit`), `capacity`, `color`, `features`, and the real-building model — `floor` (a label, e.g. `Kati 0`), `floor_level` (an int that orders floors: `-1` basement → `3`), `unit_code` (the radial unit number, e.g. `U-03`) and `tenant_name` (the occupant brand leasing a unit, e.g. `TUTO`). | Holds events; assets live in it. |
| `asset_type` | A catalog entry: `name`, `category` (`seating`/`tables`/`audio`/`video`/`staging`/`misc`), `unit`. | Parent of `asset`. |
| `asset` | A tracked object: `code` (unique per tenant, QR), `label`, `status`, `current_space_id`, `qty` (batch count, e.g. chairs ×250). | Belongs to an `asset_type`, sits in a `space`. |
| `asset_location_log` | Append-only move history: `from_space_id`, `to_space_id`, `moved_by`, `scanned_at`. Every QR scan appends a row. | One per `asset` move. |
| `event_request` | Raw intake: `raw_text`, `channel`, `parsed` (jsonb), `confidence`, `status`. | Becomes an `event`. |
| `event` | The scheduled event: `name`, `type`, `space_id`, `starts_at`, `ends_at`, `attendees`, `status` (workflow), `readiness`. | Anchors quotes, reservations, tasks, conflicts. |
| `quote` | A proposal: `currency`, `total`, `status` (`draft`/`sent`/`accepted`/`rejected`), `pdf_url`. | One+ per `event`. |
| `quote_line` | A line item: `label`, `amount`, `kind` (`venue`/`equipment`/`staffing`/`cleaning`/`option`). | Belongs to a `quote`. |
| `reservation` | The unit of allocation: `resource_type` (`asset`/`space`), `resource_id`, `qty`, `starts_at`, `ends_at`, `status` (`held`/`confirmed`/`released`). Powers live availability and conflict checks. | Belongs to an `event`. |
| `task` | Operational work: `title`, `phase` (`t7`/`t2`/`event_day`/`post`), `assignee_membership_id`, `team`, `done`, `due_at`. | Belongs to an `event`. |
| `conflict` | A flagged clash: `kind` (`venue`/`equipment`/`staff`), `detail`, `severity`, `status` (`open`/`resolved`), `suggestion`. | Belongs to an `event`. |
| `notification` | A message to a member: `recipient_membership_id`, `kind`, `title`, `body`, `read`. | Per `membership`. |
| `audit_log` | Append-only record of every state change: `actor_id`, `action`, `entity`, `entity_id`, `before`, `after`, `at`. | Per tenant. |

**Live availability** is derived, not stored. For a window, available stock = an asset type's `qty` minus the sum of overlapping `held`/`confirmed` reservations. RLS already scopes the query to the active tenant.

## The Pyramid building model

The flagship tenant, the **Pyramid of Tirana**, is a real multi-floor radial building: each floor (`Kati`) is a ring of numbered radial units around a central atrium. Every `space` carries a `floor` label, a `floor_level` (which orders the floors) and a `unit_code` (the unit number on the floor plan), so the spaces reconstruct the actual building. The seed models four floors:

| Floor | `floor_level` | Spaces (unit code) |
|---|---|---|
| **Kati -1** (basement) | `-1` | Central Store `B-01` (asset storage), Technical Plant `B-02`, Club Pyramid `B-03` |
| **Kati 0** (ground) | `0` | Blue Hall `U-01`, Orange Hall `U-02`, Atrium Corridor `U-00`, plus the shop units iCYS `U-03`, BAna's Café `U-04`, Artisan Shop `U-05`, USA Corner `U-06` |
| **Kati 1** (first) | `1` | Green Hall `U-10`, Yellow Hall `U-11`, plus TUTO studios A–D `U-12`…`U-15` |
| **Kati 3** (top) | `3` | Panorama Hall `U-30`, Skybar `U-31` |

Alongside the named halls (kind `hall`), the radial shops and studios are spaces of kind `unit`, each carrying a `tenant_name` — the occupant brand that leases it (`TUTO`, `iCYS`, `BAna's`, `ARTISAN SHOP`…). The four named halls each own a hall color (Blue / Orange / Green / Yellow), which propagates from the `space.color` onto the event, the calendar and the dashboard. An event **binds to one space on a floor** via `event.space_id`: matching ranks the spaces by capacity fit and availability, the operator selects one, and that space's color and floor then identify the event everywhere it appears. The four hall colors are space colors assigned by the tenant — they are not the platform brand or the tenant accent.

`GET /building` reconstructs this view: it returns `{ floors: [{ floor, floorLevel, spaces: [...] }], totals }`, with spaces grouped by floor (ordered by `floor_level`, nulls last) and each space carrying its `nextEvent` — the next approved/scheduled/in-setup/live event in that space. The console's **Building** screen renders it: floors as sections, units as tiles showing the unit code, occupant brand, capacity and next-event status.

## Roles & permissions

Roles live on `membership`, so the same person can be `admin` of one workspace and `crew` at another. The write-capable roles are **owner, admin, ops** (`WRITE_ROLES`); `crew` and `viewer` are read-only on operational data.

| Role | Capabilities |
|---|---|
| **owner** | Billing, workspace settings, manage admins, delete the workspace. |
| **admin** | Manage members, spaces and the asset catalog; approve events. |
| **ops** | Create / match / quote events, reserve assets, plan and update tasks. |
| **crew** | View assigned tasks, scan and move assets, read alerts. |
| **viewer** | Read-only dashboards (e.g. finance, leadership). |

| Action | owner | admin | ops | crew | viewer |
|---|---|---|---|---|---|
| Read dashboards / calendar / inventory | ✓ | ✓ | ✓ | ✓ | ✓ |
| Create request, match, create event | ✓ | ✓ | ✓ | | |
| Generate quote, reserve assets | ✓ | ✓ | ✓ | | |
| Transition event workflow | ✓ | ✓ | ✓ | | |
| Update tasks (done) | ✓ | ✓ | ✓ | (assigned) | |
| Scan & move assets | ✓ | ✓ | ✓ | ✓ | |
| Read audit log | ✓ | ✓ | | | |
| Change workspace settings / accent | ✓ | ✓ | | | |
| Manage team / billing | ✓ | (members) | | | |

Beyond per-workspace roles, a user may carry the global `is_platform_admin` flag — the platform superadmin who operates across all tenants. It sits on the `user` record (not on any `membership`), is carried as a `platform_admin` claim in the access token, and gates the `/admin/*` back-office routes via `requirePlatformAdmin`. Those routes run on an elevated, RLS-bypassing database connection so they can aggregate across every tenant — the one path that crosses tenant boundaries, reserved for platform operations. Ordinary tenant users always run under RLS scoped to their active `tenant_id`. See [`ADMIN.md`](./ADMIN.md).

## Event workflow state machine

`event.status` is governed by an explicit, server-guarded state machine ([`packages/shared/src/index.ts`](../packages/shared/src/index.ts) → `EVENT_TRANSITIONS`). Illegal transitions are rejected with `409`, and every transition writes an `audit_log` row and broadcasts a realtime `event.changed`.

```
inquiry → review → proposal → approved → scheduled → setup → live → completed
```

| From | Legal transitions | Guard (intent) |
|---|---|---|
| `inquiry` | `review`, `declined`, `cancelled` | Request parsed or manually triaged. |
| `review` | `proposal`, `declined`, `cancelled` | A space is matched and selected. |
| `proposal` | `approved`, `declined`, `cancelled` | Quote accepted by the client. |
| `approved` | `scheduled`, `cancelled` | Assets reserved, no open conflicts. |
| `scheduled` | `setup`, `cancelled` | Within the setup window, task plan exists. |
| `setup` | `live`, `cancelled` | Event start time reached. |
| `live` | `completed` | Event end plus teardown tasks done. |
| `completed` | — | Terminal. |
| `declined` | — | Terminal. |
| `cancelled` | — | Terminal. |

(New events created from a matched request start at `review`.)

## The console

The management console ([`apps/web/src/screens/Console.tsx`](../apps/web/src/screens/Console.tsx)) is tenant-themed via a `[data-tenant]` scope and shows a live socket indicator. Its navigation maps one-to-one to the capabilities above:

| Nav item | Screen |
|---|---|
| Mission Control | Upcoming events, KPIs (upcoming events, open conflicts, spaces), live inventory. |
| Copilot | Grounded Q&A over live inventory and spaces. |
| New Request | AI intake → structured parse → match → create event. |
| Calendar | Events over time, colored by hall. |
| Building | The venue as floors and units — each floor a section, each space a tile with its unit code, occupant brand, capacity and next event. |
| Inventory | Asset catalog with live availability and locations. |
| Operations | The phased task plan (T-7 / T-2 / event day / post). |
| Analytics | Events by type and space, revenue by month, asset usage, readiness. |
| Billing | Quotes and invoices. |
| Audit Log | The append-only record (owner/admin only). |
| Settings & Team | Team & roles, workspace settings (name, accent, currency, timezone), spaces. |
| Platform | The superadmin back-office — monitor every tenant, provision new workspaces, manage platform admins. Shown only to users with `is_platform_admin` (see [`ADMIN.md`](./ADMIN.md)). |
