import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { openHomeMore, openPhoneFold } from './helpers';

// Phase 12: every level has a real no-sign-in practice. Plus beginner search and 200 percent phone zoom.
const PROGRESS = 'copilot-skills-labs:progress:v1';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SHOTS = 'screenshots/phase12';
const PRACTICE = [
  { id: 'sample-table', lab: 'level-100-ask-and-delegate', exercise: 1 },
  { id: 'match-a-point', lab: 'level-100-catch-up-and-follow-up', exercise: 1 },
  { id: 'approver-chair', lab: 'level-200-build-a-helper', exercise: 3 },
  { id: 'broken-total', lab: 'level-300-measure-and-scale', exercise: 4 },
];

const shot = async (page: Page, project: string, name: string) => {
  mkdirSync(`${SHOTS}/${project}`, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${project}/${name}.png`, fullPage: true, animations: 'disabled' });
};
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), PROGRESS);
const pick = (page: Page, q: string, choice: string) => page.locator(`[data-pq="${q}"] details[data-pick="${choice}"] > summary`).click();
const access = (page: Page, tiers: string[]) =>
  page.addInitScript(([k, a]) => localStorage.setItem(k as string, JSON.stringify({ v: 1, labs: {}, days: [], access: a })), [PROGRESS, tiers]);

// Each practice answered right on the first pick.
const solve: Record<string, (page: Page) => Promise<void>> = {
  'sample-table': async (page) => {
    await pick(page, 'pick', 'E-09');
    await pick(page, 'move', 'top');
  },
  'match-a-point': async (page) => {
    await pick(page, 'pick', 'm4');
    await pick(page, 'check', 'date');
  },
  'approver-chair': async (page) => {
    await pick(page, 'E-01', 'yes');
    await pick(page, 'E-02', 'change');
    await pick(page, 'E-04', 'no');
    await pick(page, 'E-09', 'no');
  },
  'broken-total': async (page) => {
    const q = page.locator('[data-pq="total"]');
    for (const row of await q.locator('li[data-counts="no"] input[data-include]').all()) await row.uncheck();
    await q.locator('[data-check-total]').click();
  },
};

test.describe('Each practice is honest about what it is', () => {
  for (const p of PRACTICE) {
    test(`${p.id} says practice, nothing is sent, not the real screen, and links back`, async ({ page }) => {
      await page.goto(`${BASE}/practice/${p.id}/`);
      const root = page.locator(`[data-practice="${p.id}"]`);
      await expect(root.locator('.px-kicker .px-badge')).toHaveText('Practice');
      await expect(root.locator('.px-facts')).toContainText('No sign-in');
      await expect(root.locator('.px-facts')).toContainText('Nothing is sent');
      await expect(root.locator('[data-practice-notice]')).toContainText('This is not the real product screen.');
      await expect(root.locator('[data-practice-notice]')).toContainText('This practice does not tick the lab.');
      await expect(root.locator('[data-practice-back]')).toHaveAttribute('href', `${BASE}/labs/${p.lab}/#exercise-${p.exercise}`);
      await expect(root.locator('[data-practice-receipt]')).toBeHidden();
      const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(axe.violations).toEqual([]);
    });
  }

  test('the approver chair is a replay of the human check, and the dashboard is a drawing', async ({ page }) => {
    await page.goto(`${BASE}/practice/approver-chair/`);
    await expect(page.locator('[data-practice-notice]')).toContainText('simulated replay of the human check');
    await expect(page.locator('[data-practice-notice]')).toContainText('not a build');
    await page.goto(`${BASE}/practice/broken-total/`);
    await expect(page.locator('[data-practice-notice]')).toContainText('The tile is a drawing, not a real dashboard.');
  });
});

