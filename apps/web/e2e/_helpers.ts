import { expect, type Page } from '@playwright/test';

/**
 * Shared sign-in: the public landing is the entry point now, so click through to the
 * login form, authenticate, and wait for the console.
 */
export async function signIn(page: Page, email = 'demo@flowchestra.dev', password = 'flowchestra') {
  await page.goto('/');
  // Landing → login form ("Sign in" appears in the header and hero; take the first).
  await page.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // form submit
  await expect(page.getByRole('heading', { name: 'Mission Control' })).toBeVisible({ timeout: 15000 });
}
