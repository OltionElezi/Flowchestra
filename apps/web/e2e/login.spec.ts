import { test, expect } from '@playwright/test';
import { signIn } from './_helpers';

/**
 * The "human agent" login journey — drives the real browser through exactly what a
 * person does: open the site, sign in, land on Mission Control, switch workspace.
 *
 * This is the test that would have caught the bodyless-POST login bug: the API was
 * fine, but the browser's actual login sequence (login → /me → tenant switch) failed
 * on the bodyless switch request. Only a real browser exercises that whole chain.
 */

const DEMO = { email: 'demo@flowchestra.dev', password: 'flowchestra' };

test('signs in and reaches Mission Control', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.url().includes(':4000') && r.status() >= 400) {
      errors.push(`HTTP ${r.status()} ${r.request().method()} ${r.url()}`);
    }
  });

  await signIn(page, DEMO.email, DEMO.password);

  // No login error banner, no failed API calls.
  await expect(page.getByText('Body cannot be empty')).toHaveCount(0);
  expect(errors, `client/network errors during login:\n${errors.join('\n')}`).toEqual([]);
});

test('switches workspace from the sidebar', async ({ page }) => {
  await signIn(page);

  // Open the tenant switcher (the workspace button in the dark sidebar) and pick
  // another workspace — a bodyless POST /tenants/:id/switch, the same request that
  // broke login. It must succeed and re-theme the console.
  await page.getByRole('button', { name: /Pyramid of Tirana/ }).click();
  await expect(page.getByText('Your workspaces')).toBeVisible();
  await page.getByRole('button', { name: /Opera House/ }).click();

  // The console stays up (no crash, no logout) on the newly scoped token.
  await expect(page.getByRole('heading', { name: 'Mission Control' })).toBeVisible();
});
