import { test, expect } from '@playwright/test';
import { signIn } from './_helpers';

/**
 * Admin agents — drive the two management surfaces like a human:
 *  1. Tenant admin: Settings & Team → invite a member, see them listed, remove them.
 *  2. Platform superadmin: Platform → provision a new workspace, see it in the table.
 * Both assert no failed backend call along the way.
 */

const DEMO = { email: 'demo@flowchestra.dev', password: 'flowchestra' };

async function login(page: import('@playwright/test').Page) {
  await signIn(page, DEMO.email, DEMO.password);
}

function trackErrors(page: import('@playwright/test').Page, errors: string[]) {
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.url().includes(':4000') && r.status() >= 400) {
      errors.push(`HTTP ${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`);
    }
  });
}

test('tenant admin invites and removes a team member', async ({ page }) => {
  const errors: string[] = [];
  trackErrors(page, errors);
  await login(page);

  await page.getByRole('button', { name: 'Settings & Team', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Settings & Team' })).toBeVisible();
  await expect(page.getByText('Invite a teammate')).toBeVisible();

  const email = `agent+${Date.now()}@flowchestra.test`;
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Name (optional)').fill('Agent Invitee');
  await page.getByRole('button', { name: 'Send invite' }).click();

  // The new member appears in the list and the invite flashed success.
  await expect(page.getByText('Invitation sent')).toBeVisible();
  const row = page.getByTestId(`member-${email}`);
  await expect(row).toBeVisible();
  await expect(row.getByText('Pending')).toBeVisible(); // invited → pending pill

  // Remove them again — the row disappears.
  await row.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByTestId(`member-${email}`)).toHaveCount(0);

  expect(errors, `errors during team management:\n${errors.join('\n')}`).toEqual([]);
});

test('platform superadmin provisions a workspace', async ({ page }) => {
  const errors: string[] = [];
  trackErrors(page, errors);
  await login(page);

  await page.getByRole('button', { name: 'Platform', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Platform' })).toBeVisible();
  // Overview KPIs + tenants table render (text unique to the Platform screen).
  await expect(page.getByText('Superadmin · all tenants', { exact: false })).toBeVisible();

  // Provision a fresh tenant.
  await page.getByRole('button', { name: 'Provision', exact: true }).click();
  const slug = `agent-venue-${Date.now()}`;
  await page.getByLabel('Workspace name').fill('Agent Venue');
  await page.getByLabel('Slug').fill(slug);
  await page.getByLabel('Owner name').fill('Agent Owner');
  await page.getByLabel('Owner email').fill(`${slug}@flowchestra.test`);
  await page.getByRole('button', { name: 'Provision workspace' }).click();
  await expect(page.getByText('Workspace provisioned')).toBeVisible();

  // It shows up in the tenants table.
  await page.getByRole('button', { name: 'Tenants', exact: true }).click();
  await expect(page.getByText(slug)).toBeVisible();

  expect(errors, `errors during provisioning:\n${errors.join('\n')}`).toEqual([]);
});
