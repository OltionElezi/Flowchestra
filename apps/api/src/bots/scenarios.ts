/**
 * Bot scenarios — every meaningful path through Flowchestra, run as simulated users.
 * Grouped by concern. Read scenarios assert structure/relationships (not mutable seed
 * counts); write scenarios create their own data, assert deltas, then clean up so the
 * monitor stays idempotent across cycles.
 */
import { io, type Socket } from 'socket.io-client';
import { Bot } from './client.js';
import { assert, assertEq, assertStatus, type Scenario } from './harness.js';

const DEMO = { email: 'demo@flowchestra.dev', password: 'flowchestra' };
const BASE = process.env.BOTS_API_URL ?? 'http://localhost:4000';

export interface Bots {
  owner: Bot;   // demo @ Pyramid  → owner (writer)
  ops: Bot;     // demo @ Amphitheatre → ops (writer, different tenant)
  viewer: Bot;  // demo @ Opera → viewer (reader)
}

/** Build a fresh, authenticated set of bots for one monitor cycle. */
export async function makeBots(): Promise<Bots> {
  const owner = new Bot('owner');
  await owner.login(DEMO.email, DEMO.password);
  await owner.switchTo('pyramid');

  const ops = new Bot('ops');
  await ops.login(DEMO.email, DEMO.password);
  await ops.switchTo('amphitheatre');

  const viewer = new Bot('viewer');
  await viewer.login(DEMO.email, DEMO.password);
  await viewer.switchTo('opera');

  return { owner, ops, viewer };
}

interface Ev { id: string; name: string; status: string; spaceId?: string }

/** Create a throwaway event for a writer bot; returns its id. */
async function createEvent(bot: Bot, name: string, attendees = 50): Promise<string> {
  const match = await bot.post<{ matches: { spaceId: string; fits: boolean }[] }>('/match', { attendees });
  const spaceId = match.body.matches?.find((m) => m.fits)?.spaceId ?? match.body.matches?.[0]?.spaceId;
  const ev = await bot.post<{ id: string }>('/events', { name, type: 'workshop', attendees, spaceId });
  assertStatus(ev, 200, `create event "${name}"`);
  return ev.body.id;
}

