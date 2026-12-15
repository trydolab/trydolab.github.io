import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { openHomeMore } from './helpers';
// @ts-expect-error plain JS module shared with the site
import { PRACTICES } from '../src/data/practices.mjs';
// @ts-expect-error plain JS module shared with the site
import { MONDAY } from '../src/data/monday.mjs';
// @ts-expect-error plain JS module shared with the site
import { mondayOf, scenarioIndex, weekIndex } from '../src/lib/monday.mjs';

// Phase 14: the last "do they come back" gaps. A careful correction is credited honestly,
// the Monday card leads with a reason, the home page shows a thread of calls, and /try-one/ is shorter on a phone.
const PROGRESS = 'copilot-skills-labs:progress:v1';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SHOTS = 'screenshots/phase14';
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const shot = async (page: Page, project: string, name: string, fullPage = true) => {
  mkdirSync(`${SHOTS}/${project}`, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${project}/${name}.png`, fullPage, animations: 'disabled' });
};
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), PROGRESS);
const pick = (page: Page, q: string, choice: string) => page.locator(`[data-pq="${q}"] details[data-pick="${choice}"] > summary`).click();
const axe = async (page: Page) => {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
};
const corrected = (id: string) => PRACTICES.find((p: { id: string }) => p.id === id).corrected as string;

test.describe('Corrected on review is its own note, never first-pass credit', () => {
  test('a careful second look saves a corrected note, ticks nothing and earns no points', async ({ page }, info) => {
    await page.goto(`${BASE}/practice/sample-table/`);
    const root = page.locator('[data-practice="sample-table"]');
    await pick(page, 'pick', 'E-06');
    await pick(page, 'pick', 'E-09');
    await pick(page, 'move', 'top');

    const note = root.locator('[data-practice-corrected]');
    await expect(note).toBeHidden();
    const fact = root.locator('[data-review-fact]');
    await fact.fill('E-06');
    await fact.press('Enter');
    await expect(root.locator('[data-review-hint]')).toContainText('Look at the source');
    expect((await stored(page)).practice).toBeUndefined();
    await fact.fill('E-09');
    await fact.press('Enter');
    await expect(note).toBeVisible();
    await expect(note).toContainText(`Corrected on review: ${corrected('sample-table')}.`);
    await expect(note).toContainText('It is not a first-pass receipt. No points. The lab is not ticked.');
    await expect(root.locator('[data-practice-receipt]')).toBeHidden();
    await expect(root).toHaveAttribute('data-practice-reviewed', 'yes');
    await expect(root).not.toHaveAttribute('data-practice-done', 'yes');
    // A fresh run is still there, but it is not sold as the way to be credited.
    await expect(root.locator('[data-practice-retry]')).not.toContainText('for a receipt');
    await expect(root.locator('[data-practice-retry]')).toContainText('Optional: test your first look again.');
    await expect(root.locator('[data-practice-status]')).toContainText('Corrected on review');
    await axe(page);
    await shot(page, info.project.name, 'practice-corrected');

    // Only a flag and a date. No first-pass key, no answers, no labs, no quiz.
    const saved = await stored(page);
    expect(saved.practice).toEqual({ 'sample-table:corrected': expect.stringMatching(DAY) });
    expect(saved.labs ?? {}).toEqual({});
    expect(saved.days ?? []).toEqual([]);
    expect(JSON.stringify(saved)).not.toMatch(/quiz|E-06|E-09|top/);

    await page.goto(`${BASE}/labs/level-100-ask-and-delegate/`);
    await expect(page.locator('input[data-tick]:checked')).toHaveCount(0);

    await page.goto(`${BASE}/progress/`);
    await expect(page.locator('[data-did]')).toContainText(`Corrected on review: ${corrected('sample-table')} (practice, no points)`);
    // S7: Levels 200 and 300 are contract v2 drafts, left off progress until walked (isDraft).
    await expect(page.locator('[data-stat="levels"]')).toHaveText('0 of 4'); // Levels 50 to 300: A3 left draft in waves 13a and 13b, and A0b (Level 200) in wave 13e (#72).
    await shot(page, info.project.name, 'progress-corrected');

    await page.goto(`${BASE}/trophies/`);
    await expect(page.locator('[data-receipts]')).toContainText(`Corrected on review: ${corrected('sample-table')} (practice, no points)`);
    await expect(page.locator('[data-receipts]')).not.toContainText('Caught a row in the wrong place');
    await expect(page.locator('[data-parts]')).not.toContainText('Signed-out practices finished');

    // Coming back says what happened, without calling it a finish.
    await page.goto(`${BASE}/practice/sample-table/`);
    await expect(root.locator('[data-practice-before]')).toContainText('You corrected this practice on review on');
  });

  test('no practice still sends a careful learner to "Try a fresh run for a receipt"', async ({ page }) => {
    for (const p of PRACTICES) {
      await page.goto(`${BASE}/practice/${p.id}/`);
      await expect(page.locator('main')).not.toContainText('fresh run for a receipt');
    }
  });

  test('a first pass later keeps both lines, and points come only from the first pass', async ({ page }) => {
    await page.goto(`${BASE}/practice/match-a-point/`);
    await pick(page, 'pick', 'm7');
    await pick(page, 'pick', 'm4');
    await pick(page, 'check', 'date');
    await page.locator('[data-review-fact]').fill('18');
    await page.locator('[data-review-fact]').press('Enter');
    await page.locator('[data-practice-reset]').click();
    await pick(page, 'pick', 'm4');
    await pick(page, 'check', 'date');
    await expect(page.locator('[data-practice-receipt]')).toBeVisible();
    expect(Object.keys((await stored(page)).practice).sort()).toEqual(['match-a-point', 'match-a-point:corrected']);
    await page.goto(`${BASE}/trophies/`);
    await expect(page.locator('[data-receipts]')).toContainText('Caught a wrong date (practice, no sign-in)');
    await expect(page.locator('[data-receipts]')).toContainText(`Corrected on review: ${corrected('match-a-point')}`);
    await expect(page.locator('[data-parts]')).toContainText('Signed-out practices finished: 20 points');
  });

  test('opening the answer first is not a correction', async ({ page }) => {
    await page.goto(`${BASE}/practice/broken-total/`);
    await page.locator('[data-total-answer] > summary').click();
    const q = page.locator('[data-pq="total"]');
    for (const row of await q.locator('li[data-counts="no"] input[data-include]').all()) await row.uncheck();
    await q.locator('[data-check-total]').click();
    await expect(page.locator('[data-practice-peeked]')).toBeVisible();
    await expect(page.locator('[data-practice-corrected]')).toBeHidden();
    await expect(page.locator('[data-practice-receipt]')).toBeHidden();
    expect((await stored(page)).practice ?? {}).toEqual({});
  });

  test('a bad correction never replaces local progress without a choice', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    const good = { v: 1, labs: {}, days: [] };
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [PROGRESS, JSON.stringify(good)]);
    for (const value of ['I checked the email', '2026-02-30', true]) {
      page.once('dialog', async d => {
        expect(d.message()).toContain('One correction note');
        await d.dismiss();
      });
      await page.locator('[data-import]').setInputFiles({
        name: 'progress.json', mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify({ ...good, practice: { 'sample-table:corrected': value } })),
      });
      await expect(page.locator('[data-backup-status]')).toContainText('Nothing was changed');
      expect(await stored(page)).toEqual(good);
    }
  });

  test('an old backup with a corrected note loads and shows on trophies without points', async ({ page }) => {
    await page.addInitScript((k) => localStorage.setItem(k, JSON.stringify({
      v: 1, labs: {}, days: [], practice: { 'approver-chair:corrected': '2026-12-07T10:00:00.000Z' },
    })), PROGRESS);
    await page.goto(`${BASE}/trophies/`);
    await expect(page.locator('[data-receipts]')).toContainText(`Corrected on review: ${corrected('approver-chair')}`);
    await expect(page.locator('[data-parts]')).not.toContainText('Signed-out practices finished');
  });
});

test.describe('The Monday card leads with a reason', () => {
  const when = new Date('2026-03-04T10:00:00');
  const set = MONDAY[scenarioIndex(new Date(`${mondayOf(weekIndex(when))}T12:00:00`), MONDAY.length)];
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(when);
  });

  const play = async (page: Page, rightAt: number[]) => {
    await page.goto(`${BASE}/monday/`);
    const root = page.locator('[data-monday]');
    for (let i = 0; i < set.emails.length; i++) {
      const mail = set.emails[i];
      const choice = rightAt.includes(i) ? mail.right : (mail.right + 1) % mail.choices.length;
      await root.locator(`[data-choice="${choice}"]`).click();
      await root.locator('[data-next]').click();
    }
    await root.locator('[data-card-make]').click();
    return root;
  };

  test('the alt text gives one real call and its reason before the score', async ({ page }, info) => {
    const root = await play(page, [1]);
    const mail = set.emails[1];
    const img = root.locator('[data-card-img]');
    // The script fills the alt after it draws the card, so wait for it.
    await expect(img).toHaveAttribute('alt', /^Practice result card\. /);
    const alt = (await img.getAttribute('alt'))!;
    expect(alt.startsWith('Practice result card. ')).toBe(true);
    const call = alt.indexOf(`One call I made: ${mail.choices[mail.right]}.`);
    const why = alt.indexOf(`Why: ${mail.why}`);
    const score = alt.indexOf(`1 of ${set.emails.length} right.`);
    expect(call).toBeGreaterThan(0);
    expect(why).toBeGreaterThan(call);
    expect(score).toBeGreaterThan(why);
    // No name by default, and no wrong pick is claimed as a call.
    expect(alt).not.toContain('played');
    for (const i of [0, 2]) expect(alt).not.toContain(set.emails[i].why);
    await expect(root.locator('[data-card-lead]')).toContainText('The card leads with one call you got right');
    await root.locator('[data-card-img]').scrollIntoViewIfNeeded();
    await shot(page, info.project.name, 'monday-card', false);
  });

  test('with nothing right, the card names the rule and does not invent a call', async ({ page }) => {
    const root = await play(page, []);
    const img = root.locator('[data-card-img]');
    // The script fills the alt after it draws the card, so wait for it.
    await expect(img).toHaveAttribute('alt', /^Practice result card\. /);
    const alt = (await img.getAttribute('alt'))!;
    expect(alt).toContain(`One rule I practised: ${set.lesson}`);
    expect(alt).not.toContain('One call I made');
    expect(alt).toContain(`0 of ${set.emails.length} right.`);
    await expect(root.locator('[data-card-lead]')).toContainText('shows the rule');
  });

  test('the real-message card points to honest tools and keeps nothing', async ({ page }, info) => {
    await page.goto(`${BASE}/monday/`);
    const card = page.locator('[data-real-check]');
    await expect(card.getByRole('heading', { name: 'One check for your next real message' })).toBeVisible();
    await expect(card.locator('li')).toHaveText([/^Date\./, /^Source\./, /^Promise\./]);
    await expect(card).not.toContainText(/streak|hurry|don.t lose|before it.s gone/i);
    const links = card.locator('a');
    await expect(links).toHaveCount(2);
    for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
      expect((await page.request.get(href)).status(), href).toBe(200);
    }
    expect(await page.evaluate((k) => localStorage.getItem(k), PROGRESS)).toBeNull();
    await card.scrollIntoViewIfNeeded();
    await shot(page, info.project.name, 'monday-real-check', false);
  });
});

test.describe('Home shows one thread of calls', () => {
  test('four calls, in order, each one links to a page that opens without sign-in', async ({ page }, info) => {
    await page.goto(`${BASE}/`);
    // Calm home (#72): the thread of calls waits behind "More ways to learn".
    await openHomeMore(page);
    const thread = page.locator('[data-thread]');
    await expect(thread).toContainText('One person, four calls.');
    const links = thread.locator('a');
    await expect(links).toHaveText(['Notice a promise', 'Keep a checking rule', 'Approve a reply', 'Defend a number']);
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs).toEqual([
      `${BASE}/try-one/`, `${BASE}/practice/match-a-point/`, `${BASE}/practice/approver-chair/`, `${BASE}/practice/broken-total/`,
    ]);
    for (const href of hrefs) expect((await page.request.get(href)).status(), href).toBe(200);
    // The ladder and its honest access notes are still there.
    await expect(page.locator('.bb-ladder .bb-rung')).toHaveCount(4);
    await expect(page.locator('.bb-ladder [data-needs]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await axe(page);
    await thread.scrollIntoViewIfNeeded();
    await shot(page, info.project.name, 'home-thread', false);
  });
});

test.describe('/try-one/ pacing on a phone', () => {
  test('the receipt stays open, the word list waits, and the next invitation is close', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'Measured on the Pixel 7 project.');
    await page.goto(`${BASE}/try-one/`);
    await page.locator('[data-choice="draft"] > summary').click();
    await page.locator('[data-sentence="s2"] > summary').click();
    await page.locator('[data-t1-replace] > summary').click();

    await expect(page.locator('[data-t1-receipt]')).toBeVisible();
    await expect(page.locator('[data-t1-said]')).toBeVisible();
    await expect(page.locator('[data-t1-supports]')).toBeVisible();
    await expect(page.locator('[data-t1-practice-only]')).toBeVisible();
    await expect(page.locator('[data-t1-practice-only]')).toContainText('Nothing was sent.');

    const diff = page.locator('[data-t1-diff]');
    await expect(diff).not.toHaveAttribute('open', '');
    await expect(diff.locator('ol')).toBeHidden();

    // Phase 13 measured 1,290 CSS px from the thank-you to the next heading on a Pixel 7.
    const gap = await page.evaluate(() =>
      document.querySelector('#t1-next')!.getBoundingClientRect().top -
      document.querySelector('[data-t1-finish-head]')!.getBoundingClientRect().top);
    const screen = page.viewportSize()!.height;
    expect(gap).toBeLessThan(screen);
    await page.locator('[data-t1-finish-head]').scrollIntoViewIfNeeded();
    await shot(page, info.project.name, 'try-one-finish', false);

    // Ask Chromium's accessibility tree, which is what a screen reader hears.
    const cdp = await page.context().newCDPSession(page);
    const expanded = async () => {
      const { root: doc } = (await cdp.send('DOM.getDocument', { depth: 0 })) as { root: { nodeId: number } };
      const { nodeId } = (await cdp.send('DOM.querySelector', { nodeId: doc.nodeId, selector: '[data-t1-diff-toggle]' })) as { nodeId: number };
      const { nodes } = (await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })) as {
        nodes: { properties?: { name: string; value: { value: unknown } }[] }[];
      };
      return nodes[0].properties?.find((p) => p.name === 'expanded')?.value.value;
    };
    expect(await expanded()).toBe(false);

    // The word list opens from the keyboard, and the browser reports it as expanded.
    await page.locator('[data-t1-diff-toggle]').focus();
    await page.keyboard.press('Enter');
    await expect(diff).toHaveAttribute('open', '');
    await expect(diff.locator('ol')).toBeVisible();
    expect(await expanded()).toBe(true);
    await axe(page);
  });
});