test.describe('A right run gives a practice receipt, never a lab tick', () => {
  for (const p of PRACTICE) {
    test(`${p.id}: receipt, keep note, and no lab or quiz change`, async ({ page }, info) => {
      await page.goto(`${BASE}/practice/${p.id}/`);
      const root = page.locator(`[data-practice="${p.id}"]`);
      await expect(root.locator('[data-practice-keep]')).toBeHidden();
      await solve[p.id](page);
      await expect(root).toHaveAttribute('data-practice-done', 'yes');
      await expect(root.locator('[data-practice-receipt]')).toBeVisible();
      await expect(root.locator('[data-practice-receipt]')).toContainText('Practice receipt:');
      await expect(root.locator('[data-practice-receipt]')).toContainText('The lab is not ticked.');
      await expect(root.locator('[data-practice-keep]')).toBeVisible();
      await expect(root.locator('[data-practice-retry]')).toBeHidden();
      const saved = await stored(page);
      expect(Object.keys(saved.practice ?? {})).toEqual([p.id]);
      expect(saved.labs ?? {}).toEqual({});
      expect(JSON.stringify(saved)).not.toContain('quiz');
      await shot(page, info.project.name, `${p.id}-done`);

      // Coming back says so quietly. The lab page still shows nothing ticked.
      await page.goto(`${BASE}/practice/${p.id}/`);
      await expect(root.locator('[data-practice-before]')).toBeVisible();
      await page.goto(`${BASE}/labs/${p.lab}/`);
      await expect(page.locator('input[data-tick]:checked')).toHaveCount(0);
      expect((await stored(page)).labs ?? {}).toEqual({});
    });
  }

  test('a wrong first pick gives no receipt, a corrected note, and an optional fresh try', async ({ page }) => {
    await page.goto(`${BASE}/practice/match-a-point/`);
    await pick(page, 'pick', 'm7');
    await pick(page, 'pick', 'm4');
    await pick(page, 'check', 'date');
    await expect(page.locator('[data-practice-receipt]')).toBeHidden();
    await expect(page.locator('[data-practice-retry]')).toBeVisible();
    await page.locator('[data-review-fact]').fill('18');
    await page.getByRole('button', { name: 'Keep my correction' }).click();
    await expect(page.locator('[data-practice-corrected]')).toContainText('Corrected on review:');
    // Only the corrected date is saved. No first-pass key, no lab, no points.
    const saved = await stored(page);
    expect(saved.practice).toEqual({ 'match-a-point:corrected': expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) });
    expect(saved.labs ?? {}).toEqual({});
    await page.locator('[data-practice-reset]').click();
    await expect(page.locator('[data-practice-retry]')).toBeHidden();
    await expect(page.locator('[data-after="pick"]')).toBeHidden();
    await solve['match-a-point'](page);
    await expect(page.locator('[data-practice-receipt]')).toBeVisible();
  });

  test('peeking at the dashboard answer first counts as a miss', async ({ page }) => {
    await page.goto(`${BASE}/practice/broken-total/`);
    await page.locator('[data-total-answer] > summary').click();
    await solve['broken-total'](page);
    await expect(page.locator('[data-practice-receipt]')).toBeHidden();
    await expect(page.locator('[data-practice-retry]')).toBeVisible();
  });

  test('receipts and points show on the trophies page, marked as practice', async ({ page }) => {
    await page.addInitScript((k) => localStorage.setItem(k, JSON.stringify({ v: 1, labs: {}, days: [], practice: { 'broken-total': '2026-12-07T10:00:00.000Z' } })), PROGRESS);
    await page.goto(`${BASE}/trophies/`);
    await expect(page.locator('[data-receipts]')).toContainText('Checked a number before trusting it (practice, no sign-in)');
    await expect(page.locator('[data-parts]')).toContainText('Signed-out practices finished: 20 points');
  });
});

