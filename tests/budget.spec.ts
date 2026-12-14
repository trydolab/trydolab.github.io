import { test, expect, type Page } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { sitePages } from './helpers';

// Budgets are gzip bytes of what a page loads. They are deliberately tight so growth is noticed.
const JS_BUDGET_KB = 45;
const CSS_BUDGET_KB = 30;
const kb = (n: number) => Math.round((n / 1024) * 10) / 10;

// What the page loaded, read from the browser's own resource list after the load event.
// We do not wait for "networkidle": it needs 500 ms of silence and times out on a busy machine.
// Module scripts and stylesheets all finish before "load", so nothing the budget counts is missed.
async function loadedAssets(page: Page, path: string) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
  const urls = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name));
  const paths = urls.map((u) => new URL(u).pathname).filter((u) => u.startsWith(`${BASE}/_astro/`));
  return { js: new Set(paths.filter((u) => u.endsWith('.js'))), css: new Set(paths.filter((u) => u.endsWith('.css'))) };
}

for (const p of sitePages()) {
  test(`budget: ${p.name} loads little JavaScript and CSS`, async ({ page }) => {
    const { js, css } = await loadedAssets(page, p.path);
    const size = (set: Set<string>) =>
      [...set].reduce((n, path) => n + gzipSync(readFileSync(`dist${path.slice(BASE.length)}`)).length, 0);
    expect(kb(size(js)), `JS on ${p.path}: ${[...js].join(', ')}`).toBeLessThanOrEqual(JS_BUDGET_KB);
    expect(kb(size(css)), `CSS on ${p.path}`).toBeLessThanOrEqual(CSS_BUDGET_KB);
    expect([...js].some((u) => /celebrate/.test(u)), 'celebration code must load only after a pass').toBe(false);
  });
}

test('the celebration code is its own lazy chunk', async ({ page }) => {
  const { js } = await loadedAssets(page, '/labs/sample-placeholder/');
  expect(js.size).toBeGreaterThan(0);
  expect([...js].some((u) => /celebrate/.test(u))).toBe(false);
});
