import { test, expect } from '@playwright/test';
import { registerBuilding } from './_helpers';

/**
 * A new business registers and the AI onboarding wizard turns a plain-language building
 * description into real spaces, landing in the console.
 */
test('a new business registers and onboards via AI', async ({ page }) => {
  const errors: string[] = [];
  page.on('response', (r) => { if (r.url().includes(':4000') && r.status() >= 400) errors.push(`HTTP ${r.status()} ${new URL(r.url()).pathname}`); });

  await registerBuilding(page, `AI Hotel ${Date.now()}`); // lands on the onboarding wizard
  await page.getByRole('button', { name: 'Use the Pyramid example' }).click();
  await page.getByRole('button', { name: 'Analyze with AI' }).click();

  await expect(page.getByText('Proposed spaces')).toBeVisible({ timeout: 25000 });
  await page.getByRole('button', { name: /Create .* spaces & finish/ }).click();

  await expect(page.getByRole('heading', { name: 'Mission Control' })).toBeVisible({ timeout: 20000 });
  expect(errors, `errors during onboarding:\n${errors.join('\n')}`).toEqual([]);
});
