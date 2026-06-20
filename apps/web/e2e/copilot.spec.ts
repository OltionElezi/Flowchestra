import { test, expect } from '@playwright/test';
import { signIn } from './_helpers';

/**
 * Copilot multi-turn chat — drive it like a person: open the chat, send a question,
 * get a grounded reply, then a follow-up that relies on conversation history. Robust to
 * whether the live LLM or the deterministic fallback answers (both reply).
 */

const DEMO = { email: 'demo@flowchestra.dev', password: 'flowchestra' };

test('copilot holds a multi-turn conversation', async ({ page }) => {
  await signIn(page, DEMO.email, DEMO.password);

  await page.getByRole('button', { name: 'Copilot', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Copilot' })).toBeVisible();
  // Greeting is the first assistant message.
  await expect(page.getByTestId('msg-assistant')).toHaveCount(1);

  // First turn.
  await page.getByPlaceholder('Message the copilot…').fill('Can we host 220 people?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByTestId('msg-user')).toHaveCount(1);
  await expect(page.getByTestId('msg-assistant')).toHaveCount(2, { timeout: 20000 }); // greeting + reply

  // Follow-up that only makes sense with history.
  await page.getByPlaceholder('Message the copilot…').fill('and what about 300?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByTestId('msg-user')).toHaveCount(2);
  await expect(page.getByTestId('msg-assistant')).toHaveCount(3, { timeout: 20000 });

  // New chat resets the conversation.
  await page.getByRole('button', { name: 'New chat' }).click();
  await expect(page.getByTestId('msg-assistant')).toHaveCount(1);
  await expect(page.getByTestId('msg-user')).toHaveCount(0);
});
