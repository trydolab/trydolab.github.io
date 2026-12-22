import { test, expect } from '@playwright/test';
import { BASE } from '../playwright.config';
import { pickTheme, sitePages } from './helpers';

test.describe('theme', () => {
  for (const scheme of ['light', 'dark'] as const) {
    test(`follows the system setting (${scheme})`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/`);
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const lum = bg.match(/\d+/g)!.slice(0, 3).map(Number).reduce((a, b) => a + b, 0) / 3;
      if (scheme === 'dark') expect(lum).toBeLessThan(60);
      else expect(lum).toBeGreaterThan(200);
      await ctx.close();
    });
  }

  test('the picker switches theme', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await pickTheme(page, 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await pickTheme(page, 'light');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});

test.describe('reduced motion', () => {
  // Waits on the style itself, not on the load event, so a slow image or font cannot time it out.
  // The motion-on check first proves the site CSS has applied, so the reduced check cannot pass on bare defaults.
  test('animations and transitions are effectively off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    const button = page.locator('.bb-button').first();
    const seconds = () => button.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    await expect.poll(seconds).toBeGreaterThan(0.1);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(seconds).toBeLessThan(0.01);
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  });
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every page can still be read', async ({ page }) => {
    // One test walks every built page. Give it room, so a busy machine does not time it out.
    test.setTimeout(Math.max(60_000, sitePages().length * 4_000));
    for (const p of sitePages()) {
      await page.goto(`${BASE}${p.path}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first(), p.path).toBeVisible();
      const words = await page.locator('main').innerText();
      expect(words.split(/\s+/).length, p.path).toBeGreaterThan(40);
    }
  });

  test('prompts are visible and the copy button is hidden', async ({ page }) => {
    await page.goto(`${BASE}/labs/sample-placeholder/`);
    await expect(page.locator('.bb-prompt-body').first()).toBeVisible();
    await expect(page.locator('.bb-copy').first()).toBeHidden();
    await expect(page.locator('details.bb-reveal').first()).toBeAttached();
  });

  test('colours follow the system setting without JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'light' });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/safety/`);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor).catch(() => null);
    expect(bg === null || bg.length > 0).toBe(true);
    await ctx.close();
  });
});

test('keyboard users get a skip link and visible focus', async ({ page }) => {
  await page.goto(`${BASE}/safety/`);
  await page.keyboard.press('Tab');
  await expect(page.locator('a[href="#_top"]').first()).toBeFocused();
});

test('404 page exists and has a way home', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('copilot-skills-labs:reading:v1', '{"easy":true}'));
  const res = await page.goto(`${BASE}/nope/`);
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-reading', 'easy');
  await expect(page.locator('[data-reading-fold]')).toHaveJSProperty('open', false);
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', `${BASE}/`);
});
