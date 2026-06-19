/**
 * Migration runner. Connects as the SUPERUSER (DATABASE_MIGRATE_URL) so the created
 * tables are owned by postgres and the app role is fully subject to RLS. Steps:
 *   1. apply generated Drizzle migrations (./drizzle)
 *   2. apply RLS policies (rls.sql)
 *   3. grant table/sequence privileges to the app role (grants.sql)
 */
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrateUrl = process.env.DATABASE_MIGRATE_URL ?? process.env.DATABASE_URL;

async function main() {
  if (!migrateUrl) throw new Error('DATABASE_MIGRATE_URL or DATABASE_URL must be set');
  const pool = new pg.Pool({ connectionString: migrateUrl });
  const db = drizzle(pool);

  console.log('→ Applying Drizzle migrations…');
  await migrate(db, { migrationsFolder: join(__dirname, '..', '..', 'drizzle') });

  console.log('→ Applying RLS policies…');
  await pool.query(readFileSync(join(__dirname, 'rls.sql'), 'utf8'));

  console.log('→ Granting privileges to flowchestra_app…');
  await pool.query(readFileSync(join(__dirname, 'grants.sql'), 'utf8'));

  await pool.end();
  console.log('✓ Migration complete.');
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
