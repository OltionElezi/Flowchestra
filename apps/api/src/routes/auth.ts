/**
 * Auth routes: register, login, refresh, logout. Issues an access token with a null
 * active tenant; the client then calls /tenants/:id/switch to get a tenant-scoped
 * token. Refresh tokens are tracked in Redis so logout truly revokes the session.
 */
import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { loginSchema, registerSchema, resetPasswordSchema } from '@flowchestra/shared';
import { db, schema } from '../db/client.js';
import {
  signAccessToken,
  issueRefreshToken,
  verifyRefreshToken,
  revokeSession,
} from '../auth/tokens.js';
import { HttpError } from '../plugins/auth.js';
import { env } from '../env.js';

export async function authRoutes(app: FastifyInstance) {
  // Stricter per-route cap on credential endpoints (brute-force protection). For
  // loopback this is moot (allow-listed globally); it bites real external clients.
  const authLimit = { config: { rateLimit: { max: env.AUTH_RATE_LIMIT_MAX, timeWindow: '1 minute' } } };

  app.post('/auth/register', authLimit, async (req) => {
    const parsed = registerSchema.parse(req.body);
    const email = parsed.email.toLowerCase(); // emails are case-insensitive
    const { password, name } = parsed;
    const existing = await db.select().from(schema.user).where(eq(schema.user.email, email));
    if (existing.length) throw new HttpError(409, 'Email already registered');

    const passwordHash = await bcrypt.hash(password, 10);
    const [created] = await db
      .insert(schema.user)
      .values({ email, name, passwordHash })
      .returning();

    const access = signAccessToken({ sub: created.id, email, tenant_id: null, role: null, team: null, platform_admin: false });
    const refresh = await issueRefreshToken(created.id);
    return { user: { id: created.id, email, name }, access, refresh };
  });

  app.post('/auth/login', authLimit, async (req) => {
    const { email: rawEmail, password } = loginSchema.parse(req.body);
    const email = rawEmail.toLowerCase(); // case-insensitive email lookup
    const [found] = await db.select().from(schema.user).where(eq(schema.user.email, email));
    if (!found || !found.passwordHash) throw new HttpError(401, 'Invalid credentials');
    const ok = await bcrypt.compare(password, found.passwordHash);
    if (!ok) throw new HttpError(401, 'Invalid credentials');

    const access = signAccessToken({
      sub: found.id, email: found.email, tenant_id: null, role: null, team: null, platform_admin: found.isPlatformAdmin,
    });
    const refresh = await issueRefreshToken(found.id);
    return {
      user: { id: found.id, email: found.email, name: found.name, avatarUrl: found.avatarUrl, isPlatformAdmin: found.isPlatformAdmin },
      access,
      refresh,
    };
  });

  // Reset password by email. NOTE: this is a simple self-serve reset (no email-token
  // verification yet) — fine for an internal venue tool; for public production add an
  // emailed reset link/code before allowing this. Rate-limited like other auth routes.
  app.post('/auth/reset-password', authLimit, async (req) => {
    const parsed = resetPasswordSchema.parse(req.body);
    const email = parsed.email.toLowerCase();
    const [found] = await db.select().from(schema.user).where(eq(schema.user.email, email));
    // Do not reveal whether the email exists.
    if (found) {
      const passwordHash = await bcrypt.hash(parsed.password, 10);
      await db.update(schema.user).set({ passwordHash, updatedAt: new Date() }).where(eq(schema.user.id, found.id));
    }
    return { ok: true };
  });

  app.post('/auth/refresh', async (req) => {
    const { refresh } = (req.body ?? {}) as { refresh?: string };
    if (!refresh) throw new HttpError(400, 'refresh token required');
    let session;
    try {
      session = await verifyRefreshToken(refresh);
    } catch {
      throw new HttpError(401, 'Invalid or revoked refresh token');
    }
    const [found] = await db.select().from(schema.user).where(eq(schema.user.id, session.userId));
    if (!found) throw new HttpError(401, 'Invalid session');
    // New access token keeps the user unscoped; client re-switches if needed.
    const access = signAccessToken({
      sub: found.id, email: found.email, tenant_id: null, role: null, team: null, platform_admin: found.isPlatformAdmin,
    });
    return { access };
  });

  app.post('/auth/logout', async (req) => {
    const { refresh } = (req.body ?? {}) as { refresh?: string };
    if (refresh) {
      try {
        const { jti } = await verifyRefreshToken(refresh);
        await revokeSession(jti);
      } catch {
        /* already invalid — nothing to revoke */
      }
    }
    return { ok: true };
  });
}