export function buildScenarios(bots: Bots): Scenario[] {
  const { owner, ops, viewer } = bots;
  const S = (group: string, name: string, run: () => Promise<void>): Scenario => ({ group, name, run });

  return [
    /* ---------------- Auth ---------------- */
    S('Auth', 'login with valid credentials', async () => {
      const b = new Bot('t');
      await b.login(DEMO.email, DEMO.password);
      assert(b.access && b.refresh, 'tokens issued');
    }),
    S('Auth', 'login with wrong password → 401', async () => {
      const b = new Bot('t');
      const r = await b.post('/auth/login', { email: DEMO.email, password: 'wrong-password' });
      assertStatus(r, 401, 'bad password');
    }),
    S('Auth', 'malformed login → 422', async () => {
      const b = new Bot('t');
      const r = await b.post('/auth/login', { email: 'not-an-email' });
      assertStatus(r, 422, 'validation');
    }),
    S('Auth', 'refresh issues a new access token', async () => {
      const b = new Bot('t');
      await b.login(DEMO.email, DEMO.password);
      const r = await b.post<{ access: string }>('/auth/refresh', { refresh: b.refresh });
      assertStatus(r, 200, 'refresh');
      assert(typeof r.body.access === 'string', 'new access token');
    }),
    S('Auth', 'logout revokes the refresh session', async () => {
      const b = new Bot('t');
      await b.login(DEMO.email, DEMO.password);
      await b.post('/auth/logout', { refresh: b.refresh });
      const r = await b.post('/auth/refresh', { refresh: b.refresh });
      assertStatus(r, 401, 'revoked refresh rejected');
    }),
    S('Auth', 'register a brand-new user (no tenants yet)', async () => {
      const b = new Bot('t');
      const email = `bot+${Date.now()}${Math.floor(Math.random() * 1e4)}@flowchestra.test`;
      const reg = await b.post<{ access: string }>('/auth/register', { email, password: 'botpassword1', name: 'Bot User' });
      assertStatus(reg, 200, 'register');
      b.access = reg.body.access;
      const me = await b.get<{ tenants: unknown[] }>('/me');
      assertEq(me.body.tenants.length, 0, 'new user has no workspaces');
    }),
    S('Auth', 'protected route without token → 401', async () => {
      const b = new Bot('t');
      const r = await b.get('/dashboard');
      assertStatus(r, 401, 'no token');
    }),
    S('Auth', 'registering an existing email → 409', async () => {
      const b = new Bot('t');
      const r = await b.post('/auth/register', { email: DEMO.email, password: 'whatever123', name: 'Dupe' });
      assertStatus(r, 409, 'duplicate email');
    }),

    /* ---------------- Tenancy ---------------- */
    S('Tenancy', '/me lists all workspaces with roles', async () => {
      const me = await owner.get<{ tenants: { slug: string; role: string }[] }>('/me');
      assertStatus(me, 200, '/me');
      const slugs = me.body.tenants.map((t) => t.slug).sort();
      assert(['amphitheatre', 'opera', 'pyramid'].every((s) => slugs.includes(s)), 'three workspaces present');
    }),
    S('Tenancy', 'switching to a non-member tenant → 403', async () => {
      // a random uuid that the user is not a member of
      const r = await owner.post('/tenants/00000000-0000-0000-0000-000000000000/switch');
      assert(r.status === 403 || r.status === 404, `expected 403/404, got ${r.status}`);
    }),
    S('Tenancy', 'request without active tenant → 403', async () => {
      const b = new Bot('t');
      await b.login(DEMO.email, DEMO.password); // logged in but no tenant selected
      const r = await b.get('/dashboard');
      assertStatus(r, 403, 'select a workspace first');
    }),
    // Regression: the browser client sends bodyless POSTs (e.g. tenant switch) with
    // `Content-Type: application/json` and an empty body. Fastify rejects that with
    // "Body cannot be empty…", which broke login in the web app. Drive it the same way.
    S('Tenancy', 'browser-style bodyless switch (empty body + JSON header) → 200', async () => {
      const b = new Bot('t');
      await b.login(DEMO.email, DEMO.password);
      const me = await b.get<{ tenants: { id: string; slug: string }[] }>('/me');
      const pyramid = me.body.tenants.find((t) => t.slug === 'pyramid')!;
      const res = await fetch(`${BASE}/tenants/${pyramid.id}/switch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${b.access}` },
        // no body — exactly what fetch sends for `api(path, { method: 'POST' })`
      });
      assertStatus({ status: res.status }, 200, 'bodyless switch accepted');
      const body = (await res.json()) as { access?: string; role?: string };
      assert(typeof body.access === 'string' && body.role === 'owner', 'switch returned scoped token');
    }),

    /* ---------------- RLS isolation ---------------- */
    S('Isolation', 'Opera (viewer) sees none of Pyramid events', async () => {
      const pyr = await owner.get<Ev[]>('/events');
      const opera = await viewer.get<Ev[]>('/events');
      const pyrIds = new Set(pyr.body.map((e) => e.id));
      assert(opera.body.every((e) => !pyrIds.has(e.id)), 'no Pyramid event visible in Opera');
    }),
    S('Isolation', 'cross-tenant write is invisible (RLS, not just RBAC)', async () => {
      // ops is a WRITER in Amphitheatre, so requireWrite passes; RLS must still hide the Pyramid row.
      const pyr = await owner.get<Ev[]>('/events');
      assert(pyr.body.length > 0, 'pyramid has events');
      const r = await ops.post(`/events/${pyr.body[0].id}/transition`, { to: 'proposal' });
      assertStatus(r, 404, 'Pyramid event invisible to Amphitheatre writer');
    }),
    S('Isolation', '/members returns ONLY the active tenant (regression)', async () => {
      const m = await owner.get<{ email: string; role: string }[]>('/members');
      assertStatus(m, 200, '/members');
      const demoRows = m.body.filter((x) => x.email === DEMO.email);
      assertEq(demoRows.length, 1, 'demo user appears once (no cross-tenant leak)');
      assertEq(demoRows[0].role, 'owner', 'and only the Pyramid (owner) membership');
    }),

    /* ---------------- RBAC ---------------- */
    S('RBAC', 'viewer cannot create events → 403', async () => {
      const r = await viewer.post('/events', { name: 'nope', attendees: 10 });
      assertStatus(r, 403, 'viewer write denied');
    }),
    S('RBAC', 'viewer cannot read the audit log → 403', async () => {
      const r = await viewer.get('/audit');
      assertStatus(r, 403, 'audit owner/admin only');
    }),
    S('RBAC', 'owner CAN read the audit log', async () => {
      const r = await owner.get('/audit');
      assertStatus(r, 200, 'owner audit');
    }),
    S('RBAC', 'ops (writer) can create+delete in their OWN second tenant', async () => {
      const ev = await ops.post<{ id: string }>('/events', { name: 'Amphitheatre bot event', attendees: 25 });
      assertStatus(ev, 200, 'ops create in Amphitheatre');
      const del = await ops.del(`/events/${ev.body.id}`);
      assertStatus(del, 200, 'ops delete');
    }),
    S('RBAC', 'viewer cannot change workspace settings → 403', async () => {
      const r = await viewer.patch('/tenant', { accent: '#1e9e57' });
      assertStatus(r, 403, 'viewer settings denied');
    }),
    S('RBAC', 'admin account: reads audit, manages members, but not platform back-office', async () => {
      const b = new Bot('admin');
      await b.login('admin@flowchestra.dev', DEMO.password);
      await b.switchTo('pyramid');
      assertEq(b.role, 'admin', 'admin role on Pyramid');
      assertStatus(await b.get('/audit'), 200, 'admin reads audit');
      const inv = await b.post<{ id: string }>('/members', { email: `admininv+${Date.now()}@flowchestra.test`, role: 'crew' });
      assertStatus(inv, 200, 'admin invites a member');
      await b.del(`/members/${inv.body.id}`); // cleanup
      assertStatus(await b.get('/admin/overview'), 403, 'admin is NOT a platform superadmin');
    }),
    S('RBAC', 'crew can read tasks but cannot toggle them → 403', async () => {
      const b = new Bot('crew');
      await b.login('genti@flowchestra.dev', DEMO.password);
      await b.switchTo('pyramid');
      assertEq(b.role, 'crew', 'crew role on Pyramid');
      const events = await b.get<{ id: string }[]>('/events');
      const tasks = await b.get<{ id: string }[]>(`/events/${events.body[0].id}/tasks`);
      assertStatus(tasks, 200, 'crew reads the task plan');
      const toggle = await b.patch(`/tasks/${tasks.body[0].id}`, { done: true });
      assertStatus(toggle, 403, 'crew cannot tick tasks (write role required)');
    }),

    /* ---------------- Read pages ---------------- */
    S('Pages', 'dashboard summary', async () => {
      const r = await owner.get<{ kpis: { spaces: number }; events: unknown[]; inventory: unknown[] }>('/dashboard');
      assertStatus(r, 200, '/dashboard');
      assert(r.body.kpis.spaces >= 4, 'Pyramid has ≥4 spaces');
      assert(Array.isArray(r.body.inventory), 'inventory present');
    }),
    S('Pages', 'inventory availability is coherent', async () => {
      const r = await owner.get<{ types: { total: number; reserved: number; available: number }[] }>('/inventory');
      assertStatus(r, 200, '/inventory');
      assert(r.body.types.length > 0, 'has asset types');
      for (const t of r.body.types) {
        assertEq(t.available, Math.max(0, t.total - t.reserved), `available = total - reserved for a type`);
      }
    }),
    S('Pages', 'spaces, calendar(events), analytics, quotes, conflicts, notifications', async () => {
      for (const path of ['/spaces', '/events', '/analytics', '/quotes', '/conflicts', '/notifications']) {
        const r = await owner.get(path);
        assertStatus(r, 200, path);
      }
    }),
    S('Pages', 'analytics aggregates have shape', async () => {
      const r = await owner.get<{ kpis: { events: number }; revenueByMonth: unknown[]; byType: unknown[] }>('/analytics');
      assert(r.body.kpis.events >= 1, 'events counted');
      assert(Array.isArray(r.body.revenueByMonth), 'revenue series present');
    }),
    S('Pages', 'copilot answers from live data', async () => {
      const r = await owner.post<{ answer: string }>('/copilot/ask', { question: 'Can we host 200 people?' });
      assertStatus(r, 200, 'copilot');
      assert(r.body.answer && r.body.answer.length > 0, 'non-empty answer');
    }),
    S('Pages', 'assets list returns the catalog', async () => {
      const r = await owner.get<{ code: string }[]>('/assets');
      assertStatus(r, 200, '/assets');
      assert(r.body.length >= 5, 'asset rows present');
    }),
    S('Pages', 'windowed availability query', async () => {
      const from = new Date(Date.UTC(2026, 9, 15, 8)).toISOString();
      const to = new Date(Date.UTC(2026, 9, 15, 19)).toISOString();
      const r = await owner.get<{ types: unknown[] }>(`/availability?from=${from}&to=${to}`);
      assertStatus(r, 200, '/availability');
      assert(Array.isArray(r.body.types), 'availability rows');
    }),
    S('Pages', 'open conflict from the seed is visible', async () => {
      const r = await owner.get<{ status: string }[]>('/conflicts');
      assertStatus(r, 200, '/conflicts');
      assert(r.body.every((c) => c.status === 'open'), 'only open conflicts returned');
    }),
    S('Pages', 'conflict scan detects the seeded venue double-booking', async () => {
      const r = await owner.get<{ detected: { kind: string; detail: string }[] }>('/conflicts/scan');
      assertStatus(r, 200, '/conflicts/scan');
      assert(r.body.detected.some((c) => c.kind === 'venue'), 'venue double-booking detected (Blue Hall overlap)');
    }),
    S('Pages', 'copilot is a multi-turn chat (accepts history)', async () => {
      const r = await owner.post<{ answer: string; source: string }>('/copilot/ask', {
        question: 'and what about 300?',
        history: [
          { role: 'user', content: 'Can we host 200 people?' },
          { role: 'assistant', content: 'Yes, Blue Hall fits 200 (capacity 220).' },
        ],
      });
      assertStatus(r, 200, 'copilot chat');
      assert(r.body.answer && r.body.answer.length > 0, 'follow-up answered with context');
    }),
    S('Pages', 'four main halls are on floors 0 and -1 (per the brief)', async () => {
      const r = await owner.get<{ floors: { floorLevel: number; spaces: { name: string; kind: string }[] }[] }>('/building');
      const hallFloor = new Map<string, number>();
      for (const f of r.body.floors) for (const s of f.spaces) if (s.kind === 'hall') hallFloor.set(s.name, f.floorLevel);
      for (const h of ['Blue Hall', 'Orange Hall', 'Green Hall', 'Yellow Hall']) {
        assert([0, -1].includes(hallFloor.get(h)!), `${h} is on floor 0 or -1 (got ${hallFloor.get(h)})`);
      }
    }),
    S('Pages', 'building groups spaces into ordered floors', async () => {
      const r = await owner.get<{ floors: { floor: string; floorLevel: number; spaces: unknown[] }[]; totals: { floors: number; spaces: number } }>('/building');
      assertStatus(r, 200, '/building');
      assert(r.body.floors.length >= 3, 'Pyramid has multiple floors (Kati -1/0/1/3)');
      const levels = r.body.floors.map((f) => f.floorLevel);
      assert(levels.every((l, i) => i === 0 || l >= levels[i - 1]), 'floors ordered by level');
      assert(r.body.totals.spaces >= r.body.floors.length, 'spaces counted across floors');
    }),

    /* ---------------- Team management (tenant admin) ---------------- */
    S('Team', 'owner invites, re-roles, suspends and removes a member', async () => {
      const email = `invite+${Date.now()}@flowchestra.test`;
      const inv = await owner.post<{ id: string; status: string; role: string }>('/members', { email, name: 'Invited Bot', role: 'crew' });
      assertStatus(inv, 200, 'invite');
      assertEq(inv.body.status, 'invited', 'starts invited');
      try {
        const up = await owner.patch<{ role: string }>(`/members/${inv.body.id}`, { role: 'ops' });
        assertStatus(up, 200, 'change role'); assertEq(up.body.role, 'ops', 'role updated');
        const sus = await owner.patch<{ status: string }>(`/members/${inv.body.id}`, { status: 'suspended' });
        assertEq(sus.body.status, 'suspended', 'suspended');
      } finally {
        const del = await owner.del(`/members/${inv.body.id}`);
        assertStatus(del, 200, 'remove member');
      }
    }),
    S('Team', 'viewer cannot manage members → 403', async () => {
      const r = await viewer.post('/members', { email: 'nope@flowchestra.test', role: 'viewer' });
      assertStatus(r, 403, 'viewer invite denied');
    }),
    S('Team', 'admin cannot grant owner (rank guard) → 403', async () => {
      // ops bot is a writer but not admin; use it to prove rank guard on invite role.
      const r = await ops.post('/members', { email: `rank+${Date.now()}@flowchestra.test`, role: 'owner' });
      assert(r.status === 403, `ops can't grant owner, got ${r.status}`);
    }),
    S('Team', 'last active owner is protected from removal', async () => {
      const members = await owner.get<{ id: string; role: string; status: string; email: string }[]>('/members');
      const ownerRow = members.body.find((m) => m.email === DEMO.email && m.role === 'owner');
      assert(!!ownerRow, 'demo owner present');
      const r = await owner.del(`/members/${ownerRow!.id}`);
      assertStatus(r, 409, 'cannot remove the last owner');
    }),

    /* ---------------- Platform superadmin ---------------- */
    S('Platform', 'demo user is a platform admin', async () => {
      const me = await owner.get<{ user: { isPlatformAdmin: boolean } }>('/me');
      assertEq(me.body.user.isPlatformAdmin, true, 'demo is platform admin');
    }),
    S('Platform', 'overview aggregates across all tenants', async () => {
      const r = await owner.get<{ kpis: { tenants: number; users: number }; tenants: { name: string; members: number }[] }>('/admin/overview');
      assertStatus(r, 200, '/admin/overview');
      assert(r.body.kpis.tenants >= 3, 'sees all 3 tenants (cross-tenant, RLS-bypassed)');
      assert(r.body.tenants.some((t) => t.name === 'Pyramid of Tirana' && t.members >= 4), 'per-tenant counts present');
    }),
    S('Platform', 'provision a new tenant + its owner, then suspend it', async () => {
      const slug = `bot-venue-${Date.now()}`;
      const prov = await owner.post<{ tenant: { id: string; status: string }; owner: { email: string } }>('/admin/tenants', {
        name: 'Bot Venue', slug, plan: 'venue', ownerName: 'Bot Owner', ownerEmail: `${slug}@flowchestra.test`,
      });
      assertStatus(prov, 200, 'provision');
      assertEq(prov.body.tenant.status, 'active', 'new tenant active');
      const sus = await owner.patch<{ status: string }>(`/admin/tenants/${prov.body.tenant.id}`, { status: 'suspended' });
      assertEq(sus.body.status, 'suspended', 'tenant suspended');
    }),
    S('Platform', 'grant then revoke platform-admin on another user', async () => {
      const users = await owner.get<{ id: string; email: string; isPlatformAdmin: boolean }[]>('/admin/users');
      const genti = users.body.find((u) => u.email === 'genti@flowchestra.dev')!;
      const grant = await owner.patch<{ isPlatformAdmin: boolean }>(`/admin/users/${genti.id}`, { isPlatformAdmin: true });
      assertEq(grant.body.isPlatformAdmin, true, 'granted');
      const revoke = await owner.patch<{ isPlatformAdmin: boolean }>(`/admin/users/${genti.id}`, { isPlatformAdmin: false });
      assertEq(revoke.body.isPlatformAdmin, false, 'revoked');
    }),
    S('Platform', 'non-admin user is refused the back-office → 403', async () => {
      // A freshly registered user has no platform-admin claim.
      const b = new Bot('t');
      const email = `plain+${Date.now()}@flowchestra.test`;
      const reg = await b.post<{ access: string }>('/auth/register', { email, password: 'botpassword1', name: 'Plain' });
      b.access = reg.body.access;
      const r = await b.get('/admin/overview');
      assertStatus(r, 403, 'platform back-office gated');
    }),

    /* ---------------- Intake → match → quote → reserve ---------------- */
    S('Intake', 'parse free text into a structured request', async () => {
      const r = await owner.post<{ parsed: { data: { attendees?: number }; confidence: number } }>('/event-requests', {
        raw_text: 'A conference for 120 people on October 9 for 6 hours with a projector and 2 microphones',
        channel: 'web',
      });
      assertStatus(r, 200, 'intake parse');
      assertEq(r.body.parsed.data.attendees, 120, 'extracted attendee count');
      assert(r.body.parsed.confidence > 0, 'confidence > 0');
    }),
    S('Intake', 'match returns the smallest sufficient space first', async () => {
      const r = await owner.post<{ matches: { capacity: number; fits: boolean; match: number }[] }>('/match', { attendees: 100 });
      assertStatus(r, 200, 'match');
      const fits = r.body.matches.filter((m) => m.fits);
      assert(fits.length > 0, 'at least one space fits 100');
      assert(fits[0].match >= fits[fits.length - 1].match, 'best fit ranked first');
    }),
    S('Intake', 'full flow: create → quote → reserve → tasks → cleanup', async () => {
      const id = await createEvent(owner, 'Bot intake flow', 80);
      try {
        const q = await owner.post<{ total: number; lines: unknown[] }>(`/events/${id}/quote`);
        assertStatus(q, 200, 'quote');
        assert(q.body.total > 0 && q.body.lines.length === 4, 'quote has lines + total');

        const inv = await owner.get<{ types: { assetTypeId: string; category: string }[] }>('/inventory');
        const seat = inv.body.types.find((t) => t.category === 'seating')!;
        const res = await owner.post(`/events/${id}/reserve`, { items: [{ assetTypeId: seat.assetTypeId, qty: 5 }] });
        assertStatus(res, 200, 'reserve');

        const tasks = await owner.get<unknown[]>(`/events/${id}/tasks`);
        assert(tasks.body.length >= 8, 'auto task plan generated');
      } finally {
        await owner.del(`/events/${id}`);
      }
    }),
    S('Intake', 'reservation decrements then restores availability', async () => {
      const before = await owner.get<{ types: { assetTypeId: string; category: string; available: number }[] }>('/inventory');
      const seat = before.body.types.find((t) => t.category === 'seating')!;
      const id = await createEvent(owner, 'Bot reserve delta', 30);
      try {
        await owner.post(`/events/${id}/reserve`, { items: [{ assetTypeId: seat.assetTypeId, qty: 7 }] });
        const mid = await owner.get<{ types: { assetTypeId: string; available: number }[] }>('/inventory');
        const seatMid = mid.body.types.find((t) => t.assetTypeId === seat.assetTypeId)!;
        assertEq(seatMid.available, seat.available - 7, 'availability dropped by 7');
      } finally {
        await owner.del(`/events/${id}`);
      }
      const after = await owner.get<{ types: { assetTypeId: string; available: number }[] }>('/inventory');
      const seatAfter = after.body.types.find((t) => t.assetTypeId === seat.assetTypeId)!;
      assertEq(seatAfter.available, seat.available, 'availability restored after delete');
    }),
    S('Intake', 'over-reserving beyond stock → 409', async () => {
      const inv = await owner.get<{ types: { assetTypeId: string; category: string }[] }>('/inventory');
      const seat = inv.body.types.find((t) => t.category === 'seating')!;
      const id = await createEvent(owner, 'Bot over-reserve', 20);
      try {
        const r = await owner.post(`/events/${id}/reserve`, { items: [{ assetTypeId: seat.assetTypeId, qty: 999999 }] });
        assertStatus(r, 409, 'oversell prevented');
      } finally {
        await owner.del(`/events/${id}`);
      }
    }),

    /* ---------------- Workflow state machine ---------------- */
    S('Workflow', 'event detail aggregates plan/quote/reservations + next actions', async () => {
      const id = await createEvent(owner, 'Bot detail aggregate', 50);
      try {
        const r = await owner.get<{ event: { status: string }; tasks: unknown[]; quote: unknown; nextActions: string[] }>(`/events/${id}`);
        assertStatus(r, 200, '/events/:id');
        assertEq(r.body.event.status, 'review', 'new event is in review');
        assert(r.body.tasks.length >= 8, 'auto task plan present in detail');
        assert(r.body.nextActions.includes('proposal'), 'next action proposal offered');
      } finally {
        await owner.del(`/events/${id}`);
      }
    }),
    S('Workflow', 'legal transition review → proposal', async () => {
      const id = await createEvent(owner, 'Bot workflow legal', 40);
      try {
        const r = await owner.post(`/events/${id}/transition`, { to: 'proposal' });
        assertStatus(r, 200, 'legal transition');
      } finally {
        await owner.del(`/events/${id}`);
      }
    }),
    S('Workflow', 'illegal transition review → completed → 409', async () => {
      const id = await createEvent(owner, 'Bot workflow illegal', 40);
      try {
        const r = await owner.post(`/events/${id}/transition`, { to: 'completed' });
        assertStatus(r, 409, 'illegal transition rejected');
      } finally {
        await owner.del(`/events/${id}`);
      }
    }),
    S('Workflow', 'transition writes an audit row', async () => {
      const id = await createEvent(owner, 'Bot workflow audit', 40);
      try {
        await owner.post(`/events/${id}/transition`, { to: 'proposal' });
        const audit = await owner.get<{ action: string; entityId: string }[]>('/audit');
        assert(audit.body.some((a) => a.entityId === id && a.action === 'event.transition'), 'audit entry present');
      } finally {
        await owner.del(`/events/${id}`);
      }
    }),
    S('Tasks', 'toggle a task done and back', async () => {
      const id = await createEvent(owner, 'Bot task toggle', 40);
      try {
        const tasks = await owner.get<{ id: string; done: boolean }[]>(`/events/${id}/tasks`);
        const first = tasks.body[0];
        assert(first && !first.done, 'task starts not done');
        const upd = await owner.patch<{ done: boolean }>(`/tasks/${first.id}`, { done: true });
        assertStatus(upd, 200, 'patch task');
        const reread = await owner.get<{ id: string; done: boolean }[]>(`/events/${id}/tasks`);
        assertEq(reread.body.find((t) => t.id === first.id)?.done, true, 'task persisted as done');
      } finally {
        await owner.del(`/events/${id}`);
      }
    }),

    /* ---------------- Validation ---------------- */
    S('Validation', 'too-short intake text → 422', async () => {
      const r = await owner.post('/event-requests', { raw_text: 'a' });
      assertStatus(r, 422, 'min length');
    }),
    S('Validation', 'match without attendees → 422', async () => {
      const r = await owner.post('/match', {});
      assertStatus(r, 422, 'required field');
    }),
    S('Validation', 'bad accent format on PATCH /tenant → 422', async () => {
      const r = await owner.patch('/tenant', { accent: 'red' });
      assertStatus(r, 422, 'hex required');
    }),

    /* ---------------- Settings ---------------- */
    S('Settings', 'owner updates workspace accent (then reverts)', async () => {
      const r = await owner.patch<{ branding: { accent?: string } }>('/tenant', { accent: '#1e9e57' });
      assertStatus(r, 200, 'accent update');
      assertEq(r.body.branding.accent, '#1e9e57', 'accent persisted');
      const revert = await owner.patch('/tenant', { accent: '#2d6fe0' }); // Pyramid default (Blue Hall)
      assertStatus(revert, 200, 'revert accent');
    }),

    /* ---------------- Self-serve onboarding ---------------- */
    S('Onboarding', 'each seeded workspace has its OWN events (multi-tenant data)', async () => {
      const amphi = await ops.get<unknown[]>('/events'); // demo @ Amphitheatre
      const opera = await viewer.get<unknown[]>('/events'); // demo @ Opera
      assert(amphi.body.length >= 1, 'Amphitheatre has its own events');
      assert(opera.body.length >= 1, 'Opera has its own events');
    }),
    S('Onboarding', 'register a venue → AI onboarding → isolated workspace', async () => {
      const b = new Bot('founder');
      const stamp = Date.now();
      const reg = await b.post<{ access: string; tenant: { id: string; name: string }; role: string }>('/onboarding/register', {
        businessName: `Test Venue ${stamp}`, ownerName: 'Test Founder', email: `founder+${stamp}@flowchestra.test`, password: 'venuepass1',
      });
      assertStatus(reg, 200, 'register venue');
      assertEq(reg.body.role, 'owner', 'registrant is owner');
      b.access = reg.body.access; // already tenant-scoped

      const empty = await b.get<unknown[]>('/spaces');
      assertEq(empty.body.length, 0, 'new workspace starts empty');

      const plan = await b.post<{ spaces: unknown[] }>('/onboarding/plan', { description: 'A small theatre with a main stage for 200 people and a foyer for 80.' });
      assertStatus(plan, 200, 'AI onboarding plan');
      assert(plan.body.spaces.length > 0, 'AI proposed spaces');

      const applied = await b.post<{ spaces: number }>('/onboarding/apply', { spaces: plan.body.spaces, assetTypes: [] });
      assert(applied.body.spaces > 0, 'spaces created');
      const after = await b.get<{ id: string }[]>('/spaces');
      assertEq(after.body.length, applied.body.spaces, 'workspace now has its spaces');

      // Isolation: the Pyramid owner cannot see this new tenant's spaces (RLS).
      const pyr = await owner.get<{ id: string }[]>('/spaces');
      const pyrIds = new Set(pyr.body.map((s) => s.id));
      assert(after.body.every((s) => !pyrIds.has(s.id)), 'new tenant spaces invisible to Pyramid');
    }),
    S('Onboarding', 'registering a duplicate email → 409', async () => {
      const b = new Bot('dupe');
      const r = await b.post('/onboarding/register', { businessName: 'Dupe Venue', ownerName: 'Dupe', email: DEMO.email, password: 'whatever12' });
      assertStatus(r, 409, 'duplicate email rejected');
    }),
    S('Onboarding', 'register honours chosen currency + timezone', async () => {
      const b = new Bot('cur');
      const stamp = Date.now();
      const reg = await b.post<{ tenant: { currency: string; timezone: string } }>('/onboarding/register', {
        businessName: `Currency Biz ${stamp}`, ownerName: 'Cur', email: `cur+${stamp}@flowchestra.test`, password: 'currency12',
        currency: 'USD', timezone: 'America/New_York',
      });
      assertStatus(reg, 200, 'register with currency');
      assertEq(reg.body.tenant.currency, 'USD', 'currency stored');
      assertEq(reg.body.tenant.timezone, 'America/New_York', 'timezone stored');
    }),
    S('Onboarding', 'AI onboarding understands an Albanian description', async () => {
      const b = new Bot('sq');
      const stamp = Date.now();
      const reg = await b.post<{ access: string }>('/onboarding/register', {
        businessName: `Qendra ${stamp}`, ownerName: 'Drini', email: `drini+${stamp}@flowchestra.test`, password: 'fjalekalim1',
      });
      b.access = reg.body.access;
      const plan = await b.post<{ spaces: unknown[]; source: string }>('/onboarding/plan', {
        description: 'Jemi një qendër kulturore me një sallë kryesore për 300 persona dhe dy salla të vogla për 50 secila.',
      });
      assertStatus(plan, 200, 'albanian onboarding plan');
      assert(plan.body.spaces.length >= 1, 'spaces extracted from Albanian text');
    }),

    /* ---------------- AI copilot (trained behaviour) ---------------- */
    S('AI', 'copilot replies to an Albanian question (multilingual)', async () => {
      const r = await owner.post<{ answer: string }>('/copilot/ask', { question: 'A mund të presim 220 persona të premten?' });
      assertStatus(r, 200, 'albanian copilot');
      assert(r.body.answer.trim().length > 0, 'non-empty answer to Albanian question');
    }),
    S('AI', 'copilot replies to an Italian question (multilingual)', async () => {
      const r = await owner.post<{ answer: string }>('/copilot/ask', { question: 'Quante sedie sono disponibili adesso?' });
      assertStatus(r, 200, 'italian copilot');
      assert(r.body.answer.trim().length > 0, 'non-empty answer to Italian question');
    }),
    S('AI', 'copilot reasons about an indoor alternative (rain scenario)', async () => {
      const r = await owner.post<{ answer: string; facts: unknown[] }>('/copilot/ask', {
        question: 'It is raining and 20 guests were going to be on the terrace. Which indoor space should I seat them in?',
      });
      assertStatus(r, 200, 'rain reasoning');
      assert(r.body.answer.trim().length > 0, 'gives an advisory answer');
    }),
    S('AI', 'copilot follow-up uses the conversation history', async () => {
      const r = await owner.post<{ answer: string }>('/copilot/ask', {
        question: 'and what about 300?',
        history: [
          { role: 'user', content: 'Can we host 200 people?' },
          { role: 'assistant', content: 'Yes, Blue Hall fits 200 (capacity 220).' },
        ],
      });
      assertStatus(r, 200, 'contextual follow-up');
      assert(/300|220|blue|no|larg|split|hall/i.test(r.body.answer), 'answer reflects the 300-capacity context');
    }),

    /* ---------------- Realtime ---------------- */
    S('Realtime', 'tenant room receives event.changed on transition', async () => {
      const socket: Socket = io(BASE, { auth: { token: owner.access }, transports: ['websocket'], forceNew: true });
      try {
        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('socket did not become ready')), 5000);
          socket.on('ready', () => { clearTimeout(timer); resolve(); });
          socket.on('connect_error', (e) => { clearTimeout(timer); reject(e); });
        });
        const id = await createEvent(owner, 'Bot realtime', 35);
        const got = new Promise<boolean>((resolve) => {
          const timer = setTimeout(() => resolve(false), 5000);
          socket.on('event.changed', (p: { id: string }) => { if (p.id === id) { clearTimeout(timer); resolve(true); } });
        });
        await owner.post(`/events/${id}/transition`, { to: 'proposal' });
        const received = await got;
        await owner.del(`/events/${id}`);
        assert(received, 'event.changed broadcast received for our event');
      } finally {
        socket.disconnect();
      }
    }),
    S('Realtime', 'socket without a token is rejected', async () => {
      const socket: Socket = io(BASE, { transports: ['websocket'], forceNew: true });
      try {
        const rejected = await new Promise<boolean>((resolve) => {
          const timer = setTimeout(() => resolve(false), 4000);
          socket.on('connect_error', () => { clearTimeout(timer); resolve(true); });
          socket.on('ready', () => { clearTimeout(timer); resolve(false); });
        });
        assert(rejected, 'unauthenticated socket refused');
      } finally {
        socket.disconnect();
      }
    }),
  ];
}
