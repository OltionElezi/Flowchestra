/**
 * Redis: used for refresh-token sessions (revocable), rate-limit backing, and as the
 * Socket.IO pub/sub adapter so realtime fans out across multiple API instances.
 */
import { Redis } from 'ioredis';
import { env } from './env.js';

export const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

// Separate connections for the Socket.IO adapter (pub/sub blocks the connection).
export const pubClient = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
export const subClient = pubClient.duplicate();

redis.on('error', (e) => console.error('[redis]', e.message));

/** Session keys: a refresh token's jti -> userId, with TTL = refresh token lifetime. */
export const sessionKey = (jti: string) => `session:${jti}`;
