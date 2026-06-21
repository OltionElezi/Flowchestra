-- Row-Level Security: the primary tenant-isolation guarantee (system/security.md §1).
-- Every tenant-scoped table is restricted to rows whose tenant_id equals the
-- per-request setting `app.tenant_id`, which the API sets inside each transaction
-- from the verified JWT claim. nullif(...,'') turns an unset OR empty setting into
-- NULL (so '' never reaches ::uuid), and NULL never matches a row → deny-all (safe).
--
-- FORCE ROW LEVEL SECURITY makes the policy apply even to the table owner; only a
-- superuser bypasses it, which is exactly why the API connects as `flowchestra_app`.
-- Idempotent: safe to re-run on every migrate.

DO $$
DECLARE
  tbl text;
  scoped text[] := ARRAY[
    'membership','shift','client','floor','space','asset_type','asset','asset_location_log',
    'warehouse','stock',
    'event_request','event','quote','quote_line','reservation',
    'task','conflict','notification','audit_log',
    'conversation','message','conversation_read','device_token','call_log'
  ];
BEGIN
  FOREACH tbl IN ARRAY scoped LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I '
      || 'USING (tenant_id = nullif(current_setting(''app.tenant_id'', true), '''')::uuid) '
      || 'WITH CHECK (tenant_id = nullif(current_setting(''app.tenant_id'', true), '''')::uuid)',
      tbl
    );
  END LOOP;
END $$;

-- membership is special: a signed-in user must be able to read their OWN memberships
-- across every tenant to populate the workspace switcher BEFORE a tenant is active
-- (and to validate a tenant switch). So the read policy also matches on app.user_id.
-- Writes still require the active tenant context (managing members happens in-tenant).
DROP POLICY IF EXISTS tenant_isolation ON membership;
DROP POLICY IF EXISTS membership_read ON membership;
DROP POLICY IF EXISTS membership_write ON membership;
CREATE POLICY membership_read ON membership FOR SELECT
  USING (
    tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid
    OR user_id = nullif(current_setting('app.user_id', true), '')::uuid
  );
CREATE POLICY membership_write ON membership FOR ALL
  USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);

-- audit_log is append-only: deny UPDATE/DELETE to the app role at the privilege
-- level (granted in grants.sql, revoked here for clarity of intent).
REVOKE UPDATE, DELETE ON audit_log FROM flowchestra_app;
