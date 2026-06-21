/**
 * Self-serve onboarding — any business registers its own isolated workspace for free,
 * then an AI reads a plain-language description of their building and provisions the
 * spaces + a starter asset catalog. New tenants are RLS-isolated like every other.
 *
 *   POST /onboarding/register  (public)  → create user + tenant + owner, return tokens
 *   POST /onboarding/plan      (owner)   → AI proposes spaces/assets from a description
 *   POST /onboarding/apply     (owner)   → persist the (edited) proposal
 */
import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { registerVenueSchema, onboardingPlanSchema, onboardingApplySchema } from '@flowchestra/shared';
import { db, schema, withTenant } from '../db/client.js';
import { signAccessToken, issueRefreshToken } from '../auth/tokens.js';
import { planVenue } from '../services/ai.js';
import { audit } from '../services/audit.js';
import { HttpError } from '../plugins/auth.js';
import { env } from '../env.js';

const palette = ['#2d6fe0', '#f26a1b', '#1e9e57', '#f2b807', '#5b3df5'];

// 12-colour room palette (mirrors the web Floors picker) for the Pyramid demo.
const PYRAMID_PALETTE = ['#e0392b', '#f26a1b', '#f2b807', '#1e9e57', '#14b8a6', '#2d6fe0', '#5b3df5', '#8b5cf6', '#ec4899', '#92400e', '#475569', '#111827'];

// Real Pyramid of Tirana floors. `companies` become leased business UNITS (occupied,
// never bookable for events). `halls` become bookable event HALLS (no occupant) so the
// demo building can actually host events.
type DemoFloor = { level: number; name: string; companies: string[]; halls?: { name: string; capacity: number; color: string }[] };
const PYRAMID_DEMO: DemoFloor[] = [
  { level: -1, name: 'Kati -1', companies: ['SDA', 'GOCAT Gallery', 'Universiteti', '42', 'MANE Foundation'],
    halls: [{ name: 'Gallery Hall', capacity: 100, color: '#8b5cf6' }] },
  { level: 0, name: 'Kati 0', companies: ['Startup Albania', 'British Chamber', "Bana's", 'iCTS Lab', 'Artisan Shop', 'Micro-Folie', 'TCT', 'Segafredo', 'Agjencia Kombetare'],
    halls: [
      { name: 'Blue Hall', capacity: 200, color: '#2d6fe0' },
      { name: 'Orange Hall', capacity: 120, color: '#f26a1b' },
      { name: 'Green Hall', capacity: 80, color: '#1e9e57' },
      { name: 'Yellow Hall', capacity: 60, color: '#f2b807' },
    ] },
  { level: 1, name: 'Kati 1', companies: ['Studio A', 'Studio B'] },
  { level: 3, name: 'Kati 3', companies: ['Startup Albania', 'Qelq Studio'],
    halls: [{ name: 'Sky Hall', capacity: 150, color: '#14b8a6' }, { name: 'Sun Hall', capacity: 90, color: '#ec4899' }] },
];

