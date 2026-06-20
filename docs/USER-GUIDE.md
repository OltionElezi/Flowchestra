# Flowchestra — user guide

This guide walks the day-to-day flow in the management console, from a plain-language request to a completed event. It maps to the real screens in the console navigation: Mission Control, Copilot, New Request, Calendar, Building, Inventory, Operations, Analytics, Billing, Audit Log, Settings & Team — plus Platform, which appears only for platform superadmins (see [`ADMIN.md`](./ADMIN.md)).

## a. Getting in

1. **Sign in.** Open the console at `http://localhost:5173` and sign in. For the seeded demo: `demo@flowchestra.dev` / `flowchestra`.
2. **Pick a workspace.** The top of the sidebar is the workspace switcher. A single account can belong to several workspaces; the demo user is `owner` at Pyramid of Tirana, `ops` at Amphitheatre Co., and `viewer` at Opera House. Choosing one re-issues your access token scoped to that tenant — the chrome re-themes to the workspace accent and every screen now shows only that workspace's data.
3. **Know your role.** Your role on the active workspace sits under its name in the switcher, and it decides what you can do.

| Role | What you can do |
|---|---|
| **owner** | Everything below, plus billing, workspace settings and managing admins. |
| **admin** | Manage members, spaces and the asset catalog; approve events. |
| **ops** | Run the day-to-day flow: capture requests, match, quote, reserve, plan and update tasks. |
| **crew** | View assigned tasks, scan and move assets on the floor, read alerts. |
| **viewer** | Read-only dashboards. |

Write actions (creating requests/events, quoting, reserving, transitioning, editing tasks) require **owner, admin or ops**. The UI hides what your role can't do, and the server enforces it regardless.

## b. The day-to-day flow, end to end

The header shows a live `● live` indicator when the realtime socket is connected, so Mission Control and alerts update as colleagues work.

### 1. See the board — Mission Control

Open **Mission Control**. It shows upcoming events (proposal → live), three KPIs (upcoming events, open conflicts, spaces) and live inventory. This is the single source of truth; start and end your day here.

### 2. Capture a request — New Request

Open **New Request**. This is the four-step intake-to-reservation flow.

1. **Describe the event.** Type the request in plain language — for example, *"a startup conference for 180 people on October 15, 09:00–17:00. We need a stage, a projector and 3 microphones."* Select **Parse with AI**. No forms, no emails.
2. **Review the structured parse.** Flowchestra returns the extracted fields — type, attendees, date, duration — and equipment tags, with a confidence percentage. Read it and confirm it matches the request before proceeding. (When confidence is low, the fields are still pre-filled so you can correct them.)
3. **Match a space.** Recommended spaces appear as cards, each with its hall color, capacity and a match percentage; the best fit is pre-selected. Pick the space you want, give the event a name, and select **Generate proposal**.
4. **Quote and reserve.** A quote appears with venue, AV, staffing and cleaning line items and a total in the workspace currency. The panel lists the assets to reserve (chairs for the headcount, microphones, a projector). Select **Approve & reserve** — assets are held atomically against live availability and the event is scheduled. If stock is short, the reserve is rejected with the exact shortfall.

### 3. Resolve any conflict

If reserving (or a later change) creates a clash, it surfaces as a **conflict** with a kind (venue / equipment / staff), a severity and a suggested fix — for example, *"Conflict — 50 chairs short. Relocate 50 from Orange Hall."* An event cannot move from `approved` to `scheduled` while it has open conflicts. Apply the suggestion (e.g. move stock, see Inventory) and the conflict resolves.

### 4. Run the operations plan — Operations

When the event is created, Flowchestra auto-generates a task plan. Open **Operations**, pick the event, and you'll see its tasks grouped into four phases with a completion percentage:

| Phase | When | Typical work |
|---|---|---|
| **T–7 days** | One week out | Confirm bookings, brief teams, order consumables. |
| **T–2 days** | Two days out | Stage assets, test AV, finalise layout. |
| **Event day** | The day | Set up, run, support. |
| **Post-event** | After | Teardown, return assets, close out. |

Tick a task to mark it done; each task can carry an assigned team badge. The percentage at the top tracks plan completion.

### 5. Move the event through its lifecycle

The event's status advances through a guarded workflow; the console only offers the legal next step, and each transition is recorded in the audit log.

```
inquiry → review → proposal → approved → scheduled → setup → live → completed
```

- **setup** — once you're within the setup window and the plan exists, move the event to setup.
- **live** — at the event's start time, mark it **live**.
- **completed** — after the event ends and teardown tasks are done, mark it **completed**.

(`declined` and `cancelled` are available from the early stages and are terminal.)

### 6. Track the rest

- **Calendar** — every event over time, colored by its hall, for a quick read of what's where and when.
- **Building** — the venue as a real multi-floor structure. For the Pyramid of Tirana that's `Kati -1`, `Kati 0`, `Kati 1` and `Kati 3`, each a ring of numbered radial units. Floors are sections; each space is a tile showing its unit code (e.g. `U-03`), the occupant brand (e.g. `TUTO`), its capacity and its next scheduled event with a status pill. The summary at the top counts floors, spaces and how many are occupied by an upcoming event. Use it to read the building at a glance — which halls and units are busy, and when.
- **Inventory** — the asset catalog with live availability and where each item currently sits. Reservations decrement availability here.
- **Billing** — quotes and invoices with their status and totals.
- **Analytics** — once events complete they roll up here: events by type and by space, revenue by month, asset usage and average readiness.
- **Audit Log** — the append-only record of every decision, change and approval (owner/admin only).

## c. Using Copilot

Open **Copilot** and ask in plain language — *"Can we host 220 people next Friday?"* Copilot answers grounded in the active workspace's live inventory and spaces, scoped by Row-Level Security so it can only ever see your tenant's data. It is **read-only**: it gives you the answer and proposes the next action, but you confirm and perform the action yourself (e.g. open New Request, reserve assets). Use it as a fast second opinion before committing.

## d. On the floor — mobile

The mobile floor app is the pocket companion for crew during setup and teardown:

- **Today** — your assigned tasks for the day, ticked off as you go.
- **Scan** — scan an asset's QR code to move it; the move appends to the asset's location log and recomputes availability, so Mission Control and Inventory stay accurate in real time.
- **Alerts** — live notifications (new conflicts, reassignments) for the active workspace.
- **Copilot** — the same grounded Q&A, in your pocket.

## A day in the life, by role

**Ops** — Start at Mission Control to read the board. Take new enquiries through New Request: parse, confirm the structured fields, pick the matched space, generate the proposal and reserve the assets. Clear any conflict the reserve surfaces. Open Operations to assign and track the task plan, and move events to setup / live / completed as the day progresses.

**Crew** — Open the mobile app to Today and work the assigned tasks. Use Scan to move chairs, tables, mics and projectors into place — each scan keeps live availability and the asset's location accurate. Watch Alerts for changes, and ask Copilot if you're unsure what's needed where.
