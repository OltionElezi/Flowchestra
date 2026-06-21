/**
 * Team messaging (native mobile). Tenant-scoped chat threads: one "general" team thread
 * plus one per event (auto-created on event create). Every active member of the tenant
 * participates — matching the tenant-wide socket room and notification model — so there
 * is no per-conversation membership table; unread is tracked with a per-member read
 * cursor (conversation_read).
 *
 * Writes use requireTenant only (NOT requireWrite): crew must be able to chat.
 */
import type { FastifyInstance } from 'fastify';
import { and, eq, ne } from 'drizzle-orm';
import { REALTIME_EVENTS, sendMessageSchema } from '@flowchestra/shared';
import { schema, withTenant, sql, type Db, type TenantContext } from '../db/client.js';
import { emitToTenant } from '../socket.js';
import { HttpError } from '../plugins/auth.js';
import { sendPushToMemberships } from '../services/push.js';

/** The signed-in user's membership id in the active tenant (every chat action needs it). */
async function actorMembershipId(tx: Db, ctx: TenantContext): Promise<string> {
  const [m] = await tx
    .select({ id: schema.membership.id })
    .from(schema.membership)
    .where(and(eq(schema.membership.tenantId, ctx.tenantId!), eq(schema.membership.userId, ctx.userId)));
  if (!m) throw new HttpError(403, 'No membership in this workspace');
  return m.id;
}

export async function messagingRoutes(app: FastifyInstance) {
  /* ---- Conversation list: last message + unread per the caller ---- */
  app.get('/conversations', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const meId = await actorMembershipId(tx, req.ctx);
      // Lazily ensure a general team thread exists (pre-existing tenants / safety net).
      const [general] = await tx
        .select({ id: schema.conversation.id })
        .from(schema.conversation)
        .where(eq(schema.conversation.kind, 'general'))
        .limit(1);
      if (!general) {
        await tx.insert(schema.conversation).values({ tenantId: req.ctx.tenantId!, kind: 'general', title: 'General' });
      }
      const { rows } = await tx.execute(sql`
        SELECT c.id, c.kind, c.title, c.event_id AS "eventId", c.created_at AS "createdAt",
               lm.body AS "lastBody", lm.created_at AS "lastAt", lm.sender_name AS "lastSender",
               COALESCE(uc.unread, 0)::int AS unread
        FROM conversation c
        LEFT JOIN LATERAL (
          SELECT m.body, m.created_at, u.name AS sender_name
          FROM message m
          LEFT JOIN membership mem ON mem.id = m.sender_membership_id
          LEFT JOIN "user" u ON u.id = mem.user_id
          WHERE m.conversation_id = c.id
          ORDER BY m.created_at DESC LIMIT 1
        ) lm ON true
        LEFT JOIN LATERAL (
          SELECT COUNT(*) AS unread FROM message m2
          WHERE m2.conversation_id = c.id
            AND m2.sender_membership_id IS DISTINCT FROM ${meId}::uuid
            AND m2.created_at > COALESCE(
              (SELECT cr.last_read_at FROM conversation_read cr
               WHERE cr.conversation_id = c.id AND cr.membership_id = ${meId}::uuid),
              'epoch'::timestamptz)
        ) uc ON true
        ORDER BY COALESCE(lm.created_at, c.created_at) DESC
      `);
      return rows;
    }),
  );

  /* ---- Message history (newest-first; page back with ?before=<ISO>) ---- */
  app.get<{ Params: { id: string }; Querystring: { before?: string; limit?: string } }>(
    '/conversations/:id/messages',
    { onRequest: app.requireTenant },
    (req) =>
      withTenant(req.ctx, async (tx) => {
        const [c] = await tx.select({ id: schema.conversation.id }).from(schema.conversation).where(eq(schema.conversation.id, req.params.id));
        if (!c) throw new HttpError(404, 'Conversation not found');
        const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 50)));
        const before = req.query.before ? new Date(req.query.before) : null;
        const { rows } = await tx.execute(sql`
          SELECT m.id, m.body, m.created_at AS "createdAt", m.conversation_id AS "conversationId",
                 m.sender_membership_id AS "senderMembershipId",
                 u.name AS "senderName", u.avatar_url AS "senderAvatarUrl"
          FROM message m
          LEFT JOIN membership mem ON mem.id = m.sender_membership_id
          LEFT JOIN "user" u ON u.id = mem.user_id
          WHERE m.conversation_id = ${req.params.id}::uuid
            ${before ? sql`AND m.created_at < ${before.toISOString()}::timestamptz` : sql``}
          ORDER BY m.created_at DESC
          LIMIT ${limit}
        `);
        return rows;
      }),
  );

  /* ---- Post a message ---- */
  app.post<{ Params: { id: string } }>('/conversations/:id/messages', { onRequest: app.requireTenant }, async (req) => {
    const { body } = sendMessageSchema.parse(req.body);
    const result = await withTenant(req.ctx, async (tx) => {
      const meId = await actorMembershipId(tx, req.ctx);
      const [c] = await tx.select({ id: schema.conversation.id }).from(schema.conversation).where(eq(schema.conversation.id, req.params.id));
      if (!c) throw new HttpError(404, 'Conversation not found');

      const [msg] = await tx
        .insert(schema.message)
        .values({ tenantId: req.ctx.tenantId!, conversationId: req.params.id, senderMembershipId: meId, body })
        .returning();
      await tx.update(schema.conversation).set({ updatedAt: new Date() }).where(eq(schema.conversation.id, req.params.id));
      // Sender's display name for the realtime/push payload.
      const [sender] = await tx
        .select({ name: schema.user.name })
        .from(schema.membership)
        .innerJoin(schema.user, eq(schema.membership.userId, schema.user.id))
        .where(eq(schema.membership.id, meId));
      // Everyone else in the workspace (for push fan-out).
      const recipients = await tx
        .select({ id: schema.membership.id })
        .from(schema.membership)
        .where(and(eq(schema.membership.tenantId, req.ctx.tenantId!), eq(schema.membership.status, 'active'), ne(schema.membership.id, meId)));
      return { msg, senderName: sender?.name ?? 'Someone', recipientIds: recipients.map((r) => r.id) };
    });

    const payload = {
      id: result.msg.id,
      conversationId: req.params.id,
      body: result.msg.body,
      createdAt: result.msg.createdAt,
      senderMembershipId: result.msg.senderMembershipId,
      senderName: result.senderName,
    };
    emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.messageCreated, payload);
    // Best-effort push to the rest of the team (no await — never blocks the response).
    void sendPushToMemberships(req.ctx, result.recipientIds, {
      title: result.senderName,
      body: result.msg.body.slice(0, 140),
      data: { type: 'message', conversationId: req.params.id },
    });
    return payload;
  });

  /* ---- Mark a conversation read up to now (clears the caller's unread badge) ---- */
  app.post<{ Params: { id: string } }>('/conversations/:id/read', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const meId = await actorMembershipId(tx, req.ctx);
      await tx
        .insert(schema.conversationRead)
        .values({ tenantId: req.ctx.tenantId!, conversationId: req.params.id, membershipId: meId, lastReadAt: new Date() })
        .onConflictDoUpdate({
          target: [schema.conversationRead.conversationId, schema.conversationRead.membershipId],
          set: { lastReadAt: new Date() },
        });
      return { ok: true };
    }),
  );
}
