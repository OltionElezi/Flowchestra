import { test, expect, type Page } from '@playwright/test';
import { signIn } from './_helpers';

/**
 * Role-based panels — each role sees only the nav it can use (the server enforces the
 * same rules). Crew gets a focused floor panel; owner gets everything + Platform.
 */

async function loginAs(page: Page, email: string) {
  await signIn(page, email);
}

const navButton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('crew sees a focused floor panel (no admin/finance pages)', async ({ page }) => {
  await loginAs(page, 'genti@flowchestra.dev'); // crew on Pyramid

  // Has its operational panel…
  await expect(navButton(page, 'Operations')).toBeVisible();
  await expect(navButton(page, 'Building')).toBeVisible();
  await expect(navButton(page, 'Inventory')).toBeVisible();
  // …but not the write/finance/admin pages.
  await expect(navButton(page, 'New Request')).toHaveCount(0);
  await expect(navButton(page, 'Billing')).toHaveCount(0);
  await expect(navButton(page, 'Audit Log')).toHaveCount(0);
  await expect(navButton(page, 'Analytics')).toHaveCount(0);
  await expect(navButton(page, 'Platform')).toHaveCount(0);
});

test('owner sees the full panel including Platform', async ({ page }) => {
  await loginAs(page, 'demo@flowchestra.dev'); // owner + platform admin

  for (const n of ['New Request', 'Billing', 'Audit Log', 'Analytics', 'Settings & Team', 'Platform']) {
    await expect(navButton(page, n)).toBeVisible();
  }
});

test('viewer is read-only (sees dashboards, not New Request or Billing)', async ({ page }) => {
  await loginAs(page, 'driton@flowchestra.dev'); // viewer on Pyramid

  await expect(navButton(page, 'Analytics')).toBeVisible(); // viewers get read dashboards
  await expect(navButton(page, 'New Request')).toHaveCount(0);
  await expect(navButton(page, 'Billing')).toHaveCount(0);
  await expect(navButton(page, 'Platform')).toHaveCount(0);
});
