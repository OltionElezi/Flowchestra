import { test, expect } from '@playwright/test';
import { registerAndSkip } from './_helpers';

/** Settings & Team agent — an admin adds a crew member and sees them in the directory. */
test('settings: add a team member', async ({ page }) => {
  const t0 = Date.now();
  await registerAndSkip(page);
  await page.getByRole('button', { name: 'Settings & Team', exact: true }).click();

  const memberEmail = `crew+${Date.now().toString(36)}@flowchestra.test`;
  await page.getByLabel('Email').fill(memberEmail);
  await page.getByLabel('Password').fill('crewpass1');
  await page.getByRole('button', { name: 'Add member' }).click();

  // The new member appears in the team directory (testid avoids matching the flash toast).
  await expect(page.getByTestId(`member-${memberEmail}`)).toBeVisible({ timeout: 10_000 });
  console.log(`[e2e] settings flow ${Date.now() - t0}ms`);
});
