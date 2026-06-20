import { test, expect } from '@playwright/test';

/**
 * The full new-business journey, driven like a human: land on the presentation site →
 * register a venue → the AI onboarding wizard sets up the spaces → enter the console.
 */

test('a new business registers and onboards via AI', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.url().includes(':4000') && r.status() >= 400) errors.push(`HTTP ${r.status()} ${new URL(r.url()).pathname}`);
  });

  // Landing (presentation site).
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /event-ready operational plan/i })).toBeVisible();

  // Register a venue.
  await page.getByRole('button', { name: 'Register your venue', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Register your venue' })).toBeVisible();
  const stamp = Date.now();
  await page.getByLabel('Business name').fill(`Agent Hotel ${stamp}`);
  await page.getByLabel('Your name').fill('Agent Owner');
  await page.getByLabel('Email').fill(`agenthotel${stamp}@example.com`);
  await page.getByLabel('Password').fill('agentpass1');
  await page.getByRole('button', { name: 'Create workspace' }).click();

  // AI onboarding wizard appears for the empty workspace.
  await expect(page.getByRole('heading', { name: /Let's set up/ })).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'Use the example' }).click();
  await page.getByRole('button', { name: 'Analyze with AI' }).click();

  // The AI proposes spaces; create them.
  await expect(page.getByText('Proposed spaces')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: /Create .* spaces & finish/ }).click();

  // Lands in the console for the brand-new, isolated workspace.
  await expect(page.getByRole('heading', { name: 'Mission Control' })).toBeVisible({ timeout: 20000 });
  await expect(page.getByText(`Agent Hotel ${stamp}`).first()).toBeVisible();

  expect(errors, `errors during onboarding:\n${errors.join('\n')}`).toEqual([]);
});
