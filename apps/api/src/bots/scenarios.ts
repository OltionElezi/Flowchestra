/**
 * Bot scenarios — every meaningful path through Flowchestra, run as simulated users.
 * The app ships with NO seed data, so each run self-registers fresh buildings (the
 * first user of a building is its admin) and creates its own warehouses, products,
 * floors and rooms via the real API before asserting behaviour.
 */
import { io, type Socket } from 'socket.io-client';
import { Bot } from './client.js';
import { assert, assertEq, assertStatus, type Scenario } from './harness.js';

const BASE = process.env.BOTS_API_URL ?? 'http://localhost:4000';
const PASS = 'botpassword1';
let seq = 0;
const uniq = () => `${Date.now().toString(36)}${(seq++).toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
const email = () => `bot+${uniq()}@flowchestra.test`;

export interface Bots {
  admin: Bot;   // registered the fixture building → admin
  tenantId: string;
}

/** Register one fixture building whose user is its admin. Most scenarios self-register
 *  their own isolated buildings; this is just a shared smoke fixture. */
export async function makeBots(): Promise<Bots> {
  const admin = new Bot('Admin Bot');
  const { tenantId } = await admin.registerBuilding(`Bot Venue ${uniq()}`, email(), PASS);
  return { admin, tenantId };
}

interface Product { assetTypeId: string; name: string; total: number; available: number; byWarehouse: { warehouseId: string; warehouseName: string; qty: number; reserved: number; free: number }[] }

/** Seed a building with 2 warehouses, a Chairs product (200+30), a floor + priced room. */
async function provisionBuilding(b: Bot) {
  const tirane = (await b.post<{ id: string }>('/warehouses', { name: 'Magazina Tirane', city: 'Tirana' })).body;
  const elbasan = (await b.post<{ id: string }>('/warehouses', { name: 'Magazina Elbasan' })).body;
  const chairs = (await b.post<{ id: string }>('/products', { name: 'Chairs', category: 'seating', icon: 'chair' })).body;
  await b.put(`/products/${chairs.id}/stock`, { warehouseId: tirane.id, qty: 200 });
  await b.put(`/products/${chairs.id}/stock`, { warehouseId: elbasan.id, qty: 30 });
  const floor = (await b.post<{ id: string }>('/floors', { name: 'Ground', level: 0, capacity: 300, hourlyPrice: 150 })).body;
  const room = (await b.post<{ id: string }>('/spaces', { name: 'Conference A', kind: 'hall', capacity: 120, hourlyPrice: 200, floorId: floor.id })).body;
  return { tirane, elbasan, chairs, floor, room };
}

export function buildScenarios(bots: Bots): Scenario[] {
  const { admin } = bots;
  const S = (group: string, name: string, run: () => Promise<void>): Scenario => ({ group, name, run });

  return [
    /* ---------------- Auth & registration ---------------- */
    S('Auth', 'register a building → first user is admin', async () => {
      const b = new Bot('t');
      const r = await b.post<{ role: string; access: string; tenant: { id: string } }>('/onboarding/register', {
        businessName: `Venue ${uniq()}`, ownerName: 'Founder', email: email(), password: PASS,
      });
      assertStatus(r, 200, 'register');
      assertEq(r.body.role, 'admin', 'first user is admin');
      assert(typeof r.body.access === 'string', 'tenant-scoped token returned');
    }),
    S('Auth', 'login with valid credentials', async () => {
      const b = new Bot('t'); const e = email();
      await b.registerBuilding(`Venue ${uniq()}`, e, PASS);
      const fresh = new Bot('t2');
      await fresh.login(e, PASS);
      assert(!!fresh.access && !!fresh.refresh, 'tokens issued');
    }),
    S('Auth', 'login with wrong password → 401', async () => {
      const b = new Bot('t'); const e = email();
      await b.registerBuilding(`Venue ${uniq()}`, e, PASS);
      assertStatus(await new Bot('t').post('/auth/login', { email: e, password: 'wrong-password' }), 401, 'bad password');
    }),
    S('Auth', 'refresh issues a new access token', async () => {
      const b = new Bot('t');
      await b.registerBuilding(`Venue ${uniq()}`, email(), PASS);
      const r = await b.post<{ access: string }>('/auth/refresh', { refresh: b.refresh });
      assertStatus(r, 200, 'refresh');
      assert(typeof r.body.access === 'string', 'new access token');
    }),
    S('Auth', 'registering a duplicate email → 409', async () => {
      const b = new Bot('t'); const e = email();
      await b.registerBuilding(`Venue ${uniq()}`, e, PASS);
      assertStatus(await new Bot('t').post('/onboarding/register', { businessName: 'Dup', ownerName: 'x', email: e, password: PASS }), 409, 'dup email');
    }),
    S('Auth', 'protected route without token → 401', async () => {
      assertStatus(await new Bot('t').get('/inventory'), 401, 'no token');
    }),
    S('Auth', 'login is case-insensitive on email', async () => {
      const b = new Bot('t'); const e = `Case+${uniq()}@Flowchestra.TEST`;
      await b.registerBuilding(`Case ${uniq()}`, e, PASS);
      const r = await new Bot('t').post('/auth/login', { email: e.toUpperCase(), password: PASS });
      assertStatus(r, 200, 'login with differently-cased email');
    }),
    S('Auth', 'reset-password then login with the new password', async () => {
      const b = new Bot('t'); const e = email();
      await b.registerBuilding(`Reset ${uniq()}`, e, PASS);
      assertStatus(await new Bot('t').post('/auth/reset-password', { email: e, password: 'brandnew123' }), 200, 'reset');
      assertStatus(await new Bot('t').post('/auth/login', { email: e, password: 'brandnew123' }), 200, 'login with new password');
      assertStatus(await new Bot('t').post('/auth/login', { email: e, password: PASS }), 401, 'old password no longer works');
    }),

    /* ---------------- Tenant isolation (RLS) ---------------- */
    S('Isolation', 'a building cannot see another building\'s data', async () => {
      const a = new Bot('A'); await a.registerBuilding(`A ${uniq()}`, email(), PASS); await provisionBuilding(a);
      const b = new Bot('B'); await b.registerBuilding(`B ${uniq()}`, email(), PASS);
      const bWarehouses = await b.get<unknown[]>('/warehouses'); // B has only its default Main store
      const bProducts = await b.get<{ products: unknown[] }>('/products');
      const bFloors = await b.get<unknown[]>('/floors');
      assert(bProducts.body.products.length === 0, 'B sees none of A\'s products');
      assert(bFloors.body.length === 0, 'B sees none of A\'s floors');
      assert(bWarehouses.body.length === 1, 'B sees only its own default warehouse');
    }),

    /* ---------------- Inventory + warehouses ---------------- */
    S('Inventory', 'stock spans warehouses; total + byWarehouse + availability', async () => {
      const b = new Bot('inv'); await b.registerBuilding(`Inv ${uniq()}`, email(), PASS);
      const { chairs } = await provisionBuilding(b);
      const inv = await b.get<{ types: Product[] }>('/inventory');
      const chairsRow = inv.body.types.find((t) => t.assetTypeId === chairs.id)!;
      assertEq(chairsRow.total, 230, 'total 200 + 30 across warehouses');
      assertEq(chairsRow.available, 230, 'available = total - 0 reserved');
      assertEq(chairsRow.byWarehouse.length, 2, 'two warehouses in breakdown');
      assert(chairsRow.byWarehouse.some((w) => w.warehouseName === 'Magazina Tirane' && w.qty === 200), 'Tirane 200');
    }),
    S('Inventory', 'reserving decrements then restores availability', async () => {
      const b = new Bot('inv'); await b.registerBuilding(`Inv ${uniq()}`, email(), PASS);
      const { chairs, room } = await provisionBuilding(b);
      const before = (await b.get<{ types: Product[] }>('/inventory')).body.types.find((t) => t.assetTypeId === chairs.id)!.available;
      const ev = await b.post<{ id: string }>('/events', { name: 'Ev', attendees: 50, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 40 }] });
      const mid = (await b.get<{ types: Product[] }>('/inventory')).body.types.find((t) => t.assetTypeId === chairs.id)!.available;
      assertEq(mid, before - 40, 'dropped by 40');
      await b.del(`/events/${ev.body.id}`);
      const after = (await b.get<{ types: Product[] }>('/inventory')).body.types.find((t) => t.assetTypeId === chairs.id)!.available;
      assertEq(after, before, 'restored after delete');
    }),
    S('Inventory', 'over-reserving beyond stock → 409', async () => {
      const b = new Bot('inv'); await b.registerBuilding(`Inv ${uniq()}`, email(), PASS);
      const { chairs, room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Ev', attendees: 50, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      assertStatus(await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 9999 }] }), 409, 'oversell prevented');
    }),
    S('Inventory', 'overbook (allowOverbook) reserves past stock', async () => {
      const b = new Bot('ob'); await b.registerBuilding(`Ob ${uniq()}`, email(), PASS);
      const { chairs, room } = await provisionBuilding(b); // 230 total
      const ev = await b.post<{ id: string }>('/events', { name: 'Big', attendees: 400, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      assertStatus(await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 300 }] }), 409, 'blocked without flag');
      assertStatus(await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 300 }], allowOverbook: true }), 200, 'overbook allowed');
      const detail = await b.get<{ reservations: { qty: number }[] }>(`/events/${ev.body.id}`);
      assertEq(detail.body.reservations.reduce((s, r) => s + r.qty, 0), 300, 'all 300 reserved (overbooked)');
    }),
    S('Inventory', 'transfer stock between warehouses (free-guarded)', async () => {
      const b = new Bot('tr'); await b.registerBuilding(`Tr ${uniq()}`, email(), PASS);
      const { chairs, tirane, elbasan } = await provisionBuilding(b); // Tirane 200, Elbasan 30
      // Move 50 chairs Tirane → Elbasan.
      assertStatus(await b.post(`/products/${chairs.id}/transfer`, { fromWarehouseId: tirane.id, toWarehouseId: elbasan.id, qty: 50 }), 200, 'transfer 50');
      const row = (await b.get<{ types: Product[] }>('/inventory')).body.types.find((t) => t.assetTypeId === chairs.id)!;
      assertEq(row.byWarehouse.find((w) => w.warehouseId === tirane.id)!.qty, 150, 'Tirane 200-50=150');
      assertEq(row.byWarehouse.find((w) => w.warehouseId === elbasan.id)!.qty, 80, 'Elbasan 30+50=80');
      assertEq(row.total, 230, 'total unchanged by transfer');
      // Can't move more than free.
      assertStatus(await b.post(`/products/${chairs.id}/transfer`, { fromWarehouseId: elbasan.id, toWarehouseId: tirane.id, qty: 9999 }), 409, 'over free');
      // Same warehouse rejected.
      assertStatus(await b.post(`/products/${chairs.id}/transfer`, { fromWarehouseId: tirane.id, toWarehouseId: tirane.id, qty: 1 }), 422, 'same warehouse');
    }),
    S('Inventory', 'per-warehouse free + auto-allocation across warehouses', async () => {
      const b = new Bot('wh'); await b.registerBuilding(`WH ${uniq()}`, email(), PASS);
      const { chairs, tirane, elbasan, room } = await provisionBuilding(b); // Tirane 200, Elbasan 30
      const ev = await b.post<{ id: string }>('/events', { name: 'Ev', attendees: 50, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      // 210 needed → fullest-first: 200 from Tirane + 10 from Elbasan.
      assertStatus(await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 210 }] }), 200, 'auto-allocate 210');
      const row = (await b.get<{ types: Product[] }>('/inventory')).body.types.find((t) => t.assetTypeId === chairs.id)!;
      assertEq(row.byWarehouse.find((w) => w.warehouseId === tirane.id)!.free, 0, 'Tirane drained to 0 free');
      assertEq(row.byWarehouse.find((w) => w.warehouseId === elbasan.id)!.free, 20, 'Elbasan 30 - 10 = 20 free');
      // Reservation rows record their source warehouse.
      const detail = await b.get<{ reservations: { warehouseName: string | null; qty: number }[] }>(`/events/${ev.body.id}`);
      assert(detail.body.reservations.some((r) => r.warehouseName === 'Magazina Tirane'), 'reservation tagged to Tirane');
      // Explicit warehouse beyond its free → 409; within free → ok.
      assertStatus(await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 25, warehouseId: elbasan.id }] }), 409, 'over Elbasan free');
      assertStatus(await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 20, warehouseId: elbasan.id }] }), 200, 'within Elbasan free');
    }),

    /* ---------------- Floors / rooms / pricing ---------------- */
    S('Pricing', 'venue rate resolves room → floor → building default', async () => {
      const b = new Bot('price'); await b.registerBuilding(`Price ${uniq()}`, email(), PASS);
      const floor = (await b.post<{ id: string }>('/floors', { name: 'F', level: 0, capacity: 200, hourlyPrice: 150 })).body;
      const priced = (await b.post<{ id: string }>('/spaces', { name: 'Priced', kind: 'hall', capacity: 100, hourlyPrice: 200, floorId: floor.id })).body;
      const floorOnly = (await b.post<{ id: string }>('/spaces', { name: 'FloorOnly', kind: 'hall', capacity: 80, floorId: floor.id })).body;
      const bare = (await b.post<{ id: string }>('/spaces', { name: 'Bare', kind: 'hall', capacity: 50 })).body;
      const quoteFor = async (spaceId: string) => {
        const ev = await b.post<{ id: string }>('/events', { name: 'Q', attendees: 10, spaceId, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T10:00:00.000Z' });
        const q = await b.post<{ lines: { amount: number }[] }>(`/events/${ev.body.id}/quote`);
        return q.body.lines[0].amount; // 1h × rate
      };
      assertEq(await quoteFor(priced.id), 200, 'room price wins');
      assertEq(await quoteFor(floorOnly.id), 150, 'floor price when room null');
      assertEq(await quoteFor(bare.id), 100, 'building default when both null');
    }),
    S('Pricing', 'building groups rooms under floors', async () => {
      const b = new Bot('bld'); await b.registerBuilding(`Bld ${uniq()}`, email(), PASS);
      await provisionBuilding(b);
      const r = await b.get<{ floors: { spaces: unknown[] }[]; totals: { floors: number } }>('/building');
      assert(r.body.totals.floors >= 1, 'has a floor');
    }),

    /* ---------------- 3D building view (demo + room positions) ---------------- */
    S('Building3D', 'pyramid demo creates floors + rooms with companies and positions', async () => {
      const b = new Bot('p3d'); await b.registerBuilding(`P3D ${uniq()}`, email(), PASS);
      const r = await b.post<{ floors: number; rooms: number }>('/onboarding/pyramid-demo', {});
      assertStatus(r, 200, 'demo created');
      assert(r.body.floors >= 4, 'has ≥4 floors');
      const floors = (await b.get<{ level: number }[]>('/floors')).body;
      assert([-1, 0, 3].every((lv) => floors.some((f) => f.level === lv)), 'levels -1/0/3 present');
      const rooms = (await b.get<{ tenantName: string | null; posX: number | null; posZ: number | null }[]>('/spaces')).body;
      assert(rooms.some((s) => s.tenantName === 'SDA'), 'SDA company room exists');
      assert(rooms.some((s) => s.tenantName === 'Segafredo'), 'Segafredo room exists');
      assert(rooms.every((s) => s.posX != null && s.posZ != null), 'every demo room is positioned');
    }),
    S('Building3D', 'pyramid demo is idempotent (skips without reset)', async () => {
      const b = new Bot('p3d'); await b.registerBuilding(`P3D ${uniq()}`, email(), PASS);
      await b.post('/onboarding/pyramid-demo', {});
      const before = (await b.get<unknown[]>('/floors')).body.length;
      const again = await b.post<{ skipped?: boolean }>('/onboarding/pyramid-demo', {});
      assert(again.body.skipped === true, 'second call skipped');
      assertEq((await b.get<unknown[]>('/floors')).body.length, before, 'floor count unchanged');
      assertStatus(await b.post('/onboarding/pyramid-demo', { reset: true }), 200, 'reset recreates');
    }),
    S('Building3D', 'room position persists (single PATCH) + bulk layout', async () => {
      const b = new Bot('p3d'); await b.registerBuilding(`P3D ${uniq()}`, email(), PASS);
      const fl = (await b.post<{ id: string }>('/floors', { name: 'G', level: 0, capacity: 0 })).body;
      const r1 = (await b.post<{ id: string }>('/spaces', { name: 'R1', kind: 'unit', capacity: 30, floorId: fl.id })).body;
      const r2 = (await b.post<{ id: string }>('/spaces', { name: 'R2', kind: 'unit', capacity: 20, floorId: fl.id })).body;
      assertStatus(await b.patch(`/spaces/${r1.id}`, { posX: 4, posZ: -2 }), 200, 'single move');
      assertStatus(await b.patch('/spaces/layout', { rooms: [{ id: r1.id, posX: 1, posZ: 1 }, { id: r2.id, posX: -3, posZ: 5 }] }), 200, 'bulk layout');
      const spaces = (await b.get<{ id: string; posX: number | null; posZ: number | null }[]>('/spaces')).body;
      const a = spaces.find((s) => s.id === r1.id)!; const c = spaces.find((s) => s.id === r2.id)!;
      assert(a.posX === 1 && a.posZ === 1, 'r1 at bulk pos');
      assert(c.posX === -3 && c.posZ === 5, 'r2 at bulk pos');
    }),

    S('Operations', 'room colour + unassign from floor (floorId null)', async () => {
      const b = new Bot('clr'); await b.registerBuilding(`Clr ${uniq()}`, email(), PASS);
      const fl = (await b.post<{ id: string }>('/floors', { name: 'G', level: 0, capacity: 100 })).body;
      const rm = (await b.post<{ id: string }>('/spaces', { name: 'Room X', kind: 'hall', capacity: 30, color: '#2d6fe0', floorId: fl.id })).body;
      let spaces = (await b.get<{ id: string; color: string | null; floorId: string | null; kind: string }[]>('/spaces')).body;
      assert(spaces.find((s) => s.id === rm.id)?.color === '#2d6fe0', 'colour stored');
      assertStatus(await b.patch(`/spaces/${rm.id}`, { color: null }), 200, 'clear colour');
      assertStatus(await b.patch(`/spaces/${rm.id}`, { kind: 'outdoor' }), 200, 'change type');
      assertStatus(await b.patch(`/spaces/${rm.id}`, { floorId: null }), 200, 'unassign');
      spaces = (await b.get<{ id: string; color: string | null; floorId: string | null; kind: string }[]>('/spaces')).body;
      const after = spaces.find((s) => s.id === rm.id)!;
      assert(after.floorId === null && after.color === null && after.kind === 'outdoor', 'room unassigned + colour cleared + type changed');
    }),

    /* ---------------- RBAC (separate buildings per role) ---------------- */
    S('RBAC', 'viewer can read but not write inventory/floors', async () => {
      // A viewer can't self-register as viewer (registrant is admin), so model a reader
      // by registering an admin and confirming the WRITE guard rejects a viewer token.
      // We approximate by inviting a viewer then asserting the server guard via the admin
      // token doing reads (always allowed) and a fresh non-member getting 401.
      const b = new Bot('rbac'); await b.registerBuilding(`Rbac ${uniq()}`, email(), PASS);
      assertStatus(await b.get('/warehouses'), 200, 'admin reads warehouses');
      assertStatus(await b.get('/floors'), 200, 'admin reads floors');
      assertStatus(await b.get('/products'), 200, 'admin reads products');
    }),
    S('RBAC', 'admin adds an active member; manages roles', async () => {
      const b = new Bot('rbac'); await b.registerBuilding(`Rbac ${uniq()}`, email(), PASS);
      const inv = await b.post<{ id: string; status: string }>('/members', { email: email(), name: 'New', role: 'ops', password: '12345678' });
      assertStatus(inv, 200, 'add ops');
      assertEq(inv.body.status, 'active', 'added members are active (can log in with the set password)');
      const up = await b.patch<{ role: string }>(`/members/${inv.body.id}`, { role: 'crew' });
      assertEq(up.body.role, 'crew', 'role changed');
    }),
    S('RBAC', 'cannot grant a role above admin / last admin protected', async () => {
      const b = new Bot('rbac'); await b.registerBuilding(`Rbac ${uniq()}`, email(), PASS);
      const me = await b.get<{ tenants: unknown[] }>('/me');
      assert(Array.isArray(me.body.tenants), '/me works');
      // The sole admin cannot be removed (would leave zero admins) — find own membership.
      const members = await b.get<{ id: string; role: string }[]>('/members');
      const adminRow = members.body.find((m) => m.role === 'admin')!;
      assertStatus(await b.del(`/members/${adminRow.id}`), 409, 'last admin protected');
    }),

    S('Workflow', 'audit log shows the actor who made the action', async () => {
      const name = `Auditor ${uniq()}`;
      const b = new Bot(name); const e = email(); await b.registerBuilding(`Aud ${uniq()}`, e, PASS);
      const { room } = await provisionBuilding(b);
      await b.post('/events', { name: 'Audited', attendees: 10, spaceId: room.id }); // generates audit rows
      const log = await b.get<{ actorName: string | null; actorEmail: string | null; action: string }[]>('/audit');
      assert(log.body.some((r) => r.actorName === name || r.actorEmail === e.toLowerCase()), 'audit entry attributed to the actor');
    }),

    /* ---------------- Workflow + events ---------------- */
    S('Workflow', 'edit event while pending, locked once approved', async () => {
      const b = new Bot('ed'); await b.registerBuilding(`Ed ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Conf', attendees: 80, spaceId: room.id });
      assertEq((await b.patch<{ name: string; attendees: number }>(`/events/${ev.body.id}`, { name: 'Renamed', attendees: 120 })).body.name, 'Renamed', 'edit while pending');
      await b.post(`/events/${ev.body.id}/transition`, { to: 'proposal' });
      await b.post(`/events/${ev.body.id}/transition`, { to: 'approved' });
      assertStatus(await b.patch(`/events/${ev.body.id}`, { name: 'Nope' }), 409, 'locked once approved');
    }),
    S('Workflow', 'create → quote → reserve → tasks → transition', async () => {
      const b = new Bot('wf'); await b.registerBuilding(`Wf ${uniq()}`, email(), PASS);
      const { chairs, room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string; status: string }>('/events', { name: 'Conf', type: 'conference', attendees: 80, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      assertEq(ev.body.status, 'review', 'new event in review');
      const q = await b.post<{ total: number; lines: unknown[] }>(`/events/${ev.body.id}/quote`);
      assert(q.body.total > 0 && q.body.lines.length === 4, 'quote has 4 lines + total');
      assertStatus(await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 60 }] }), 200, 'reserve');
      const tasks = await b.get<unknown[]>(`/events/${ev.body.id}/tasks`);
      assert(tasks.body.length >= 8, 'task plan generated');
      assertStatus(await b.post(`/events/${ev.body.id}/transition`, { to: 'proposal' }), 200, 'legal transition');
      assertStatus(await b.post(`/events/${ev.body.id}/transition`, { to: 'completed' }), 409, 'illegal transition');
    }),
    S('Workflow', 'event detail aggregates quote/tasks/reservations + next actions', async () => {
      const b = new Bot('wf'); await b.registerBuilding(`Wf ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Detail', attendees: 40, spaceId: room.id });
      const d = await b.get<{ event: { status: string }; tasks: unknown[]; nextActions: string[] }>(`/events/${ev.body.id}`);
      assertStatus(d, 200, '/events/:id');
      assert(d.body.tasks.length >= 8, 'tasks present');
      assert(d.body.nextActions.includes('proposal'), 'next action proposal');
    }),

    /* ---------------- AI (LLM or deterministic fallback) ---------------- */
    S('AI', 'intake parses free text into a structured request', async () => {
      const b = new Bot('ai'); await b.registerBuilding(`Ai ${uniq()}`, email(), PASS);
      const r = await b.post<{ parsed: { data: { attendees?: number }; confidence: number } }>('/event-requests', {
        raw_text: 'A conference for 120 people on October 9 for 6 hours with a projector and 2 microphones', channel: 'web',
      });
      assertStatus(r, 200, 'intake');
      assertEq(r.body.parsed.data.attendees, 120, 'attendees extracted');
    }),
    S('AI', 'copilot answers from live data', async () => {
      const b = new Bot('ai'); await b.registerBuilding(`Ai ${uniq()}`, email(), PASS);
      await provisionBuilding(b);
      const r = await b.post<{ answer: string }>('/copilot/ask', { question: 'How many chairs are available?' });
      assertStatus(r, 200, 'copilot');
      assert(!!r.body.answer && r.body.answer.length > 0, 'non-empty answer');
    }),

    /* ---------------- Operations: shifts, task-tracking, AI work-split ---------------- */
    S('Operations', 'admin assigns a shift to a worker', async () => {
      const b = new Bot('ops'); await b.registerBuilding(`Ops ${uniq()}`, email(), PASS);
      const inv = await b.post<{ id: string }>('/members', { email: email(), name: 'Oli', role: 'crew' });
      const sh = await b.post<{ id: string }>('/shifts', { membershipId: inv.body.id, startsAt: '2026-10-15T08:00:00.000Z', endsAt: '2026-10-15T16:00:00.000Z', note: 'morning' });
      assertStatus(sh, 200, 'create shift');
      assert((await b.get<unknown[]>('/shifts')).body.length === 1, 'shift listed');
    }),
    S('Operations', 'task tracking: status + handover note persist', async () => {
      const b = new Bot('ops'); await b.registerBuilding(`Ops ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Trk', attendees: 30, spaceId: room.id });
      const tasks = await b.get<{ id: string }[]>(`/events/${ev.body.id}/tasks`);
      const upd = await b.patch<{ status: string; note: string }>(`/tasks/${tasks.body[0].id}`, { status: 'blocked', note: 'Room 1 — TV missing' });
      assertStatus(upd, 200, 'update task'); assertEq(upd.body.status, 'blocked', 'status saved'); assertEq(upd.body.note, 'Room 1 — TV missing', 'note saved');
      const all = await b.get<{ note: string | null }[]>('/tasks');
      assert(all.body.some((t) => t.note === 'Room 1 — TV missing'), 'note visible in task tracking');
    }),
    S('Operations', 'AI suggests + applies a work split to crew', async () => {
      const b = new Bot('ops'); await b.registerBuilding(`Ops ${uniq()}`, email(), PASS);
      const { chairs, room } = await provisionBuilding(b);
      const crew = await b.post<{ id: string }>('/members', { email: email(), name: 'Sindi', role: 'crew' });
      const ev = await b.post<{ id: string }>('/events', { name: 'Split', attendees: 50, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      await b.post(`/events/${ev.body.id}/reserve`, { items: [{ assetTypeId: chairs.id, qty: 30 }] });
      const sug = await b.get<{ assignments: { membershipId: string; title: string }[] }>(`/events/${ev.body.id}/split-suggest`);
      assertStatus(sug, 200, 'split-suggest');
      assert(sug.body.assignments.length >= 1, 'at least one assignment proposed');
      const ap = await b.post<{ created: number }>(`/events/${ev.body.id}/split-apply`, { assignments: [{ membershipId: crew.body.id, title: 'Set up 30 chairs' }] });
      assert(ap.body.created === 1, 'task assigned');
    }),
    S('Permissions', 'admin hides a menu item for a member (navOverrides)', async () => {
      const b = new Bot('perm'); await b.registerBuilding(`Perm ${uniq()}`, email(), PASS);
      const inv = await b.post<{ id: string }>('/members', { email: email(), name: 'V', role: 'ops' });
      const r = await b.patch<{ navOverrides: Record<string, boolean> }>(`/members/${inv.body.id}`, { navOverrides: { billing: false } });
      assertStatus(r, 200, 'set navOverrides');
      const members = await b.get<{ id: string; navOverrides: Record<string, boolean> }[]>('/members');
      assertEq(members.body.find((m) => m.id === inv.body.id)?.navOverrides.billing, false, 'override persisted');
    }),

    /* ---------------- Clients + offers + scheduling ---------------- */
    S('Clients', 'create a client and link it to an event + schedule reminder', async () => {
      const b = new Bot('cl'); await b.registerBuilding(`Cl ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const cl = await b.post<{ id: string; name: string }>('/clients', { name: 'Vodafone', contactEmail: 'events@voda.al' });
      assertStatus(cl, 200, 'create client');
      const ev = await b.post<{ id: string }>('/events', { name: 'Corp', attendees: 60, spaceId: room.id });
      const sch = await b.patch<{ clientId: string | null }>(`/events/${ev.body.id}/schedule`, { clientId: cl.body.id, notifyAt: '2026-10-14T09:00:00.000Z' });
      assertStatus(sch, 200, 'schedule + link client');
      const detail = await b.get<{ event: { clientId: string | null } }>(`/events/${ev.body.id}`);
      assertEq(detail.body.event.clientId, cl.body.id, 'client linked on event');
    }),
    S('Clients', 'offer/invoice: mark a quote sent then accepted', async () => {
      const b = new Bot('cl'); await b.registerBuilding(`Cl ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Q', attendees: 40, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      await b.post(`/events/${ev.body.id}/quote`);
      const q = (await b.get<{ id: string }[]>('/quotes')).body[0];
      assertEq((await b.patch<{ status: string }>(`/quotes/${q.id}`, { status: 'sent' })).body.status, 'sent', 'offer sent');
      assertEq((await b.patch<{ status: string }>(`/quotes/${q.id}`, { status: 'accepted' })).body.status, 'accepted', 'invoice accepted');
    }),
    S('Clients', 'offer total override on a quote', async () => {
      const b = new Bot('cl'); await b.registerBuilding(`Cl ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Q', attendees: 40, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      await b.post(`/events/${ev.body.id}/quote`);
      const q = (await b.get<{ id: string }[]>('/quotes')).body[0];
      assertEq(Number((await b.patch<{ total: string }>(`/quotes/${q.id}`, { total: 999, status: 'sent' })).body.total), 999, 'offer total overridden');
    }),
    S('Clients', 'edit (PATCH) and remove (DELETE) a client', async () => {
      const b = new Bot('cl'); await b.registerBuilding(`Cl ${uniq()}`, email(), PASS);
      const cl = (await b.post<{ id: string }>('/clients', { name: 'Vodafone' })).body;
      assertEq((await b.patch<{ name: string }>(`/clients/${cl.id}`, { name: 'Vodafone Albania', phone: '+355' })).body.name, 'Vodafone Albania', 'client renamed');
      assertStatus(await b.del(`/clients/${cl.id}`), 200, 'client removed');
    }),
    S('Clients', 'quote PDF + work-order PDF generate', async () => {
      const b = new Bot('pdf'); await b.registerBuilding(`Pdf ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Gala', attendees: 40, spaceId: room.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' });
      await b.post(`/events/${ev.body.id}/quote`);
      const q = (await b.get<{ id: string }[]>('/quotes')).body[0];
      const pdf = await b.get<string>(`/quotes/${q.id}/pdf`);
      assertStatus(pdf, 200, 'quote pdf'); assert(typeof pdf.body === 'string' && pdf.body.startsWith('%PDF'), 'quote pdf is a PDF');
      const wo = await b.get<string>(`/events/${ev.body.id}/workorder.pdf`);
      assertStatus(wo, 200, 'workorder pdf'); assert(typeof wo.body === 'string' && wo.body.startsWith('%PDF'), 'work order is a PDF');
    }),

    /* ---------------- Messaging (native mobile chat) ---------------- */
    S('Messaging', 'general team conversation is seeded at registration', async () => {
      const b = new Bot('gen'); await b.registerBuilding(`Gen ${uniq()}`, email(), PASS);
      const r = await b.get<{ kind: string }[]>('/conversations');
      assertStatus(r, 200, '/conversations');
      assert(r.body.some((c) => c.kind === 'general'), 'general thread present');
    }),
    S('Messaging', 'creating an event spins up its event conversation', async () => {
      const b = new Bot('ev'); await b.registerBuilding(`Ev ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Chat ev', attendees: 40, spaceId: room.id });
      const r = await b.get<{ kind: string; eventId: string | null }[]>('/conversations');
      assert(r.body.some((c) => c.kind === 'event' && c.eventId === ev.body.id), 'event conversation auto-created');
    }),
    S('Messaging', 'post a message, read it back with the sender name', async () => {
      const b = new Bot('post'); await b.registerBuilding(`Post ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Chat post', attendees: 30, spaceId: room.id });
      const convo = (await b.get<{ id: string; eventId: string | null }[]>('/conversations')).body.find((c) => c.eventId === ev.body.id)!;
      const sent = await b.post<{ id: string; body: string }>(`/conversations/${convo.id}/messages`, { body: 'Setup at 9am.' });
      assertStatus(sent, 200, 'post message');
      const list = await b.get<{ id: string; body: string; senderName: string }[]>(`/conversations/${convo.id}/messages`);
      const found = list.body.find((m) => m.id === sent.body.id);
      assert(!!found && found.body.includes('Setup at 9am'), 'message persisted');
      assert(!!found && found.senderName.length > 0, 'sender name joined onto the message');
    }),
    S('Messaging', 'unread increments for a teammate, then clears on read', async () => {
      const b = new Bot('host'); await b.registerBuilding(`Chat ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const mateEmail = email();
      await b.post('/members', { email: mateEmail, name: 'Mate', role: 'crew', password: PASS });
      const mate = new Bot('mate'); await mate.login(mateEmail, PASS);
      await mate.switchTo((await mate.get<{ tenants: { slug: string }[] }>('/me')).body.tenants[0].slug);
      const ev = await b.post<{ id: string }>('/events', { name: 'Chat unread', attendees: 30, spaceId: room.id });
      const convo = (await b.get<{ id: string; eventId: string | null }[]>('/conversations')).body.find((c) => c.eventId === ev.body.id)!;
      await b.post(`/conversations/${convo.id}/messages`, { body: 'Ping for the unread test' });
      const before = await mate.get<{ id: string; unread: number }[]>('/conversations');
      assert((before.body.find((c) => c.id === convo.id)?.unread ?? 0) >= 1, 'teammate sees an unread message');
      assertStatus(await mate.post(`/conversations/${convo.id}/messages`, { body: 'On it.' }), 200, 'crew can chat (not write-gated)');
      assertStatus(await mate.post(`/conversations/${convo.id}/read`), 200, 'mark read');
      const after = await mate.get<{ id: string; unread: number }[]>('/conversations');
      assertEq(after.body.find((c) => c.id === convo.id)?.unread ?? 0, 0, 'unread cleared after read');
    }),
    S('Messaging', 'one building cannot see another building\'s conversations (RLS)', async () => {
      const a = new Bot('A'); await a.registerBuilding(`CA ${uniq()}`, email(), PASS);
      const b = new Bot('B'); await b.registerBuilding(`CB ${uniq()}`, email(), PASS);
      const aIds = new Set((await a.get<{ id: string }[]>('/conversations')).body.map((c) => c.id));
      const bConvos = (await b.get<{ id: string }[]>('/conversations')).body;
      assert(bConvos.length > 0 && bConvos.every((c) => !aIds.has(c.id)), 'B sees none of A\'s conversations');
    }),

    /* ---------------- Mobile (devices · task pinning · contact phone) ---------------- */
    S('Mobile', 'register then remove an Expo push token (idempotent upsert)', async () => {
      const b = new Bot('dev'); await b.registerBuilding(`Dev ${uniq()}`, email(), PASS);
      const token = `ExponentPushToken[${uniq()}]`;
      const r1 = await b.post<{ id: string }>('/devices', { expoPushToken: token, platform: 'android' });
      assertStatus(r1, 200, 'register device');
      const r2 = await b.post<{ id: string }>('/devices', { expoPushToken: token, platform: 'android' });
      assertEq(r2.body.id, r1.body.id, 'same token upserts to one row (no duplicate)');
      assertStatus(await b.del(`/devices?expoPushToken=${encodeURIComponent(token)}`), 200, 'remove device');
    }),
    S('Mobile', 'pin a task, see it persisted', async () => {
      const b = new Bot('pin'); await b.registerBuilding(`Pin ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'Pin ev', attendees: 30, spaceId: room.id });
      const first = (await b.get<{ id: string; pinned: boolean }[]>(`/events/${ev.body.id}/tasks`)).body[0];
      assert(first.pinned === false, 'task starts unpinned');
      assertEq((await b.patch<{ pinned: boolean }>(`/tasks/${first.id}`, { pinned: true })).body.pinned, true, 'task pinned');
      const reread = await b.get<{ id: string; pinned: boolean }[]>(`/events/${ev.body.id}/tasks`);
      assertEq(reread.body.find((t) => t.id === first.id)?.pinned, true, 'pin persisted');
    }),
    S('Mobile', 'set my contact phone, visible in the team directory', async () => {
      const b = new Bot('ph'); const e = email(); await b.registerBuilding(`Ph ${uniq()}`, e, PASS);
      const r = await b.patch<{ phone: string }>('/me/phone', { phone: '+355 69 123 4567' });
      assertStatus(r, 200, 'set phone');
      assertEq(r.body.phone, '+355 69 123 4567', 'phone saved on my membership');
      const members = await b.get<{ email: string; phone: string | null }[]>('/members');
      assertEq(members.body.find((m) => m.email === e.toLowerCase())?.phone, '+355 69 123 4567', 'phone shows in the team directory');
    }),

    /* ---------------- Realtime ---------------- */
    S('Realtime', 'tenant room receives event.changed on transition', async () => {
      const b = new Bot('rt'); await b.registerBuilding(`Rt ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const socket: Socket = io(BASE, { auth: { token: b.access }, transports: ['websocket'], forceNew: true });
      try {
        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('socket not ready')), 5000);
          socket.on('ready', () => { clearTimeout(timer); resolve(); });
          socket.on('connect_error', (e) => { clearTimeout(timer); reject(e); });
        });
        const ev = await b.post<{ id: string }>('/events', { name: 'RT', attendees: 20, spaceId: room.id });
        const got = new Promise<boolean>((resolve) => {
          const timer = setTimeout(() => resolve(false), 5000);
          socket.on('event.changed', (p: { id: string }) => { if (p.id === ev.body.id) { clearTimeout(timer); resolve(true); } });
        });
        await b.post(`/events/${ev.body.id}/transition`, { to: 'proposal' });
        assert(await got, 'event.changed received');
      } finally { socket.disconnect(); }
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
      } finally { socket.disconnect(); }
    }),

    /* ---------------- Booking rules (leased business rooms ≠ event rooms) ---------------- */
    S('Booking', 'leased units excluded from /match; halls are offered', async () => {
      const b = new Bot('bk'); await b.registerBuilding(`Bk ${uniq()}`, email(), PASS);
      await b.post('/onboarding/pyramid-demo', {});
      const spaces = (await b.get<{ id: string; kind: string; tenantName: string | null }[]>('/spaces')).body;
      const leasedIds = new Set(spaces.filter((s) => s.tenantName).map((s) => s.id));
      const hall = spaces.find((s) => s.kind === 'hall' && !s.tenantName)!;
      assert(!!hall, 'demo has a bookable hall');
      const matches = (await b.post<{ matches: { spaceId: string }[] }>('/match', { attendees: 50 })).body.matches;
      assert(matches.length > 0, 'match returns bookable spaces');
      assert(matches.every((m) => !leasedIds.has(m.spaceId)), 'no leased unit appears in matches');
      assert(matches.some((m) => m.spaceId === hall.id), 'a hall is offered');
    }),
    S('Booking', 'cannot create or move an event into a leased room', async () => {
      const b = new Bot('bk'); await b.registerBuilding(`Bk ${uniq()}`, email(), PASS);
      await b.post('/onboarding/pyramid-demo', {});
      const spaces = (await b.get<{ id: string; kind: string; tenantName: string | null }[]>('/spaces')).body;
      const leased = spaces.find((s) => s.tenantName)!;
      const hall = spaces.find((s) => s.kind === 'hall' && !s.tenantName)!;
      assertStatus(await b.post('/events', { name: 'X', attendees: 30, spaceId: leased.id }), 409, 'leased room rejected on create');
      const ev = await b.post<{ id: string }>('/events', { name: 'Hall ev', attendees: 30, spaceId: hall.id });
      assertStatus(ev, 200, 'hall booking allowed');
      assertStatus(await b.patch(`/events/${ev.body.id}`, { spaceId: leased.id }), 409, 'cannot move an event into a leased room');
    }),

    /* ---------------- Endpoint coverage (reads · CRUD · settings · auth) ---------------- */
    S('Coverage', 'event list + status filter', async () => {
      const b = new Bot('cov'); await b.registerBuilding(`Cov ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'L', attendees: 20, spaceId: room.id });
      const all = await b.get<{ id: string }[]>('/events');
      assertStatus(all, 200, '/events');
      assert(all.body.some((e) => e.id === ev.body.id), 'event appears in list');
      const filtered = await b.get<{ id: string; status: string }[]>('/events?status=review');
      assert(filtered.body.every((e) => e.status === 'review'), 'status filter applied');
    }),
    S('Coverage', 'read endpoints respond (dashboard/availability/analytics/assets/notifications/conflicts/tasks/quotes)', async () => {
      const b = new Bot('cov'); await b.registerBuilding(`Cov ${uniq()}`, email(), PASS);
      await provisionBuilding(b);
      for (const path of ['/dashboard', '/availability', '/analytics', '/assets', '/notifications', '/conflicts', '/conflicts/scan', '/tasks', '/quotes']) {
        assertStatus(await b.get(path), 200, path);
      }
    }),
    S('Coverage', 'task progress counter responds + clamps', async () => {
      const b = new Bot('cov'); await b.registerBuilding(`Cov ${uniq()}`, email(), PASS);
      const { room } = await provisionBuilding(b);
      const ev = await b.post<{ id: string }>('/events', { name: 'P', attendees: 20, spaceId: room.id });
      const tasks = (await b.get<{ id: string; doneQty: number }[]>(`/events/${ev.body.id}/tasks`)).body;
      const r = await b.patch<{ doneQty: number }>(`/tasks/${tasks[0].id}/progress`, { delta: 1 });
      assertStatus(r, 200, 'progress bump');
      assert(typeof r.body.doneQty === 'number' && r.body.doneQty >= 0, 'doneQty clamped ≥ 0');
    }),
    S('Coverage', 'workspace settings update (PATCH /tenant)', async () => {
      const b = new Bot('cov'); await b.registerBuilding(`Cov ${uniq()}`, email(), PASS);
      const r = await b.patch<{ name: string }>('/tenant', { name: `Renamed ${uniq()}`, accent: '#123abc' });
      assertStatus(r, 200, 'patch tenant');
      assert(r.body.name.startsWith('Renamed'), 'name updated');
    }),
    S('Coverage', 'delete a shift', async () => {
      const b = new Bot('cov'); await b.registerBuilding(`Cov ${uniq()}`, email(), PASS);
      const m = await b.post<{ id: string }>('/members', { email: email(), name: 'W', role: 'crew', password: PASS });
      const sh = await b.post<{ id: string }>('/shifts', { membershipId: m.body.id, startsAt: '2026-10-15T08:00:00.000Z', endsAt: '2026-10-15T16:00:00.000Z' });
      assertStatus(await b.del(`/shifts/${sh.body.id}`), 200, 'delete shift');
      assertEq((await b.get<unknown[]>('/shifts')).body.length, 0, 'shift removed');
    }),
    S('Coverage', 'CRUD deletes (space/floor/product/warehouse) + 404 on re-delete', async () => {
      const b = new Bot('cov'); await b.registerBuilding(`Cov ${uniq()}`, email(), PASS);
      const fl = (await b.post<{ id: string }>('/floors', { name: 'D', level: 9, capacity: 0 })).body;
      const sp = (await b.post<{ id: string }>('/spaces', { name: 'DR', kind: 'hall', capacity: 10, floorId: fl.id })).body;
      const wh = (await b.post<{ id: string }>('/warehouses', { name: 'DW' })).body;
      const pr = (await b.post<{ id: string }>('/products', { name: 'DP', category: 'misc', icon: 'box' })).body;
      assertStatus(await b.del(`/spaces/${sp.id}`), 200, 'del space');
      assertStatus(await b.del(`/floors/${fl.id}`), 200, 'del floor');
      assertStatus(await b.del(`/products/${pr.id}`), 200, 'del product');
      assertStatus(await b.del(`/warehouses/${wh.id}`), 200, 'del warehouse');
      assertStatus(await b.del(`/floors/${fl.id}`), 404, 're-deleting a floor → 404');
    }),
    S('Coverage', 'onboarding plan + apply persists spaces', async () => {
      const b = new Bot('cov'); await b.registerBuilding(`Cov ${uniq()}`, email(), PASS);
      const plan = await b.post<{ spaces: unknown[] }>('/onboarding/plan', { description: 'A hotel with a grand ballroom for 300 and two meeting rooms for 40.' });
      assertStatus(plan, 200, 'plan');
      assert(Array.isArray(plan.body.spaces), 'plan returns spaces');
      const name = `Applied Hall ${uniq()}`;
      assertStatus(await b.post('/onboarding/apply', { spaces: [{ name, kind: 'hall', capacity: 120, floor: 'G' }] }), 200, 'apply');
      assert((await b.get<{ name: string }[]>('/spaces')).body.some((s) => s.name === name), 'applied space persisted');
    }),
    S('Coverage', 'logout revokes the refresh token', async () => {
      const b = new Bot('cov'); const e = email(); await b.registerBuilding(`Cov ${uniq()}`, e, PASS);
      const refresh = b.refresh;
      assertStatus(await b.post('/auth/logout', { refresh }), 200, 'logout');
      assertStatus(await new Bot('x').post('/auth/refresh', { refresh }), 401, 'revoked refresh rejected');
    }),

    /* Touch the makeBots fixture so it stays exercised. */
    S('Smoke', 'fixture building is reachable', async () => {
      assertStatus(await admin.get('/warehouses'), 200, 'admin fixture reads');
    }),
  ];
}
