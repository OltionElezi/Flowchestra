# CLAUDE.md — Flowchestra

> This file is the single brief for anyone (human or Claude) building **Flowchestra**. Read it fully, then explore the files it points to. It explains the idea, the product, the design system, the architecture, and how to turn this design into a real, production application.

---

## 1. The idea (read this first)

**Flowchestra** = **flow** + **orchestra**. It is a **multi-tenant, AI-assisted event-operations platform** — the operating system for the invisible work behind every event.

**The problem.** Venues that host events (conferences, exhibitions, workshops, performances, community gatherings) run their back-of-house on **emails, spreadsheets, phone calls and WhatsApp**. A simple request — *"a startup conference for 180 people on 15 October"* — triggers hours of back-and-forth: which space fits, is it free, what does it cost, do we have enough chairs/mics, where are they, who sets up, what conflicts exist. There is no single source of truth.

**The solution.** Flowchestra turns a single plain-language request into a **fully executable operational plan in minutes**:
1. **AI intake** — a person (staff *or* a public client) describes the event in words; AI extracts type, attendees, date, duration, layout and equipment.
2. **Smart space matching** — every request is scored against the venue's spaces (capacity, availability, equipment fit) → a confident recommendation.
3. **Instant quote** — venue + AV + staffing + cleaning line items → a branded PDF proposal.
4. **Asset reservation + live availability** — every chair/table/mic/projector is a QR-tagged tracked object; reserving decrements live availability.
5. **Conflict detection** — venue / equipment / staff conflicts are flagged with a suggested fix.
6. **Operations planner** — approved events auto-generate setup/teardown task lists (T-7, T-2, event day, post-event) assigned to teams.
7. **Copilot** — staff ask *"Can we host 220 people next Friday?"* and get an instant, grounded answer + next action.

**Multi-tenant.** Flowchestra is a **platform**. Each venue or venue-network is a **tenant** with isolated data, its own team, spaces and branding. **The Pyramid of Tirana is the flagship tenant** (its four halls — Blue / Orange / Green / Yellow — showcase the space-color system), **not** the brand. A platform operator (superadmin) monitors all tenants and provisions new enterprise clients.

**Origin.** Built for the **AADF × Pyramid of Tirana — Challenge 2026**. Source repo (stub only at authoring time): https://github.com/OltionElezi/Flowchestra

---

## 2. The surfaces (what we designed — all live in this repo)

| Surface | Where | What it is |
|---|---|---|
| **Management console** | `ui_kits/backstage/` | The tenant's day-to-day app: tenant switcher, Mission Control, AI intake, Copilot, Calendar, Inventory, Operations planner, Analytics, Billing, Audit log, Settings & Team. EN/SQ, tenant-themed. |
| **Mobile floor app** | `ui_kits/mobile/` | On-the-floor staff app (iOS frame): Today's tasks, QR Scan-&-move, Alerts, pocket Copilot. |
| **Marketing site** | `ui_kits/website/` | Multi-page SEO site: Home, Features, For venues, Pricing, Contact + **signup** (workspace onboarding) + **book** (public client booking widget with AI intake). |
| **Platform admin** | `ui_kits/admin/` | Superadmin back-office: tenant monitoring (KPIs, table, health) + provision enterprise clients. |
| **Proposal doc** | `ui_kits/backstage/Proposal.html` | Print/PDF-ready branded quotation. |
| **Template** | `templates/event-console/` | Reusable console-shell starting point. |

These are **high-fidelity, interactive design prototypes** (React via in-browser Babel, mocked data). They are the spec; section 5 explains how to make them production-real.

---

## 3. The design system (how to build on-brand)

The repo root **is** a design system. The compiler bundles components into `_ds_bundle.js` and indexes tokens from `styles.css`.

