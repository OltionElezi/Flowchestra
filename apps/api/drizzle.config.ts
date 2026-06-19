import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

// Schema -> SQL migrations. drizzle-kit (generate) uses the superuser URL so the
// generated DDL owns the tables; the running API connects as the RLS-bound role.
export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_MIGRATE_URL ?? process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
});
