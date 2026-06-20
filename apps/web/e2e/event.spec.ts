import { test, expect } from '@playwright/test';
import { signIn } from './_helpers';

/**
 * Event detail — open an event from the calendar and confirm the workflow command
 * centre renders: header, "What's next" transitions, proposal, and the operational
 * plan. Read-only (no transition) so it doesn't mutate seeded data.
 */

const DEMO = { email: 'demo@flowchestra.dev', password: 'flowchestra' };

test('opens an event detail from the calendar', async ({ page }) => {
  await signIn(page, DEMO.email, DEMO.password);

  await page.getByRole('button', { name: 'Calendar', exact: true }).click();
  await expect(page.getByRole('heading', { name: /2026/ })).toBeVisible();

  // Click a seeded event chip → its detail page opens.
  await page.getByText('Tirana Tech Summit').first().click();
  await expect(page.getByRole('heading', { name: 'Tirana Tech Summit' })).toBeVisible();
  await expect(page.getByText("What's next")).toBeVisible();
  await expect(page.getByText('Operational plan')).toBeVisible();
  await expect(page.getByText('Reserved assets')).toBeVisible();

  // Back returns to the calendar grid.
  await page.getByRole('button', { name: /Back to calendar/ }).click();
  await expect(page.getByRole('heading', { name: /2026/ })).toBeVisible();
});
