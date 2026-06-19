# Flowchestra — Platform Admin (Superadmin) UI Kit

The Flowchestra **operator back-office** — used by the platform team, not by tenants. Built from the design-system components, platform-branded (violet, not tenant-themed).

## Run
Open `index.html`.

## What's here
- **Tenant monitoring** — platform KPIs (active tenants, MRR, events today, uptime), a filterable **tenants table** (plan, MRR, health, region, usage, last-active) and a **system-health** panel.
- **Provision enterprise client** — the "New enterprise client" button opens a modal to manually create a tenant (organisation, plan, region, primary contact, initial spaces). On submit the workspace is provisioned and appears in the table with a confirmation toast.

## Notes
Every action gives real feedback (toasts, live table updates). Data is representative operational data, not lorem filler. Tenant isolation (RLS) is described in `system/security.md`.
