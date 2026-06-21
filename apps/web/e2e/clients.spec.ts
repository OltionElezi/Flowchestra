import { test, expect } from '@playwright/test';
import { registerAndSkip } from './_helpers';

/** Clients agent — full CRUD via the UI: add, edit (modal), remove (confirm modal). */
test('clients: add, edit, remove with confirmation', async ({ page }) => {
  const t0 = Date.now();
  await registerAndSkip(page);
  await page.getByRole('button', { name: 'Clients', exact: true }).click();

  await page.getByRole('button', { name: '+ Add client' }).click();
  await page.getByLabel('Company name').fill('Vodafone Albania');
  await page.getByRole('button', { name: 'Add client', exact: true }).click();
  await expect(page.getByText('Vodafone Albania')).toBeVisible();

  // Edit via the pencil → modal.
  await page.getByRole('button', { name: '✎ Edit' }).first().click();
  await expect(page.getByText('Edit client')).toBeVisible();
  await page.getByLabel('Company name').fill('Vodafone AL');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Vodafone AL')).toBeVisible();

  // Remove → confirmation modal.
  await page.getByRole('button', { name: 'Remove', exact: true }).first().click();
  await expect(page.getByText('Remove client?')).toBeVisible();
  await page.getByRole('button', { name: 'Remove client' }).click();
  await expect(page.getByText('No clients yet.')).toBeVisible();

  console.log(`[e2e] clients flow ${Date.now() - t0}ms`);
});
