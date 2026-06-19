# Security

Security model for a multi-tenant platform: the cardinal rule is **no tenant can ever see or touch another tenant's data**, enforced in depth.

## 1. Tenant isolation (defense in depth)
1. **Database RLS (primary).** Every tenant-scoped table has Row-Level Security keyed on `tenant_id = current_setting('app.tenant_id')`. Even a bug in application code cannot leak cross-tenant rows.
2. **Verified JWT claims.** `app.tenant_id` is set per request *only* from a signed token claim, never from a client-supplied body/header.
3. **Application guard.** Services also filter by tenant as a redundant layer and for clearer errors.
4. **Storage.** Files (logos, generated PDFs) live under tenant-prefixed paths with signed, expiring URLs.

## 2. Authentication
- Email + password with strong hashing, OAuth providers, and optional **SSO/SAML** on the enterprise (Multi-venue) plan.
- Short-lived access tokens + rotating refresh tokens; sessions revocable per device.
- **MFA** available; required for `owner`/`admin` roles on enterprise tenants.

## 3. Authorization — RBAC
Roles live on `membership(tenant_id, user_id, role)`, so the same person can be `admin` of one venue and `crew` at another.

| Role | Capabilities |
|---|---|
| **owner** | Billing, tenant settings, manage admins, delete tenant |
| **admin** | Manage members, spaces, asset catalog, approve events |
| **ops** | Create/match/quote events, reserve assets, plan tasks |
| **crew** | View assigned tasks, scan & move assets, read alerts |
| **viewer** | Read-only dashboards (e.g. finance, leadership) |

Enforced at the API and mirrored in RLS `with check` policies for writes. The UI hides actions a role can't perform (but the server is the source of truth).

## 4. Data protection
- **In transit:** TLS everywhere; HSTS on web.
- **At rest:** database & storage encryption; secrets in a managed vault, never in code.
- **PII minimization:** client contact data scoped to the tenant; configurable retention.
- **Audit log:** append-only `audit_log` records actor, action, before/after for every state change — supports the challenge requirement of "a complete record of decisions, changes and approvals."

## 5. Application security
- Input validation + schema enforcement on every endpoint; parameterized queries (no string-built SQL).
- Rate limiting and abuse protection on public endpoints (the marketing intake widget especially).
- CSRF protection for cookie sessions; strict CORS allow-list.
- **AI safety:** the copilot's tools are read-only and RLS-scoped; prompt-injection in a request's free text can't escalate privileges or cross tenants because every tool call still runs as the caller.
- Dependency scanning, least-privilege service credentials, structured security logging + alerting.

## 6. Compliance posture
- GDPR-aligned (EU/Albania): data export & erasure per tenant, processing records, DPA-ready.
- Backups with point-in-time recovery; documented incident-response runbook.
- Principle of least privilege for staff operational access to production.
