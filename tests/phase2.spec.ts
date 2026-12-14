import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { BASE } from '../playwright.config';
// @ts-expect-error plain JS module shared with the site
import { parseCsv, checkLog, LOG_COLUMNS } from '../src/lib/triage-log.mjs';

const KEY = 'copilot-skills-labs:progress:v1';
type Answer = { n: number; category: string; urgency: string; reply: string; ok: string[] };

const seed = (page: Page, value: object) =>
  page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('seeded', '1');
    }
  }, [KEY, JSON.stringify(value)] as const);
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);

async function sortAll(page: Page, wrong = 0) {
  const answers: Answer[] = JSON.parse((await page.locator('[data-sim]').getAttribute('data-answers'))!);
  await page.locator('[data-go]').click();
  for (const [i, a] of answers.entries()) {
    await page.locator(`[data-pick="${a.n}"]`).click();
    const urgency = i < wrong ? (a.urgency === 'Low' ? 'High' : 'Low') : a.urgency;
    for (const [name, value] of [['category', a.category], ['urgency', urgency], ['reply', a.ok[0]]]) {
      const input = page.locator(`input[name="${name}"][value="${value}"]`);
      await page.locator('form[data-form] label', { has: input }).click();
      await expect(input).toBeChecked();
    }
    await page.getByRole('button', { name: 'Save and go to next' }).click();
  }
  return answers;
}

async function seedSorted(page: Page) {
  await page.goto(`${BASE}/simulator/`);
  const answers: Answer[] = JSON.parse((await page.locator('[data-sim]').getAttribute('data-answers'))!);
  const items = Object.fromEntries(answers.map((a, i) => [a.n, { category: a.category, urgency: i ? a.urgency : 'Low', reply: a.ok[0], done: true }]));
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ v: 1, labs: {}, days: [], sim: { items, elapsedMs: 600000, traps: { 0: 1 }, compared: true } })] as const);
  await page.reload();
}

