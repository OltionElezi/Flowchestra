# Flowchestra — administration

Two levels of administration. **Tenant admins** (owners/admins) run a single workspace — its team, spaces and settings. **Platform superadmins** (`is_platform_admin`) operate across the whole platform — monitoring tenants, provisioning new workspaces, and managing users. Tenant data stays isolated from platform-level users by the same Row-Level Security that protects every tenant.

---

## Part 1 — Tenant admin

Tenant administration happens under **Settings & Team**, which has three tabs: **Team & roles**, **Workspace**, and **Spaces**. Only **owner** and **admin** can change anything here; other roles see it read-only.

### Managing the team

The Team tab lists members with their role and status, and documents what each role can do. Membership status is one of `active`, `invited` or `suspended` — shown as a status pill (active → Available, invited → Pending, suspended → In setup).

| Action | What it does | Who can do it |
|---|---|---|
| **Invite a user** | Add a person by email and assign a role; they appear as `invited` until they accept, then become `active`. | owner, admin |
| **Change role** | Move a member between `owner` / `admin` / `ops` / `crew` / `viewer`. | owner, admin (see rules below) |
| **Suspend** | Set a member to `suspended` — they keep their record but lose access until reactivated. | owner, admin |
| **Reactivate** | Return a `suspended` member to `active`. | owner, admin |
| **Remove** | Delete the membership entirely (the user's global account is untouched; they may still belong to other workspaces). | owner, admin |

A user's roles are per workspace — the same person can be `admin` here and `crew` elsewhere — so changes you make only affect this workspace.

**Permission rules**

- Only an **owner** can manage **owners and admins** — promote someone to admin/owner, demote an admin, or remove/suspend an admin or owner. Admins manage `ops`, `crew` and `viewer` only.
- You **cannot remove or demote the last owner** of a workspace — every workspace must keep at least one owner. Promote a replacement first.
- Changes are written to the append-only audit log so there's a complete record of who changed whose access and when.

### Managing spaces (and floors)

The Spaces tab lists the workspace's spaces — each with its kind (`hall` / `corridor` / `entrance` / `outdoor` / `unit`), floor, unit code, capacity and hall color. For the Pyramid of Tirana, spaces group by floor (`Kati -1` / `Kati 0` / `Kati 1` / `Kati 3`), so the list reads as a real building: the four colored halls, the radial shop and studio units (each with its occupant brand, e.g. `TUTO`), and transitional spaces like the Atrium Corridor. Each hall's color is the space color that then identifies its events across the calendar, dashboard, Building view and operations plan. Admins manage spaces and the asset catalog; the color you assign here is what propagates everywhere an event for that space appears.

### Workspace settings

The Workspace tab edits the workspace's identity:

| Setting | Notes |
|---|---|
| **Name** | The workspace name shown in the switcher and chrome. |
| **Public booking slug** | The slug used for the public booking surface and the `[data-tenant]` theme scope. |
| **Accent** | The tenant accent color that themes the whole console under `[data-tenant]`. Pick from the swatches; it saves immediately for owners/admins. |
| **Currency** | The currency used for quotes and billing (e.g. EUR, GBP). |
| **Timezone** | The workspace timezone (e.g. Europe/Tirane). |

The accent and name are persisted to the tenant record; the change is audited. The accent is the *tenant* accent — distinct from the platform brand and from the per-space hall colors. The same tab reminds you that every record in the workspace is isolated at the database with Row-Level Security: no other tenant can read or write your data, even if application code has a bug.

---

## Part 2 — Platform superadmin

### Who they are

A platform superadmin is a user with the global `is_platform_admin` flag set on the `user` record. This is **not** a workspace role — it sits above all tenants and is independent of any `membership`. Superadmins run the platform itself: onboarding enterprise clients and keeping the fleet healthy.

### The Platform screen

The platform back-office is separate from the tenant console and is platform-branded (it uses the Flowchestra brand, not any tenant accent). From it a superadmin can:

- **Monitor all tenants.** A KPI overview across the platform plus a per-tenant table with health signals (status, plan, usage), so a struggling or suspended workspace is visible at a glance.
- **Provision a new enterprise workspace.** Create a tenant and its first **owner** in one step — the new workspace is ready for its team to sign in and start onboarding (spaces, catalog, members).
- **Suspend / reactivate a tenant.** Set a tenant's `status` to suspend a whole workspace (e.g. for non-payment) and reactivate it later. Suspending a tenant doesn't delete its data.
- **Manage users across the platform.** View all users, and **grant or revoke** the `is_platform_admin` flag to add or remove fellow platform operators.

### Isolation note

Platform operations run with **elevated database access** — superadmin queries (and the seed/migration tooling) connect with a role that bypasses RLS so they can read and write across tenants, which is exactly what monitoring and provisioning require. This elevated path is reserved for the platform surface. Ordinary tenant-level users — including a workspace owner — always run under RLS scoped to their active `tenant_id` and can never read or touch another tenant's data. The global `tenant` and `user` tables are not tenant-scoped, so any tenant-level handler that touches them filters by the active tenant explicitly as a defense-in-depth layer. The two planes stay separate: tenant admins manage within a workspace; platform admins manage the workspaces themselves.
