import { test, expect } from '@playwright/test';
import { signIn } from './_helpers';

/**
 * "Are all the pages real?" — the human agent signs in once, then visits every screen
 * in the console nav, asserting each one renders its header and that no client error or
 * failed backend call occurs along the way. A stub/dead page shows up here as a missing
 * heading or a 4xx/5xx from the API.
 */

const DEMO = { email: 'demo@flowchestra.dev', password: 'flowchestra' };

// nav button label → heading the screen renders once selected.
const SCREENS: Array<[string, string]> = [
  ['Mission Control', 'Mission Control'],
  ['Copilot', 'Copilot'],
  ['New Request', 'New Request'],
  ['Calendar', 'Calendar'],
  ['Building', 'Building'],
  ['Inventory', 'Inventory'],
  ['Operations', 'Operations'],
  ['Analytics', 'Analytics'],
  ['Billing', 'Billing'],
  ['Audit Log', 'Audit Log'],
  ['Settings & Team', 'Settings & Team'],
  ['Platform', 'Platform'], // demo user is a platform admin → this nav item is shown
];

test('every console page renders with live data', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.url().includes(':4000') && r.status() >= 400) {
      errors.push(`HTTP ${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`);
    }
  });

  await signIn(page, DEMO.email, DEMO.password);

  for (const [nav, heading] of SCREENS) {
    await page.getByRole('button', { name: nav, exact: true }).click();
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    // Let each screen's data fetch settle so a failing call is attributed here.
    await page.waitForLoadState('networkidle');
  }

  expect(errors, `errors while touring pages:\n${errors.join('\n')}`).toEqual([]);
});
