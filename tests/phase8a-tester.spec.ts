import { test, expect, type Page } from '@playwright/test';
import { BASE } from '../playwright.config';

// Regression tests from the Phase 8a tester report (docs/findings/phase8a-tester-report.md).
const PROGRESS = 'copilot-skills-labs:progress:v1';
const SAVED = 'copilot-skills-labs:coach:v1';
const BRIEF = 'copilot-skills-labs:briefing:v1';
const coach = (page: Page) => page.goto(`${BASE}/prompt-coach/`);
const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

test('tester D1: four key words cannot win the badge', async ({ page }) => {
  await coach(page);
  await page.locator('#cc-text').fill("list below don't table");
  await expect(page.locator('[data-score]')).toHaveText('4');
  await page.getByRole('button', { name: 'Save to my prompts' }).first().click();
  await expect(page.locator('[data-status]')).toContainText('win the badge');
  await expect(page.locator('[data-badge]')).toBeHidden();
  expect((await stored(page, PROGRESS))?.coachAt).toBeFalsy();
});

test('tester D3 and D4: the briefing keeps a link password out and lets shop words in', async ({ page }) => {
  await page.goto(`${BASE}/briefing-builder/`);
  await page.locator('#bf-goal2').fill('postgres://admin:S3cretPass@db.shop.invalid/stock');
  await page.locator('#bf-goal3').fill('The crank pin is bent');
  await expect(page.locator('#bf-goal2')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#bf-goal3')).not.toHaveAttribute('aria-invalid', 'true');
  await expect.poll(() => stored(page, BRIEF)).toMatchObject({ goal3: 'The crank pin is bent' });
  expect(JSON.stringify(await stored(page, BRIEF))).not.toContain('S3cretPass');
});

test('tester D5: Clear my progress also clears saved prompts and briefing answers', async ({ page }) => {
  await coach(page);
  await page.evaluate(([a, b, c]) => {
    localStorage.setItem(a, JSON.stringify([{ text: 'Sort the emails below.', score: 2, at: new Date().toISOString() }]));
    localStorage.setItem(b, JSON.stringify({ role: 'I fix bikes' }));
    localStorage.setItem(c, JSON.stringify({ v: 1, coachAt: new Date().toISOString() }));
  }, [SAVED, BRIEF, PROGRESS]);
  await page.goto(`${BASE}/trophies/`);
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Clear my progress' }).click();
  await page.waitForLoadState('load');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  for (const k of [SAVED, BRIEF, PROGRESS]) expect(keys).not.toContain(k);
});

test('tester D7: a four-part sample that is not safe is not shown as Strong', async ({ page }) => {
  await coach(page);
  const labels = await page.locator('[data-sample] option').allTextContents();
  expect(labels.filter((l) => l.includes('(Strong)')).length).toBe(2);
});

test('tester: pasted markup is shown as text and never runs', async ({ page }) => {
  let dialogs = 0;
  page.on('dialog', (d) => { dialogs++; d.dismiss(); });
  await coach(page);
  await page.locator('#cc-text').fill('<img src=x onerror=alert(1)><script>alert(2)</script> Summarise the emails below.');
  await page.getByRole('button', { name: 'Make it better' }).click();
  await expect(page.locator('[data-highlight]')).toContainText('<img src=x onerror=alert(1)>');
  await expect(page.locator('[data-highlight] img, [data-highlight] script')).toHaveCount(0);
  expect(dialogs).toBe(0);
});

test('tester D11: the cheat sheet prints with no blank pages, and the coach page still prints', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'PDF is Chromium only');
  await page.goto(`${BASE}/briefing-builder/`);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.bf-sheet')).toBeVisible();
  const pdf = (await page.pdf({ format: 'A4' })).toString('latin1');
  // Before the fix: 1 page of sheet then 3 blank pages. The sheet is a bit over one A4 page.
  expect((pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBeLessThanOrEqual(2);
  const gap = await page.evaluate(() => document.documentElement.scrollHeight - document.querySelector('.bf-sheet')!.getBoundingClientRect().bottom);
  expect(gap).toBeLessThan(200);
  await coach(page);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('h1')).toBeVisible();
});
