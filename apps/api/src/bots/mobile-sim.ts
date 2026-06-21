/**
 * Native mobile SIMULATION — exercises every flow the Flowchestra mobile app drives,
 * WITHOUT running the app. Several simulated team members (each its own HTTP client +
 * realtime socket) register devices, chat, mark read, pin tasks, set contact numbers and
 * place an in-app call — concurrently, like a real team. It measures per-endpoint latency,
 * verifies realtime + call-signaling delivery to every member, checks cross-tenant
 * isolation, and confirms the rows actually landed in the database. Prints a per-user
 * report and exits 0 (all good) / 1 (bugs found).
 *
 *   npm run bots:mobile --workspace apps/api     (start the API first)
 */
import { performance } from 'node:perf_hooks';
import { io, type Socket } from 'socket.io-client';
import { sql } from 'drizzle-orm';
import { Bot } from './client.js';
import { adminDb } from '../db/client.js';

const BASE = process.env.BOTS_API_URL ?? 'http://localhost:4000';
const PASS = 'botpassword1';
let seq = 0;
const uniq = () => `${Date.now().toString(36)}${(seq++).toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
const email = () => `sim+${uniq()}@flowchestra.test`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ----------------------------- metrics + bugs ----------------------------- */
const latencies = new Map<string, number[]>();
interface Bug { user: string; label: string; detail: string }
const bugs: Bug[] = [];
function record(label: string, ms: number) {
  const arr = latencies.get(label) ?? [];
  arr.push(ms);
  latencies.set(label, arr);
}
function bug(user: string, label: string, detail: string) {
  bugs.push({ user, label, detail });
}
const pct = (arr: number[], q: number): number => {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};

/* ----------------------------- simulated user ----------------------------- */
interface CallEvt { event: string; payload: Record<string, unknown>; at: number }
class SimUser {
  bot: Bot;
  socket!: Socket;
  membershipId: string | null = null;
  msgRecv = new Map<string, number>(); // messageId -> receive time
  tasksChanged: { id: string; pinned?: boolean }[] = [];
  callEvents: CallEvt[] = [];
  constructor(public label: string) {
    this.bot = new Bot(label);
  }

  /** Timed HTTP call. Records latency; logs a bug on an unexpected status. */
  async call<T>(label: string, expect: number, fn: () => Promise<{ status: number; ok: boolean; body: T }>): Promise<{ status: number; ok: boolean; body: T }> {
    const t0 = performance.now();
    let r: { status: number; ok: boolean; body: T };
    try {
      r = await fn();
    } catch (e) {
      record(label, performance.now() - t0);
      bug(this.label, label, `threw: ${(e as Error).message}`);
      return { status: 0, ok: false, body: undefined as T };
    }
    record(label, performance.now() - t0);
    if (r.status !== expect) bug(this.label, label, `expected ${expect}, got ${r.status}: ${JSON.stringify(r.body).slice(0, 160)}`);
    return r;
  }

  async connect(): Promise<void> {
    this.socket = io(BASE, { auth: { token: this.bot.access }, transports: ['websocket'], forceNew: true });
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`${this.label}: socket never became ready`)), 6000);
      this.socket.on('ready', (p: { membershipId: string | null }) => {
        this.membershipId = p.membershipId;
        if (!p.membershipId) bug(this.label, 'socket.ready', 'ready payload had no membershipId (call signaling would not work)');
        clearTimeout(timer);
        resolve();
      });
      this.socket.on('connect_error', (e) => { clearTimeout(timer); reject(e); });
    });
    this.socket.on('message.created', (p: { id: string }) => this.msgRecv.set(p.id, performance.now()));
    this.socket.on('task.changed', (p: { id: string; pinned?: boolean }) => this.tasksChanged.push(p));
    for (const ev of ['call.invite', 'call.answer', 'call.ice-candidate', 'call.reject', 'call.end']) {
      this.socket.on(ev, (payload: Record<string, unknown>) => this.callEvents.push({ event: ev, payload, at: performance.now() }));
    }
  }

  disconnect() { this.socket?.disconnect(); }
}

/** Wait until `pred` finds a call event on `u`, returning its arrival time (or null). */
async function waitForCall(u: SimUser, pred: (e: CallEvt) => boolean, timeoutMs = 4000): Promise<number | null> {
  const start = performance.now();
  while (performance.now() - start < timeoutMs) {
    const hit = u.callEvents.find(pred);
    if (hit) return hit.at;
    await sleep(25);
  }
  return null;
}

async function dbCount(whereSql: ReturnType<typeof sql>): Promise<number> {
  const res = await adminDb.execute(whereSql);
  return Number((res.rows[0] as { n: string }).n);
}

/* --------------------------------- run ----------------------------------- */
async function main(): Promise<boolean> {
  console.log('\x1b[1m\x1b[36mFlowchestra mobile simulation\x1b[0m — driving the native API flows as a real team\n');

  // 1) A business + a 4-person team (admin host + ops + crew + viewer).
  const host = new SimUser('host(admin)');
  await host.bot.registerBuilding(`Sim Venue ${uniq()}`, email(), PASS);
  const me = await host.bot.get<{ tenants: { id: string; slug: string }[] }>('/me');
  const slug = me.body.tenants[0].slug;
  const tenantId = me.body.tenants[0].id;

  const team: SimUser[] = [host];
  for (const role of ['ops', 'crew', 'viewer'] as const) {
    const u = new SimUser(`${role}`);
    const e = email();
    await host.call('POST /members', 200, () => host.bot.post('/members', { email: e, name: `Sim ${role}`, role, password: PASS }));
    await u.bot.login(e, PASS);
    await u.bot.switchTo(slug);
    team.push(u);
  }

  // 2) Each member connects realtime + registers a push token (the native boot sequence).
  await Promise.all(team.map((u) => u.connect()));
  await Promise.all(team.map((u, i) =>
    u.call('POST /devices', 200, () => u.bot.post('/devices', { expoPushToken: `ExponentPushToken[sim-${i}-${uniq()}]`, platform: 'android' })),
  ));

  // 3) A room + an event (auto-creates the event chat thread).
  const room = (await host.call<{ id: string }>('POST /spaces', 200, () => host.bot.post('/spaces', { name: 'Hall A', kind: 'hall', capacity: 200 }))).body;
  const ev = (await host.call<{ id: string }>('POST /events', 200, () => host.bot.post('/events', { name: 'Launch Night', attendees: 120, spaceId: room.id }))).body;

  // 4) Everyone opens the conversation list and the event thread (GET + mark read).
  let convoId = '';
  for (const u of team) {
    const convos = await u.call<{ id: string; eventId: string | null }[]>('GET /conversations', 200, () => u.bot.get('/conversations'));
    const c = convos.body.find((x) => x.eventId === ev.id);
    if (!c) { bug(u.label, 'GET /conversations', 'event conversation not visible to this member'); continue; }
    convoId = c.id;
    await u.call('GET messages', 200, () => u.bot.get(`/conversations/${c.id}/messages`));
    await u.call('POST read', 200, () => u.bot.post(`/conversations/${c.id}/read`));
  }

  // 5) Concurrent chat burst — every member posts; assert every OTHER member receives it
  //    in realtime. viewer deliberately does NOT read, to test the unread badge.
  const POSTS_EACH = 5;
  const posted: { id: string; by: string; at: number }[] = [];
  await Promise.all(team.map(async (u) => {
    for (let i = 0; i < POSTS_EACH; i++) {
      const r = await u.call<{ id: string }>('POST message', 200, () => u.bot.post(`/conversations/${convoId}/messages`, { body: `[${u.label} #${i}] ${uniq()}` }));
      if (r.body?.id) posted.push({ id: r.body.id, by: u.label, at: performance.now() });
      await sleep(15);
    }
  }));
  await sleep(1000); // let realtime settle

  // Realtime delivery: each posted message should reach all OTHER members' sockets.
  let delivered = 0, missed = 0;
  for (const p of posted) {
    for (const u of team) {
      if (u.label === p.by) continue;
      const at = u.msgRecv.get(p.id);
      if (at == null) { missed++; bug(u.label, 'realtime', `missed message ${p.id} from ${p.by}`); }
      else { delivered++; record('realtime:message', Math.max(0, at - p.at)); }
    }
  }

  // 6) Unread correctness: the viewer never read after the burst → unread == others' posts.
  const viewer = team.find((u) => u.label === 'viewer')!;
  const expectedUnread = posted.filter((p) => p.by !== 'viewer').length;
  const vConvos = await viewer.call<{ id: string; unread: number }[]>('GET /conversations', 200, () => viewer.bot.get('/conversations'));
  const vUnread = vConvos.body.find((c) => c.id === convoId)?.unread ?? -1;
  if (vUnread !== expectedUnread) bug('viewer', 'unread', `expected unread ${expectedUnread}, got ${vUnread}`);
  await viewer.call('POST read', 200, () => viewer.bot.post(`/conversations/${convoId}/read`));
  const vAfter = await viewer.call<{ id: string; unread: number }[]>('GET /conversations', 200, () => viewer.bot.get('/conversations'));
  if ((vAfter.body.find((c) => c.id === convoId)?.unread ?? -1) !== 0) bug('viewer', 'unread', 'unread did not clear after read');

  // 7) Task pin propagates over realtime to the whole team.
  const tasks = (await host.call<{ id: string }[]>('GET tasks', 200, () => host.bot.get(`/events/${ev.id}/tasks`))).body;
  await host.call('PATCH /tasks pin', 200, () => host.bot.patch(`/tasks/${tasks[0].id}`, { pinned: true }));
  await sleep(600);
  for (const u of team) {
    if (u.label === 'host(admin)') continue;
    if (!u.tasksChanged.some((t) => t.id === tasks[0].id && t.pinned === true)) bug(u.label, 'realtime:task', 'did not receive the pin (task.changed)');
  }

  // 8) Contact numbers — each member sets their own, all appear in the directory.
  await Promise.all(team.map((u, i) => u.call('PATCH /me/phone', 200, () => u.bot.patch('/me/phone', { phone: `+355 69 ${100 + i} 0000` }))));
  const members = (await host.call<{ phone: string | null }[]>('GET /members', 200, () => host.bot.get('/members'))).body;
  if (members.filter((m) => m.phone).length < team.length) bug('host(admin)', 'directory', `only ${members.filter((m) => m.phone).length}/${team.length} members have a phone`);

  // 9) In-app CALL signaling (host → ops): invite, answer, ICE both ways, end.
  const ops = team.find((u) => u.label === 'ops')!;
  const callId = `call-${uniq()}`;
  if (host.membershipId && ops.membershipId) {
    const t0 = performance.now();
    host.socket.emit('call.invite', { toMembershipId: ops.membershipId, callId, media: 'audio', sdp: 'OFFER' });
    const inviteAt = await waitForCall(ops, (e) => e.event === 'call.invite' && e.payload.callId === callId);
    if (inviteAt == null) bug('ops', 'call.invite', 'callee never received the invite');
    else record('signaling:invite', inviteAt - t0);

    const t1 = performance.now();
    ops.socket.emit('call.answer', { toMembershipId: host.membershipId, callId, sdp: 'ANSWER' });
    const answerAt = await waitForCall(host, (e) => e.event === 'call.answer' && e.payload.callId === callId);
    if (answerAt == null) bug('host(admin)', 'call.answer', 'caller never received the answer');
    else record('signaling:answer', answerAt - t1);

    const t2 = performance.now();
    host.socket.emit('call.ice-candidate', { toMembershipId: ops.membershipId, callId, candidate: 'c-host' });
    const iceAt = await waitForCall(ops, (e) => e.event === 'call.ice-candidate' && e.payload.candidate === 'c-host');
    if (iceAt == null) bug('ops', 'call.ice', 'callee never received an ICE candidate');
    else record('signaling:ice', iceAt - t2);

    // Sender stamping: the relayed invite must carry the authenticated sender id.
    const relayed = ops.callEvents.find((e) => e.event === 'call.invite' && e.payload.callId === callId);
    if (relayed && relayed.payload.fromMembershipId !== host.membershipId) bug('ops', 'call.invite', 'fromMembershipId not stamped by the server');

    host.socket.emit('call.end', { toMembershipId: ops.membershipId, callId });
  } else {
    bug('host(admin)', 'call', 'missing membershipId — cannot place a call');
  }

  // 10) Cross-tenant isolation: an OUTSIDER in another tenant must not be able to ring ops.
  const outsider = new SimUser('outsider');
  await outsider.bot.registerBuilding(`Evil Venue ${uniq()}`, email(), PASS);
  await outsider.connect();
  if (ops.membershipId) {
    outsider.socket.emit('call.invite', { toMembershipId: ops.membershipId, callId: 'EVIL', media: 'audio', sdp: 'x' });
    await sleep(1200);
    if (ops.callEvents.some((e) => e.payload.callId === 'EVIL')) bug('SECURITY', 'cross-tenant call', 'an outside tenant delivered a call to ops!');
  }

  // 11) Database truth — confirm the rows actually landed (superuser, RLS-bypassed).
  const dbMsgs = await dbCount(sql`SELECT COUNT(*)::int AS n FROM message WHERE conversation_id = ${convoId}::uuid`);
  if (dbMsgs !== posted.length) bug('DB', 'message', `db has ${dbMsgs} messages, posted ${posted.length}`);
  const dbDevices = await dbCount(sql`SELECT COUNT(*)::int AS n FROM device_token WHERE tenant_id = ${tenantId}::uuid`);
  if (dbDevices !== team.length) bug('DB', 'device_token', `db has ${dbDevices} device tokens, expected ${team.length}`);
  const dbPhones = await dbCount(sql`SELECT COUNT(*)::int AS n FROM membership WHERE tenant_id = ${tenantId}::uuid AND phone IS NOT NULL`);
  if (dbPhones !== team.length) bug('DB', 'membership.phone', `db has ${dbPhones} numbers, expected ${team.length}`);
  const dbReads = await dbCount(sql`SELECT COUNT(*)::int AS n FROM conversation_read WHERE conversation_id = ${convoId}::uuid`);
  if (dbReads < team.length) bug('DB', 'conversation_read', `only ${dbReads} read-cursors for ${team.length} members`);

  team.forEach((u) => u.disconnect());
  outsider.disconnect();

  /* ------------------------------- report -------------------------------- */
  console.log('\x1b[1mLatency (ms)\x1b[0m  endpoint                         n     avg    p95    max');
  for (const [label, arr] of [...latencies.entries()].sort()) {
    const avg = arr.reduce((s, x) => s + x, 0) / arr.length;
    const warn = pct(arr, 0.95) > 800 ? '\x1b[33m ⚠ slow\x1b[0m' : '';
    console.log(`  ${label.padEnd(34)} ${String(arr.length).padStart(3)}  ${avg.toFixed(0).padStart(5)}  ${pct(arr, 0.95).toFixed(0).padStart(5)}  ${arr.reduce((m, x) => Math.max(m, x), 0).toFixed(0).padStart(5)}${warn}`);
  }
  console.log(`\n\x1b[1mRealtime\x1b[0m  messages delivered ${delivered}, missed ${missed}` +
    (latencies.get('realtime:message') ? `  (avg ${(latencies.get('realtime:message')!.reduce((s, x) => s + x, 0) / latencies.get('realtime:message')!.length).toFixed(0)}ms, p95 ${pct(latencies.get('realtime:message')!, 0.95).toFixed(0)}ms)` : ''));

  if (bugs.length === 0) {
    console.log(`\n\x1b[1m\x1b[32m✓ No bugs — ${team.length} members, ${posted.length} messages, ${delivered} realtime deliveries, call signaling + cross-tenant isolation all OK.\x1b[0m`);
    return true;
  }
  console.log(`\n\x1b[1m\x1b[31m✗ ${bugs.length} issue(s) found:\x1b[0m`);
  for (const b of bugs) console.log(`  \x1b[31m•\x1b[0m [${b.user}] ${b.label} — ${b.detail}`);
  return false;
}

main()
  .then((ok) => process.exit(ok ? 0 : 1))
  .catch((err) => { console.error('\x1b[31mSimulation crashed:\x1b[0m', err); process.exit(1); });
