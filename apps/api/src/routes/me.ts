/**
 * Identity + tenant switching. /me returns the user and every workspace they belong
 * to (drives the org switcher). /tenants/:id/switch re-issues an access token scoped
 * to a tenant the user is actually a member of, embedding the role for RBAC + RLS.
 */
import type { FastifyInstance } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { type CrewTeam, type TenantSummary, updatePhoneSchema } from '@flowchestra/shared';
import { db, schema, withTenant } from '../db/client.js';
import { signAccessToken } from '../auth/tokens.js';
import { HttpError } from '../plugins/auth.js';

export async function meRoutes(app: FastifyInstance) {
  app.get('/me', { onRequest: app.requireAuth }, async (req) => {
    const auth = req.auth!;
    const [u] = await db.select().from(schema.user).where(eq(schema.user.id, auth.sub));
    if (!u) throw new HttpError(404, 'User not found');

    // Read the user's own memberships across all tenants (membership_read RLS policy
    // matches on app.user_id even when no tenant is active).
    const rows = await withTenant({ tenantId: null, userId: auth.sub }, (tx) =>
      tx
        .select({
          id: schema.tenant.id,
          name: schema.tenant.name,
          slug: schema.tenant.slug,
          plan: schema.tenant.plan,
          accent: schema.tenant.branding,
          role: schema.membership.role,
          team: schema.membership.team,
          navOverrides: schema.membership.navOverrides,
        })
        .from(schema.membership)
        .innerJoin(schema.tenant, eq(schema.membership.tenantId, schema.tenant.id))
        .where(eq(schema.membership.userId, auth.sub)),
    );

    const tenants: TenantSummary[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      plan: r.plan,
      role: r.role,
      team: (r.team as CrewTeam | null) ?? null,
      accent: (r.accent as { accent?: string } | null)?.accent ?? null,
    }));
    // Per-user menu overrides for the active workspace (drives nav visibility).
    const navOverrides = (rows.find((r) => r.id === auth.tenant_id)?.navOverrides ?? {}) as Record<string, boolean>;

    return {
      user: { id: u.id, email: u.email, name: u.name, avatarUrl: u.avatarUrl, isPlatformAdmin: u.isPlatformAdmin },
      activeTenantId: auth.tenant_id,
      tenants,
      navOverrides,
    };
  });

  app.post<{ Params: { id: string } }>(
    '/tenants/:id/switch',
    { onRequest: app.requireAuth },
    async (req) => {
      const auth = req.auth!;
      const tenantId = req.params.id;

      const [m] = await withTenant({ tenantId: null, userId: auth.sub }, (tx) =>
        tx
          .select()
          .from(schema.membership)
          .where(and(eq(schema.membership.userId, auth.sub), eq(schema.membership.tenantId, tenantId))),
      );
      if (!m || m.status !== 'active') throw new HttpError(403, 'Not a member of this workspace');

      const [t] = await db.select().from(schema.tenant).where(eq(schema.tenant.id, tenantId));
      const access = signAccessToken({
        sub: auth.sub,
        email: auth.email,
        tenant_id: tenantId,
        role: m.role,
        team: (m.team as CrewTeam | null) ?? null,
        platform_admin: auth.platform_admin ?? false,
      });
      return {
        access,
        tenant: { id: t.id, name: t.name, slug: t.slug, currency: t.currency, timezone: t.timezone },
        role: m.role,
        team: (m.team as string | null) ?? null,
      };
    },
  );

  // Set the signed-in member's own contact number for the active workspace. Surfaced in
  // the native mobile profile (team directory + in-app calling); not exposed on the web.
  app.patch('/me/phone', { onRequest: app.requireTenant }, async (req) => {
    const { phone } = updatePhoneSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [m] = await tx
        .update(schema.membership)
        .set({ phone, updatedAt: new Date() })
        .where(and(eq(schema.membership.tenantId, req.ctx.tenantId!), eq(schema.membership.userId, req.ctx.userId)))
        .returning();
      if (!m) throw new HttpError(404, 'Membership not found');
      return { id: m.id, phone: m.phone };
    });
  });
}
