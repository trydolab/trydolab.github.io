import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { parseCsv, toCsv } from '../src/lib/triage-log.mjs';
import { sitePages } from './helpers';

const key = 'copilot-skills-labs:progress:v1';
const open = (page: Page, id: string) => page.goto(`${BASE}/practice/${id}/`);
const pick = (page: Page, q: string, value: string) =>
  page.locator(`[data-pq="${q}"] [data-pick="${value}"] > summary`).click();
const read = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), key);
const answerTable = async (page: Page) => {
  await pick(page, 'pick', 'E-09');
  await pick(page, 'move', 'top');
};

test('an evidence-based first pick gives only a calendar date, with no streak or lab credit', async ({ page }) => {
  await open(page, 'sample-table');
  await page.getByText('Read the three emails before you choose').click();
  await expect(page.getByText(/E-09 asks for every email/)).toBeVisible();
  await answerTable(page);
  await expect(page.locator('[data-practice-status]')).toContainText('Practice receipt:');
  const saved = await read(page);
  expect(saved).toEqual({ v: 1, days: [], labs: {}, practice: { 'sample-table': expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) } });
  await page.reload();
  await expect(page.locator('[data-practice-before]')).toContainText(saved.practice['sample-table']);
  await page.goto(`${BASE}/trophies/`);
  await expect(page.locator('[data-cert]:visible')).toHaveCount(0);
  await expect(page.locator('[data-coin][data-state="earned"]')).toHaveCount(0);
  await page.locator('[data-share-make]').click();
  await expect(page.locator('[data-share-img]')).toHaveAttribute('alt', /Caught a row in the wrong place \(practice, no sign-in\)/);
});

test('a failed storage write does not claim that a receipt was saved', async ({ page }) => {
  await open(page, 'sample-table');
  await page.evaluate(k => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === k) throw new DOMException('Storage full', 'QuotaExceededError');
      set.call(this, name, value);
    };
  }, key);
  await answerTable(page);
  await expect(page.locator('[data-practice-receipt]')).toContainText('could not save');
  expect(await read(page)).toBeNull();
});

test('two quick choices cannot erase the first pick before the disclosure toggles', async ({ page }) => {
  await open(page, 'sample-table');
  await page.locator('[data-pq="pick"]').evaluate(q => {
    q.querySelector<HTMLElement>('[data-pick="E-06"] summary')!.click();
    q.querySelector<HTMLElement>('[data-pick="E-09"] summary')!.click();
  });
  await pick(page, 'move', 'top');
  await expect(page.locator('[data-practice-retry]')).toBeVisible();
  await expect(page.locator('[data-practice-receipt]')).toBeHidden();
  // Opening every answer cannot earn even the second-look note.
  await expect(page.locator('[data-practice-corrected]')).toBeHidden();
  expect(await read(page)).toBeNull();
  await page.locator('[data-review-fact]').fill('e-09');
  await page.getByRole('button', { name: 'Keep my correction' }).click();
  expect(await read(page)).toEqual({ v: 1, days: [], labs: {}, practice: { 'sample-table:corrected': expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) } });
});

test('every one of the 32 row selections matches the pack, including equal-sum swaps', async ({ page }) => {
  const [head, ...rows] = parseCsv(readFileSync('pack/bright-bikes/triage-log-sample-200.csv', 'utf8'));
  const ids = ['T-0002', 'T-0005', 'T-0006', 'T-0007', 'T-0015'];
  const saved = ids.map(id => {
    const row = rows.find((r: string[]) => r[0] === id)!;
    return Number(row[head.indexOf('minutes_old_way')]) - Number(row[head.indexOf('minutes_new_way')]);
  });
  await open(page, 'broken-total');
  for (let mask = 0; mask < 32; mask++) {
    let sum = 0;
    for (const [i, id] of ids.entries()) {
      const on = Boolean(mask & (1 << i));
      await page.locator(`[data-include="${id}"]`).setChecked(on);
      if (on) sum += saved[i];
    }
    await expect(page.locator('[data-tile-total]')).toHaveText(String(sum));
    await expect(page.locator('[data-total-result]')).toBeEmpty();
    await page.locator('[data-check-total]').click();
    await expect(page.locator('[data-total-result]')).toContainText(mask === 14 ? 'Right. The tile now says 27' : 'not right yet');
  }
  await expect(page.locator('[data-practice-receipt]')).toBeHidden();
});

test('each of the twelve displayed draft decisions passes the self-check', async ({ page, context }) => {
  await open(page, 'approver-chair');
  const checker = await context.newPage();
  await checker.goto(`${BASE}/self-check/`);
  await checker.getByText('Or paste the text instead').click();
  for (const [id, right] of [['E-01', 'yes'], ['E-02', 'change'], ['E-04', 'no'], ['E-09', 'no']]) {
    for (const choice of ['yes', 'change', 'no']) {
      await pick(page, id, choice);
      const details = page.locator(`[data-pq="${id}"] [data-pick="${choice}"]`);
      await expect(details.locator('dl')).toBeVisible();
      const columns = await details.locator('dt').allTextContents();
      const values = (await details.locator('dd').allTextContents()).map(v => v === '(blank)' ? '' : v);
      expect(values[columns.indexOf('draft_status')]).toBe(choice === 'no' ? 'Rejected' : 'Approved');
      await expect(details).toHaveAttribute('data-right', choice === right ? 'yes' : 'no');
      await checker.locator('[data-sc-text]').fill(toCsv([columns, values]));
      await checker.locator('[data-sc-check]').click();
      await expect(checker.locator('[data-sc-summary]')).toContainText('1 row. Every column looks right.');
    }
  }
});

test('a beginner search leads to a first task, not programme news', async ({ page }) => {
  await page.goto(`${BASE}/`);
  const url = await page.evaluate(async base => {
    const pf = await import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`);
    const result = await pf.search('beginner');
    return (await result.results[0].data()).url;
  }, BASE);
  expect(url).toBe(`${BASE}/try-one/`);
});

test('phone practice fetches its visible text fonts early, without a second transfer', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 823 });
  await open(page, 'broken-total');
  const resources = await page.evaluate(async () => {
    await document.fonts.ready;
    return performance.getEntriesByType('resource')
      .filter((e): e is PerformanceResourceTiming => e instanceof PerformanceResourceTiming && e.name.endsWith('.woff2'))
      .map(e => ({ name: e.name, initiatorType: e.initiatorType }));
  });
  for (const name of ['bricolage', '400-normal', '700-normal']) {
    const hits = resources.filter(r => r.name.includes(name));
    expect(hits).toHaveLength(1);
    expect(hits[0].initiatorType).toBe('link');
  }
});

test('all pages reflow at the narrow phone width', async ({ page }, info) => {
  test.setTimeout(120_000);
  const zoom = info.project.name === 'mobile' ? 1 : 2;
  await page.setViewportSize({ width: 320, height: 844 });
  const wide: string[] = [];
  for (const { path } of sitePages()) {
    await page.goto(`${BASE}${path}`);
    const overflow = await page.evaluate(async z => {
      document.documentElement.style.zoom = String(z);
      await document.fonts.ready;
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    }, zoom);
    if (overflow > 0) wide.push(`${path}: ${overflow}px`);
  }
  expect(wide).toEqual([]);
});
