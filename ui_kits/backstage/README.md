# Pyramid Backstage — Operations UI Kit

A high-fidelity, click-through recreation of the **Pyramid Backstage** event-operations product. Built entirely from the design-system primitives (`HallCard`, `StatusPill`, `StatCard`, `AssetRow`, `ReadinessMeter`, `Button`, `Input`, `Select`, `Badge`, `Avatar`).

## Run
Open `index.html`. It loads React + the compiled `_ds_bundle.js`, then the screen files.

## Screens
- **AppShell.jsx** — dark concrete sidebar, topbar, screen router + shared demo store (events + inventory).
- **DashboardScreen.jsx** — "Mission Control": KPI tiles, hall board, upcoming events, alerts, copilot teaser.
- **IntakeScreen.jsx** — the signature flow: describe an event in plain language → AI parse → venue match (four halls scored) → quote → reserve assets. Reserving updates the shared inventory and adds the event.
- **InventoryScreen.jsx** — asset tracking with live availability, status filters, QR-scan affordance.
- **PlannerScreen.jsx** — auto-generated operational plan: task timeline grouped T–7 / T–2 / Event day / Post-event, tickable, with assigned team avatars and a live readiness meter.

## Try the demo path
Dashboard → **New request** → *Parse with AI* → *Generate proposal* → *Approve & reserve* → *View operations plan*. Then check **Inventory** — the reserved chairs/mics are now reflected.

## Notes
- Icons are Lucide-derived stroke SVGs in `Icon.jsx` (substitution — no brand icons provided).
- This recreates the brief's intended product; it is a visual/interaction mock, not production code.
