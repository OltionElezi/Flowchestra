/**
 * Database access. The API connects as the non-superuser `flowchestra_app` role so
 * RLS is enforced. Tenant context is established PER TRANSACTION via set_config of
 * `app.tenant_id` / `app.user_id` (LOCAL = scoped to the transaction), which the RLS
 * policies read. Always go through `withTenant` for tenant-scoped work; use `pool`
 * directly only for global tables (tenant, user) during auth.
 */
import pg from 'pg';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { env } from '../env.js';
import * as schema from './schema.js';

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
});

/** Drizzle bound to the pool — for global, non-RLS tables (tenant, user) only. */
export const db = drizzle(pool, { schema });

/**
 * Elevated pool for the PLATFORM SUPERADMIN back-office only. Connects as the
 * migrate/superuser role (DATABASE_MIGRATE_URL) which bypasses RLS, so cross-tenant
 * aggregates (member/event counts per tenant, the global user list) are possible.
 * Falls back to the app role if no migrate URL is set — then cross-tenant counts are
 * RLS-limited, but global tenant/user tables still read fine. NEVER use this for
 * tenant-scoped request handling; it is reachable only behind `requirePlatformAdmin`.
 */
export const adminPool = new pg.Pool({
  connectionString: env.DATABASE_MIGRATE_URL ?? env.DATABASE_URL,
  max: 4,
  idleTimeoutMillis: 30_000,
});
export const adminDb = drizzle(adminPool, { schema });

export type Db = NodePgDatabase<typeof schema>;

export interface TenantContext {
  tenantId: string | null;
  userId: string;
}

/**
 * Run `fn` inside a transaction with the RLS settings applied. Every query issued
 * through the passed `tx` is scoped to `ctx.tenantId` by the database itself.
 * A null tenantId still sets app.user_id, which is enough for the membership read
 * policy that powers the workspace switcher.
 */
export async function withTenant<T>(
  ctx: TenantContext,
  fn: (tx: Db) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // set_config(key, value, is_local=true) — reset at COMMIT/ROLLBACK. Parameterized
    // to avoid any injection via the (already verified) claim values.
    await client.query(`SELECT set_config('app.user_id', $1, true)`, [ctx.userId]);
    await client.query(`SELECT set_config('app.tenant_id', $1, true)`, [ctx.tenantId ?? '']);
    const tx = drizzle(client, { schema });
    const result = await fn(tx);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export { schema, sql };
