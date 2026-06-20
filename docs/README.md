# Flowchestra documentation

Flowchestra (flow + orchestra) is a multi-tenant, AI-assisted event-operations platform — the operating system for the invisible work behind every event. A single plain-language request ("a startup conference for 180 people on 15 October") becomes a fully executable operational plan: structured intake, a matched space, an instant quote, reserved assets with live availability, conflict detection, a phased setup/teardown task plan, and a grounded copilot. Each venue or venue-network is a tenant with isolated data, its own team, spaces and branding, isolated at the database layer with PostgreSQL Row-Level Security. The flagship tenant is the Pyramid of Tirana.

## Documentation

| Doc | What it covers |
|---|---|
| [`SYSTEM.md`](./SYSTEM.md) | What Flowchestra is, the seven capabilities, multi-tenancy + RLS, the data model, the Pyramid building model, roles & permissions, the event workflow state machine. |
| [`USER-GUIDE.md`](./USER-GUIDE.md) | How users work day to day: sign in, capture a request, match a space, quote, reserve, resolve conflicts, run the operations plan, use Copilot, and the on-the-floor mobile app. |
| [`ADMIN.md`](./ADMIN.md) | Administration: tenant admin (team, spaces, workspace settings) and platform superadmin (monitor tenants, provision workspaces, manage users). |

## Engineering blueprints

The system design lives alongside the code in [`../system/`](../system/):

| Blueprint | What it covers |
|---|---|
| [`system/architecture.md`](../system/architecture.md) | Shared-database/shared-schema multi-tenancy, the business services, tenant resolution, realtime and jobs. |
| [`system/database.md`](../system/database.md) | PostgreSQL schema, ERD, the live-availability query, the RLS isolation sketch. |
| [`system/backend.md`](../system/backend.md) | The REST API surface, the event workflow state machine, atomicity, AI services, scheduled jobs. |
| [`system/security.md`](../system/security.md) | Defense-in-depth tenant isolation, RBAC, authentication, data protection, audit, compliance. |

The canonical domain vocabulary (roles, status set, workflow transitions, DTO schemas) is defined once in [`../packages/shared/src/index.ts`](../packages/shared/src/index.ts) and shared by the API and the web client. The data model is in [`../apps/api/src/db/schema.ts`](../apps/api/src/db/schema.ts).

## Run it locally

The repo is a workspace with an API (`apps/api`) and a web console (`apps/web`). PostgreSQL and Redis run via the project's infra compose file.

```bash
npm install          # install all workspaces
npm run infra:up     # start PostgreSQL + Redis
npm run db:migrate   # apply the schema and RLS policies
npm run db:seed       # seed three tenants, the Pyramid halls, a demo user
npm run dev          # start the API and the web console together
```

Then open the console and sign in with the seeded demo account:

| Field | Value |
|---|---|
| Email | `demo@flowchestra.dev` |
| Password | `flowchestra` |

| Service | URL |
|---|---|
| Web console | `http://localhost:5173` |
| API | `http://localhost:4000` |

The demo user belongs to all three seeded workspaces with different roles (`owner` at Pyramid of Tirana, `ops` at Amphitheatre Co., `viewer` at Opera House), so the workspace switcher and role-based access control are both visible immediately. The demo user is also a platform superadmin, so the **Platform** back-office is available too.

## Test it

Two suites exercise the system end to end against a running stack:

```bash
npm run bots -w @flowchestra/api        # 53 API integration scenarios (incl. Team, Platform, Building)
npm run test:e2e -w @flowchestra/web    # Playwright browser agents driving the real UI
```

The **API bots** drive the HTTP surface as simulated users — read paths assert structure and relationships, write paths create their own data, assert the delta, then clean up. The **browser agents** drive the real console (login, page tour, the team invite/remove flow, platform provisioning).