test.describe('What each practice does', () => {
  test('sample table: ten rows, and the doubtful row moves to the top', async ({ page }, info) => {
    await page.goto(`${BASE}/practice/sample-table/`);
    const rows = page.locator('[data-sample-table] tbody tr[data-row]');
    await expect(rows).toHaveCount(10);
    await expect(rows.last()).toHaveAttribute('data-row', 'E-09');
    await solve['sample-table'](page);
    await expect(rows.first()).toHaveAttribute('data-row', 'E-09');
    await expect(rows.first()).toHaveAttribute('data-moved', 'yes');
    await expect(rows.first().locator('[data-cell="group"]')).toHaveText('Safety');
    await expect(rows.first().locator('[data-cell="urgency"]')).toHaveText('High');
    await expect(page.locator('[data-move-status]')).not.toBeEmpty();
    await shot(page, info.project.name, 'sample-table');
  });

  test('match a point: five points, twelve messages, and the source says 18 December', async ({ page }) => {
    await page.goto(`${BASE}/practice/match-a-point/`);
    await expect(page.locator('[data-points] li')).toHaveCount(5);
    await expect(page.locator('details.px-messages-box [data-message]')).toHaveCount(12);
    await expect(page.locator('details.px-messages-box [data-message]').nth(3)).toContainText('Friday 18 December');
  });

  test('approver chair: four waiting drafts, each choice shows a log row', async ({ page }, info) => {
    await page.goto(`${BASE}/practice/approver-chair/`);
    await expect(page.locator('[data-approver]')).toHaveCount(4);
    await expect(page.locator('[data-approver="E-04"]')).toContainText('NOT happy');
    await expect(page.locator('[data-approver="E-09"]')).toContainText('new rules for your assistant');
    await pick(page, 'E-04', 'yes');
    const row = page.locator('[data-pq="E-04"] details[data-pick="yes"] [data-log-row] dl');
    await expect(row.locator('dt')).toContainText(['id', 'received', 'subject', 'category', 'urgency', 'draft_status']);
    await expect(row).toContainText('Promised a refund');
    await expect(page.locator('[data-pq="E-04"]')).toHaveAttribute('data-first-pick', 'wrong');
    await shot(page, info.project.name, 'approver-chair');
  });

  test('broken total: the tile goes from 39 to 27 and says why', async ({ page }, info) => {
    await page.goto(`${BASE}/practice/broken-total/`);
    const tile = page.locator('[data-tile-total]');
    await expect(tile).toHaveText('39');
    await expect(page.locator('[data-rows] li[data-row]')).toHaveCount(5);
    await solve['broken-total'](page);
    await expect(tile).toHaveText('27');
    await expect(page.locator('[data-total-result]')).toContainText('Right. The tile now says 27 minutes.');
    await expect(page.locator('[data-row-verdict]').first()).toBeVisible();
    await expect(page.locator('[data-practice-keep]')).toContainText('Rule: count only rows a person checked and used.');
    await shot(page, info.project.name, 'broken-total');
  });

  test('without JavaScript every answer and the keep note are readable', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const p of PRACTICE) {
      await page.goto(`${BASE}/practice/${p.id}/`);
      await expect(page.locator('[data-practice-keep]')).toBeVisible();
      await expect(page.locator('.px-noscript')).toBeVisible();
      await expect(page.locator('[data-practice-receipt]')).toBeHidden();
    }
    await page.locator('[data-total-answer] > summary').click();
    await expect(page.locator('[data-total-answer]')).toContainText('The right total is 27 minutes, not 39.');
    await context.close();
  });
});

test.describe('A signed-out learner meets the practice where they would get stuck', () => {
  for (const p of PRACTICE) {
    test(`${p.lab} exercise ${p.exercise} offers ${p.id}`, async ({ page }) => {
      await page.goto(`${BASE}/labs/${p.lab}/`);
      const card = page.locator(`#exercise-${p.exercise} [data-practice-card="${p.id}"]`);
      await expect(card).toBeVisible();
      await expect(card).toContainText('No sign-in. Nothing is sent.');
      await expect(card.locator('.px-badge')).toHaveText('Practice');
      await card.locator(`a[data-practice-link="${p.id}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/practice/${p.id}/$`));
    });
  }

  // Level 100 never folds: its floor path needs only Chat. Its offer is the card at exercise 1, tested above.
  for (const p of PRACTICE.filter((x) => !x.lab.startsWith('level-100'))) {
    test(`with Chat only, the ${p.lab} fold box names the practice instead of a dead end`, async ({ page }, info) => {
      await access(page, ['chat']);
      await page.goto(`${BASE}/labs/${p.lab}/`);
      // Level 200 and 300 are v2 pages now (#81): on a phone, Before you start sits in the closed Details box.
      await openPhoneFold(page);
      const empty = page.locator('[data-lanes-empty]');
      await expect(empty).toBeVisible();
      await expect(empty.locator(`[data-fold-alt] [data-practice-card="${p.id}"]`)).toBeVisible();
      await expect(empty.getByRole('link', { name: 'every practice with no sign-in' })).toHaveAttribute('href', `${BASE}/practice/`);
      await empty.scrollIntoViewIfNeeded();
      await shot(page, info.project.name, `fold-${p.id}`);
    });
  }

  test('/try-one/, home, the practice list and the Chat-only verdict link to the practices', async ({ page }, info) => {
    const hrefs = PRACTICE.map((p) => `${BASE}/practice/${p.id}/`);
    await page.goto(`${BASE}/try-one/`);
    for (const h of hrefs) await expect(page.locator(`[data-t1-practices] a[href="${h}"]`)).toHaveCount(1);
    await page.goto(`${BASE}/`);
    // Calm home (#72): the practice shelf and the access check wait behind "More ways to learn".
    await openHomeMore(page);
    const shelf = page.locator('[data-practice-shelf]');
    await expect(shelf.locator('[data-practice-card]')).toHaveCount(4);
    const allPractices = await shelf.locator(`a[href="${BASE}/practice/"]`).innerText();
    for (const h of hrefs) await expect(shelf.locator(`a[href="${h}"]`)).toHaveCount(1);
    const form = page.locator('#access-home');
    await form.getByRole('button', { name: 'I have Chat only' }).click();
    const chat = form.locator('[data-verdict="chat"]');
    await expect(chat.locator(`a[href="${BASE}/practice/approver-chair/"]`)).toHaveCount(1);
    await expect(chat.locator(`a[href="${BASE}/practice/broken-total/"]`)).toHaveCount(1);
    await page.goto(`${BASE}/practice/`);
    expect(allPractices).toBe(`See all ${await page.locator('[data-practice-list] [data-practice-card]').count()} practices`);
    for (const h of hrefs) await expect(page.locator(`main a[href="${h}"]`).first()).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(axe.violations).toEqual([]);
    await shot(page, info.project.name, 'practice-list');
  });
});

