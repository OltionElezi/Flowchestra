import { expect, type Page } from '@playwright/test';

/**
 * The app ships with no seed data, so tests self-register a fresh building (the first
 * user becomes its admin). registerBuilding leaves you on the AI onboarding wizard;
 * registerAndSkip skips it to land in the console with an empty building.
 */
let n = 0;
export const uniqueEmail = () => `agent+${Date.now().toString(36)}${n++}@flowchestra.test`;

export async function registerBuilding(page: Page, businessName = `Agent Venue ${Date.now()}`) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Register your venue', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Register your venue' })).toBeVisible();
  await page.getByLabel('Business name').fill(businessName);
  await page.getByLabel('Your name').fill('Agent Admin');
  await page.getByLabel('Email').fill(uniqueEmail());
  await page.getByLabel('Password').fill('agentpass1');
  await page.getByRole('button', { name: 'Create workspace' }).click();
  // Brand-new building → AI onboarding wizard.
  await expect(page.getByRole('heading', { name: /Let's set up/ })).toBeVisible({ timeout: 15000 });
}

export async function registerAndSkip(page: Page, businessName?: string) {
  await registerBuilding(page, businessName);
  await page.getByRole('button', { name: /Skip — I'll set up manually/ }).click();
  await expect(page.getByRole('heading', { name: 'Mission Control' })).toBeVisible({ timeout: 15000 });
}
