import { defineConfig, devices } from '@playwright/test';

/**
 * Browser agents that drive the real Flowchestra web app like a human would —
 * loading the page, typing into fields, clicking buttons, and asserting on what
 * actually renders. This is the layer the API bots can't reach: it catches
 * frontend-only regressions (e.g. a bad request header that breaks login).
 *
 * Assumes the dev stack is already running (npm run dev → web :5173, api :4000).
 * Override the target with E2E_BASE_URL / VITE_API_URL if needed.
 */
const WEB = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: WEB,
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Auto-start the web dev server (reused if already running). The API (:4000) + Postgres
  // must be up separately (npm run infra:up && npm run dev:api).
  webServer: {
    command: 'npm run dev -w @flowchestra/web',
    url: WEB,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
