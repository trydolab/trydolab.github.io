import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { BASE } from '../playwright.config';
import { openReadingTools } from './helpers';

const key = 'copilot-skills-labs:progress:v1';

test('the return checklist does not flash in the first phone screen while the inbox loads', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 839 });
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/*.js', async route => { await ready; await route.continue(); });
  const checklist = page.locator('[data-real-check]');
  try {
    await page.goto(`${BASE}/monday/`, { waitUntil: 'commit' });
    await expect(page.locator('[data-archive]')).toBeVisible();
    await expect(checklist).toBeVisible();
    await expect(checklist).not.toBeInViewport();
  } finally {
    release();
  }
  await expect(page.locator('[data-choice="0"]')).toBeVisible();
  await expect(checklist).not.toBeInViewport();
});

test('recover just the bad notes; the exported dates round-trip without credit', async ({ page }) => {
  const good = { v: 1, labs: {}, days: [], settings: { quiet: true }, practice: { 'approver-chair:corrected': '2020-03-05' } };
  const mixed = { ...good, practice: { ...good.practice, 'sample-table:corrected': '2999-02-01', 'unknown:corrected': true } };
  await page.goto(`${BASE}/trophies/`);
  const upload = (obj: unknown) => page.locator('[data-import]').setInputFiles({
    name: 'practice.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(obj)),
  });
  page.once('dialog', async d => { expect(d.message()).toMatch(/2 correction notes/); await d.accept(); });
  await Promise.all([page.waitForNavigation(), upload(mixed)]);
  const text = page.locator('[data-receipts]');
  await expect(text).toContainText('Corrected on review');
  await expect(text).not.toContainText('Caught a row');
  await expect(page.locator('[data-cert]:visible')).toHaveCount(0);
  await expect(page.locator('[data-parts]')).not.toContainText('Signed-out practices finished');
  const downloading = page.waitForEvent('download');
  await page.locator('[data-export]').click();
  const exported = JSON.parse(await readFile((await (await downloading).path())!, 'utf8'));
  expect(exported).toEqual(good);
  await page.evaluate(k => localStorage.removeItem(k), key);
  await Promise.all([page.waitForNavigation(), upload(exported)]);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), key)).toEqual(good);
  await page.goto(`${BASE}/progress/`);
  // S7: Levels 200 and 300 are contract v2 drafts, left off progress until walked (isDraft).
  await expect(page.locator('[data-stat="levels"]')).toHaveText('0 of 4'); // Levels 50 to 300: A3 left draft in waves 13a and 13b, and A0b (Level 200) in wave 13e (#72).
  await page.goBack();
  await expect(text).toContainText('Corrected on review');
});

test('a peek after solving the total cannot become a saved correction', async ({ page }) => {
  await page.goto(`${BASE}/practice/broken-total/`);
  await page.locator('[data-check-total]').click();
  for (const box of await page.locator('[data-counts=no] input').all()) await box.uncheck();
  await page.locator('[data-check-total]').click();
  await expect(page.locator('[data-review-fact]')).toBeVisible();
  await page.locator('[data-total-answer] > summary').click();
  await expect(page.locator('[data-review-fact]')).toBeHidden();
  await expect(page.locator('[data-practice-peeked]')).toBeVisible();
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('a restored score prints its rule on one sheet without inventing a right call', async ({ page }) => {
  await page.goto(`${BASE}/monday/`);
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-choice="0"]').click();
    await page.locator('[data-next]').click();
  }
  await page.reload();
  await page.locator('[data-card-make]').click();
  const image = page.locator('[data-card-img]');
  await expect(image).toHaveAttribute('alt', /One rule I practised:.*Made-up shop, made-up emails/);
  await expect(page.locator('[data-card-lead]')).not.toContainText('you got right');
  await page.evaluate(() => { window.print = () => {}; });
  for (const format of ['A4', 'Letter'] as const) {
    await page.locator('[data-card-print]').click();
    await page.emulateMedia({ media: 'print' });
    await expect(image).toBeVisible();
    await expect(page.locator('main h1')).toBeHidden();
    const pdf = await page.pdf({ format, displayHeaderFooter: false });
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
    await page.emulateMedia({ media: 'screen' });
    await expect(page.locator('main h1')).toBeVisible();
  }
});

test('zoomed phone fits both the open Monday card and the sample email choices', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 839 });
  await page.goto(`${BASE}/practice/sample-table/`);
  await openReadingTools(page);
  await page.getByRole('button', { name: 'Easy reading' }).click();
  const checkWidth = async () => {
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  };
  await checkWidth();
  await page.goto(`${BASE}/monday/`);
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-choice="0"]').click();
    await page.locator('[data-next]').click();
  }
  await page.locator('[data-card-make]').click();
  await expect(page.locator('[data-card-img]')).toBeVisible();
  await checkWidth();
  const label = page.locator('.mi-name');
  expect(await label.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
});