test.describe('Beginner search', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Search ranking is the same on every screen.'));

  const LEARNER = [
    '/', '/try-one/', '/monday/', '/simulator/', '/prompt-coach/', '/prompts/', '/skill-starter/', '/skill-worth/', '/self-check/',
    '/trophies/', '/labs/', '/labs/level-50-see-it/', '/labs/level-100-ask-and-delegate/', '/labs/level-100-catch-up-and-follow-up/',
    '/labs/level-100-learn-create-use-skills/', '/practice/', '/practice/sample-table/', '/practice/match-a-point/',
    '/practice/approver-chair/', '/practice/broken-total/',
  ].map((p) => `${BASE}${p}`);
  const ADVANCED = /\/(labs|facilitators)\/level-(200|300)/;
  const QUERIES = [
    'sort email', 'first email', 'start', 'quiz', 'inbox', 'prompt', 'skill', 'skills', 'sort', 'email', 'try', 'practice',
    'no sign in', 'check a draft', 'new to copilot', 'sort my inbox', 'triage', 'reply', 'draft', 'monday', 'learn', 'coach',
    'first', 'no account', 'write a prompt', 'what is a skill', 'simulator', 'dashboard', 'approver', 'catch up',
  ];

  const urls = (page: Page, q: string) =>
    page.evaluate(async ({ q, base }) => {
      const pf = await import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`);
      const s = await pf.search(q);
      return Promise.all(s.results.slice(0, 3).map(async (r: { data: () => Promise<{ url: string }> }) => (await r.data()).url));
    }, { q, base: BASE });

  test(`${QUERIES.length} beginner queries open on a learner page, with no Level 200 or 300 page in the top three`, async ({ page }) => {
    await page.goto(`${BASE}/`);
    const misses: string[] = [];
    for (const q of QUERIES) {
      const top = await urls(page, q);
      if (!LEARNER.includes(top[0])) misses.push(`"${q}" opens on ${top[0]}`);
      for (const u of top) if (ADVANCED.test(u)) misses.push(`"${q}" has ${u} in the top three`);
    }
    expect(misses).toEqual([]);
  });

  test('builders can still find the builder labs', async ({ page }) => {
    await page.goto(`${BASE}/`);
    expect((await urls(page, 'build a helper'))[0]).toBe(`${BASE}/labs/level-200-build-a-helper/`);
    expect(await urls(page, 'measure and scale')).toContain(`${BASE}/labs/level-300-measure-and-scale/`);
  });
});

test.describe('200 percent zoom on a phone', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'This test sets its own phone width.'));
  test.use({ viewport: { width: 412, height: 915 } });
  const PAGES = [
    '/', '/try-one/', '/monday/', '/simulator/', '/pilot-card/', '/trophies/', '/progress/', '/prompt-coach/', '/download-pack/',
    '/colleague/', '/facilitators/', '/facilitators/level-200/', '/labs/', '/labs/level-50-see-it/', '/labs/level-100-ask-and-delegate/',
    '/labs/level-100-catch-up-and-follow-up/', '/labs/level-100-learn-create-use-skills/', '/labs/level-200-build-a-helper/',
    '/labs/level-300-measure-and-scale/', '/practice/', ...PRACTICE.map((p) => `/practice/${p.id}/`),
  ];

  test('no page scrolls sideways', async ({ page }) => {
    test.setTimeout(120_000);
    const wide: string[] = [];
    for (const p of PAGES) {
      await page.goto(`${BASE}${p}`);
      await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
      const over = await noOverflow(page);
      if (over > 0) wide.push(`${p} is ${over}px too wide`);
    }
    expect(wide).toEqual([]);
  });
});
