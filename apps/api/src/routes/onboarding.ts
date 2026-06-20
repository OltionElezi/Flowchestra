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
    });

<<<<<<< Updated upstream
    const access = signAccessToken({ sub: user.id, email, tenant_id: tenant.id, role: 'admin', platform_admin: false });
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
}
