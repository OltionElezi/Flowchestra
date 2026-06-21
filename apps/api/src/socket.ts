/**
 * Realtime via Socket.IO. Clients authenticate with their access token; the server
 * joins them ONLY to their active tenant's room AND their own membership room, so a
 * tenant can never receive another tenant's events — the same isolation guarantee as
 * RLS, applied to the websocket layer. Redis adapter fans out across API instances.
 *
 * The membership room powers 1:1 call signaling (call.* events): the server is a dumb
 * relay that forwards SDP/ICE between the two peers' membership rooms — no media touches
 * the API. membershipId is NOT in the JWT, so it is looked up (RLS-safe) at connection.
 */
import type { Server as HttpServer } from 'node:http';
import { Server as IOServer } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { and, eq } from 'drizzle-orm';
import { channels, CALL_EVENTS } from '@flowchestra/shared';
import { verifyAccessToken } from './auth/tokens.js';
import { schema, withTenant } from './db/client.js';
import { pubClient, subClient } from './redis.js';
import { env } from './env.js';

let io: IOServer | null = null;

export function attachSocket(server: HttpServer): IOServer {
  io = new IOServer(server, {
    cors: { origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean), credentials: true },
  });
  io.adapter(createAdapter(pubClient, subClient));

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) return next(new Error('unauthorized'));
    try {
      const claims = verifyAccessToken(token);
      if (!claims.tenant_id) return next(new Error('no active tenant'));
      socket.data.claims = claims;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', async (socket) => {
    const claims = socket.data.claims as { tenant_id: string; sub: string };
    socket.join(channels.tenant(claims.tenant_id));

    // Resolve the caller's membership (+ name) so we can join the per-member room used
    // for call signaling. RLS-safe (runs as the user's own tenant context).
    let membershipId: string | null = null;
    let name = '';
    try {
      const [m] = await withTenant({ tenantId: claims.tenant_id, userId: claims.sub }, (tx) =>
        tx
          .select({ id: schema.membership.id, name: schema.user.name })
          .from(schema.membership)
          .innerJoin(schema.user, eq(schema.membership.userId, schema.user.id))
          .where(and(eq(schema.membership.tenantId, claims.tenant_id), eq(schema.membership.userId, claims.sub))),
      );
      if (m) {
        membershipId = m.id;
        name = m.name;
        socket.data.membershipId = m.id;
        socket.data.name = m.name;
        socket.join(channels.membership(m.id));
        // Tenant-scoped room for call signaling (cross-tenant delivery is impossible).
        socket.join(channels.memberCall(claims.tenant_id, m.id));
      }
    } catch {
      /* membership lookup failed — calls won't ring, but other realtime still works */
    }

    // Relay each call signaling event to the callee's call room. The target room is built
    // from the SENDER's tenant, so a member of another tenant can never deliver a call —
    // even if they guess the membership id. The server also stamps the authenticated
    // sender (from/fromName) so it can't be spoofed by the client.
    for (const event of Object.values(CALL_EVENTS)) {
      socket.on(event, (payload: { toMembershipId?: string } & Record<string, unknown>) => {
        const to = payload?.toMembershipId;
        if (!to || !membershipId) return;
        io?.to(channels.memberCall(claims.tenant_id, to)).emit(event, {
          ...payload,
          fromMembershipId: membershipId,
          fromName: name,
        });
      });
    }

    socket.emit('ready', { tenant_id: claims.tenant_id, membershipId });
  });

  return io;
}

/** Emit an event to every connected client of a tenant. No-op before bootstrap. */
export function emitToTenant(tenantId: string, event: string, payload: unknown): void {
  io?.to(channels.tenant(tenantId)).emit(event, payload);
}

/** Emit an event to a single member's devices (used for targeted call signaling). */
export function emitToMembership(membershipId: string, event: string, payload: unknown): void {
  io?.to(channels.membership(membershipId)).emit(event, payload);
}
