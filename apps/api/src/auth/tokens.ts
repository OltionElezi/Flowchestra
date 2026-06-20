/**
 * JWT issuing/verification. The access token carries the active tenant_id + role so
 * RLS context can be set without a DB round-trip. Refresh tokens are random opaque
 * ids tracked in Redis (so a logout/rotation actually revokes the session).
 */
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import type { AccessClaims, Role } from '@flowchestra/shared';
import { env } from '../env.js';
import { redis, sessionKey } from '../redis.js';

export function signAccessToken(claims: AccessClaims): string {
  return jwt.sign({ ...claims, team: claims.team ?? null }, env.JWT_ACCESS_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL });
}

export function verifyAccessToken(token: string): AccessClaims {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessClaims;
}

/** Issue a refresh token and record its session in Redis. */
export async function issueRefreshToken(userId: string): Promise<string> {
  const jti = randomUUID();
  const token = jwt.sign({ sub: userId, jti }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.REFRESH_TOKEN_TTL,
  });
  await redis.set(sessionKey(jti), userId, 'EX', env.REFRESH_TOKEN_TTL);
  return token;
}

/** Verify a refresh token AND confirm its session is still live in Redis. */
export async function verifyRefreshToken(token: string): Promise<{ userId: string; jti: string }> {
  const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as { sub: string; jti: string };
  const stored = await redis.get(sessionKey(payload.jti));
  if (!stored || stored !== payload.sub) throw new Error('session revoked');
  return { userId: payload.sub, jti: payload.jti };
}

export async function revokeSession(jti: string): Promise<void> {
  await redis.del(sessionKey(jti));
}

export type { AccessClaims, Role };
