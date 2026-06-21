/**
 * API bootstrap — Fastify HTTP + Socket.IO on the same server. Security middleware
 * (helmet, CORS allow-list, rate limiting on public auth routes), the auth plugin,
 * and all route groups. The HTTP server is shared with Socket.IO so realtime rides
 * the same port.
 */
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { ZodError } from 'zod';
import { env } from './env.js';
import { authPlugin, HttpError } from './plugins/auth.js';
import { authRoutes } from './routes/auth.js';
import { meRoutes } from './routes/me.js';
import { workspaceRoutes } from './routes/workspace.js';
import { onboardingRoutes } from './routes/onboarding.js';
import { messagingRoutes } from './routes/messaging.js';
import { deviceRoutes } from './routes/devices.js';
import { attachSocket } from './socket.js';
import { pool, adminPool } from './db/client.js';
import { startNotifyScheduler } from './services/scheduler.js';
import { redis } from './redis.js';

async function build() {
  const app = Fastify({
    logger: { level: env.NODE_ENV === 'production' ? 'info' : 'debug' },
    trustProxy: true,
  });

  await app.register(helmet, { contentSecurityPolicy: false });
  // Tolerate an empty body on application/json requests. Browsers send
  // `Content-Type: application/json` with no body on bodyless POSTs (e.g. the
  // tenant switch); Fastify's default parser rejects that with "Body cannot be
  // empty…". Treat empty/whitespace as an undefined body instead of erroring.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
    const text = (body as string).trim();
    if (text.length === 0) { done(null, undefined); return; }
    try { done(null, JSON.parse(text)); }
    catch (err) { (err as { statusCode?: number }).statusCode = 400; done(err as Error, undefined); }
  });
  // CORS_ORIGIN is a comma-separated allow-list of browser origins (localhost + LAN IP).
  // Native shells call without a browser Origin: the Electron desktop loads via file://
  // (Origin: null) and native HTTP clients send none — those are allowed too.
  const corsOrigins = env.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean);
  // In development, also allow any localhost / private-LAN origin so the app works from a
  // phone or another device over WiFi/hotspot WITHOUT editing CORS_ORIGIN each time the
  // dev machine's IP changes. Production stays strict to the explicit allow-list.
  const isDev = env.NODE_ENV !== 'production';
  const isLanOrigin = (origin: string): boolean => {
    try {
      const h = new URL(origin).hostname;
      return (
        h === 'localhost' || /^127\./.test(h) || /^10\./.test(h) ||
        /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)
      );
    } catch { return false; }
  };
  await app.register(cors, {
    origin(origin, cb) {
      if (!origin || origin === 'null' || corsOrigins.includes(origin) || (isDev && isLanOrigin(origin))) cb(null, true);
      else cb(null, false);
    },
    credentials: true,
  });
  // Global per-IP rate limit. Loopback is allow-listed so same-host tooling (the test
  // bots, SSR, health probes) isn't throttled; behind a proxy (trustProxy) req.ip is the
  // real client, so external traffic is still limited. Auth routes add a stricter
  // per-route cap (see routes/auth.ts) for brute-force protection.
  await app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: '1 minute',
    allowList: (req) => req.ip === '127.0.0.1' || req.ip === '::1',
  });
  await app.register(authPlugin);

  // Unified error shape; map known error classes to status codes.
  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof ZodError) {
      return reply.status(422).send({ error: 'Validation failed', details: err.flatten() });
    }
    if (err instanceof HttpError) {
      return reply.status(err.statusCode).send({ error: err.message });
    }
    if ((err as { statusCode?: number }).statusCode) {
      return reply.status((err as { statusCode: number }).statusCode).send({ error: err.message });
    }
    app.log.error(err);
    return reply.status(500).send({ error: 'Internal server error' });
  });

  app.get('/health', async () => {
    await pool.query('select 1');
    return { ok: true, service: 'flowchestra-api' };
  });

  await app.register(authRoutes);
  await app.register(meRoutes);
  await app.register(workspaceRoutes);
  await app.register(onboardingRoutes);
  await app.register(messagingRoutes);
  await app.register(deviceRoutes);

  return app;
}

async function main() {
  const app = await build();
  await app.listen({ port: env.API_PORT, host: '0.0.0.0' });
  attachSocket(app.server);
  startNotifyScheduler(); // scheduled team email reminders
  app.log.info(`Flowchestra API + realtime on :${env.API_PORT}`);

  const shutdown = async () => {
    app.log.info('shutting down…');
    await app.close();
    await pool.end();
    await adminPool.end();
    redis.disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
