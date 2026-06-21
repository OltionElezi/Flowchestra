# Flowchestra — production application (foundation)

This turns the design-system prototype (root `ui_kits/`, `components/`, `tokens/`) into a
real, runnable, multi-tenant app. This document covers the engineering stack added on
top of the design system. For the product brief and design rules, read `CLAUDE.md`.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Monorepo | npm workspaces (`packages/*`, `apps/api`, `apps/web`) | one install, shared types |
| Shared | `@flowchestra/shared` | roles, status vocabulary, workflow state machine, zod DTOs |
| Database | PostgreSQL 16 + **Row-Level Security** | tenant isolation enforced in the DB, not just app code |
| ORM | Drizzle | typed schema; raw SQL for RLS policies |
| API | Fastify (TypeScript) | fast, typed, plugin-based |
| Cache/sessions | Redis (ioredis) | refresh-token sessions, rate limiting, Socket.IO adapter |
| Realtime | Socket.IO (+ Redis adapter) | Mission Control / mobile alerts, scoped to tenant rooms |
| Web | Vite + React 18 | links the canonical design tokens (`/styles.css`) |
| Mobile | Expo + react-native-webview | native shell rendering the web app |

## How multi-tenancy is enforced

1. **JWT** carries `tenant_id` + `role` (set by `/tenants/:id/switch`).
2. The API connects to Postgres as **`flowchestra_app`**, a NON-superuser role — superusers
   bypass RLS, so this is essential. Migrations run as `postgres`.
3. Every tenant-scoped query runs inside `withTenant()`, which opens a transaction and
   `set_config('app.tenant_id', …, true)`. The RLS policy (`rls.sql`) restricts every row
   to that tenant. A bug in handler code **cannot** leak across tenants.
4. The Socket.IO gateway joins a client only to `tenant:<id>` — realtime is isolated too.

See `system/security.md` and `system/database.md` for the full model.

## Prerequisites

- Node.js ≥ 20
- Docker Desktop (for Postgres + Redis)

## One-command setup

```bash
npm run setup
```

This runs: `npm install` → `docker compose up -d --wait` (Postgres + Redis) →
`db:generate` (Drizzle migrations) → `db:migrate` (apply migrations + RLS + grants) →
`db:seed` (Pyramid tenant, halls, assets, demo users).

Then start the API + web together:

```bash
npm run dev
```

- API + realtime → http://localhost:4000 (`GET /health`)
- Web console → http://localhost:5173

**Demo login:** `demo@flowchestra.dev` / `flowchestra`
(owner of *Pyramid of Tirana*, ops at *Amphitheatre Co.*, viewer at *Opera House* — use
the sidebar switcher to see RLS + theming change per tenant.)

### Manual steps (equivalent)

```bash
npm install
npm run infra:up                 # postgres + redis
cp .env.example apps/api/.env    # already provided for local dev
npm run db:generate              # generate SQL migrations from the Drizzle schema
npm run db:migrate               # apply migrations, RLS policies, grants
npm run db:seed                  # seed tenants/users/spaces/assets/events
npm run dev                      # api + web
```

## Mobile (Expo WebView)

Kept out of the npm workspace (React Native dislikes hoisting). Install separately:

```bash
cd apps/mobile
npm install
npm start            # press i / a, or scan with Expo Go
```

`app.json > extra.webUrl` points at the web app. On a **physical device**, replace
`localhost` with your machine's LAN IP (e.g. `http://192.168.1.20:5173`).

## Project layout

```
apps/
  api/    Fastify + Drizzle + Redis + Socket.IO
    src/db/        schema.ts · rls.sql · grants.sql · migrate.ts · seed.ts · client.ts (withTenant)
    src/routes/    auth · me (tenant switch) · workspace (events, dashboard, inventory, copilot…)
    src/services/  availability · audit · ai (deterministic, LLM-ready)
  web/    Vite + React; links the root design tokens
  mobile/ Expo WebView shell
packages/shared/   roles · status enums · workflow state machine · zod schemas
infra/postgres/init/  creates the RLS-bound app role on first boot
```

## API surface (implemented in the foundation)

