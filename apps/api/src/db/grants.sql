-- Grant the RLS-bound app role privileges on the tables migrations created.
-- Run as superuser (postgres) by the migrate script, after migrations + RLS.
-- The role is still subject to RLS on tenant-scoped tables; these grants only let
-- it issue the statements at all. Global tables (tenant, user) have no RLS.
GRANT USAGE ON SCHEMA public TO flowchestra_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO flowchestra_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO flowchestra_app;
