import { test, expect } from '@playwright/test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { BASE } from '../playwright.config';
import { openHomeMore, sitePages } from './helpers';

const pages = sitePages();

test('the build has the expected pages', () => {
  const names = pages.map((p) => p.name);
  for (const n of ['home', 'labs', 'glossary', 'safety', 'how-to-use', 'who-is-this-for', 'download-pack', 'labs--sample-placeholder']) {
    expect(names, `missing page ${n}`).toContain(n);
  }
});

test('no word is glued to a code, link or bold tag in the built pages', () => {
  // The HTML compressor drops a line break before an inline tag, so "download\n<code>" reads "downloadtriage-log.csv".
  const glued: string[] = [];
  const walk = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const f = join(dir, e.name);
      if (e.isDirectory()) walk(f);
      else if (f.endsWith('.html')) {
        for (const m of readFileSync(f, 'utf8').matchAll(/[>\s][^<>\s]{0,15}[A-Za-z0-9,;:]<(?:a|code|strong|em|kbd)[ >][^<]{0,25}/g)) glued.push(`${f}: ${m[0].trim()}`);
      }
    }
  };
  walk('dist');
  expect(glued).toEqual([]);
});

for (const p of pages) {
  test.describe(`page ${p.name}`, () => {
    test('loads, has one h1 and no console errors', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      const res = await page.goto(`${BASE}${p.path}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator('main h1, h1').first()).toBeVisible();
      expect(await page.locator('h1').count()).toBe(1);
      expect(errors).toEqual([]);
    });

    test('internal links and images resolve', async ({ page, request }) => {
      await page.goto(`${BASE}${p.path}`);
      const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).href));
      const imgs = await page.$$eval('img[src]', (is) => is.map((i) => (i as HTMLImageElement).src));
      const origin = new URL(page.url()).origin;
      const urls = [...new Set([...hrefs, ...imgs])].filter((u) => u.startsWith(origin));
      for (const u of urls) {
        const res = await request.get(u.split('#')[0]);
        expect(res.status(), `${u} on ${p.path}`).toBe(200);
      }
      const anchors = await page.$$eval('a[href^="#"]', (as) => as.map((a) => a.getAttribute('href')!.slice(1)).filter(Boolean));
      for (const id of anchors) expect(await page.locator(`[id="${id}"]`).count(), `#${id} on ${p.path}`).toBeGreaterThan(0);
    });

    for (const scheme of ['light', 'dark'] as const) {
      test(`axe accessibility (${scheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.addInitScript((t) => localStorage.setItem('starlight-theme', t), scheme);
        await page.goto(`${BASE}${p.path}`);
        await page.evaluate(() => document.fonts.ready);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target}`);
        expect(summary).toEqual([]);
      });
    }

    test('no horizontal scroll', async ({ page }) => {
      await page.goto(`${BASE}${p.path}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  });
}

test('the pack zip is built and linked', async ({ page, request }) => {
  expect(existsSync(join('dist', 'downloads', 'bright-bikes-pack-v1.zip'))).toBe(true);
  await page.goto(`${BASE}/download-pack/`);
  const href = await page.getByRole('link', { name: /Download the pack/ }).getAttribute('href');
  const res = await request.get(new URL(href!, page.url()).toString());
  expect(res.status()).toBe(200);
  expect((await res.body()).subarray(0, 2).toString()).toBe('PK');
});

test('home page shows the ladder and floor/ceiling', async ({ page }) => {
  await page.goto(`${BASE}/`);
  // Calm home (#72, critic fix 10): the ladder and floor/ceiling wait behind "More ways to learn".
  await openHomeMore(page);
  for (const l of ['50', '100', '200', '300']) await expect(page.getByRole('heading', { name: new RegExp(`^Level ${l}:`) })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Start from what you have.' })).toBeVisible();
  await expect(page.getByText('Floor path', { exact: true })).toBeVisible();
  await expect(page.getByText('Ceiling path', { exact: true })).toBeVisible();
});

test('no emoji in any heading', async ({ page }) => {
  test.setTimeout(120_000);
  for (const p of pages) {
    await page.goto(`${BASE}${p.path}`);
    const heads = await page.$$eval('h1,h2,h3,h4', (hs) => hs.map((h) => h.textContent ?? ''));
    for (const h of heads) expect(/\p{Extended_Pictographic}/u.test(h), `${p.path}: ${h}`).toBe(false);
  }
});
