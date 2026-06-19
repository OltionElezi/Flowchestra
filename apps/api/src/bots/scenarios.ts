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
