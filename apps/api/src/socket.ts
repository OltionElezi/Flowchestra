/**
 * Realtime via Socket.IO. Clients authenticate with their access token; the server
 * joins them ONLY to their active tenant's room (and their membership room), so a
 * tenant can never receive another tenant's events — the same isolation guarantee as
 * RLS, applied to the websocket layer. Redis adapter fans out across API instances.
 */
import type { Server as HttpServer } from 'node:http';
import { Server as IOServer } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { channels } from '@flowchestra/shared';
import { verifyAccessToken } from './auth/tokens.js';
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

  io.on('connection', (socket) => {
    const claims = socket.data.claims as { tenant_id: string; sub: string };
    socket.join(channels.tenant(claims.tenant_id));
    socket.emit('ready', { tenant_id: claims.tenant_id });
  });

  return io;
}

/** Emit an event to every connected client of a tenant. No-op before bootstrap. */
export function emitToTenant(tenantId: string, event: string, payload: unknown): void {
  io?.to(channels.tenant(tenantId)).emit(event, payload);
}
