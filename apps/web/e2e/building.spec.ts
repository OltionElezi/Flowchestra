import { test, expect } from '@playwright/test';
import { registerAndSkip } from './_helpers';

/**
 * 3D Building agent — drives via DOM handles (headless WebGL can't click 3D cubes):
 * load the Pyramid demo, confirm the canvas + room chips render, switch floors, and
 * inspect a room to see its booking status.
 */
test('building: load demo, switch floor, inspect a room', async ({ page }) => {
  const t0 = Date.now();
  await registerAndSkip(page);
  await page.getByRole('button', { name: 'Building', exact: true }).click();

  await page.getByRole('button', { name: 'Load Pyramid demo' }).click();
  await expect(page.getByTestId('building-canvas')).toBeVisible({ timeout: 20_000 });

  const chips = page.getByTestId('room-chip');
  await expect(chips.first()).toBeVisible({ timeout: 20_000 });
  expect(await chips.count()).toBeGreaterThan(0);

  // Switch to a different floor via its hexagon (title = floor name).
  await page.getByTitle('Kati -1').click();
  await expect(chips.first()).toBeVisible();

  // Inspect a room → the booking-status block appears in the sidebar.
  await chips.first().click();
  await expect(page.getByTestId('room-booking-status')).toBeVisible();

  console.log(`[e2e] building flow ${Date.now() - t0}ms`);
});