- **Global CSS:** `styles.css` (import-only) → `tokens/` (`colors.css`, `typography.css`, `spacing.css`, `elevation.css`, `fonts.css`). Link this one file; everything is CSS custom properties.
- **Brand:** **Flowchestra violet** `--brand` (platform chrome) + **`--tenant-accent`** (themed per tenant via a `[data-tenant="…"]` scope) + four **space colors** (`--hall-blue|orange|green|yellow`) tenants assign to spaces. Neutrals are a warm **concrete** scale.
- **Type:** Space Grotesk (display) · IBM Plex Sans (UI/body) · IBM Plex Mono (IDs, money, data). *(Google-Fonts substitutions — swap for licensed brand fonts.)*
- **Status vocabulary (fixed):** Available · Reserved · Pending · In setup · Conflict — always shown as a colored dot + soft pill (`StatusPill`).
- **Components** (`components/`, namespace `window.PyramidBackstageDesignSystem_a16016` — an internal compiler id, *not* the brand name): Button, IconButton, Badge, Avatar, Input, Select, StatusPill, ReadinessMeter, NotificationItem, Toast, StatCard, HallCard (space tile), AssetRow. Each has `.jsx` + `.d.ts` + `.prompt.md`.
- **Icons:** Lucide-derived stroke SVGs in `ui_kits/backstage/Icon.jsx`.
- **Multi-tenant theming:** wrap a workspace in `data-tenant="pyramid"` (etc.) and `--tenant-accent` cascades. Add new tenants as a single-selector scope in `tokens/colors.css`.
- **Voice/content:** calm, operational, answer-first ("**Yes — Blue Hall is available.**" then the detail). Sentence case; UPPERCASE only for eyebrows. Numbers in mono. No emoji in UI. No "AI/Claude/demo" labels in the product chrome.

Full rules: `readme.md` (CONTENT FUNDAMENTALS, VISUAL FOUNDATIONS, ICONOGRAPHY, index). Skill wrapper: `SKILL.md`.

---

## 4. System design (the engineering blueprint)

In `system/` — read these before writing backend code:
- **`architecture.md`** — shared-database/shared-schema multi-tenancy, services (Intake, Matching, Quoting, Reservation, Conflict, Operations, Copilot), realtime, jobs, tenant resolution.
- **`database.md`** — PostgreSQL schema + ERD: `tenant, user, membership, space, asset_type, asset, asset_location_log, event_request, event, quote, quote_line, reservation, task, conflict, notification, audit_log`. Every tenant-scoped row carries `tenant_id`.
- **`backend.md`** — REST/RPC API surface, the **event workflow state machine** (inquiry → review → proposal → approved → scheduled → setup → live → completed), atomicity, AI services, jobs.
- **`security.md`** — **Row-Level Security** tenant isolation, RBAC (owner/admin/ops/crew/viewer), authn (SSO/MFA), data protection, append-only audit, GDPR.

Visual companions in the Design System tab: *System Architecture* and *Data Model (ERD)* cards (`guidelines/system-*.card.html`).

---

## 5. Bringing it to life (production build guide)

**Recommended stack** (matches the hackathon brief, production-shaped):
- **Frontend:** Next.js (App Router) + Tailwind/shadcn **driven by these tokens** — port `tokens/*.css` custom properties into the theme; reuse component APIs from the `.d.ts` files. Mobile: React Native or a PWA mirroring `ui_kits/mobile/`.
- **Backend / DB:** PostgreSQL (e.g. Supabase) with **RLS** per `system/security.md`; Auth; Realtime (subscribe Mission Control + mobile Alerts); Storage (logos, generated PDFs).
- **AI:** an LLM for (a) intake parsing → strict JSON (see `event_request.parsed`), (b) proposal prose, (c) the copilot as a **read-only, RLS-scoped tool-calling agent** grounded in live tenant data. In the prototypes this is `window.claude.complete` with a JSON schema + a graceful canned fallback (`ui_kits/backstage/CopilotScreen.jsx`, `ui_kits/website/BookWidget.jsx`) — replicate that contract server-side.
- **Asset tracking:** generate a QR per `asset.code`; the mobile Scan view posts a move → append `asset_location_log` → recompute availability.

