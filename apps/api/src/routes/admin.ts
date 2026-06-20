/**
 * Platform superadmin back-office. Reachable ONLY behind requirePlatformAdmin — these
 * endpoints are cross-tenant by design, so they use the elevated `adminDb` connection
 * (RLS-bypassing superuser) to aggregate over every tenant. Tenant-level users never
 * reach here; their data stays RLS-isolated. Mirrors ui_kits/admin/.
 */
import type { FastifyInstance } from 'fastify';
import { eq, sql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { provisionTenantSchema, updateTenantStatusSchema, updateUserAdminSchema } from '@flowchestra/shared';
import { adminDb, schema } from '../db/client.js';
import { HttpError } from '../plugins/auth.js';

export async function adminRoutes(app: FastifyInstance) {
  const guard = { onRequest: app.requirePlatformAdmin };

  /* ---- Platform overview: KPIs + per-tenant health ---- */
  app.get('/admin/overview', guard, async () => {
    const [[tenants], [users], [events], [revenue]] = await Promise.all([
      adminDb.select({ n: sql<number>`count(*)::int` }).from(schema.tenant),
      adminDb.select({ n: sql<number>`count(*)::int` }).from(schema.user),
      adminDb.select({ n: sql<number>`count(*)::int` }).from(schema.event),
      adminDb.select({ total: sql<number>`coalesce(sum(${schema.quote.total}),0)::float` }).from(schema.quote).where(eq(schema.quote.status, 'accepted')),
    ]);

    // Per-tenant counts in one pass each (small N of tenants).
    const tenantRows = await adminDb.select().from(schema.tenant).orderBy(schema.tenant.createdAt);
    const memberCounts = await adminDb
      .select({ tenantId: schema.membership.tenantId, n: sql<number>`count(*)::int` })
      .from(schema.membership)
      .groupBy(schema.membership.tenantId);
    const eventCounts = await adminDb
      .select({ tenantId: schema.event.tenantId, n: sql<number>`count(*)::int` })
      .from(schema.event)
      .groupBy(schema.event.tenantId);
    const openConflicts = await adminDb
      .select({ tenantId: schema.conflict.tenantId, n: sql<number>`count(*)::int` })
      .from(schema.conflict)
      .where(eq(schema.conflict.status, 'open'))
      .groupBy(schema.conflict.tenantId);
    const mc = new Map(memberCounts.map((r) => [r.tenantId, r.n]));
    const ec = new Map(eventCounts.map((r) => [r.tenantId, r.n]));
    const cc = new Map(openConflicts.map((r) => [r.tenantId, r.n]));

    return {
      kpis: {
        tenants: tenants?.n ?? 0,
        users: users?.n ?? 0,
        events: events?.n ?? 0,
        revenue: Math.round(revenue?.total ?? 0),
      },
      tenants: tenantRows.map((t) => ({
        id: t.id, name: t.name, slug: t.slug, plan: t.plan, status: t.status,
        currency: t.currency, timezone: t.timezone,
        accent: (t.branding as { accent?: string } | null)?.accent ?? null,
        members: mc.get(t.id) ?? 0, events: ec.get(t.id) ?? 0, openConflicts: cc.get(t.id) ?? 0,
        createdAt: t.createdAt,
      })),
    };
  });

  /* ---- All users across the platform ---- */
  app.get('/admin/users', guard, async () => {
    const users = await adminDb.select().from(schema.user).orderBy(schema.user.name);
    const counts = await adminDb
      .select({ userId: schema.membership.userId, n: sql<number>`count(*)::int` })
      .from(schema.membership)
      .groupBy(schema.membership.userId);
    const wc = new Map(counts.map((r) => [r.userId, r.n]));
    return users.map((u) => ({
      id: u.id, name: u.name, email: u.email, avatarUrl: u.avatarUrl,
      isPlatformAdmin: u.isPlatformAdmin, workspaces: wc.get(u.id) ?? 0, createdAt: u.createdAt,
    }));
  });

  /* ---- Provision a new enterprise workspace (tenant + its first owner) ---- */
  app.post('/admin/tenants', guard, async (req) => {
    const body = provisionTenantSchema.parse(req.body);
    const slug = body.slug.toLowerCase();
    const [dupe] = await adminDb.select().from(schema.tenant).where(eq(schema.tenant.slug, slug));
    if (dupe) throw new HttpError(409, 'Slug already in use');

    const [tenant] = await adminDb
      .insert(schema.tenant)
      .values({
        name: body.name, slug, plan: body.plan, currency: body.currency, timezone: body.timezone,
        branding: { accent: '#5b3df5' }, status: 'active',
      })
      .returning();

    // Find-or-create the owner user, then attach an active owner membership.
    const ownerEmail = body.ownerEmail.toLowerCase();
    let [owner] = await adminDb.select().from(schema.user).where(eq(schema.user.email, ownerEmail));
    if (!owner) {
      const passwordHash = await bcrypt.hash('flowchestra', 10); // demo default; real flow emails a set-password link
      [owner] = await adminDb
        .insert(schema.user)
        .values({ email: ownerEmail, name: body.ownerName, passwordHash })
        .returning();
    }
    await adminDb
      .insert(schema.membership)
      .values({ tenantId: tenant.id, userId: owner.id, role: 'owner', status: 'active' });

    return { tenant, owner: { id: owner.id, email: owner.email, name: owner.name } };
  });

  /* ---- Suspend / reactivate a whole tenant ---- */
  app.patch<{ Params: { id: string } }>('/admin/tenants/:id', guard, async (req) => {
    const { status } = updateTenantStatusSchema.parse(req.body);
    const [updated] = await adminDb
      .update(schema.tenant)
      .set({ status, updatedAt: new Date() })
      .where(eq(schema.tenant.id, req.params.id))
      .returning();
    if (!updated) throw new HttpError(404, 'Tenant not found');
    return { id: updated.id, status: updated.status };
  });

  /* ---- Grant / revoke platform-admin on a user ---- */
  app.patch<{ Params: { id: string } }>('/admin/users/:id', guard, async (req) => {
    const { isPlatformAdmin } = updateUserAdminSchema.parse(req.body);
    // Guard the last platform admin: never leave the platform with zero superadmins.
    if (!isPlatformAdmin) {
      if (req.auth!.sub === req.params.id) throw new HttpError(409, "You can't revoke your own platform-admin");
      const [admins] = await adminDb
        .select({ n: sql<number>`count(*)::int` })
        .from(schema.user)
        .where(eq(schema.user.isPlatformAdmin, true));
      if ((admins?.n ?? 0) <= 1) throw new HttpError(409, 'At least one platform admin is required');
    }
    const [updated] = await adminDb
      .update(schema.user)
      .set({ isPlatformAdmin, updatedAt: new Date() })
      .where(eq(schema.user.id, req.params.id))
      .returning();
    if (!updated) throw new HttpError(404, 'User not found');
    return { id: updated.id, isPlatformAdmin: updated.isPlatformAdmin };
  });
}
