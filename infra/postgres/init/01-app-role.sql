-- Runs once on first container init (against POSTGRES_DB=flowchestra, as superuser postgres).
-- Creates the NON-superuser role the API connects as. This matters: PostgreSQL
-- superusers bypass Row-Level Security entirely, so tenant isolation would be a no-op
-- if the app connected as `postgres`. Migrations run as `postgres`; the running API
-- connects as `flowchestra_app`, which IS subject to every RLS policy.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'flowchestra_app') THEN
    CREATE ROLE flowchestra_app WITH LOGIN PASSWORD 'flowchestra_app' NOSUPERUSER NOCREATEDB NOCREATEROLE;
  END IF;
END
$$;

GRANT CONNECT ON DATABASE flowchestra TO flowchestra_app;
GRANT USAGE ON SCHEMA public TO flowchestra_app;

-- Privileges on tables/sequences are granted by the migrate script AFTER tables exist
-- (see apps/api/src/db/grants.sql), plus default privileges so future tables inherit them.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO flowchestra_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO flowchestra_app;
