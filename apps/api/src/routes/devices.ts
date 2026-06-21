/**
 * Expo push-token registration for native mobile devices. A device registers its token
 * after the user grants notification permission; the token is upserted per (membership,
 * token) so re-registering is idempotent. Tokens are removed on logout.
 */
import type { FastifyInstance } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { registerDeviceSchema } from '@flowchestra/shared';
import { schema, withTenant } from '../db/client.js';

export async function deviceRoutes(app: FastifyInstance) {
  app.post('/devices', { onRequest: app.requireTenant }, async (req) => {
    const body = registerDeviceSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [m] = await tx
        .select({ id: schema.membership.id })
        .from(schema.membership)
        .where(and(eq(schema.membership.tenantId, req.ctx.tenantId!), eq(schema.membership.userId, req.ctx.userId)));
      const [row] = await tx
        .insert(schema.deviceToken)
        .values({
          tenantId: req.ctx.tenantId!,
          membershipId: m!.id,
          userId: req.ctx.userId,
          expoPushToken: body.expoPushToken,
          platform: body.platform,
        })
        .onConflictDoUpdate({
          target: [schema.deviceToken.membershipId, schema.deviceToken.expoPushToken],
          set: { platform: body.platform, updatedAt: new Date() },
        })
        .returning();
      return { id: row.id };
    });
  });

  app.delete<{ Querystring: { expoPushToken?: string } }>('/devices', { onRequest: app.requireTenant }, async (req) => {
    const { expoPushToken } = registerDeviceSchema.pick({ expoPushToken: true }).parse({ expoPushToken: req.query.expoPushToken });
    return withTenant(req.ctx, async (tx) => {
      await tx.delete(schema.deviceToken).where(eq(schema.deviceToken.expoPushToken, expoPushToken));
      return { ok: true };
    });
  });
}
