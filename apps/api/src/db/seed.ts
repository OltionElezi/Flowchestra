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
    email: DEMO_EMAIL, name: 'Elira Hoxha', passwordHash,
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

  console.log('→ Seeding Pyramid spaces (the four halls)…');
  const halls = await db.insert(schema.space).values([
    { tenantId: pyramid.id, name: 'Blue Hall', kind: 'hall', capacity: 220, color: '#2d6fe0', floor: 'Level 1', features: ['stage', 'av', 'natural-light'] },
    { tenantId: pyramid.id, name: 'Orange Hall', kind: 'hall', capacity: 160, color: '#f26a1b', floor: 'Level 1', features: ['stage', 'av'] },
    { tenantId: pyramid.id, name: 'Green Hall', kind: 'hall', capacity: 120, color: '#1e9e57', floor: 'Level 2', features: ['av'] },
    { tenantId: pyramid.id, name: 'Yellow Hall', kind: 'hall', capacity: 90, color: '#f2b807', floor: 'Level 2', features: ['breakout'] },
    { tenantId: pyramid.id, name: 'Atrium Corridor', kind: 'corridor', capacity: 60, floor: 'Level 0', features: ['catering'] },
  ]).returning();
  const blue = halls[0];
  const storageSpace = halls[4];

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
  // A few more team members (RBAC showcase).
  const extraUsers = await db.insert(schema.user).values([
    { email: 'arben@flowchestra.dev', name: 'Arben Krasniqi', passwordHash },
    { email: 'mira@flowchestra.dev', name: 'Mira Dervishi', passwordHash },
    { email: 'driton@flowchestra.dev', name: 'Driton Leka', passwordHash },
  ]).returning();
  await db.insert(schema.membership).values([
    { tenantId: pyramid.id, userId: extraUsers[0].id, role: 'crew' },
    { tenantId: pyramid.id, userId: extraUsers[1].id, role: 'ops' },
    { tenantId: pyramid.id, userId: extraUsers[2].id, role: 'viewer', status: 'invited' },
  ]);
  // Seed a couple of audit entries (normally written by actions).
  await db.insert(schema.auditLog).values([
    { tenantId: pyramid.id, actorId: demo.id, action: 'event.transition', entity: 'event', entityId: events[0].id, before: { status: 'approved' }, after: { status: 'scheduled' } },
    { tenantId: pyramid.id, actorId: demo.id, action: 'reservation.create', entity: 'event', entityId: events[0].id, after: { items: [{ type: 'chairs', qty: 180 }] } },
  ]);

  await pool.end();
  console.log(`✓ Seed complete. Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
