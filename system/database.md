# Database

PostgreSQL. **Shared-schema multi-tenancy:** every tenant-scoped table has a `tenant_id uuid not null references tenant(id)`, and **Row-Level Security** restricts every row to the caller's active tenant. All ids are `uuid`; all tables carry `created_at`, `updated_at`.

## Entity-relationship overview

```
 tenant ──┬──< membership >── user
          │        (role: owner|admin|ops|crew|viewer)
          ├──< space            (Pyramid: Blue/Orange/Green/Yellow halls + in-between)
          ├──< asset_type ──< asset (QR-tagged) >── asset_location_log
          ├──< event_request ──> event ──┬──< quote ──< quote_line
          │                              ├──< reservation >── asset / space
          │                              ├──< task (phase, assignee)
          │                              └──< conflict
          ├──< notification
          └──< audit_log (append-only)
```

## Core tables

### Tenancy & identity
- **tenant** — `id, name, slug, plan, branding(jsonb: accent, logo_url), custom_domain, status`.
- **user** — `id, email, name, avatar_url, auth_provider` (global identity; may belong to many tenants).
- **membership** — `id, tenant_id, user_id, role, status`. The join that scopes a user to a tenant + grants a role. **Unique(tenant_id, user_id).**

### Spaces & assets
- **space** — `id, tenant_id, name, kind(hall|corridor|entrance|outdoor), capacity, color, features(jsonb), floor`. (Pyramid → 4 halls + transitional spaces.)
- **asset_type** — `id, tenant_id, name, category(seating|tables|audio|video|staging|misc), unit`.
- **asset** — `id, tenant_id, asset_type_id, code(unique, QR), label, status(available|reserved|in_setup|maintenance), current_space_id, qty` (qty for batch assets like "chairs ×250").
- **asset_location_log** — `id, tenant_id, asset_id, from_space_id, to_space_id, moved_by, scanned_at`. Every QR scan appends a row → full provenance.

### Requests, events & money
- **event_request** — `id, tenant_id, raw_text, channel(web|mobile|email|form), parsed(jsonb), confidence, status(new|reviewing|matched|declined), created_by`.
- **event** — `id, tenant_id, request_id, name, type, space_id, starts_at, ends_at, attendees, status` (workflow state, see backend.md), `readiness numeric`.
- **quote** — `id, tenant_id, event_id, currency, total, status(draft|sent|accepted|rejected), pdf_url`.
- **quote_line** — `id, quote_id, label, amount, kind(venue|equipment|staffing|cleaning|option)`.

### Reservations, tasks, conflicts
- **reservation** — `id, tenant_id, event_id, resource_type(asset|space), resource_id, qty, starts_at, ends_at, status(held|confirmed|released)`. The unit of allocation; powers live availability and conflict checks.
- **task** — `id, tenant_id, event_id, title, phase(t7|t2|event_day|post), assignee_membership_id, team, done, due_at`.
- **conflict** — `id, tenant_id, event_id, kind(venue|equipment|staff), detail, severity, status(open|resolved), suggestion`.

### Cross-cutting
- **notification** — `id, tenant_id, recipient_membership_id, kind, title, body, read, created_at`.
- **audit_log** — `id, tenant_id, actor_id, action, entity, entity_id, before(jsonb), after(jsonb), at`. Append-only; never updated/deleted.

## Live availability (derived, not stored)

```sql
-- chairs free for a window, for the active tenant (RLS already scopes tenant_id)
select a.qty
       - coalesce(sum(r.qty) filter (
           where r.status in ('held','confirmed')
             and tstzrange(r.starts_at, r.ends_at) && tstzrange($1, $2)
         ), 0) as available
from asset a
where a.asset_type_id = $3
group by a.qty;
```

## Tenant isolation (RLS sketch)

```sql
alter table event enable row level security;

create policy tenant_isolation on event
  using (tenant_id = current_setting('app.tenant_id')::uuid);

-- writes additionally checked against the caller's membership role
create policy ops_can_write on event for all
  using (tenant_id = current_setting('app.tenant_id')::uuid)
  with check (
    exists (select 1 from membership m
            where m.tenant_id = event.tenant_id
              and m.user_id = auth.uid()
              and m.role in ('owner','admin','ops')));
```

`app.tenant_id` is set per request from the verified JWT claim; a user can never read or write across tenants even if application code has a bug.

## Indexing notes
- Composite `(tenant_id, status)` on `event`, `asset`, `reservation` — the dashboards filter on both.
- GiST index on `tstzrange(starts_at, ends_at)` for reservation/space overlap (conflict detection).
- Unique `(tenant_id, code)` on `asset` for QR scans.
