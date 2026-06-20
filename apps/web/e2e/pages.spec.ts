import { test, expect } from '@playwright/test';
import { registerAndSkip } from './_helpers';

/**
 * Admin panel tour — every nav screen renders for an admin, the Platform/SuperAdmin
 * screen is gone, and Floors & Rooms is present.
 */
const SCREENS = [
  'Mission Control', 'Copilot', 'New Request', 'Calendar', 'Building', 'Floors & Rooms',
  'Inventory', 'Clients', 'Operations', 'Task Tracking', 'Shifts', 'Analytics', 'Billing', 'Audit Log', 'Settings & Team',
];

test('every admin page renders; no Platform screen', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('response', (r) => { if (r.url().includes(':4000') && r.status() >= 400) errors.push(`HTTP ${r.status()} ${new URL(r.url()).pathname}`); });

  await registerAndSkip(page);

  // Platform/SuperAdmin is removed.
  await expect(page.getByRole('button', { name: 'Platform', exact: true })).toHaveCount(0);

  for (const name of SCREENS) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('heading', { name, exact: true }).first()).toBeVisible();
    await page.waitForLoadState('networkidle');
  }
  expect(errors, `errors touring pages:\n${errors.join('\n')}`).toEqual([]);
});
