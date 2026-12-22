import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { openHomeMore, openPhoneFold, pickTheme } from './helpers';

// Phase 9: Chat-only button, progress at a glance, colleague challenge, glossary pop-ups, "New since you last looked".
const PROGRESS = 'copilot-skills-labs:progress:v1';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SHOTS = 'screenshots/phase9';
const L200 = '/labs/level-200-build-a-helper/';

const passed = { ticks: {}, checks: {}, quiz: { best: 4, last: 4, total: 4, attempts: 1, passed: true, at: '2026-01-05T10:00:00Z' } };
const BUSY = {
  v: 1,
  days: ['2026-01-05', '2026-01-06'],
  labs: { 'level-50-see-it': passed, 'level-100-ask-and-delegate': { ticks: { 'exercise-1': true }, checks: {} } },
  sim: {
    items: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, { done: true }])),
    elapsedMs: 245000,
    finishedAt: '2026-01-05T10:10:00Z',
    compared: true,
    traps: {},
  },
  pilot: { hand: '90', helper: '30', right: '9', week: '40' },
};

const seed = (page: Page, data: unknown) =>
  page.addInitScript(
    ([k, v]) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem(k as string, v as string);
    },
    [PROGRESS, JSON.stringify(data)],
  );
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), PROGRESS);
const shot = async (page: Page, project: string, name: string) => {
  mkdirSync(`${SHOTS}/${project}`, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${project}/${name}.png`, fullPage: true, animations: 'disabled' });
};
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const glancePage = async (page: Page) => {
  await page.goto(`${BASE}/progress/`);
  await expect(page.locator('[data-glance][data-ready="true"]')).toBeVisible();
};
const colleaguePage = async (page: Page) => {
  await page.goto(`${BASE}/colleague/`);
  await expect(page.locator('[data-co-form][data-ready="true"]')).toBeVisible();
};

test.describe('I have Chat only', () => {
  test('one press on a Level 200 lab folds the Studio paths, and a second press brings them back', async ({ page }, info) => {
    await page.goto(`${BASE}${L200}`);
    // Level 200 is a v2 page (#81): on a phone, Before you start sits in the closed Details box (trunk #72).
    await openPhoneFold(page);
    const btn = page.locator('[data-chat-only]');
    await expect(btn).toBeVisible();
    await expect(btn).toHaveAccessibleName('I have Chat only');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-reach="folded"]')).toHaveCount(0);

    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(btn).toHaveAccessibleName('I have Chat only');
    await expect(page.locator('[data-reach="folded"]')).toHaveCount(2);
    await expect(page.locator('[data-chat-only-status]')).toContainText('2 are folded here');
    expect((await stored(page)).access).toEqual(['chat']);
    await shot(page, info.project.name, 'chat-only-lab-200');

    await page.reload();
    await openPhoneFold(page);
    await expect(page.locator('[data-chat-only]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-chat-only]').click();
    await expect(page.locator('[data-chat-only]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-reach="folded"]')).toHaveCount(0);
    expect((await stored(page)).access).toBeUndefined();
  });

  test('works by keyboard alone on the home page, and the full switch agrees', async ({ page }, info) => {
    await page.goto(`${BASE}/`);
    // Calm home (#72): the Chat-only switch waits behind "More ways to learn".
    await openHomeMore(page);
    const quick = page.locator('[data-chat-only]');
    await quick.focus();
    await expect(quick).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(quick).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#access-home [data-access-chat]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#access-home')).toContainText('You have Copilot Chat.');
    await expect(page.locator('#access-home input[type="checkbox"]:checked')).toHaveCount(0);
    await shot(page, info.project.name, 'chat-only-home');

    await page.locator('#access-home [data-access-chat]').focus();
    await page.keyboard.press('Space');
    await expect(quick).toHaveAttribute('aria-pressed', 'false');
    expect((await stored(page))?.access).toBeUndefined();
  });

  test('the labs list has the quick button inside the full switch', async ({ page }) => {
    await page.goto(`${BASE}/labs/`);
    // Navigation round: the access check sits in a fold inside the level list.
    await page.locator('#by-level > summary').click();
    await page.locator('[data-cat-access] > summary').click();
    const quick = page.locator('#access [data-access-chat]');
    await expect(quick).toBeEnabled();
    await quick.click();
    await expect(quick).toHaveAttribute('aria-pressed', 'true');
    expect((await stored(page)).access).toEqual(['chat']);
  });
});

test.describe('Your progress at a glance', () => {
  test('a new learner gets one clear first step', async ({ page }, info) => {
    await glancePage(page);
    await expect(page.locator('[data-glance-nojs]')).toBeHidden();
    await expect(page.locator('[data-next-text]')).toHaveText(/^Start with .+\.$/);
    await expect(page.locator('[data-next-link]')).toHaveAttribute('href', /\/try-one\/$/);
    // S7: Levels 200 and 300 are contract v2 drafts, left off progress until walked (isDraft).
    await expect(page.locator('[data-stat="levels"]')).toHaveText('0 of 4'); // Levels 50 to 300: A3 left draft in waves 13a and 13b, and A0b (Level 200) in wave 13e (#72).
    await expect(page.locator('[data-stat="badges"]')).toHaveText('0');
    await expect(page.locator('[data-stat="saved"]')).toHaveText('Not measured yet');
    // Released labs only: U1 and the two Level 100 labs, the seven retrieval labs (capture waves 1 and 3, #89), the
    // four released Cowork pages (#85) and A2 (autonomous guardrails, every step real since capture wave 6, #72), which
    // come after the core labs and never set the next step (src/lib/glance.mjs).
    // Capture wave 8b released the skills lab (C1), and capture wave 12 released T5 and T6 (every product step a real,
    // outlined pair): 15 + 1 + 2. Capture waves 13a and 13b outlined the last T0 to T4 pictures and replaced A3's
    // drawing, so T0, T1, T2, T3, T4 and A3 left draft too: 18 + 6. Waves 13c to 13g finished A1, A4, F6, F12 and A0b
    // (Level 200): 24 + 5. A0 1.4 reuses the capacity picture, so A0 left draft too: 29 + 1. Off the ladder, the path pages
    // never set the next step either. Drafts stay off this list: the foundation steps.
    await expect(page.locator('[data-labs] li')).toHaveCount(30);
    await shot(page, info.project.name, 'progress-new');
    expect(await stored(page)).toBeNull();
  });

  test('a busy learner sees levels, badges, inbox time and honest time back', async ({ page }, info) => {
    await seed(page, BUSY);
    await glancePage(page);
    // S7: Levels 200 and 300 are contract v2 drafts, left off progress until walked (isDraft).
    await expect(page.locator('[data-stat="levels"]')).toHaveText('0 of 4'); // Levels 50 to 300: A3 left draft in waves 13a and 13b, and A0b (Level 200) in wave 13e (#72).
    await expect(page.locator('[data-stat="badges"]')).toHaveText('2');
    await expect(page.locator('[data-stat="sort"]')).toHaveText('4 min 5 s for 10 emails');
    await expect(page.locator('[data-stat="saved"]')).toHaveText('40 min (practice)');
    await expect(page.locator('[data-saved-note]')).toContainText('practice numbers, not a pilot result');
    // Phase 11b: a quiz pass alone is not a finished lab.
    await expect(page.locator('[data-labs] li[data-state="quiz"]')).toHaveCount(1);
    await expect(page.locator('[data-labs] li[data-state="quiz"]')).toContainText('Quiz passed, exercises not finished.');
    await expect(page.locator('[data-labs] li[data-state="done"]')).toHaveCount(0);
    await expect(page.locator('[data-labs] li[data-state="started"]')).toHaveCount(1);
    // Parity critic row 16 (#72): a path in progress is the next best step, the one the home card continues. Level 50's
    // quiz is passed but its exercises are not ticked, so Use Copilot every day continues at step 2.
    await expect(page.locator('[data-next-text]')).toHaveText('Continue: step 2 of 4, Use Copilot every day.');
    await expect(page.locator('[data-next-link]')).toHaveAttribute('href', /\/labs\/level-50-see-it\/\?journey=use-copilot#exercise-1-title$/);
    await shot(page, info.project.name, 'progress-busy');
  });

  test('Chat only skips the Studio labs in the next step', async ({ page }) => {
    // Every Use path exercise is ticked, so no path is in progress and the ladder's rule decides (parity row 16).
    // The skills lab is left out: it is a step on the Cowork path, and a quiz there would start that path.
    const done = { ...passed, ticks: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`exercise-${i + 1}`, true])) };
    await seed(page, {
      ...BUSY,
      access: ['chat'],
      labs: { 'level-50-see-it': done, 'level-100-ask-and-delegate': done, 'level-100-catch-up-and-follow-up': done },
    });
    await glancePage(page);
    await expect(page.locator('[data-next-link]')).toHaveAttribute('href', /\/simulator\/#traps$/);
    // Capture wave 13e released the Level 200 lab (#72), so it is listed now. On Chat only it says it needs more than
    // you have, and the next step skipped it (above).
    await expect(page.locator('[data-labs] li', { hasText: 'Build the Bright Bikes helper yourself' })).toContainText('Needs more than you said you have.');
    // A Cowork path page has a floor with no Cowork, so it stays open on Chat only.
    await expect(page.locator('[data-labs] li', { hasText: 'Give Cowork standing rules' })).not.toContainText('Needs more than you said you have.');
  });

  test('time back never counts when fewer than 9 of 10 are right', async ({ page }) => {
    await seed(page, { ...BUSY, pilot: { ...BUSY.pilot, right: '7' } });
    await glancePage(page);
    await expect(page.locator('[data-stat="saved"]')).toHaveText('Does not count');
  });
});

test.describe('Try it with a colleague', () => {
  test('builds the card from results, uses typed names, and never saves them', async ({ page }, info) => {
    await seed(page, BUSY);
    await colleaguePage(page);
    await expect(page.locator('[data-co-lines]')).toContainText('I sorted 10 practice emails by hand in 4 min 5 s');
    await expect(page.locator('[data-co-target]')).toHaveText('To beat: 4 min 5 s');
    await page.locator('#co-me').fill('Sam');
    await page.locator('#co-them').fill('Alex');
    await expect(page.locator('[data-co-title]')).toHaveText('Alex, can you beat me?');
    await expect(page.locator('[data-co-from]')).toHaveText('From Sam');
    await shot(page, info.project.name, 'colleague-screen');

    const all = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
    expect(all).not.toContain('Sam');
    expect(all).not.toContain('Alex');

    await page.reload();
    await expect(page.locator('#co-me')).toHaveValue('');
  });

  test('print shows only the card', async ({ page }, info) => {
    await seed(page, BUSY);
    await colleaguePage(page);
    await page.evaluate(() => (window.print = () => undefined));
    await page.locator('[data-co-print]').click();
    await expect(page.locator('[data-co-status]')).toHaveText('Opening the print box.');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('[data-co-card]')).toBeVisible();
    await expect(page.locator('[data-co-form]')).toBeHidden();
    await expect(page.locator('header').first()).toBeHidden();
    await shot(page, info.project.name, 'colleague-print');
  });

  test('with no results the card says so and invents nothing', async ({ page }) => {
    await colleaguePage(page);
    await expect(page.locator('[data-co-lines]')).toContainText('I have not timed the practice inbox yet.');
    await expect(page.locator('[data-co-target]')).toHaveText('');
  });
});

test.describe('Glossary pop-ups in lab steps', () => {
  test('a hard word opens a plain meaning by keyboard and closes with Escape', async ({ page }, info) => {
    await page.goto(`${BASE}${L200}`);
    const term = page.locator('.bb-step-text .bb-term').first();
    await expect(term).toHaveAccessibleName(/, what it means$/);
    await term.focus();
    await page.keyboard.press('Enter');
    const pop = page.locator('.bb-term-pop:popover-open');
    await expect(pop).toHaveCount(1);
    await expect(pop).toContainText('All the words');
    await shot(page, info.project.name, 'glossary-pop');
    await page.keyboard.press('Escape');
    await expect(page.locator('.bb-term-pop:popover-open')).toHaveCount(0);
  });

  test('file names and helper names are never marked', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-100-ask-and-delegate/`);
    await expect(page.locator('.bb-step-text', { hasText: 'triage-log.csv' }).first().locator('.bb-term')).toHaveCount(0);
    await page.goto(`${BASE}${L200}`);
    for (const t of await page.locator('.bb-term').allInnerTexts()) expect(t).not.toMatch(/^Triage$/);
  });

  test('works without JavaScript, because it is a native popover', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`${BASE}${L200}`);
    await page.locator('.bb-term').first().click();
    await expect(page.locator('.bb-term-pop:popover-open')).toHaveCount(1);
    await ctx.close();
  });
});