test.describe('Inbox simulator', () => {
  test.describe.configure({ timeout: 90_000 });
  test('sort all ten by hand, compare, spot traps and download a valid triage log', async ({ page }) => {
    await page.goto(`${BASE}/simulator/`);
    const answers = await sortAll(page);
    expect(answers).toHaveLength(10);
    await expect(page.locator('[data-done]')).toBeVisible();
    await expect(page.locator('[data-done-time]')).toContainText('an email');

    await page.locator('[data-show-compare]').click();
    await expect(page.locator('[data-score]')).toHaveText('30');
    await expect(page.locator('[data-oops]:visible')).toHaveCount(0);
    await expect(page.locator('[data-pilot-link]')).toHaveAttribute('href', /\/pilot-card\/\?hand=\d+$/);

    const cards = page.locator('[data-trap]');
    const count = await cards.count();
    expect(count).toBe(4);
    for (let i = 0; i < count; i++) {
      const card = cards.nth(i);
      const right = (await card.getAttribute('data-right'))!;
      const pick = i === 0 ? String((Number(right) + 1) % 3) : right;
      await card.locator(`[data-choice="${pick}"]`).click();
      await expect(card.locator('[data-verdict]')).toContainText(i === 0 ? 'Not quite' : 'You spotted it');
    }
    await expect(page.locator('[data-trap-score]')).toHaveText('3 of 4 traps spotted.');

    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-download]').click()]);
    expect(download.suggestedFilename()).toBe('triage-log.csv');
    const rows = parseCsv(readFileSync((await download.path())!, 'utf8'));
    expect(rows[0]).toEqual(LOG_COLUMNS);
    expect(rows).toHaveLength(11);
    expect(checkLog(rows).problems).toEqual([]);
    await expect(page.locator('[data-log-status]')).toContainText('10 rows');

    const p = await stored(page);
    expect(Object.values(p.sim.items).filter((x: any) => x.done)).toHaveLength(10);
    expect(p.sim.compared).toBe(true);
    expect(p.sim.downloadedAt).toBeTruthy();

    await page.reload();
    await expect(page.locator('[data-score]')).toHaveText('30');
    await expect(page.locator('[data-trap-score]')).toHaveText('3 of 4 traps spotted.');
  });

  test('a wrong pick shows an Oops check and lowers the score', async ({ page }) => {
    await page.goto(`${BASE}/simulator/`);
    await sortAll(page, 2);
    await page.locator('[data-show-compare]').click();
    await expect(page.locator('[data-score]')).toHaveText('28');
    await expect(page.locator('[data-oops]:visible')).toHaveCount(2);
    await expect(page.locator('[data-score-words]')).toContainText('28 of 30');
  });

  test('the compare view passes axe in light and dark', async ({ page }) => {
    await seedSorted(page);
    await expect(page.locator('[data-compare]')).toBeVisible();
    await expect(page.locator('[data-oops]:visible')).toHaveCount(1);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${theme}: ${v.id} ${v.nodes.map((n) => n.target.join(' ') + ' ' + n.failureSummary).join(' | ')}`)).toEqual([]);
    }
  });

  test('keyboard shortcuts open help, pick answers and save', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Shortcuts are for a keyboard.');
    await page.goto(`${BASE}/simulator/`);
    await page.locator('body').press('?');
    await expect(page.locator('dialog[data-help-dialog]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[data-help-dialog]')).toBeHidden();

    await page.locator('[data-go]').click();
    await expect(page.locator('[data-mail]:visible h3')).toBeFocused();
    await page.keyboard.press('1');
    await page.keyboard.press('h');
    await page.keyboard.press('d');
    await expect(page.locator('[data-status]')).toContainText('Picked');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-count]')).toHaveText('1');
    const first = Object.values((await stored(page)).sim.items)[0] as any;
    expect(first).toMatchObject({ urgency: 'High', reply: 'draft', done: true });
    await page.keyboard.press('j');
    await expect(page.locator('[data-form-n]')).toContainText('on email');
  });

  test('shortcuts can be switched off', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Shortcuts are for a keyboard.');
    await page.goto(`${BASE}/simulator/`);
    await page.locator('[data-setting="shortcuts"]:visible').first().uncheck();
    await page.locator('body').press('?');
    await expect(page.locator('dialog[data-help-dialog]')).toBeHidden();
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('no confetti when the learner asks for reduced motion', async ({ page }) => {
      await page.goto(`${BASE}/simulator/`);
      await sortAll(page);
      await expect(page.locator('[data-done]')).toBeFocused();
      await page.waitForTimeout(300);
      await expect(page.locator('.bb-celebrate')).toHaveCount(0);
    });
  });

  test('confetti shows when the inbox is sorted', async ({ page }) => {
    await page.goto(`${BASE}/simulator/`);
    await sortAll(page);
    await expect(page.locator('.bb-celebrate')).toHaveCount(1);
  });

  test('quiet mode means no confetti', async ({ page }) => {
    await page.goto(`${BASE}/simulator/`);
    await page.locator('[data-setting="quiet"]:visible').first().check();
    await sortAll(page);
    await expect(page.locator('[data-done]')).toBeFocused();
    await page.waitForTimeout(300);
    await expect(page.locator('.bb-celebrate')).toHaveCount(0);
    expect((await stored(page)).settings.quiet).toBe(true);
  });

  test('the simulator makes no requests to other hosts', async ({ page }) => {
    const away: string[] = [];
    page.on('request', (r) => {
      const host = new URL(r.url()).hostname;
      if (!['localhost', '127.0.0.1'].includes(host) && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) away.push(r.url());
    });
    await page.goto(`${BASE}/simulator/`);
    await sortAll(page);
    await page.locator('[data-show-compare]').click();
    expect(away).toEqual([]);
  });
});

test.describe('Access switch', () => {
  test('no extra tools folds the ceiling paths, and clearing shows them again', async ({ page }) => {
    await page.goto(`${BASE}/`);
    // Calm home (#72): the access switch waits behind "More ways to learn".
    await page.locator('[data-home-more] > summary').click();
    const form = page.locator('form[data-access-switch]');
    await expect(form).toBeVisible();
    await expect(page.locator('[data-access-status]')).toContainText('practise now with no account');
    await expect(form.locator('[data-verdict="practice"]')).toBeVisible();
    const cowork = form.locator('input[name="tier"][value="cowork"]');
    await cowork.check({ force: true });
    await cowork.uncheck({ force: true });
    await expect(page.locator('[data-access-status]')).toContainText('You have Copilot Chat.');
    const folded = page.locator('[data-needs][data-reach="folded"]');
    expect(await folded.count()).toBeGreaterThan(0);
    for (const t of await folded.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.needs))) expect(t).not.toBe('chat');

    const first = folded.first();
    await first.getByRole('button', { name: 'Show it anyway' }).click();
    await expect(page.locator('[data-needs][data-reach="shown"]')).toHaveCount(1);

    expect((await stored(page)).access).toEqual(['chat']);
    await page.locator('[data-access-clear]').click();
    await expect(page.locator('[data-needs][data-reach]')).toHaveCount(0);
    expect((await stored(page)).access).toBeUndefined();
  });
});

test.describe('Prompt library', () => {
  test('your details fill the prompts and the copy button copies them', async ({ page, browserName, context }) => {
    await page.goto(`${BASE}/prompts/`);
    await page.locator('#pr-name').fill('Sam');
    await page.locator('#pr-email').fill('sam@example.com');
    await expect(page.locator('[data-slot="email"]').first()).toHaveText('sam@example.com');
    expect((await stored(page)).you).toMatchObject({ name: 'Sam', email: 'sam@example.com' });

    test.skip(browserName !== 'chromium', 'Clipboard read needs Chromium permissions.');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const card = page.locator('.pr-card:visible').filter({ has: page.locator('[data-slot="email"]') }).first();
    await card.locator('[data-copy]').click();
    await expect(card.locator('[data-copy-status]')).toContainText('Copied');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain('sam@example.com');
    expect(text).not.toContain('you@example.com');

    await page.reload();
    await expect(page.locator('#pr-email')).toHaveValue('sam@example.com');
    await page.locator('[data-you-clear]').click();
    await expect(page.locator('[data-slot="email"]').first()).toHaveText('you@example.com');
  });

  test('a bad address gets a friendly hint', async ({ page }) => {
    await page.goto(`${BASE}/prompts/`);
    await page.locator('#pr-email').fill('sam at example');
    await expect(page.getByText('That does not look like an email address yet.')).toBeVisible();
  });
});

test.describe('Pilot decision card', () => {
  test('decisions count first, and time back only counts when 9 or more are right', async ({ page }) => {
    await page.goto(`${BASE}/pilot-card/`);
    await page.locator('#pc-hand').fill('60');
    await page.locator('#pc-helper').fill('20');
    await page.locator('#pc-week').fill('30');
    await page.locator('#pc-right').fill('8');
    await expect(page.locator('[data-out="saved"]')).toContainText('Does not count');
    await page.locator('#pc-right').fill('10');
    await expect(page.locator('[data-out="saved"]')).toContainText('20 min');
    await page.locator('#pc-helper').fill('70');
    await expect(page.locator('[data-out="saved"]')).toContainText('None');

    await expect(page.locator('[data-out="stamp"]')).toContainText('Practice numbers');
    await page.locator('input[name="real"]').check({ force: true });
    await expect(page.locator('[data-out="stamp"]')).not.toContainText('Practice numbers');
    await page.reload();
    await expect(page.locator('#pc-helper')).toHaveValue('70');
  });

  test('the hand time arrives from the simulator link', async ({ page }) => {
    await page.goto(`${BASE}/pilot-card/?hand=45`);
    await expect(page.locator('#pc-hand')).toHaveValue('45');
  });

  test('print shows only the card', async ({ page }) => {
    await page.goto(`${BASE}/pilot-card/`);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('[data-pilot-card]')).toBeVisible();
    await expect(page.locator('#pc-hand')).toBeHidden();
    await expect(page.locator('[data-print]')).toBeHidden();
  });
});

test.describe('Self-check', () => {
  test('the bad sample names the problem and wins no badge', async ({ page }) => {
    await page.goto(`${BASE}/self-check/`);
    await page.locator('[data-sample="bad"]').click();
    await expect(page.locator('[data-sc-out]')).toHaveAttribute('data-state', 'fix');
    await expect(page.locator('[data-sc-head]')).toHaveText('Nearly there');
    await expect(page.locator('[data-sc-out]')).toContainText(/Row \d+/);
    await page.locator('[data-sample="good"]').click();
    await expect(page.locator('[data-sc-head]')).toContainText('passes');
    await expect(page.locator('[data-sc-next]')).toContainText('That was our sample');
    expect((await stored(page))?.selfCheckAt).toBeUndefined();
  });

  test('your own log passes and wins the Log keeper skill', async ({ page }) => {
    await page.goto(`${BASE}/self-check/`);
    await page.locator('#sc-file').setInputFiles('pack/bright-bikes/triage-log-sample-200.csv');
    await expect(page.locator('[data-sc-head]')).toContainText('passes');
    expect((await stored(page)).selfCheckAt).toBeTruthy();
    await page.goto(`${BASE}/trophies/`);
    await expect(page.locator('li[data-skill="log"]')).toHaveAttribute('data-state', 'earned');
  });

  test('a file that is too big is turned away kindly', async ({ page }) => {
    await page.goto(`${BASE}/self-check/`);
    await page.locator('#sc-file').setInputFiles({ name: 'big.csv', mimeType: 'text/csv', buffer: Buffer.alloc(3 * 1024 * 1024, 'a') });
    await expect(page.locator('[data-sc-head]')).toHaveText('That file is too big');
  });
});

test.describe('Trophy shelf', () => {
  const done = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i + 1), { category: 'Sales', urgency: 'Low', reply: 'draft', done: true }]));
  const progress = {
    v: 1, labs: {}, days: [], name: 'Sam Lee',
    sim: { items: done, elapsedMs: 300000, traps: { 0: 1, 1: 2 }, compared: true },
    pilotAt: '2026-12-10T10:00:00Z',
  };

  test('points, rank and skills come from what you did', async ({ page }) => {
    await seed(page, progress);
    await page.goto(`${BASE}/trophies/`);
    await expect(page.locator('[data-xp]')).toHaveText('180');
    await expect(page.locator('[data-rank]')).toHaveText('Wheel truer');
    await expect(page.locator('li[data-skill="inbox"]')).toHaveAttribute('data-state', 'earned');
    await expect(page.locator('li[data-skill="pilot"]')).toHaveAttribute('data-state', 'earned');
    await expect(page.locator('li[data-skill="log"]')).toHaveAttribute('data-state', 'locked');
    expect((await stored(page)).xp).toBeUndefined();
  });

  test('a planned break is saved and can be ended', async ({ page }) => {
    await seed(page, progress);
    await page.goto(`${BASE}/trophies/`);
    await page.locator('[data-break]').click();
    await expect(page.locator('[data-break-status]')).toContainText('Break saved until');
    expect((await stored(page)).pause).toBeTruthy();
    await page.locator('[data-break-end]').click();
    await expect(page.locator('[data-break-status]')).toContainText('Welcome back');
    expect((await stored(page)).pause).toBeUndefined();
  });

  test('the weekly reminder downloads a calendar file made here', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-ics]').click()]);
    expect(download.suggestedFilename()).toBe('copilot-skills-labs-weekly.ics');
    const ics = readFileSync((await download.path())!, 'utf8');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('RRULE:FREQ=WEEKLY');
  });

  test('the share card is drawn here, with no name unless asked', async ({ page }) => {
    await seed(page, progress);
    await page.goto(`${BASE}/trophies/`);
    await page.locator('[data-share-make]').click();
    const img = page.locator('img[data-share-img]');
    await expect(img).toBeVisible();
    await expect(img).toHaveAttribute('src', /^data:image\/png/);
    await expect(img).not.toHaveAttribute('alt', /Sam/);
    await page.locator('[data-share-name]').check({ force: true });
    await page.locator('[data-share-make]').click();
    await expect(img).toHaveAttribute('alt', /^Share card\. Sam\./);
  });

  test('quiet mode and sound are remembered, and sound is off by default', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    await expect(page.locator('[data-calm="sound"]')).not.toBeChecked();
    await page.locator('[data-calm="quiet"]').check({ force: true });
    await page.reload();
    await expect(page.locator('[data-calm="quiet"]')).toBeChecked();
    expect((await stored(page)).settings.quiet).toBe(true);
  });
});

test('export and import keep the new progress fields', async ({ page }) => {
  const progress = {
    v: 1, labs: {}, days: ['2026-12-10'], access: ['chat', 'studio'],
    sim: { items: { 1: { category: 'Sales', urgency: 'Low', reply: 'draft', done: true } }, elapsedMs: 9000, traps: { 0: 1 } },
    settings: { quiet: true }, selfCheckAt: '2026-12-10T10:00:00Z', pilot: { hand: '60' }, you: { name: 'Sam' },
  };
  await seed(page, progress);
  await page.goto(`${BASE}/trophies/`);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save progress to a file' }).click()]);
  const path = (await download.path())!;
  await page.evaluate((k) => localStorage.removeItem(k), KEY);
  await Promise.all([
    page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
    page.locator('[data-import]').setInputFiles(path),
  ]);
  await page.waitForLoadState('domcontentloaded');
  await expect.poll(() => stored(page)).not.toBeNull();
  const back = await stored(page);
  expect(back).toMatchObject({ access: ['chat', 'studio'], settings: { quiet: true }, selfCheckAt: progress.selfCheckAt, pilot: { hand: '60' }, you: { name: 'Sam' } });
  expect(back.sim.items['1'].done).toBe(true);
});
