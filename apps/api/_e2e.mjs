import { io } from 'socket.io-client';
const BASE = 'http://localhost:4000';
const j = (r) => r.json();
const post = (p, body, token) => fetch(BASE + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body ?? {}) }).then(j);
const patch = (p, body, token) => fetch(BASE + p, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body) }).then(j);
const get = (p, token) => fetch(BASE + p, { headers: { Authorization: 'Bearer ' + token } }).then(j);
const del = (p, token) => fetch(BASE + p, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } }).then(j);

async function tenantToken(email, password) {
  const login = await post('/auth/login', { email, password });
  const me = await get('/me', login.access);
  const tid = me.tenants[0].id;
  const sw = await post(`/tenants/${tid}/switch`, {}, login.access);
  return { token: sw.access, tenantName: me.tenants[0].name, role: me.tenants[0].role };
}

const admin = await tenantToken('demo@flowchestra.dev', 'flowchestra');
const crew = await tenantToken('crew1@gmail.com', '12345678');
console.log(`admin=${admin.role}@${admin.tenantName}  crew=${crew.role}@${crew.tenantName}`);

// crew connects to realtime, exactly like the web app
const socket = io(BASE, { auth: { token: crew.token }, transports: ['websocket'] });
await new Promise((res) => socket.on('ready', res));
console.log('crew socket: connected & ready');

// admin creates an event
const spaces = await get('/spaces', admin.token);
const blue = spaces.find((s) => s.name === 'Blue Hall') ?? spaces[0];
const ev = await post('/events', { name: 'E2E Startup Conf', type: 'conference', attendees: 200, spaceId: blue.id, startsAt: '2026-10-15T09:00:00.000Z', endsAt: '2026-10-15T17:00:00.000Z' }, admin.token);
console.log(`admin created event "${ev.name}" in ${blue.name}`);

// find the quantitative chairs task
const tasks = await get('/tasks', admin.token);
const chairs = tasks.find((t) => t.eventId === ev.id && t.title.startsWith('Relocate chairs'));
console.log(`crew board shows: "${chairs.title}"  target=${chairs.targetQty} remaining=${chairs.targetQty - chairs.doneQty}`);

// crew socket waits for the live update; admin/crew taps "-" 4 times (delta +4)
const got = new Promise((res) => socket.on('task.changed', (t) => { if (t.id === chairs.id) res(t); }));
await patch(`/tasks/${chairs.id}/progress`, { delta: 4 }, crew.token);
const live = await Promise.race([got, new Promise((_, rej) => setTimeout(() => rej(new Error('no realtime event in 5s')), 5000))]);
console.log(`>>> CREW RECEIVED LIVE: doneQty=${live.doneQty} → remaining=${live.targetQty ?? chairs.targetQty - live.doneQty} (everyone now sees ${chairs.targetQty - live.doneQty})`);

// also verify a crew-permission write actually persisted
const after = (await get('/tasks', crew.token)).find((t) => t.id === chairs.id);
console.log(`persisted: doneQty=${after.doneQty}, done=${after.done}`);

await del(`/events/${ev.id}`, admin.token);
socket.close();
console.log('cleaned up. OK');
process.exit(0);