test.describe('New since you last looked', () => {
  test('a first visit does not see it', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.locator('[data-news]')).toBeHidden();
  });

  test('a returning learner sees it once, and Got it remembers', async ({ page }, info) => {
    await seed(page, BUSY);
    await page.goto(`${BASE}/`);
    const news = page.locator('[data-news]');
    await expect(news).toBeVisible();
    await expect(news.locator('li')).not.toHaveCount(0);
    await shot(page, info.project.name, 'news-home');
    await news.getByRole('button', { name: 'Got it' }).click();
    await expect(news).toBeHidden();
    await expect(page.locator('main')).toBeFocused();
    expect((await stored(page)).changesSeen).toBe(await news.getAttribute('data-news'));
    await page.goto(`${BASE}/progress/`);
    await expect(page.locator('[data-news]')).toBeHidden();
  });
});

test.describe('Phase 9 quality bars', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`axe finds no problems in ${theme} mode`, async ({ page }) => {
      await seed(page, BUSY);
      for (const path of ['/', '/progress/', '/colleague/', L200, '/privacy/']) {
        await page.goto(`${BASE}${path}`);
        await pickTheme(page, theme);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        if (path === L200) {
          await openPhoneFold(page);
          await page.locator('[data-chat-only]').click();
          await page.locator('.bb-term').first().click();
        }
        const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(r.violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
        if (path === L200) await page.keyboard.press('Escape');
      }
    });
  }

  for (const path of ['/', '/progress/', '/colleague/', L200]) {
    test(`200 percent zoom keeps ${path} on screen`, async ({ page }, info) => {
      await seed(page, BUSY);
      await page.setViewportSize({ width: 640, height: 450 });
      await page.goto(`${BASE}${path}`);
      expect(await noOverflow(page)).toBeLessThanOrEqual(0);
      if (path !== '/' && path !== L200) await shot(page, info.project.name, `zoom-200-${path.replaceAll('/', '')}`);
    });
  }

  test('no network requests while using the new features', async ({ page }) => {
    await seed(page, BUSY);
    const seen: string[] = [];
    const watch = async (path: string, act: () => Promise<void>) => {
      await page.goto(`${BASE}${path}`);
      await page.waitForLoadState('networkidle');
      seen.length = 0;
      // Lazy pictures and link prefetch from this site are fine. Sending data or calling another site is not.
      const origin = new URL(page.url()).origin;
      page.on('request', (r) => {
        const sends = ['fetch', 'xhr', 'websocket', 'eventsource', 'ping'].includes(r.resourceType()) || r.method() !== 'GET';
        if (sends || new URL(r.url()).origin !== origin) seen.push(`${r.method()} ${r.resourceType()} ${r.url()}`);
      });
      await act();
      await page.waitForTimeout(400);
      page.removeAllListeners('request');
      expect(seen, `${path} must not call the network`).toEqual([]);
    };
    await watch(L200, async () => {
      await openPhoneFold(page);
      await page.locator('[data-chat-only]').click();
      await page.locator('.bb-term').first().click();
    });
    await watch('/progress/', async () => {
      await expect(page.locator('[data-glance]')).toBeVisible();
    });
    await watch('/colleague/', async () => {
      await page.evaluate(() => (window.print = () => undefined));
      await page.locator('#co-me').fill('Sam');
      await page.locator('[data-co-print]').click();
    });
    await watch('/', async () => {
      await page.locator('[data-news-ok]').click();
    });
  });

  test('without JavaScript the new pages explain themselves', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/progress/`);
    await expect(page.locator('[data-glance-nojs]')).toBeVisible();
    await page.goto(`${BASE}/colleague/`);
    await expect(page.locator('[data-co-nojs]')).toBeVisible();
    await expect(page.locator('[data-co-card]')).toBeVisible();
    await page.goto(`${BASE}${L200}`);
    await expect(page.locator('[data-chat-only-box]')).toBeHidden();
    await expect(page.locator('.bb-access-link')).toBeVisible();
    await ctx.close();
  });

  test('the privacy page lists every storage name the site uses', async ({ page }) => {
    await page.goto(`${BASE}/privacy/`);
    const text = (await page.locator('main').textContent()) ?? '';
    for (const key of [
      'copilot-skills-labs:progress:v1',
      'copilot-skills-labs:coach:v1',
      'copilot-skills-labs:briefing:v1',
      'copilot-skills-labs:skill-starter:v1',
      'copilot-skills-labs:reading:v1',
      'csl.feedback.v1',
      'starlight-theme',
      'bb-fk-',
      'copilot-skills-labs:byo:v1',
      'copilot-skills-labs:coach:incoming',
    ]) {
      expect(text, key).toContain(key);
    }
    expect(text).toContain('They are never saved');
    expect(text).toContain('New since you last looked');
  });

  test('every storage name a real walk sets is on the privacy page', async ({ page }) => {
    for (const path of ['/', '/labs/level-200-build-a-helper/', '/progress/', '/colleague/']) await page.goto(`${BASE}${path}`);
    await page
      .waitForFunction(async () => (await caches.keys()).length > 0, null, { timeout: 15_000 })
      .catch(() => undefined);
    const used = await page.evaluate(async () => ({
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
      caches: await caches.keys(),
    }));
    await page.goto(`${BASE}/privacy/`);
    const text = (await page.locator('main').textContent()) ?? '';
    for (const key of [...used.local, ...used.session]) expect(text, key).toContain(key);
    for (const name of used.caches) {
      const kind = /^bb-labs:.+:(shell|runtime):[^:]+$/.exec(name)?.[1];
      expect(kind, `cache ${name} matches the named pattern`).toBeTruthy();
      expect(text).toContain(`:${kind}:`);
    }
    expect(text).toContain('bb-labs:');
    expect(text).toContain('sl-sidebar-state');
  });
});
