import { test, expect } from '@playwright/test';
import { registerAndSkip } from './_helpers';

/**
 * Multi-level calendar scope + offers/invoices (billing) UI render for an admin.
 */
test('calendar has a building/floor/room scope selector', async ({ page }) => {
  await registerAndSkip(page);
  await page.getByRole('button', { name: 'Calendar', exact: true }).click();
  // The scope selector defaults to whole building.
  await expect(page.getByRole('combobox')).toContainText('Whole building');
});

test('billing shows offers & invoices', async ({ page }) => {
  await registerAndSkip(page);
  await page.getByRole('button', { name: 'Billing', exact: true }).click();
  await expect(page.getByText('Offers & invoices')).toBeVisible();
});