```
POST /auth/register · /auth/login · /auth/refresh · /auth/logout
GET  /me                         user + memberships (drives the switcher)
POST /tenants/:id/switch         re-issue tenant-scoped token
GET  /dashboard                  Mission Control summary (live)
GET  /spaces · /inventory · /availability
GET  /events                     POST /events/:id/transition (state machine + audit + realtime)
GET  /conflicts · /notifications · /audit
POST /event-requests             AI intake → structured event_request
POST /copilot/ask                grounded read-only Q&A
GET  /conversations              team chat threads (general + per-event) with unread
GET  /conversations/:id/messages · POST /conversations/:id/messages · POST .../read
POST /devices · DELETE /devices  register an Expo push token (native mobile)
PATCH /me/phone                  set my contact number (native team directory + calling)
PATCH /tasks/:id { pinned }      pin/star a task (native My Tasks)
WS   tenant:<id>                 event.changed / reservation.changed / notification.created / task.changed / message.created
WS   call:<tenant>:<member>      call.invite / answer / ice-candidate / reject / end (1:1 signaling)
```

## Running the three apps (website · desktop exe · Android apk)

All three are the **same React console**; the exe and apk wrap it. They all talk to the
Flowchestra API, so the **API must be running** (`npm run dev:api`).

### 1. Website
```bash
npm run dev                      # API + web; open http://localhost:5173
# or serve on your network (so a phone can reach it):
npm run dev --workspace apps/web -- --host 0.0.0.0   # → http://<LAN-IP>:5173
```

### 2. Desktop (.exe, Windows)  — `apps/desktop` (Electron)
The UI is bundled into the exe; it calls the API at the URL baked into the web build
(`apps/web/.env` → `VITE_API_URL`).
```bash
# build the web UI with a relative base, then package:
cd apps/web && VITE_BASE=./ npm run build && cd ..
cd apps/desktop && npm install && npm run dist
# → apps/desktop/dist/Flowchestra-0.1.0.exe   (portable, just double-click)
```
Run unpackaged during development: `cd apps/desktop && npm start`.

### 3. Android (.apk)  — `apps/mobile` (Expo + react-native-webview)
The app loads the web UI over your LAN, so set the IP in two places first:
`apps/mobile/app.json` → `extra.webUrl = http://<LAN-IP>:5173`, and
`apps/web/.env` → `VITE_API_URL = http://<LAN-IP>:4000` (and add that origin to the API's
`CORS_ORIGIN`). Then:
```bash
cd apps/mobile
npm install
npx expo prebuild --platform android --no-install
cd android && ./gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```
Install on a device: `adb install -r app-debug.apk` (USB debugging on), or copy the .apk
to the phone. The phone must be on the **same WiFi** as the dev machine, with the API and
web (`--host`) running. For a store-ready signed build, use `eas build -p android`.

> `apps/web/.env` now leaves `VITE_API_URL` empty so the web build **auto-derives** the API
> host from wherever the page is served (browser localhost, the LAN IP on a phone, or
> `file://` → localhost in the desktop shell). You only set `app.json` → `extra.webUrl` to
> your LAN IP for the phone build (`ipconfig`); the API URL follows automatically.

## Mobile — native team features (hybrid app)

`apps/mobile` is no longer a thin WebView. The **Home** tab is still the full web console
in a WebView (and carries the **auth bridge** — sign in once there and the session is
handed to the native layer via `postMessage`); the other tabs are **native**:

- **Messages** — team chat: a general thread + one per event, realtime, unread badges.
- **Team** — the workspace directory with roles, phone numbers, **in-app voice/video
  calling** (WebRTC) and tap-to-dial; plus an editor for your own number.
- **Tasks** — the task board with **pinning** (pinned sort to the top), done toggles and
  quantitative +/- counters, live over the socket.
- **Notifications** — the workspace feed + **Expo push** on new messages.

