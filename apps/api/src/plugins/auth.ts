/**
 * Auth plugin. Verifies the bearer access token on protected routes and decorates
 * the request with `auth` (the claims) and `ctx` (the RLS TenantContext used by
 * withTenant). Also exposes `requireRole` for endpoint-level RBAC — the server is the
 * source of truth; the UI just hides what a role can't do.
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import { WRITE_ROLES, type AccessClaims, type Role } from '@flowchestra/shared';
import { verifyAccessToken } from '../auth/tokens.js';
import type { TenantContext } from '../db/client.js';

declare module 'fastify' {
  interface FastifyRequest {
    auth?: AccessClaims;
    ctx: TenantContext;
  }
}

export class HttpError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
  }
}

function readBearer(req: FastifyRequest): string | null {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return null;
  return h.slice(7);
}

export const authPlugin = fp(async (app: FastifyInstance) => {
  // Verify token if present; populate req.auth/req.ctx. Does NOT reject — route-level
  // `requireAuth`/`requireTenant` decide what is mandatory.
  app.decorateRequest('auth', undefined);
  app.decorateRequest('ctx', null as unknown as TenantContext);

  app.addHook('onRequest', async (req) => {
    const token = readBearer(req);
    if (!token) return;
    try {
      const claims = verifyAccessToken(token);
      req.auth = claims;
      req.ctx = { tenantId: claims.tenant_id, userId: claims.sub };
    } catch {
      // leave unauthenticated; protected routes will 401
    }
  });

  app.decorate('requireAuth', (req: FastifyRequest, _reply: FastifyReply, done: (e?: Error) => void) => {
    if (!req.auth) return done(new HttpError(401, 'Authentication required'));
    done();
  });

  // Requires an authenticated user WITH an active tenant selected.
  app.decorate('requireTenant', (req: FastifyRequest, _reply: FastifyReply, done: (e?: Error) => void) => {
    if (!req.auth) return done(new HttpError(401, 'Authentication required'));
    if (!req.auth.tenant_id) return done(new HttpError(403, 'Select a workspace first'));
    done();
  });

  app.decorate('requireRole', (...roles: Role[]) => {
    return (req: FastifyRequest, _reply: FastifyReply, done: (e?: Error) => void) => {
      if (!req.auth?.tenant_id) return done(new HttpError(403, 'Select a workspace first'));
      if (!req.auth.role || !roles.includes(req.auth.role)) {
        return done(new HttpError(403, 'Insufficient role'));
      }
      done();
    };
  });

  app.decorate('requireWrite', (req: FastifyRequest, _reply: FastifyReply, done: (e?: Error) => void) => {
    if (!req.auth?.role || !WRITE_ROLES.includes(req.auth.role)) {
      return done(new HttpError(403, 'Insufficient role'));
    }
    done();
  });

  // Platform superadmin — independent of any tenant. Gates the /admin back-office.
  app.decorate('requirePlatformAdmin', (req: FastifyRequest, _reply: FastifyReply, done: (e?: Error) => void) => {
    if (!req.auth) return done(new HttpError(401, 'Authentication required'));
    if (!req.auth.platform_admin) return done(new HttpError(403, 'Platform admin only'));
    done();
  });
});

declare module 'fastify' {
  interface FastifyInstance {
    requireAuth: (req: FastifyRequest, reply: FastifyReply, done: (e?: Error) => void) => void;
    requireTenant: (req: FastifyRequest, reply: FastifyReply, done: (e?: Error) => void) => void;
    requireRole: (...roles: Role[]) => (req: FastifyRequest, reply: FastifyReply, done: (e?: Error) => void) => void;
    requireWrite: (req: FastifyRequest, reply: FastifyReply, done: (e?: Error) => void) => void;
    requirePlatformAdmin: (req: FastifyRequest, reply: FastifyReply, done: (e?: Error) => void) => void;
  }
}