export async function onboardingRoutes(app: FastifyInstance) {
  // Public — stricter per-route limit (it creates accounts). Loopback is allow-listed
  // globally, so the test bots aren't throttled.
  const limit = { config: { rateLimit: { max: env.AUTH_RATE_LIMIT_MAX, timeWindow: '1 minute' } } };

  app.post('/onboarding/register', limit, async (req) => {
    const body = registerVenueSchema.parse(req.body);
    const email = body.email.toLowerCase();
    const [existing] = await db.select().from(schema.user).where(eq(schema.user.email, email));
    if (existing) throw new HttpError(409, 'Email already registered — sign in instead');

    const passwordHash = await bcrypt.hash(body.password, 10);
    const [user] = await db.insert(schema.user).values({ email, name: body.ownerName, passwordHash }).returning();

    // Unique slug from the business name.
    const base = body.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 50) || 'venue';
    let slug = base;
    for (let n = 1; (await db.select({ id: schema.tenant.id }).from(schema.tenant).where(eq(schema.tenant.slug, slug))).length; n++) {
      slug = `${base}-${n}`;
    }
    const [tenant] = await db
      .insert(schema.tenant)
      .values({ name: body.businessName, slug, plan: 'venue', branding: { accent: '#5b3df5' }, currency: body.currency, timezone: body.timezone, status: 'active' })
      .returning();

    // The first user is the building's ADMIN (top role). Also create a default
    // warehouse so products can hold stock immediately. RLS-scoped to the new tenant.
    await withTenant({ tenantId: tenant.id, userId: user.id }, async (tx) => {
      await tx.insert(schema.membership).values({ tenantId: tenant.id, userId: user.id, role: 'admin', status: 'active' });
      await tx.insert(schema.warehouse).values({ tenantId: tenant.id, name: 'Main store' });
      // A general team chat thread for the workspace (native mobile messaging).
      await tx.insert(schema.conversation).values({ tenantId: tenant.id, kind: 'general', title: 'General' });
    });

    const access = signAccessToken({ sub: user.id, email, tenant_id: tenant.id, role: 'admin', team: null, platform_admin: false });
    const refresh = await issueRefreshToken(user.id);
    return {
      user: { id: user.id, email, name: user.name, avatarUrl: null, isPlatformAdmin: false },
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, currency: tenant.currency, timezone: tenant.timezone },
      role: 'admin' as const,
      access,
      refresh,
    };
  });

  // AI proposes the building's spaces + a starter catalog (does not persist).
  app.post('/onboarding/plan', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const { description } = onboardingPlanSchema.parse(req.body);
    return planVenue(description);
  });

  // Persist the proposal (possibly edited by the user) for the active tenant.
  app.post('/onboarding/apply', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const body = onboardingApplySchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const createdSpaces = await tx
        .insert(schema.space)
        .values(body.spaces.map((s, i) => ({
          tenantId: req.ctx.tenantId!, name: s.name, kind: s.kind, capacity: s.capacity,
          floor: s.floor, floorLevel: i, color: s.kind === 'hall' || s.kind === 'outdoor' ? palette[i % palette.length] : null,
        })))
        .returning();

      let assetTypeCount = 0;
      if (body.assetTypes?.length) {
        const types = await tx
          .insert(schema.assetType)
          .values(body.assetTypes.map((a) => ({ tenantId: req.ctx.tenantId!, name: a.name, category: a.category })))
          .returning();
        // Put the starter quantities into the default warehouse (created at registration).
        const [wh] = await tx.select().from(schema.warehouse).where(eq(schema.warehouse.tenantId, req.ctx.tenantId!)).limit(1);
        if (wh) {
          await tx.insert(schema.stock).values(types.map((t, i) => ({
            tenantId: req.ctx.tenantId!, assetTypeId: t.id, warehouseId: wh.id, qty: body.assetTypes![i].qty,
          })));
        }
        assetTypeCount = types.length;
      }

      await audit(tx, {
        tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'onboarding.apply',
        entity: 'tenant', entityId: req.ctx.tenantId!, after: { spaces: createdSpaces.length, assetTypes: assetTypeCount },
      });
      return { spaces: createdSpaces.length, assetTypes: assetTypeCount };
    });
  });

  // Populate the current workspace with the real Pyramid of Tirana floors + rooms
  // (companies, colours, ring positions) for the 3D building view. Idempotent: skips if
  // floors already exist unless { reset: true } is sent (clears + recreates).
  app.post<{ Body: { reset?: boolean } }>('/onboarding/pyramid-demo', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const reset = !!req.body?.reset;
    return withTenant(req.ctx, async (tx) => {
      const existing = await tx.select({ id: schema.floor.id }).from(schema.floor);
      if (existing.length && !reset) return { skipped: true, floors: existing.length };
      if (existing.length && reset) {
        await tx.delete(schema.space);
        await tx.delete(schema.floor);
      }
      let floorsCreated = 0;
      let roomsCreated = 0;
      for (const f of PYRAMID_DEMO) {
        const [fl] = await tx.insert(schema.floor).values({
          tenantId: req.ctx.tenantId!, name: f.name, level: f.level, capacity: 0,
        }).returning();
        floorsCreated++;
        const n = f.companies.length;
        const ringR = Math.max(6, Math.ceil(n / 1.2));
        // Leased company units on the OUTER ring (occupied, not bookable).
        const units = f.companies.map((company, i) => {
          const a = (2 * Math.PI * i) / n;
          return {
            tenantId: req.ctx.tenantId!, name: company, kind: 'unit' as const,
            capacity: 20 + (i % 4) * 15, color: PYRAMID_PALETTE[i % PYRAMID_PALETTE.length],
            floorId: fl.id, floor: f.name, floorLevel: f.level, tenantName: company,
            unitCode: `K${f.level}-${String(i + 1).padStart(2, '0')}`,
            posX: Math.round(Math.cos(a) * ringR), posZ: Math.round(Math.sin(a) * ringR),
          };
        });
        // Bookable event halls on a small INNER ring (radius 3) — no occupant.
        const halls = (f.halls ?? []).map((hall, i) => {
          const m = (f.halls ?? []).length;
          const a = (2 * Math.PI * i) / Math.max(1, m);
          return {
            tenantId: req.ctx.tenantId!, name: hall.name, kind: 'hall' as const,
            capacity: hall.capacity, color: hall.color, floorId: fl.id, floor: f.name, floorLevel: f.level,
            tenantName: null, unitCode: `K${f.level}-H${i + 1}`,
            posX: Math.round(Math.cos(a) * 3), posZ: Math.round(Math.sin(a) * 3),
          };
        });
        const rooms = [...units, ...halls];
        if (rooms.length) { await tx.insert(schema.space).values(rooms); roomsCreated += rooms.length; }
      }
      await audit(tx, {
        tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'demo.pyramid',
        entity: 'tenant', entityId: req.ctx.tenantId!, after: { floors: floorsCreated, rooms: roomsCreated },
      });
      return { ok: true, floors: floorsCreated, rooms: roomsCreated };
    });
  });
}
