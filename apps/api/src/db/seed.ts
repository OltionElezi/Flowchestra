/**
 * Seed realistic (not lorem) data: three tenants showcasing the multi-tenant
 * switcher, the Pyramid of Tirana flagship with its four halls + asset catalog,
 * a demo user who belongs to all three with different roles, and sample events.
 *
 * Runs as superuser (DATABASE_MIGRATE_URL) so it can insert across tenants —
 * superusers bypass RLS, which is what we want for seeding only.
 */
import 'dotenv/config';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import * as schema from './schema.js';
import { buildTaskPlan } from '../services/plan.js';

const url = process.env.DATABASE_MIGRATE_URL ?? process.env.DATABASE_URL!;
const DEMO_EMAIL = 'demo@flowchestra.dev';
const DEMO_PASSWORD = 'flowchestra';

async function main() {
  const pool = new pg.Pool({ connectionString: url });
  const db = drizzle(pool, { schema });

  const existing = await db.select().from(schema.tenant).where(eq(schema.tenant.slug, 'pyramid'));
  if (existing.length) {
    console.log('Seed skipped — pyramid tenant already exists. (Drop the DB volume to re-seed.)');
    await pool.end();
    return;
  }

  console.log('→ Seeding tenants…');
  const [pyramid] = await db.insert(schema.tenant).values({
    name: 'Pyramid of Tirana', slug: 'pyramid', plan: 'venue',
    branding: { accent: '#2d6fe0' }, currency: 'EUR', timezone: 'Europe/Tirane',
  }).returning();
  const [amphi] = await db.insert(schema.tenant).values({
    name: 'Amphitheatre Co.', slug: 'amphitheatre', plan: 'single_space',
    branding: { accent: '#1e9e57' }, currency: 'EUR', timezone: 'Europe/Rome',
  }).returning();
  const [opera] = await db.insert(schema.tenant).values({
    name: 'Opera House', slug: 'opera', plan: 'network',
    branding: { accent: '#f26a1b' }, currency: 'GBP', timezone: 'Europe/London',
  }).returning();

  console.log('→ Seeding users…');
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [demo] = await db.insert(schema.user).values({
    email: DEMO_EMAIL, name: 'Elira Hoxha', passwordHash, isPlatformAdmin: true,
  }).returning();
  const [genti] = await db.insert(schema.user).values({
    email: 'genti@flowchestra.dev', name: 'Genti Berisha', passwordHash,
  }).returning();

  // Demo user belongs to all three tenants with different roles → showcases switcher + RBAC.
  await db.insert(schema.membership).values([
    { tenantId: pyramid.id, userId: demo.id, role: 'owner' },
    { tenantId: amphi.id, userId: demo.id, role: 'ops' },
    { tenantId: opera.id, userId: demo.id, role: 'viewer' },
    { tenantId: pyramid.id, userId: genti.id, role: 'crew' },
  ]);

  console.log('→ Seeding Pyramid spaces — the real multi-floor building (Kati -1/0/1/3)…');
  // The Pyramid of Tirana is a radial building: each floor (Kati) is a ring of numbered
  // units. The four named halls showcase the space-color system; the radial `unit`
  // spaces carry the brands/shops that occupy them (TUTO, ARTISAN SHOP, iCYS, BAna's…).
  // floorLevel orders the floors (-1 basement → 3); unitCode is the radial unit number.
  // The FOUR main event halls live on floors 0 and -1 (per the Pyramid brief): Blue &
  // Orange on Kati 0, Green & Yellow on Kati -1. They host the majority of activities.
  const halls = await db.insert(schema.space).values([
    { tenantId: pyramid.id, name: 'Blue Hall', kind: 'hall', capacity: 220, color: '#2d6fe0', floor: 'Kati 0', floorLevel: 0, unitCode: 'U-01', features: ['stage', 'av', 'natural-light'] },
    { tenantId: pyramid.id, name: 'Orange Hall', kind: 'hall', capacity: 160, color: '#f26a1b', floor: 'Kati 0', floorLevel: 0, unitCode: 'U-02', features: ['stage', 'av'] },
    { tenantId: pyramid.id, name: 'Green Hall', kind: 'hall', capacity: 120, color: '#1e9e57', floor: 'Kati -1', floorLevel: -1, unitCode: 'G-01', features: ['av'] },
    { tenantId: pyramid.id, name: 'Yellow Hall', kind: 'hall', capacity: 90, color: '#f2b807', floor: 'Kati -1', floorLevel: -1, unitCode: 'G-02', features: ['breakout'] },
    // Kati 0 — the central atrium corridor used for catering/registration.
    { tenantId: pyramid.id, name: 'Atrium Corridor', kind: 'corridor', capacity: 60, floor: 'Kati 0', floorLevel: 0, unitCode: 'U-00', features: ['catering'] },
  ]).returning();
  const blue = halls[0];

  // "Think beyond booking": events spill into the entrance, corridors, transitional and
  // informal gathering spaces in between. Plus the radial units (shops/studios) — the
  // colored boxes with brand pins on the 3D model — that give the Building its texture.
  const units = await db.insert(schema.space).values([
    // Kati 0 — entrance & in-between gathering spaces.
    { tenantId: pyramid.id, name: 'Main Entrance', kind: 'entrance', capacity: 0, floor: 'Kati 0', floorLevel: 0, unitCode: 'U-0E', tenantName: 'Reception', features: ['registration', 'check-in'] },
    { tenantId: pyramid.id, name: 'North Foyer', kind: 'corridor', capacity: 90, floor: 'Kati 0', floorLevel: 0, unitCode: 'U-0F', features: ['informal', 'coffee'] },
    // Kati -1 — basement: service, a foyer, and a night venue.
    { tenantId: pyramid.id, name: 'Lower Foyer', kind: 'corridor', capacity: 70, floor: 'Kati -1', floorLevel: -1, unitCode: 'G-0F', features: ['informal', 'breakout'] },
    { tenantId: pyramid.id, name: 'Central Store', kind: 'unit', capacity: 0, floor: 'Kati -1', floorLevel: -1, unitCode: 'B-01', tenantName: 'Operations', features: ['storage'] },
    { tenantId: pyramid.id, name: 'Technical Plant', kind: 'unit', capacity: 0, floor: 'Kati -1', floorLevel: -1, unitCode: 'B-02', tenantName: 'Facilities', features: ['restricted'] },
    { tenantId: pyramid.id, name: 'Club Pyramid', kind: 'hall', capacity: 180, color: '#5b3df5', floor: 'Kati -1', floorLevel: -1, unitCode: 'B-03', tenantName: 'Club Pyramid', features: ['stage', 'av', 'late-license'] },
    // Kati 0 — ground ring: the retail/community shops.
    { tenantId: pyramid.id, name: 'iCYS Lab', kind: 'unit', capacity: 30, floor: 'Kati 0', floorLevel: 0, unitCode: 'U-03', tenantName: 'iCYS', features: ['workshop'] },
    { tenantId: pyramid.id, name: "BAna's Café", kind: 'unit', capacity: 40, floor: 'Kati 0', floorLevel: 0, unitCode: 'U-04', tenantName: "BAna's", features: ['catering'] },
    { tenantId: pyramid.id, name: 'Artisan Shop', kind: 'unit', capacity: 20, floor: 'Kati 0', floorLevel: 0, unitCode: 'U-05', tenantName: 'ARTISAN SHOP', features: ['retail'] },
    { tenantId: pyramid.id, name: 'USA Corner', kind: 'unit', capacity: 24, floor: 'Kati 0', floorLevel: 0, unitCode: 'U-06', tenantName: 'USA Corner', features: ['library'] },
    // Kati 1 — first floor ring: the TUTO startup studios.
    { tenantId: pyramid.id, name: 'TUTO Studio A', kind: 'unit', capacity: 16, floor: 'Kati 1', floorLevel: 1, unitCode: 'U-12', tenantName: 'TUTO', features: ['coworking'] },
    { tenantId: pyramid.id, name: 'TUTO Studio B', kind: 'unit', capacity: 16, floor: 'Kati 1', floorLevel: 1, unitCode: 'U-13', tenantName: 'TUTO', features: ['coworking'] },
    { tenantId: pyramid.id, name: 'TUTO Studio C', kind: 'unit', capacity: 12, floor: 'Kati 1', floorLevel: 1, unitCode: 'U-14', tenantName: 'TUTO', features: ['coworking'] },
    { tenantId: pyramid.id, name: 'TUTO Studio D', kind: 'unit', capacity: 12, floor: 'Kati 1', floorLevel: 1, unitCode: 'U-15', tenantName: 'TUTO', features: ['coworking'] },
    // Kati 3 — top floor: panorama hall + skybar.
    { tenantId: pyramid.id, name: 'Panorama Hall', kind: 'hall', capacity: 140, color: '#2d6fe0', floor: 'Kati 3', floorLevel: 3, unitCode: 'U-30', tenantName: 'Pyramid Events', features: ['stage', 'av', 'panorama'] },
    { tenantId: pyramid.id, name: 'Skybar', kind: 'unit', capacity: 50, floor: 'Kati 3', floorLevel: 3, unitCode: 'U-31', tenantName: 'Skybar', features: ['catering', 'terrace'] },
  ]).returning();
  const storageSpace = units.find((u) => u.name === 'Central Store')!; // holds the asset inventory.

  console.log('→ Seeding asset catalog…');
  const types = await db.insert(schema.assetType).values([
    { tenantId: pyramid.id, name: 'Chairs', category: 'seating', unit: 'chair' },
    { tenantId: pyramid.id, name: 'Folding tables', category: 'tables', unit: 'table' },
    { tenantId: pyramid.id, name: 'Microphones', category: 'audio', unit: 'mic' },
    { tenantId: pyramid.id, name: 'Projectors', category: 'video', unit: 'projector' },
    { tenantId: pyramid.id, name: 'Screens', category: 'video', unit: 'screen' },
  ]).returning();
  // Batch assets — qty captures the count (chairs ×250, etc).
  await db.insert(schema.asset).values([
    { tenantId: pyramid.id, assetTypeId: types[0].id, code: 'PYR-CHR-A', label: 'Chairs (stackable)', qty: 250, currentSpaceId: storageSpace.id },
    { tenantId: pyramid.id, assetTypeId: types[1].id, code: 'PYR-TBL-A', label: 'Folding tables', qty: 30, currentSpaceId: storageSpace.id },
    { tenantId: pyramid.id, assetTypeId: types[2].id, code: 'PYR-MIC-A', label: 'Wireless microphones', qty: 15, currentSpaceId: blue.id },
    { tenantId: pyramid.id, assetTypeId: types[3].id, code: 'PYR-PRJ-A', label: 'Laser projectors', qty: 6, currentSpaceId: blue.id },
    { tenantId: pyramid.id, assetTypeId: types[4].id, code: 'PYR-SCR-A', label: 'Projection screens', qty: 6, currentSpaceId: blue.id },
  ]);

  console.log('→ Seeding events…');
  const day = (d: number, h = 9) => new Date(Date.UTC(2026, 9, d, h, 0, 0)); // Oct 2026
  const events = await db.insert(schema.event).values([
    { tenantId: pyramid.id, name: 'Tirana Tech Summit', type: 'conference', spaceId: halls[0].id, startsAt: day(15), endsAt: day(15, 18), attendees: 180, status: 'scheduled', readiness: '95' },
    { tenantId: pyramid.id, name: 'Balkan Design Week', type: 'exhibition', spaceId: halls[1].id, startsAt: day(18), endsAt: day(18, 20), attendees: 140, status: 'setup', readiness: '62' },
    { tenantId: pyramid.id, name: 'AADF Grantee Mixer', type: 'reception', spaceId: halls[2].id, startsAt: day(21, 18), endsAt: day(21, 22), attendees: 90, status: 'proposal', readiness: '40' },
  ]).returning();

  // A deliberately overlapping proposal so conflict detection has a real clash to catch:
  // it requests Blue Hall during the Tirana Tech Summit window → flagged as a venue conflict.
  await db.insert(schema.event).values({
    tenantId: pyramid.id, name: 'Fintech Founders Roundtable', type: 'meeting', spaceId: halls[0].id,
    startsAt: day(15, 14), endsAt: day(15, 17), attendees: 60, status: 'proposal', readiness: '15',
  });

  console.log('→ Seeding task plans…');
  for (const ev of events) {
    const spaceName = halls.find((h) => h.id === ev.spaceId)?.name ?? null;
    const plan = buildTaskPlan({ name: ev.name, attendees: ev.attendees, spaceName });
    // Mark the earlier phases done for the in-progress events so the planner shows progress.
    const doneThreshold = ev.status === 'scheduled' ? 5 : ev.status === 'setup' ? 3 : 1;
    await db.insert(schema.task).values(
      plan.map((p, i) => ({ tenantId: pyramid.id, eventId: ev.id, title: p.title, phase: p.phase, team: p.team, done: i < doneThreshold })),
    );
  }

  console.log('→ Seeding reservations + quotes…');
  // Reserve assets so live availability reflects real holds. Kept within capacity per
  // type so the summary reads sensibly (chairs 180, tables 18, mics 8, projectors 2,
  // screens 1 — matching the original prototype's inventory).
  // types: [0] Chairs [1] Folding tables [2] Microphones [3] Projectors [4] Screens
  await db.insert(schema.reservation).values([
    { tenantId: pyramid.id, eventId: events[0].id, resourceType: 'asset', resourceId: types[0].id, qty: 180, startsAt: events[0].startsAt!, endsAt: events[0].endsAt!, status: 'confirmed' },
    { tenantId: pyramid.id, eventId: events[0].id, resourceType: 'asset', resourceId: types[2].id, qty: 3, startsAt: events[0].startsAt!, endsAt: events[0].endsAt!, status: 'confirmed' },
    { tenantId: pyramid.id, eventId: events[0].id, resourceType: 'asset', resourceId: types[3].id, qty: 2, startsAt: events[0].startsAt!, endsAt: events[0].endsAt!, status: 'confirmed' },
    { tenantId: pyramid.id, eventId: events[0].id, resourceType: 'asset', resourceId: types[4].id, qty: 1, startsAt: events[0].startsAt!, endsAt: events[0].endsAt!, status: 'confirmed' },
    { tenantId: pyramid.id, eventId: events[1].id, resourceType: 'asset', resourceId: types[1].id, qty: 18, startsAt: events[1].startsAt!, endsAt: events[1].endsAt!, status: 'held' },
    { tenantId: pyramid.id, eventId: events[1].id, resourceType: 'asset', resourceId: types[2].id, qty: 5, startsAt: events[1].startsAt!, endsAt: events[1].endsAt!, status: 'held' },
  ]);
  // A quote per current event.
  for (const [i, ev] of events.entries()) {
    const total = [1150, 980, 760][i];
    const [q] = await db.insert(schema.quote).values({ tenantId: pyramid.id, eventId: ev.id, total: String(total), status: i === 0 ? 'accepted' : 'sent' }).returning();
    await db.insert(schema.quoteLine).values([
      { tenantId: pyramid.id, quoteId: q.id, label: `Venue — ${halls.find((h) => h.id === ev.spaceId)?.name} (8h)`, amount: '800', kind: 'venue' },
      { tenantId: pyramid.id, quoteId: q.id, label: 'AV package', amount: '200', kind: 'equipment' },
      { tenantId: pyramid.id, quoteId: q.id, label: 'Staffing — crew', amount: '150', kind: 'staffing' },
      { tenantId: pyramid.id, quoteId: q.id, label: 'Cleaning & teardown', amount: '100', kind: 'cleaning' },
    ]);
  }
  // Past completed events + quotes (dated in prior months) to power the revenue trend.
  const past = [
    { name: 'Spring Founders Forum', month: 4, total: 18000 },
    { name: 'Tirana Jazz Nights', month: 5, total: 24000 },
    { name: 'EU Policy Roundtable', month: 6, total: 21000 },
    { name: 'Summer Makers Expo', month: 7, total: 16000 },
    { name: 'Autumn Grant Gala', month: 8, total: 29000 },
  ];
  for (const p of past) {
    const start = new Date(Date.UTC(2026, p.month, 12, 9));
    const [ev] = await db.insert(schema.event).values({
      tenantId: pyramid.id, name: p.name, type: 'conference', spaceId: halls[0].id,
      startsAt: start, endsAt: new Date(Date.UTC(2026, p.month, 12, 18)), attendees: 150, status: 'completed', readiness: '100',
    }).returning();
    await db.insert(schema.quote).values({
      tenantId: pyramid.id, eventId: ev.id, total: String(p.total), status: 'accepted',
      createdAt: new Date(Date.UTC(2026, p.month, 1, 9)),
    });
  }

  console.log('→ Seeding conflicts, notifications, members…');
  await db.insert(schema.conflict).values([
    { tenantId: pyramid.id, eventId: events[1].id, kind: 'equipment', detail: 'Balkan Design Week needs 140 chairs — 70 free.', severity: 'high', suggestion: 'Relocate 70 chairs from Yellow Hall.' },
  ]);
  // Notifications addressed to the owner membership.
  const [ownerMembership] = await db.select().from(schema.membership).where(eq(schema.membership.userId, demo.id));
  await db.insert(schema.notification).values([
    { tenantId: pyramid.id, recipientMembershipId: ownerMembership?.id, kind: 'conflict', title: 'Chair shortage detected', body: 'Balkan Design Week needs 140 — 70 free. Relocate 70 from Yellow Hall.' },
    { tenantId: pyramid.id, recipientMembershipId: ownerMembership?.id, kind: 'reserved', title: 'Assets reserved', body: '180 chairs, 3 mics held for Tirana Tech Summit.', read: true },
    { tenantId: pyramid.id, recipientMembershipId: ownerMembership?.id, kind: 'pending', title: 'Approval waiting', body: 'Quote €980 sent for AADF Grantee Mixer.', read: true },
  ]);
  // A teammate per role (RBAC showcase) — same password, so EVERY role is testable on
  // Pyramid (crew is already covered by genti@). Plus one still-invited member to show
  // the "pending" state in Settings. Logins below, all password `flowchestra`:
  //   owner  demo@   ·  admin  admin@   ·  ops  mira@   ·  crew  genti@   ·  viewer  driton@
  const extraUsers = await db.insert(schema.user).values([
    { email: 'admin@flowchestra.dev', name: 'Sara Aliu', passwordHash },
    { email: 'mira@flowchestra.dev', name: 'Mira Dervishi', passwordHash },
    { email: 'driton@flowchestra.dev', name: 'Driton Leka', passwordHash },
    { email: 'nora@flowchestra.dev', name: 'Nora Beqiri', passwordHash },
  ]).returning();
  await db.insert(schema.membership).values([
    { tenantId: pyramid.id, userId: extraUsers[0].id, role: 'admin' },   // admin@
    { tenantId: pyramid.id, userId: extraUsers[1].id, role: 'ops' },     // mira@
    { tenantId: pyramid.id, userId: extraUsers[2].id, role: 'viewer' },  // driton@ (active)
    { tenantId: pyramid.id, userId: extraUsers[3].id, role: 'crew', status: 'invited' }, // nora@ (pending)
  ]);
  // Seed a couple of audit entries (normally written by actions).
  await db.insert(schema.auditLog).values([
    { tenantId: pyramid.id, actorId: demo.id, action: 'event.transition', entity: 'event', entityId: events[0].id, before: { status: 'approved' }, after: { status: 'scheduled' } },
    { tenantId: pyramid.id, actorId: demo.id, action: 'reservation.create', entity: 'event', entityId: events[0].id, after: { items: [{ type: 'chairs', qty: 180 }] } },
  ]);

  // ---- The OTHER tenants get their own independent data (proves multi-tenant) ----
  console.log('→ Seeding Amphitheatre + Opera (independent per-tenant data)…');

  // Amphitheatre Co. — an open-air amphitheatre.
  const amphiSpaces = await db.insert(schema.space).values([
    { tenantId: amphi.id, name: 'Main Amphitheatre', kind: 'outdoor', capacity: 1200, color: '#1e9e57', floor: 'Ground', floorLevel: 0, unitCode: 'A-01', features: ['stage', 'open-air'] },
    { tenantId: amphi.id, name: 'Backstage', kind: 'unit', capacity: 30, floor: 'Ground', floorLevel: 0, unitCode: 'A-02', tenantName: 'Crew', features: ['restricted'] },
    { tenantId: amphi.id, name: 'Entrance Plaza', kind: 'entrance', capacity: 0, floor: 'Ground', floorLevel: 0, unitCode: 'A-0E', tenantName: 'Box office', features: ['box-office'] },
  ]).returning();
  const amphiTypes = await db.insert(schema.assetType).values([
    { tenantId: amphi.id, name: 'Bench seats', category: 'seating', unit: 'seat' },
    { tenantId: amphi.id, name: 'Stage mics', category: 'audio', unit: 'mic' },
    { tenantId: amphi.id, name: 'PA speakers', category: 'audio', unit: 'speaker' },
  ]).returning();
  await db.insert(schema.asset).values([
    { tenantId: amphi.id, assetTypeId: amphiTypes[0].id, code: 'AMP-SEAT-A', label: 'Bench seats', qty: 1200, currentSpaceId: amphiSpaces[0].id },
    { tenantId: amphi.id, assetTypeId: amphiTypes[1].id, code: 'AMP-MIC-A', label: 'Stage microphones', qty: 12, currentSpaceId: amphiSpaces[1].id },
    { tenantId: amphi.id, assetTypeId: amphiTypes[2].id, code: 'AMP-PA-A', label: 'PA speakers', qty: 8, currentSpaceId: amphiSpaces[0].id },
  ]);
  const amphiEvents = await db.insert(schema.event).values([
    { tenantId: amphi.id, name: 'Summer Film Nights', type: 'performance', spaceId: amphiSpaces[0].id, startsAt: day(20, 20), endsAt: day(20, 23), attendees: 900, status: 'scheduled', readiness: '80' },
    { tenantId: amphi.id, name: 'Open-Air Symphony', type: 'performance', spaceId: amphiSpaces[0].id, startsAt: day(27, 20), endsAt: day(27, 22), attendees: 1100, status: 'proposal', readiness: '35' },
  ]).returning();
  for (const ev of amphiEvents) {
    const plan = buildTaskPlan({ name: ev.name, attendees: ev.attendees, spaceName: 'Main Amphitheatre' });
    await db.insert(schema.task).values(plan.map((p, i) => ({ tenantId: amphi.id, eventId: ev.id, title: p.title, phase: p.phase, team: p.team, done: i < 2 })));
  }
  await db.insert(schema.quote).values({ tenantId: amphi.id, eventId: amphiEvents[0].id, total: '4200', currency: 'EUR', status: 'accepted' });

  // Opera House — a two-hall classical venue (GBP).
  const operaSpaces = await db.insert(schema.space).values([
    { tenantId: opera.id, name: 'Grand Auditorium', kind: 'hall', capacity: 1400, color: '#f26a1b', floor: 'Stalls', floorLevel: 0, unitCode: 'O-01', features: ['stage', 'orchestra-pit', 'av'] },
    { tenantId: opera.id, name: 'Recital Hall', kind: 'hall', capacity: 300, color: '#2d6fe0', floor: 'Level 1', floorLevel: 1, unitCode: 'O-10', features: ['stage', 'av'] },
    { tenantId: opera.id, name: 'Grand Lobby', kind: 'entrance', capacity: 200, floor: 'Stalls', floorLevel: 0, unitCode: 'O-0E', tenantName: 'Front of house', features: ['reception', 'catering'] },
    { tenantId: opera.id, name: 'Rehearsal Room', kind: 'unit', capacity: 60, floor: 'Level 1', floorLevel: 1, unitCode: 'O-11', tenantName: 'Company', features: ['piano'] },
  ]).returning();
  const operaTypes = await db.insert(schema.assetType).values([
    { tenantId: opera.id, name: 'Auditorium seats', category: 'seating', unit: 'seat' },
    { tenantId: opera.id, name: 'Music stands', category: 'staging', unit: 'stand' },
    { tenantId: opera.id, name: 'Lapel mics', category: 'audio', unit: 'mic' },
  ]).returning();
  await db.insert(schema.asset).values([
    { tenantId: opera.id, assetTypeId: operaTypes[0].id, code: 'OPR-SEAT-A', label: 'Auditorium seats', qty: 1700, currentSpaceId: operaSpaces[0].id },
    { tenantId: opera.id, assetTypeId: operaTypes[1].id, code: 'OPR-STAND-A', label: 'Music stands', qty: 80, currentSpaceId: operaSpaces[3].id },
    { tenantId: opera.id, assetTypeId: operaTypes[2].id, code: 'OPR-MIC-A', label: 'Lapel microphones', qty: 20, currentSpaceId: operaSpaces[0].id },
  ]);
  const operaEvents = await db.insert(schema.event).values([
    { tenantId: opera.id, name: 'La Traviata — Opening Night', type: 'performance', spaceId: operaSpaces[0].id, startsAt: day(17, 19), endsAt: day(17, 22), attendees: 1300, status: 'scheduled', readiness: '90' },
    { tenantId: opera.id, name: 'Youth Chamber Concert', type: 'performance', spaceId: operaSpaces[1].id, startsAt: day(24, 18), endsAt: day(24, 20), attendees: 260, status: 'setup', readiness: '55' },
  ]).returning();
  for (const ev of operaEvents) {
    const plan = buildTaskPlan({ name: ev.name, attendees: ev.attendees, spaceName: 'Grand Auditorium' });
    await db.insert(schema.task).values(plan.map((p, i) => ({ tenantId: opera.id, eventId: ev.id, title: p.title, phase: p.phase, team: p.team, done: i < 3 })));
  }
  await db.insert(schema.quote).values({ tenantId: opera.id, eventId: operaEvents[0].id, total: '9800', currency: 'GBP', status: 'accepted' });

  await pool.end();
  console.log(`✓ Seed complete. Logins (password ${DEMO_PASSWORD}):`);
  console.log('   owner  demo@flowchestra.dev   · admin  admin@flowchestra.dev · ops  mira@flowchestra.dev');
  console.log('   crew   genti@flowchestra.dev  · viewer driton@flowchestra.dev   (demo@ is also platform admin)');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
