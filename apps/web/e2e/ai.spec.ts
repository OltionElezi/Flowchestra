import { test, expect } from '@playwright/test';
import { registerAndSkip } from './_helpers';

/**
 * AI UX agents — the Copilot (now embedded in New Request) answers in the UI and
 * remembers the conversation across a full page reload (persisted per workspace); and
 * the register flow exposes the currency/timezone dropdowns.
 */

test('copilot answers and remembers the conversation after a reload', async ({ page }) => {
  await registerAndSkip(page); // fresh building, in the console
  await page.getByRole('button', { name: 'New Request', exact: true }).click();
  // The copilot panel is collapsed by default — expand it.
  await page.getByRole('button', { name: /Ask the copilot/ }).click();
  await expect(page.getByTestId('msg-assistant')).toHaveCount(1); // greeting

  // Ask a question; an assistant reply appears.
  await page.getByPlaceholder('Message the copilot…').fill('How many chairs are free?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByTestId('msg-user')).toHaveCount(1);
  await expect(page.getByTestId('msg-assistant')).toHaveCount(2, { timeout: 20000 });

  // Reload the whole page — session restores and the conversation is remembered.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mission Control' })).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'New Request', exact: true }).click();
  await page.getByRole('button', { name: /Ask the copilot/ }).click(); // expand again
  await expect(page.getByTestId('msg-user')).toHaveCount(1); // the prior question survived
  await expect(page.getByText('How many chairs are free?')).toBeVisible();

  // "New chat" clears the remembered conversation.
  await page.getByRole('button', { name: 'New chat' }).click();
  await expect(page.getByTestId('msg-user')).toHaveCount(0);
});

test('register exposes currency and timezone dropdowns', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Register your venue', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Register your venue' })).toBeVisible();

  // Both dropdowns are present and selectable.
  await expect(page.getByLabel('Currency')).toBeVisible();
  await expect(page.getByLabel('Timezone')).toBeVisible();
  await page.getByLabel('Currency').selectOption('USD');
  await page.getByLabel('Timezone').selectOption('America/New_York');
  await expect(page.getByLabel('Currency')).toHaveValue('USD');
});
