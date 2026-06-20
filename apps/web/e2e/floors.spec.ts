import { test, expect } from '@playwright/test';
import { registerAndSkip } from './_helpers';

/**
 * Floors & Rooms — admin defines a floor (capacity + price) and a room on it.
 */
test('admin creates a floor and a room', async ({ page }) => {
  await registerAndSkip(page);
  await page.getByRole('button', { name: 'Floors & Rooms', exact: true }).click();

  // Add a floor.
  await page.getByRole('button', { name: '+ Add floor' }).click();
  await page.getByLabel('Floor name').fill('Ground floor');
  await page.getByLabel('Capacity').fill('300');
  await page.getByLabel('€/hour').fill('150');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('Ground floor')).toBeVisible();

  // Add a room on that floor.
  await page.getByRole('button', { name: '+ Room', exact: true }).click();
  await page.getByLabel('Room name').fill('Conference A');
  await page.getByLabel('Capacity').fill('120');
  await page.getByLabel('€/hour').fill('200');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('Conference A')).toBeVisible();
});
