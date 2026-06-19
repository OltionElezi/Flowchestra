# Flowchestra — Design System

**Flowchestra** (flow + orchestra) is a **multi-tenant, AI-powered event-operations platform**. Any venue or venue-network is a **tenant** with isolated data, its own team, spaces and branding. Flowchestra turns a single plain-language event request ("a startup conference for 180 people on 15 October") into a fully executable operational plan: space match, quotation, asset reservation, conflict detection, and a setup/teardown task list — replacing the tangle of emails, spreadsheets, phone calls and WhatsApp.

The **Pyramid of Tirana** is Flowchestra's flagship **tenant** (its four halls — Blue / Orange / Green / Yellow — are a great showcase of the space-color system), **not** the brand. This design system supplies the Flowchestra brand, foundations, components, the management console, the mobile floor app, the marketing website, and the full system design (DB, backend, security).

---

## ⚠️ Provenance & caveats (read me first)

- **Source repo:** [github.com/OltionElezi/Flowchestra](https://github.com/OltionElezi/Flowchestra) — the attached hackathon repo. At time of authoring it contained **only a stub README**, no code or assets. So **this system is greenfield**: an original brand designed from the product brief, not a recreation of an existing UI. If you later push real code/Figma/brand assets, re-run this system against them.
- **Fonts are substitutions** (Google Fonts: Space Grotesk, IBM Plex Sans, IBM Plex Mono). Swap for licensed brand fonts when available — see `tokens/fonts.css`.
- **Logos are original.** The Flowchestra “orchestrated bars” marks in `assets/` were designed here; `pyramid-mark.svg` doubles as the Pyramid tenant's logo. Replace with official marks if they exist.
- **Icons** are **Lucide** (Lucide-derived stroke SVGs) — a substitution. See ICONOGRAPHY.
- **Internal component namespace** is still `PyramidBackstageDesignSystem_a16016` (a fixed compiler identifier from the project's original title) — it's plumbing, not branding. Rename the *project* in the UI to “Flowchestra” for the org picker.

> Challenge context: **AADF × Pyramid of Tirana — Challenge 2026.** The Pyramid's four halls (Blue / Orange / Green / Yellow) seed the reusable **space-color** palette tenants assign to their own venues.

---

## The system at a glance

A restrained **raw-concrete** neutral base with a **Flowchestra brand violet** (`--brand`) for platform chrome, and a **tenant-themable accent** (`--tenant-accent`) plus the four **space colors** (Blue / Orange / Green / Yellow) tenants assign to venues — all in an operational **“mission control”** aesthetic.

- **Display:** Space Grotesk — technical headings
- **UI/body:** IBM Plex Sans — calm operational text and controls
- **Mono:** IBM Plex Mono — asset IDs, codes, money, data readouts

---

## Multi-tenancy & system design

Flowchestra is **shared-schema multi-tenant**: every tenant-scoped row carries `tenant_id`, isolated at the database layer with PostgreSQL **Row-Level Security**. Each workspace themes via a single `[data-tenant="…"]` scope that re-points `--tenant-accent`. The full engineering blueprint lives in [`system/`](./system/README.md): **architecture**, **database (ERD)**, **backend** (API + workflow state machine), **security** (RLS, RBAC, audit). Visual companions: the *System Architecture* and *Data Model (ERD)* cards in the Design System tab.

---

## CONTENT FUNDAMENTALS

How Flowchestra writes.

- **Voice:** calm, operational, confident. It is the team's single source of truth, so it states facts plainly and never hedges. Reads like a competent operations lead, not a chatbot.
- **Person:** address the staff as **you** ("Can we host this?"); the system refers to itself in the third person sparingly, or just acts ("Matched to Blue Hall"). Avoid "I".
- **Answers first, reasons second.** The product's whole promise is the instant answer. Lead with the verdict, then the supporting detail:
  > **Yes — Blue Hall is available.**
  > Needs 220 chairs · 190 free · relocate 30 from Green Hall · est. €1,450.
- **Casing:** Sentence case for everything — buttons, headings, labels. **UPPERCASE** only for short eyebrow/section labels and metric captions (with wide tracking), e.g. `EVENT INTAKE`, `AVAILABLE CHAIRS`.
- **Numbers are first-class.** Counts, capacities, costs and IDs carry the meaning — show them in mono, never bury them in prose. "70 chairs available", "Match 92%", "€1,150".
- **Imperative for actions:** "Generate proposal", "Reserve assets", "Move 180 chairs", "Confirm catering". Task lists are terse imperatives grouped by time horizon (T-7 days, T-2 days, Event day, Post-event).
- **Status language is fixed vocabulary:** *Available · Reserved · Pending · In setup · Conflict.* Use these exact words everywhere; don't invent synonyms.
- **Tone on problems:** direct, never alarmist. A conflict states the gap and the fix: "Conflict — 50 chairs short. Relocate 50 from Orange Hall."
- **No emoji** in product UI copy. (Status is carried by colored dots/pills, not emoji.) Marketing/demo surfaces may use a single colored status dot motif (🟢🟡🔴) only when illustrating the mission-control board, never inline in sentences.
- **Currency:** Euro (€), thousands separated, e.g. `€1,150`. Dates: `15 Oct 2026` or `15 October`.

---

## VISUAL FOUNDATIONS

- **Palette philosophy:** the monument is **concrete** — a warm-grey neutral scale (`--concrete-0…950`) does almost all the work (surfaces, text, borders, the dark sidebar). Color is **functional, not decorative**: the four halls each own a hue, and operational status uses a fixed five-color set (green/blue/yellow/orange/red). If something is colored, it *means* something.
- **The four halls:** Blue `#2D6FE0`, Orange `#F26A1B`, Green `#1E9E57`, Yellow `#F2B807`. Each has a `-soft` tint (chips/fills) and an `-ink` (accessible text on soft). A hall is identified by an 8px top color stripe on its card and its dot color.
- **Status colors:** Available = green, Reserved = blue, Pending = yellow, In setup = orange, Conflict = red `#E0392B`. Always shown as a **dot + soft-tinted pill** (the StatusPill), never as bare text.
- **Type:** Space Grotesk for display (tight tracking, −0.02em), IBM Plex Sans for UI/body, IBM Plex Mono for any number/ID/code. Display sizes go up to 60px; dashboard body is 15px; nothing functional below 12px.
- **Spacing:** strict **4px grid** (`--space-*`). Dense but breathing — dashboard cards use 16–18px padding, page gutters 24–32px.
- **Corners:** crisp and near-architectural — `--radius-sm` (5px) on controls/cards, `--radius-md` (8px) on panels. **Pills (999px) are reserved for status chips and avatars only.** No big soft 16px+ blobs except media.
- **Borders & hairlines:** 1px `--border-subtle`/`--border-default` (concrete-200/300) define structure. The UI is built from clean ruled panels, not heavy shadows.
- **Elevation:** low, cool-grey, crisp shadows — concrete casts hard light. `--shadow-xs/sm` for cards, `--shadow-md` for raised/selected, `--shadow-popover` for menus. Selected cards add a 1px colored ring rather than a big glow.
- **Backgrounds:** flat concrete tints (`--surface-canvas` = concrete-50, cards = white). **No gradients** as decoration, **no purple/blue mesh**, no textures behind content. The dark surface (`--concrete-900`) is used for the sidebar and "mission control" board, where the hall colors pop.
- **Animation:** brisk and mechanical — `--dur-fast/base` (120–180ms) with `--ease-standard`. Buttons nudge down 1px and darken on press; meters animate their stroke on load. No bounces, no playful springs. Respect reduced-motion.
- **Hover/press:** hover = `brightness(0.94)` (solid) or soft-tint fill (ghost/rows); press = 1px translateY down. Focus = 3px hall-blue ring (`--focus-ring`).
- **Imagery vibe (when used):** warm, slightly desaturated photography of the real Pyramid — concrete, glass, the colored café boxes. Treat as full-bleed banners behind a concrete-900 scrim, never tiny rounded thumbnails. (None bundled; bring real photos.)
- **Cards:** white surface, 1px subtle border, 5–8px radius, `--shadow-xs`. Domain cards (HallCard) add a top color stripe. KPI cards (StatCard) add a 4px left accent stripe.

---

## ICONOGRAPHY

- **Set:** [**Lucide**](https://lucide.dev) — clean 1.5–2px stroke, rounded line caps. It matches the calm, technical, operational tone better than filled/duotone sets. **This is a substitution** (no icon assets were provided); swap for an official set if one exists.
- **Load:** from CDN — `<script src="https://unpkg.com/lucide@latest"></script>` then `lucide.createIcons()`, or copy individual SVGs in. Components here accept icon nodes via props (`iconLeft`, `icon`) rather than embedding an icon library, so you choose the source.
- **Stroke & size:** default `stroke-width: 1.75`, sizes 16 (inline/buttons), 18–20 (nav), 24 (feature). Color inherits `currentColor` — usually `--text-muted` or `--text-faint`, accent only when meaningful.
- **Status is not iconographic** — operational state is communicated by the StatusPill dot+pill, not by icons. Don't substitute a check/warning icon for a status color.
- **Emoji / unicode:** not used as UI icons. The only glyphs used inline are the dropdown caret (▾) and the bullet middot (·) as a mono separator in metadata.
- **Brand mark:** `assets/flowchestra-mark.svg` (violet, orchestrated bars), `assets/flowchestra-mark-mono.svg` (ink), `assets/flowchestra-mark-multi.svg` (multi-color “onboard tenants”). `pyramid-mark.svg` / `-mono.svg` are the **Pyramid tenant's** logo.

---

## Index / manifest

**Root**
- `styles.css` — global entry point (import-only). Consumers link this.
- `readme.md` — this guide.
- `SKILL.md` — Agent-Skill front-matter wrapper.

**`tokens/`** — `fonts.css`, `colors.css` (concrete + brand violet + `--tenant-accent` + space colors + `[data-tenant]` theme scopes), `typography.css`, `spacing.css`, `elevation.css` (all `@import`ed by `styles.css`).

**`assets/`** — `flowchestra-mark.svg` / `-mono.svg` / `-multi.svg` (platform), `pyramid-mark.svg` / `-mono.svg` (Pyramid tenant).

**`system/`** — engineering blueprint: `README.md`, `architecture.md`, `database.md`, `backend.md`, `security.md`.

**`guidelines/`** — foundation specimen cards (Design System tab): Colors (halls / concrete / status / brand violet), Type, Spacing, Brand (Flowchestra logo + multi-tenancy), System (architecture + ERD).

**`components/`** — reusable primitives, each with `.jsx` + `.d.ts` + `.prompt.md` + a directory card:
- `core/` — **Button**, **IconButton**, **Badge**, **Avatar**
- `forms/` — **Input**, **Select**
- `feedback/` — **StatusPill**, **ReadinessMeter**, **NotificationItem**, **Toast**
- `data/` — **StatCard**, **HallCard** (space tile), **AssetRow**

**`ui_kits/backstage/`** — **Flowchestra management console** (`index.html` + screens): tenant/org **switcher**, **EN/SQ language switch**, **Mission Control**, **AI intake**, **Copilot** (live AI), **Calendar**, **Inventory**, **Operations**, **Analytics**, **Billing & Invoices**, **Audit Log**, **Settings & Team** (RBAC, spaces, localization, billing) — tenant-themed via `[data-tenant]`, currency/timezone per tenant (`i18n.js`), toast feedback on every action. Plus `Proposal.html` — a print/PDF-ready branded quotation.

**`ui_kits/mobile/`** — on-the-floor staff app in an iOS bezel (`index.html` + `MobileApp.jsx`): **Today** tasks, **Scan** (QR asset move), **Alerts**, pocket **Copilot**.

**`ui_kits/website/`** — **multi-page marketing site** (SEO): `index.html` (Home), `features.html`, `venues.html`, `pricing.html`, `contact.html`, **`signup.html`** (workspace onboarding) and **`book.html`** (public client booking widget, live AI intake) + shared `WebChrome` / `WebSections` / `WebExtras` / `WebPages`.

**`ui_kits/admin/`** — **platform admin (superadmin) back-office**: tenant monitoring (KPIs, tenants table, system health) + **provision enterprise client** flow. Platform-branded, not tenant-themed.

**`templates/`** — reusable starting points consuming projects can copy:
- `event-console/` — **Event Operations Console** shell (tenant-themed sidebar, topbar, KPI + space grid built from Flowchestra components).

> Want better fidelity? Push the real product code or Figma to [github.com/OltionElezi/Flowchestra](https://github.com/OltionElezi/Flowchestra) and re-run — this system was built from the brief alone.
