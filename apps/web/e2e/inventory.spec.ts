import { test, expect } from '@playwright/test';
import { registerAndSkip } from './_helpers';

/**
 * Inventory management — admin creates a warehouse and a product (with icon) and sets
 * its stock; totals reflect the per-warehouse quantities.
 */
test('admin adds a warehouse, a product and stock', async ({ page }) => {
  await registerAndSkip(page);
  await page.getByRole('button', { name: 'Inventory', exact: true }).click();

  // A default "Main store" warehouse exists from registration (shown in the bar + as a column).
  await expect(page.getByText('Main store').first()).toBeVisible();

  // Add a second warehouse.
  await page.getByRole('button', { name: '+ Add warehouse' }).click();
  await page.getByLabel('Name').fill('Magazina Tirane');
  await page.getByLabel('City (optional)').fill('Tirana');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('Magazina Tirane').first()).toBeVisible();

  // Add a product with the default chair icon.
  await page.getByRole('button', { name: '+ Add product' }).click();
  await page.getByLabel('Product name').fill('Chairs');
  await page.getByRole('button', { name: 'Add product' }).click();
  await expect(page.getByText('Chairs').first()).toBeVisible();

  // Set stock in the Tirane warehouse via its inline qty input (last numeric cell on the row).
  const inputs = page.locator('input[type="number"]');
  await expect(inputs.last()).toBeVisible();
  await inputs.last().fill('120');
  await inputs.last().blur();

  // Total reflects the stock just set (Total + Free columns both read 120).
  await expect(page.getByText('120', { exact: true }).first()).toBeVisible({ timeout: 10000 });
});