Source layout: `apps/mobile/src/{auth,api,realtime,calling,push,navigation,screens,components,theme}`.
Native screens reuse the same API + tenant token bridged from the console (`api/client.ts`
mirrors the web client's two-step refresh: `/auth/refresh` → `/tenants/:id/switch`).

### Why a dev/EAS build (Expo Go no longer suffices)
`react-native-webrtc` (calling) and Android background push are native modules that Expo Go
can't host, so the APK must be a **prebuilt dev/EAS build**. The Home WebView still loads
the web console over the LAN exactly as before.

```bash
cd apps/mobile
npm install
npx expo install            # (deps already pinned in package.json)
npx expo prebuild --platform android
npx expo run:android        # dev build on a device/emulator
#  …or a release APK:
cd android && ./gradlew assembleDebug   # → android/app/build/outputs/apk/debug/app-debug.apk
#  …or a signed build with push credentials:
eas build -p android
```

`app.json` already declares the config plugins (`@config-plugins/react-native-webrtc`,
`expo-build-properties` minSdk 24, `expo-notifications`), the Android permissions (CAMERA,
RECORD_AUDIO, POST_NOTIFICATIONS, …) and `extra.iceServers`.

### Enabling background push (FCM) and reliable calls (TURN)
- **Push:** in-app realtime + foreground notifications work immediately. Lock-screen
  delivery on a standalone APK needs **FCM**: add `google-services.json`, upload the FCM
  key to your Expo project (`eas credentials`), and ship a dev/EAS build. The full pipeline
  (device-token table, `/devices`, send-on-message) is already wired.
- **Calling:** same-WiFi calls work with the bundled free STUN server. Cross-network/NAT
  calls need a **TURN** server (e.g. coturn) — add it to `app.json` → `extra.iceServers`
  (and serve short-lived creds from the API if you don't want them baked into the APK).

## Testing bots & monitor

`apps/api/src/bots/` is a self-contained harness of simulated users that drive the live
API + realtime exactly like the web/mobile clients — 42 scenarios across Auth, Tenancy,
**RLS isolation**, RBAC, every page, the intake→match→quote→reserve flow, the workflow
state machine, tasks, validation, settings and websockets.

```bash
npm run bots --workspace apps/api          # run once, prints a report, exits 0/1
npm run bots:watch --workspace apps/api    # monitor: re-runs every 12s, clears the screen
npm run bots:mobile --workspace apps/api   # NATIVE simulation (below)
```

### Native mobile simulation (`bots:mobile`)
Tests the mobile features WITHOUT running the app — several simulated team members, each
its own HTTP client + realtime socket, register devices, chat, mark read, pin tasks, set
contact numbers and place an in-app call **concurrently**. It measures per-endpoint
**latency**, verifies realtime + call-signaling **delivery to every member**, enforces
**cross-tenant isolation** (an outside tenant must not be able to ring a member), and
confirms the rows landed in the **database** — then prints a per-user report and exits
0/1. This is the supported way to validate the mobile backend; you never have to run the
device app to catch a regression.

Bots authenticate as `demo@flowchestra.dev` and exercise three roles across three
tenants (owner@Pyramid, ops@Amphitheatre, viewer@Opera). Write-scenarios create their
own events and clean up (via `DELETE /events/:id`), so the monitor is idempotent. Point
them elsewhere with `BOTS_API_URL`. Start the API first.

Problems they have already caught and that are now fixed: the `/members` cross-tenant RLS
leak, the inventory availability join bug, and an over-aggressive global rate limit
(429s) — rate limiting is now generous globally with a strict per-route cap on auth
endpoints and a loopback allow-list.

## What's next (per the build order in `CLAUDE.md` §5)

The spine (schema+RLS, auth+switcher, spaces/assets/availability, events+workflow,
realtime) is in place. Remaining vertical features to layer on the same foundation:
matching · quoting + PDF proposal · reservation engine + conflict detection · operations
planner · LLM-backed intake/copilot · public booking widget + onboarding · platform admin.
Port each screen from `ui_kits/backstage/` into `apps/web/src/screens/` against these APIs.

## Plugging in the real LLM

`apps/api/src/services/ai.ts` ships a deterministic parser/copilot so the app runs with no
external dependency. Set `ANTHROPIC_API_KEY` and replace the bodies with a Claude call
(strict JSON schema for intake; tool-calling over the read endpoints for copilot) — the
return shapes are unchanged, so nothing else needs to move.
