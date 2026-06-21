// Screenshots every Flowchestra page using system Chrome via Playwright.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:5099';
const OUT = path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });

// Backstage console screens, navigated by sidebar label + confirmed by header title.
const CONSOLE = [
  { id: 'dashboard', nav: 'Mission Control', title: 'Mission Control' },
  { id: 'intake', nav: 'New Request', title: 'New Event Request' },
  { id: 'copilot', nav: 'Copilot', title: 'Flowchestra Copilot' },
  { id: 'calendar', nav: 'Calendar', title: 'Calendar' },
  { id: 'inventory', nav: 'Inventory', title: 'Asset Inventory' },
  { id: 'planner', nav: 'Operations', title: 'Operations Planner' },
  { id: 'analytics', nav: 'Analytics', title: 'Analytics & Reports' },
  { id: 'billing', nav: 'Billing', title: 'Billing & Invoices' },
  { id: 'audit', nav: 'Audit Log', title: 'Audit Log' },
  { id: 'settings', nav: 'Settings & Team', title: 'Settings & Team' },
];

// Standalone pages (each its own html).
const PAGES = [
  { id: 'website-home', url: '/ui_kits/website/index.html' },
  { id: 'website-features', url: '/ui_kits/website/features.html' },
  { id: 'website-venues', url: '/ui_kits/website/venues.html' },
  { id: 'website-pricing', url: '/ui_kits/website/pricing.html' },
  { id: 'website-book', url: '/ui_kits/website/book.html' },
  { id: 'website-signup', url: '/ui_kits/website/signup.html' },
  { id: 'website-contact', url: '/ui_kits/website/contact.html' },
  { id: 'mobile', url: '/ui_kits/mobile/index.html' },
  { id: 'admin', url: '/ui_kits/admin/index.html' },
];

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();

  // ---- Console: load once, click through sidebar ----
  console.log('loading console...');
  await page.goto(BASE + '/ui_kits/backstage/index.html', { waitUntil: 'load' });
  // Babel compiles in-browser; wait for the app to mount.
  await page.waitForSelector('aside nav button', { timeout: 30000 });
  await sleep(3000);

  for (const s of CONSOLE) {
    if (s.id !== 'dashboard') {
      await page.locator('aside nav button', { hasText: s.nav }).first().click();
    }
    // Confirm the screen switched via the header title, then settle.
    await page.locator('header h1', { hasText: s.title }).first().waitFor({ timeout: 15000 });
    await sleep(1400);
    await page.screenshot({ path: path.join(OUT, s.id + '.png') });
    console.log('shot console/' + s.id);
  }

  // ---- Standalone pages ----
  for (const p of PAGES) {
    try {
      await page.goto(BASE + p.url, { waitUntil: 'load', timeout: 45000 });
      await page.waitForSelector('#root *, body *', { timeout: 20000 }).catch(() => {});
      await sleep(3500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: path.join(OUT, p.id + '.png') });
      console.log('shot ' + p.id);
    } catch (e) {
      console.log('FAILED ' + p.id + ': ' + e.message);
    }
  }

  await browser.close();
  console.log('done');
})();