**Build order suggestion:**
1. Schema + RLS (`database.md`, `security.md`) — get tenant isolation right first.
2. Auth + membership + the **org/tenant switcher** (JWT `tenant_id` claim).
3. Spaces + asset catalog + inventory + live-availability query.
4. Event request → intake (AI) → matching → event record + workflow state machine.
5. Quoting + PDF proposal (port `Proposal.html`).
6. Reservation engine + conflict detection (sync guard + scheduled re-scan).
7. Operations planner (task generation by phase/role).
8. Copilot (tool-calling over read endpoints).
9. Public booking widget (`book.html`) + onboarding (`signup.html`).
10. Platform admin (`ui_kits/admin/`) — provisioning + monitoring.
11. i18n (en/sq) + per-tenant currency/timezone (`ui_kits/backstage/i18n.js` is the seed).

**Fidelity rule:** match the prototypes pixel-for-pixel — lift exact token values, spacing, radii, copy and states. Do **not** invent new visuals; extend the system.

---

## 6. Conventions & caveats
- **Internal namespace** stays `PyramidBackstageDesignSystem_a16016` (compiler id from the original project title). The product is **Flowchestra** everywhere user-facing. Rename the *project* in the UI to "Flowchestra".
- **Substitutions to replace for production:** fonts (Google → licensed), logo (original `assets/flowchestra-mark*.svg`), icons (Lucide).
- Prototype data is **representative, not lorem** — keep it realistic when extending.
- Never expose "AI/Claude/demo" wording in product chrome; AI is additive and every AI action maps to a reviewable record.
- When editing prototypes here: components are loaded via `<script type="text/babel">`; keep screen files small, export to `window`, give each styles object a unique name, and reference the design-system components from the bundle namespace.

---

## 7. Design adherence (non-negotiable — follow the same design)

Every new screen, page, feature, email, slide or artifact for Flowchestra **must follow this same design system**. Do not invent a parallel look. Concretely:

1. **Tokens only.** Link `styles.css` and use its CSS custom properties for every color, font, space, radius and shadow. Never hard-code hex/px that duplicates a token, and never introduce a new color or font outside the system. If a value is missing, add it to `tokens/` — don't one-off it.
2. **Reuse components.** Build from the namespace components (Button, IconButton, Badge, Avatar, Input, Select, StatusPill, ReadinessMeter, NotificationItem, Toast, StatCard, HallCard, AssetRow) before writing new markup. New primitives get the full treatment: `<Name>.jsx` + `<Name>.d.ts` + `<Name>.prompt.md` + a `@dsCard` in the directory.
3. **Brand vs tenant.** Platform chrome (marketing, admin, onboarding) uses **`--brand`** (Flowchestra violet). Anything inside a tenant workspace uses **`--tenant-accent`** under a `[data-tenant="…"]` scope — never hard-code a hall color for tenant chrome. The four hall colors are **space colors**, assigned by tenants.
4. **Status vocabulary is fixed.** Available · Reserved · Pending · In setup · Conflict, always via `StatusPill` (dot + soft pill). Don't invent new states or use icons for state.
5. **Voice.** Calm, operational, answer-first. Sentence case; UPPERCASE only for eyebrows. Numbers/IDs/money in mono. No emoji in product UI. **No "AI / Claude / demo / lorem" wording in product chrome** — AI is additive and every AI action maps to a reviewable record; keep data realistic, never placeholder filler.
6. **Type & layout.** Space Grotesk (display) · IBM Plex Sans (UI/body) · IBM Plex Mono (data). 4px spacing grid; crisp radii; low cool shadows. Match the prototypes' density and rhythm.
7. **Multi-tenant by default.** Assume many tenants. Scope data by `tenant_id`, theme by `[data-tenant]`, and never let one tenant's content/colors leak into another.
8. **Validate.** After any change to the design-system sources, run the design-system check and fix what it reports; keep `readme.md` and this file current.

If a request seems to need a new visual direction, extend the system (new token, new component, new card) — do **not** fork the aesthetic. When in doubt, open the nearest existing screen in `ui_kits/` and match it exactly.

