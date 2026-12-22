import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { pickTheme } from './helpers';
import { GROUPS, JOURNEYS, NEED_ROWS, STAGES } from '../src/data/journeys.ts';
import { GOAL_TO_JOURNEY, PICK_WORDS, formatMinutes, pickJourney, viewJourney, withJourney } from '../src/lib/journeys.ts';
import { labsFromFiles } from '../scripts/audit/journeys.mjs';

// Phase 16: the journey-first front door, aligned with the blueprint (site-ia S1 to S10, E2 to E5, E10).
// One title, one sentence, "Which path do you want to learn?", six cards in two groups with one button each,
// path pages, a 3-question picker that works without JavaScript, and the journey bar with ?journey=.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PROGRESS = 'copilot-skills-labs:progress:v1';
const JOURNEY_KEY = 'copilot-skills-labs:journey:v1';
const SHOTS = 'screenshots/phase16';
const labs = labsFromFiles();
const views = JOURNEYS.map((j) => viewJourney(j, labs));
const view = (id: string) => views.find((v) => v.journey.id === id)!;
const title = (id: string) => view(id).journey.title;
const ticks = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`exercise-${i + 1}`, true]));
const FRAMEWORK_KEYS = ['sl-sidebar-state', 'starlight-theme'];
const storageKeys = (page: Page) => page.evaluate((skip) => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((k) => !skip.includes(k)).sort(), FRAMEWORK_KEYS);
const shot = async (page: Page, project: string, name: string) => {
  mkdirSync(`${SHOTS}/${project}`, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${project}/${name}.png`, fullPage: true, animations: 'disabled' });
};
const axe = async (page: Page) => {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
};
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const bar = (page: Page, where: 'top' | 'end' = 'top') => page.locator(`[data-journey-place="${where}"]:visible`);
const where = (page: Page) => bar(page).locator('[data-journey-where]');

test.describe('Home: one title, one sentence, one question, six paths', () => {
  test('product signs lead each path, including on the short phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`${BASE}/`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('[data-journey-card] .bb-platform')).toHaveText([
      'Copilot Chat', 'Agent Builder', 'Copilot Cowork', 'Copilot Studio', 'Copilot Studio', 'Power Platform',
    ]);
    const start = page.locator('[data-journey-start]').first();
    await expect(start).toContainText('Try one email');
    await expect(start).toBeInViewport({ ratio: 1 });
    const box = (await start.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(740 - 32);
    const modules = page.getByRole('banner').getByRole('link', { name: 'Modules by platform' });
    await expect(modules).toBeInViewport({ ratio: 1 });
    await expect(modules).toHaveAttribute('href', `${BASE}/labs/#modules`);
    await modules.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('banner').getByRole('link', { name: 'Labs', exact: true })).toBeFocused();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  test('a returning learner can open progress without losing the saved path action', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.locator('[data-home-progress]')).toBeHidden();
    await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({
      v: 1, days: [], labs: { 'level-50-see-it': { ticks: { 'exercise-1': true }, checks: {} } },
    })), PROGRESS);
    await page.reload();
    const start = page.locator('[data-journey-start]').first();
    await expect(start).toContainText('Continue: step 2');
    await expect(start.locator('.jr-try')).toBeHidden();
    await expect(page.locator('[data-journey-stage="use"]')).toBeHidden();
    await page.locator('[data-home-progress]').click();
    await expect(page).toHaveURL(`${BASE}/progress/`);
  });

  test('the first screen says what the site is and who it is for, then asks which path', async ({ page }, info) => {
    await page.goto(`${BASE}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('DoLab');
    await expect(page.locator('[data-front-lead]')).toHaveText('Learn Copilot by doing. Hands-on labs that show anyone at work what Microsoft Copilot is and what Copilot Studio can build.');
    // Critic fix 5: the first card is the no-sign-in door, so there is no second "New here?" link. Fix 6: one line on
    // Agent Builder or Copilot Studio.
    await expect(page.locator('[data-try-link]')).toHaveCount(0);
    await expect(page.locator('[data-front-agent]')).toContainText('Agent Builder');
    await expect(page.locator('[data-front-agent]')).toContainText('Copilot Studio');
    await expect(page.locator('#journeys-title')).toHaveText('Which path do you want to learn?');
    await expect(page.locator('[data-journey-group] > .jr-group-head :is(h2, h3)')).toHaveText(GROUPS.map((g) => g.heading));
    expect(await page.locator('[data-journey-card]').evaluateAll((c) => c.map((x) => x.getAttribute('data-journey-card')))).toEqual(JOURNEYS.map((j) => j.id));
    for (const g of GROUPS) await expect(page.locator(`[data-journey-group="${g.id}"] [data-journey-card]`)).toHaveCount(3);
    // Parity critic row 16: the picker can ask a fourth question (the autonomous goal), so the link says so.
    await expect(page.locator('[data-picker-link]')).toHaveText('Not sure? Answer 3 or 4 questions.');
    // The question, the picker link and the catalogue, then the cards. The picker link sits on the first screen
    // (front-door tester item 6). Critic fix 6's agent line sits between the two rows, where that choice is made, so
    // the first card's start fits a phone's first screen (owner decision, navigation round, 21 Dec 2026).
    const order = await page.evaluate(() => ['#journeys-title', '[data-picker-link]', '[data-journey-group="microsoft-365"]', '[data-front-agent]', '[data-journey-group="power-platform"]'].map((s) => document.querySelector(s)!.getBoundingClientRect().top));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    await expect(page.locator('header').getByRole('link', { name: 'Labs', exact: true })).toHaveAttribute('href', `${BASE}/labs/`);
    await expect(page.locator('[data-front-trust]')).toHaveText('No sign-in to start. Nothing you type is sent. Every email is made up.');
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await shot(page, info.project.name, 'home');
  });

  test('on a laptop the title, sentence, question and both rows of cards share the first screen', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a laptop screen');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE}/`);
    for (const s of ['h1', '[data-front-lead]', '[data-front-agent]', '#journeys-title']) await expect(page.locator(s)).toBeInViewport();
    // The whole first row, buttons included, and the start of the second row (site-ia S1 and E2).
    for (const id of ['use-copilot', 'retrieval-agent', 'cowork-skills']) await expect(page.locator(`[data-journey-card="${id}"] .bb-button`)).toBeInViewport({ ratio: 1 });
    await expect(page.locator('[data-journey-group="power-platform"] .jr-group-head')).toBeInViewport({ ratio: 1 });
    for (const id of ['task-agent', 'autonomous-agent', 'architect-tour']) await expect(page.locator(`[data-journey-card="${id}"] .jr-card-title`)).toBeInViewport();
    // Nothing else competes above the fold: no practice shelf, no level ladder, no access check.
    for (const s of ['[data-practice-shelf]', '[data-thread]', '#access-home']) await expect(page.locator(s)).not.toBeInViewport();
  });

  test('nothing jumps when the web fonts arrive: the title fits one line on phones with and without them', async ({ browser }) => {
    // A site-wide #_top rule once outranked the home title size, so the title wrapped only after its font loaded.
    for (const [width, height] of [[412, 823], [390, 844], [360, 780], [1366, 768]]) {
      const tops: number[] = [];
      for (const fonts of [false, true]) {
        const ctx = await browser.newContext({ viewport: { width, height } });
        const page = await ctx.newPage();
        if (!fonts) await page.route('**/*.woff2', (r) => r.abort());
        await page.goto(`${BASE}/`);
        await page.evaluate(() => document.fonts.ready);
        tops.push(await page.locator('[data-journey-card]').first().evaluate((c) => c.getBoundingClientRect().top));
        if (width < 500) expect((await page.locator('.bb-front h1').boundingBox())!.height, `${width}px`).toBeLessThan(40);
        await ctx.close();
      }
      expect(Math.abs(tops[0] - tops[1]), `${width}px`).toBeLessThanOrEqual(2);
    }
  });

  // Critic fixes 5 and 10: a calm card has its name, two lines, one access chip and one button. Only the first path keeps
  // a label ("Start here"), and a path with nothing ready says "Coming soon" there. Parity critic row 2 (#72): one quiet
  // line under the lines gives the time, level and steps a person chooses by; it is text, not a link or a chip.
  test('every card shows the same few facts in the same order, and exactly one button', async ({ page }) => {
    await page.goto(`${BASE}/`);
    for (const v of views) {
      const card = page.locator(`[data-journey-card="${v.journey.id}"]`);
      const facts = await card.evaluate((c) => [...c.children].map((x) => x.className.split(' ')[0]).filter((x) => x !== 'jr-card-status'));
      const label = v.journey.stage === 'use' || !v.start;
      expect(facts, v.journey.id).toEqual([...(label ? ['jr-card-stage'] : []), 'jr-card-head', 'jr-card-lines', ...(v.start ? ['jr-card-meta'] : []), 'jr-card-access', 'jr-card-action']);
      if (v.journey.stage === 'use') await expect(card.locator('.jr-card-stage')).toHaveText(STAGES.use);
      else if (!v.start) await expect(card.locator('.jr-card-stage')).toHaveText('Coming soon');
      await expect(card.locator('.jr-card-title')).toHaveText(v.journey.title);
      await expect(card.locator('.jr-card-lines')).toHaveText(`${v.journey.lines[0]} ${v.journey.lines[1]}`);
      await expect(card.locator('.jr-meta, [data-journey-time], [data-journey-steps]')).toHaveCount(0);
      await expect(card.locator('[data-access-chip]')).toHaveText(v.journey.accessChip);
      await expect(card.locator('a')).toHaveCount(1);
      await expect(card.locator('.bb-button.primary')).toHaveCount(1);
      if (v.start) {
        await expect(card.locator('[data-journey-start]')).toHaveAttribute('href', `${BASE}${withJourney(v.start.href, v.journey.id)}`);
        await expect(card.locator('[data-journey-label]')).toHaveText('Start path');
      } else {
        // Nothing ready: an honest "See the path", never a start button that leads nowhere, and nothing counted.
        await expect(card.locator('[data-journey-start]')).toHaveCount(0);
        await expect(card.locator('[data-journey-plan]')).toHaveAttribute('href', `${BASE}/journeys/${v.journey.id}/`);
        await expect(card.locator('[data-journey-plan]')).toContainText('See the path');
        await expect(card).toContainText('Coming soon');
      }
    }
  });

  test('the first card starts the no-sign-in email in one click, inside its path', async ({ page }, info) => {
    await page.goto(`${BASE}/`);
    const first = page.locator('[data-journey-start]').first();
    await expect(first).toHaveAttribute('href', `${BASE}/try-one/?journey=use-copilot`);
    // A laptop shows the button on the first screen. A phone shows the same first step as the small link above the cards,
    // and each card with its button fits on one phone screen (site-ia S9).
    if (info.project.name === 'desktop') await expect(first).toBeInViewport();
    else {
      // Critic fix 5: no separate first-win link; the first card is the door, and every card fits one phone screen.
      for (const card of await page.locator('[data-journey-card]').all()) expect((await card.boundingBox())!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    }
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/try-one/\\?journey=use-copilot$`));
    await expect(where(page)).toHaveText('Step 1 of 4: Try one email');
  });

  for (const [w, h] of [[390, 844], [360, 800], [360, 740], [1366, 768], [1280, 720]] as const) {
    test(`${w} x ${h}: one no-sign-in start, the catalogue and Labs are on the first screen`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'This test sets its own screen size.');
      // Owner decision (navigation round, 21 Dec 2026): a fresh visitor sees one clear start with no sign-in, whole,
      // without scrolling, on a small phone and a short laptop. It is still the first card's one button (critic fix 5).
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`${BASE}/`);
      const start = page.locator('[data-journey-card="use-copilot"] [data-journey-start]');
      await expect(start).toHaveAttribute('href', `${BASE}/try-one/?journey=use-copilot`);
      await expect(start).toBeInViewport({ ratio: 1 });
      // Whole without shrinking: the button and the picker link keep full-size tap targets (navigation round, 360 x 740).
      expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (w < 640) expect((await page.locator('.bb-journeys-pick [data-picker-link]').boundingBox())!.height).toBeGreaterThanOrEqual(43);
      await expect(page.locator('[data-journey-card="use-copilot"] [data-access-chip]')).toContainText('No sign-in');
      await expect(page.locator('[data-journey-start]').first()).toHaveAttribute('href', `${BASE}/try-one/?journey=use-copilot`);
      // The catalogue is the header's first place, on every screen.
      await expect(page.locator('header').getByRole('link', { name: 'Labs', exact: true })).toBeInViewport({ ratio: 1 });
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }

  test('the old story hero, level bar and second hero button are gone from the first screen', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.locator('.bb-hero, .bb-hero-actions')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).not.toContainText('Priya');
    await expect(page.getByRole('navigation', { name: 'Levels' })).toHaveCount(0);
    await expect(page.locator('header').getByRole('link', { name: 'Start here' })).toHaveCount(0);
    await expect(page.locator('header').getByRole('link', { name: 'Report a problem' })).toHaveCount(0);
    await expect(page.locator('.bb-footer').getByRole('link', { name: 'Report a problem' })).toBeAttached();
  });

  test('the header has five places, search and the theme, on every page and screen size', async ({ page }) => {
    for (const path of ['/', '/journeys/', '/labs/level-50-see-it/', '/practice/', '/tools/']) {
      await page.goto(`${BASE}${path}`);
      const nav = page.locator('header').getByRole('navigation', { name: 'Main' });
      // Labs joined as the first place: the one catalogue, mini labs first (owner request, navigation round).
      await expect(nav.getByRole('link')).toHaveText(['Labs', 'Paths', 'Practice', 'Tools', 'Facilitators']);
      for (const link of await nav.getByRole('link').all()) await expect(link).toBeVisible();
      await expect(page.locator('header site-search')).toBeVisible();
      expect(await overflow(page), path).toBeLessThanOrEqual(0);
    }
    await page.goto(`${BASE}/journeys/use-copilot/`);
    await expect(page.locator('header').getByRole('link', { name: 'Paths' })).toHaveAttribute('aria-current', 'true');
    await page.goto(`${BASE}/tools/`);
    await expect(page.locator('header').getByRole('link', { name: 'Tools' })).toHaveAttribute('aria-current', 'page');
  });

  test('below the fold: the practice shelf, the solution card, then the older sections', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.locator('[data-practice-shelf] [data-practice-card]')).toHaveCount(4);
    await expect(page.locator('[data-solution-card]')).toContainText('Do I need a solution?');
    await expect(page.locator('#access-home')).toBeAttached();
    await expect(page.locator('[data-thread]')).toContainText('One person, four calls.');
    const order = await page.evaluate(() => ['[data-home-journeys]', '[data-practice-shelf]', '[data-solution-card]', '#access-home', '[data-thread]']
      .map((s) => document.querySelector(s)!.getBoundingClientRect().top + scrollY));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});

test.describe('Not sure? Answer 3 questions', () => {
  // One question at a time. Each answer is a radio button; "Next" moves on. Nothing is submitted or sent.
  const answer = async (page: Page, answers: [string, string][]) => {
    for (const [name, value] of answers) {
      await page.locator(`input[name="pick-${name}"][value="${value}"]`).check();
      await page.locator('[data-pick-next]').click();
    }
  };
  const full = (goal: string, opens = 'studio', who = 'team', built = 'yes'): [string, string][] =>
    [['goal', goal], ['opens', opens], ['who', who], ...(goal === 'auto' ? [['built', built] as [string, string]] : [])];

  test('the home links to it, it asks one question at a time, and it sends and stores nothing', async ({ page }, info) => {
    const outside: string[] = [];
    page.on('request', (r) => outside.push(r.url()));
    await page.goto(`${BASE}/`);
    const before = await storageKeys(page);
    await page.locator('[data-picker-link]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/journeys/pick/$`));
    await expect(page.locator('main form')).toHaveCount(0);
    await expect(page.locator('[data-pick-static]')).toBeHidden();
    await expect(page.locator('[data-question]:visible')).toHaveCount(1);
    await expect(page.locator('[data-pick-count]')).toHaveText('Question 1 of 3');
    await axe(page);
    await answer(page, [['goal', 'own-work']]);
    await expect(page.locator('[data-pick-count]')).toHaveText('Question 2 of 3');
    await expect(page.locator('[data-question="opens"]')).toBeVisible();
    await expect(page.locator('[data-pick-back]')).toBeVisible();
    await answer(page, [['opens', 'none'], ['who', 'me']]);
    const result = page.locator('[data-pick-result]');
    await expect(result).toBeVisible();
    await expect(result).toBeFocused();
    // The answers ride in the address hash, so Back brings the verdict back (front-door tester item 5). A hash never
    // leaves the browser: the page address the server sees is still /journeys/pick/, with no query string.
    await expect(page).toHaveURL(new RegExp(`${BASE}/journeys/pick/(#goal=[a-z-]+&opens=[a-z-]+&who=[a-z-]+)?$`));
    await expect(result.locator('[data-pick-title]')).toHaveText('Use Copilot every day');
    await expect(result.locator('[data-pick-first]')).toHaveText('Try one email');
    await expect(result.locator('[data-pick-time]')).toHaveText(formatMinutes(view('use-copilot').minutes));
    await expect(result.locator('[data-pick-start]')).toHaveText('Start: Try one email');
    await expect(result.locator('[data-pick-start]')).toHaveAttribute('href', `${BASE}/try-one/?journey=use-copilot`);
    await expect(result.locator('table[data-needs-for]:visible')).toHaveCount(1);
    await expect(result.locator('table[data-needs-for="use-copilot"] tbody tr')).toHaveCount(NEED_ROWS.length);
    await expect(result.locator('[data-pick-ask]')).toBeVisible();
    await expect(result.locator('[data-pick-ask-list] li')).toHaveText(['Copilot Chat. A work or school account that can open Copilot Chat. Eligible accounts need no Copilot licence.']);
    expect(await storageKeys(page)).toEqual(before);
    const origin = new URL(page.url()).origin;
    expect(outside.filter((u) => !u.startsWith(origin) && !u.startsWith('data:'))).toEqual([]);
    await axe(page);
    await shot(page, info.project.name, 'picker');
  });

  test('every first answer leads to its path, with the seven-row table for that path', async ({ page }) => {
    await page.goto(`${BASE}/journeys/pick/`);
    for (const [goal, { journey }] of Object.entries(GOAL_TO_JOURNEY)) {
      await answer(page, full(goal));
      await expect(page.locator('[data-pick-title]'), goal).toHaveText(title(journey));
      await expect(page.locator(`table[data-needs-for="${journey}"]`)).toBeVisible();
      await expect(page.locator('table[data-needs-for]:visible')).toHaveCount(1);
      const v = view(journey);
      await expect(page.locator('[data-pick-time]')).toHaveText(v.start ? formatMinutes(v.minutes) : 'Coming soon');
      await page.locator('[data-pick-again]').click();
      // Your answers stay, so "starts by itself" still counts its fourth question.
      await expect(page.locator('[data-pick-count]')).toHaveText(`Question 1 of ${goal === 'auto' ? 4 : 3}`);
      await expect(page.locator(`input[name="pick-goal"][value="${goal}"]`)).toBeChecked();
    }
  });

  test('"starts by itself" asks a fourth question, and "No" sends you to the task path first', async ({ page }) => {
    await page.goto(`${BASE}/journeys/pick/`);
    await answer(page, [['goal', 'auto']]);
    await expect(page.locator('[data-pick-count]')).toHaveText('Question 2 of 4');
    await answer(page, [['opens', 'studio'], ['who', 'team']]);
    await expect(page.locator('[data-question="built"]')).toBeVisible();
    await expect(page.locator('[data-pick-count]')).toHaveText('Question 4 of 4');
    await answer(page, [['built', 'no']]);
    await expect(page.locator('[data-pick-title]')).toHaveText(title('task-agent'));
    await expect(page.locator('[data-pick-reason]')).toHaveText(PICK_WORDS.buildFirst);
    // T0 is built (#76), so the task path starts at its setup mission today, not at the long Level 200 lab.
    await expect(page.locator('[data-pick-first]')).toHaveText(view('task-agent').journey.steps[0].title);
    await expect(page.locator('[data-pick-start]')).toHaveText(`Start: ${view('task-agent').journey.steps[0].title}`);
    await expect(page.locator('[data-pick-start]')).toHaveAttribute('href', `${BASE}/labs/studio-setup-mission/?journey=task-agent`);
    await page.locator('[data-pick-again]').click();
    await answer(page, full('auto', 'studio', 'team', 'yes'));
    await expect(page.locator('[data-pick-title]')).toHaveText(title('autonomous-agent'));
  });

  test('the verdict follows what you can open: practice first, the Agent Builder check, Cowork billing', async ({ page }) => {
    await page.goto(`${BASE}/journeys/pick/`);
    await answer(page, full('answers', 'chat', 'many'));
    // R0 is built (S4 retrieval pilot), so step 1 is a real start, not coming soon.
    await expect(page.locator('[data-pick-first]')).toHaveText('What you need, and what a retrieval agent is');
    await expect(page.locator('[data-pick-notes]')).toContainText(PICK_WORDS.agentBuilder);
    await expect(page.locator('[data-pick-notes]')).toContainText(PICK_WORDS.many);
    await expect(page.locator('[data-pick-start]')).toHaveText('Start: What you need, and what a retrieval agent is');
    await expect(page.locator('[data-pick-start]')).toHaveAttribute('href', `${BASE}/labs/agent-builder-check/?journey=retrieval-agent`);
    await page.locator('[data-pick-again]').click();
    await answer(page, full('repeat', 'm365'));
    await expect(page.locator('[data-pick-notes]')).toContainText(PICK_WORDS.billing);
    // C0 is built (#85), so Cowork starts at its access check.
    await expect(page.locator('[data-pick-start]')).toHaveAttribute('href', `${BASE}/labs/cowork-check/?journey=cowork-skills`);
    await page.locator('[data-pick-again]').click();
    await answer(page, full('tasks', 'm365', 'me'));
    await expect(page.locator('[data-pick-title]')).toHaveText(title('cowork-skills'));
    await expect(page.locator('[data-pick-reason]')).toHaveText(PICK_WORDS.justMe);
    await page.locator('[data-pick-again]').click();
    await answer(page, full('tasks', 'none'));
    await expect(page.locator('[data-pick-notes]')).toContainText(PICK_WORDS.practice);
    await expect(page.locator('[data-pick-ask-list] li')).toHaveCount(2);
    await expect(page.locator('[data-pick-start]')).toHaveText("Practise first: Borrow the approver's chair");
  });

  test('a missing answer is asked for, not guessed, and Back keeps your answers', async ({ page }) => {
    await page.goto(`${BASE}/journeys/pick/`);
    await page.locator('[data-pick-next]').click();
    await expect(page.locator('[data-pick-say]')).toHaveText('Pick one answer, then choose Next.');
    await expect(page.locator('[data-pick-result]')).toBeHidden();
    await expect(page.locator('input[name="pick-goal"]').first()).toBeFocused();
    await answer(page, [['goal', 'repeat']]);
    await page.locator('[data-pick-back]').click();
    await expect(page.locator('[data-pick-count]')).toHaveText('Question 1 of 3');
    await expect(page.locator('input[name="pick-goal"][value="repeat"]')).toBeChecked();
    await expect(page.locator('input[name="pick-goal"][value="repeat"]')).toBeFocused();
  });

  test('without JavaScript a plain decision table still picks a path', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/journeys/pick/`);
    await expect(page.locator('[data-picker]')).toBeHidden();
    await expect(page.locator('[data-pick-result]')).toBeHidden();
    await expect(page.locator('main form')).toHaveCount(0);
    await expect(page.locator('[data-pick-static] tr[data-goal]')).toHaveCount(6);
    for (const [goal, { journey }] of Object.entries(GOAL_TO_JOURNEY)) {
      await expect(page.locator(`tr[data-goal="${goal}"] td > a`)).toHaveAttribute('href', `${BASE}/journeys/${journey}/`);
    }
    await expect(page.locator('tr[data-goal="own-work"]')).toContainText('Try first: Try one email');
    // The table says what the verdict says to someone who cannot open anything yet, in the card's own access words.
    for (const [goal, { journey }] of Object.entries(GOAL_TO_JOURNEY)) {
      const row = page.locator(`tr[data-goal="${goal}"]`);
      await expect(row.locator('[data-pick-chip]')).toHaveText(`${view(journey).journey.accessChip}.`);
      const now = pickJourney({ goal: goal as never, opens: 'none', who: 'team', built: 'yes' }, JOURNEYS)!.now!;
      await expect(row.locator('[data-pick-try] a')).toHaveText(now.title);
      await expect(row.locator('[data-pick-try] a')).toHaveAttribute('href', new RegExp(`^${BASE}${now.href.replace(/[.?]/g, '\\$&')}(\\?journey=${journey})?$`));
    }
    await expect(page.locator('[data-pick-table-notes]')).toContainText(PICK_WORDS.billing);
    await expect(page.locator('[data-pick-table-notes]')).toContainText('step 1 checks if you can open Agent Builder');
    await ctx.close();
  });

  test('the decision table passes axe in light and dark', async ({ page }) => {
    await page.goto(`${BASE}/journeys/pick/`);
    // axe needs JavaScript, so show the table the way a browser without JavaScript does.
    await page.evaluate(() => {
      delete document.documentElement.dataset.pickJs;
      document.querySelector<HTMLElement>('[data-pick-static]')!.hidden = false;
      document.querySelector<HTMLElement>('[data-picker]')!.hidden = true;
    });
    await expect(page.locator('[data-pick-static] tr[data-goal]').first()).toBeVisible();
    await pickTheme(page, 'light');
    await axe(page);
    await pickTheme(page, 'dark');
    await axe(page);
  });
});

test.describe('Path pages', () => {
  for (const v of views) {
    test(`${v.journey.id}: breadcrumb, what you need, every step in order, can't open it yet, where it leads`, async ({ page }, info) => {
      await page.goto(`${BASE}/journeys/${v.journey.id}/`);
      await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).locator('li')).toHaveText(['Home', 'Paths', v.journey.title]);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(v.journey.title);
      // The same access words as the card (rubric row 16: one source, no mismatch).
      await expect(page.locator('.jr-meta [data-access-chip]')).toHaveText(v.journey.accessChip);
      if (v.journey.stage === 'foundations') {
        // Critic fix 8 (#72): a reading path shows one line, not a parts table that says "Optional".
        await expect(page.locator('[data-need-row]')).toHaveCount(0);
        await expect(page.locator('[data-read-only]')).toContainText('You can read every step with no account.');
      } else {
        await expect(page.locator('[data-need-row]')).toHaveCount(7);
        for (const [row, need] of Object.entries(v.journey.needs)) await expect(page.locator(`[data-need-row="${row}"]`)).toHaveAttribute('data-need', need);
      }
      if (v.journey.group === 'microsoft-365') {
        // Retrieval and Cowork never need Power Platform parts, and the page says so (the owner's correction).
        for (const part of ['an environment', 'a solution', 'a publisher', 'a connection reference', 'an environment variable']) await expect(page.locator('[data-not-needed]')).toContainText(part);
      }
      const rows = page.locator('.jr-steps [data-step]');
      expect(await rows.evaluateAll((r) => r.map((x) => x.getAttribute('data-step')))).toEqual(v.journey.steps.map((s) => s.id));
      for (const s of v.items) {
        const row = page.locator(`[data-step="${s.id}"]`);
        if (s.n === null) {
          await expect(row.locator('.jr-step-title a')).toHaveCount(0);
          await expect(row).toContainText('Coming soon');
          await expect(row).toContainText(s.soon!);
        } else {
          await expect(row.locator('.jr-step-title a')).toHaveAttribute('href', `${BASE}${withJourney(s.href, v.journey.id)}`);
          await expect(row.locator('.jr-step-num')).toHaveText(String(s.n));
        }
        await expect(row.locator('.jr-tag', { hasText: 'Optional' })).toHaveCount(s.optional ? 1 : 0);
        await expect(row.locator('[data-step-needs]')).toHaveCount(s.infra?.length ? 1 : 0);
      }
      await expect(page.locator('[data-journey-steps]')).toHaveAttribute('data-journey-steps', String(v.ready.length));
      if (v.start) await expect(page.locator('[data-journey-start]')).toHaveAttribute('href', `${BASE}${withJourney(v.start.href, v.journey.id)}`);
      else await expect(page.locator('[data-journey-soon]')).toContainText('Coming soon.');
      await expect(page.getByRole('heading', { name: "Can't open it yet?" })).toBeVisible();
      const needsIt = v.journey.access.some((a) => a !== 'no-sign-in' && a !== 'read-only');
      await expect(page.locator('[data-ask-it]')).toHaveCount(needsIt ? 1 : 0);
      await expect(page.locator('#where-next')).toHaveText('Where this path leads');
      await expect(page.locator('[data-solution-card]')).toContainText('Do I need a solution?');
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      await shot(page, info.project.name, `journey-${v.journey.id}`);
    });
  }

  // The task path is built (#76), but it still offers the Level 200 lab beside it, and that lab is not a step.
  test('a lab offered beside the task path is clearly not a step of it', async ({ page }) => {
    await page.goto(`${BASE}/journeys/task-agent/`);
    const lab = page.locator('[data-lab-now]');
    await expect(lab).toContainText('It is not a step in this path, so it does not count here.');
    await expect(lab.locator('a')).toHaveAttribute('href', `${BASE}/labs/level-200-build-a-helper/?journey=task-agent`);
    await expect(page.locator('[data-journey-steps]')).toHaveAttribute('data-journey-steps', String(view('task-agent').ready.length));
  });

  test('no dead links on the home, the path pages, the picker and the tools page', async ({ page, request }) => {
    test.setTimeout(120_000);
    const seen = new Set<string>();
    for (const path of ['/', '/journeys/', ...JOURNEYS.map((j) => `/journeys/${j.id}/`), '/journeys/pick/', '/tools/']) {
      await page.goto(`${BASE}${path}`);
      const hrefs = await page.locator('main a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
      for (const href of hrefs) {
        const url = new URL(href);
        if (url.origin !== new URL(page.url()).origin) continue;
        if (seen.has(url.pathname)) continue;
        seen.add(url.pathname);
        expect((await request.get(url.pathname)).status(), `${path} links to ${url.pathname}`).toBe(200);
      }
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  test('/paths/ addresses lead to the same pages, also without JavaScript', async ({ browser, request }) => {
    for (const js of [true, false]) {
      const ctx = await browser.newContext({ javaScriptEnabled: js });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/paths/`);
      await expect(page).toHaveURL(new RegExp(`${BASE}/journeys/$`));
      await page.goto(`${BASE}/paths/cowork-skills/`);
      await expect(page).toHaveURL(new RegExp(`${BASE}/journeys/cowork-skills/$`));
      await ctx.close();
    }
    for (const j of JOURNEYS) {
      const html = await (await request.get(`${BASE}/paths/${j.id}/`)).text();
      expect(html).toContain('<html lang="en"');
      expect(html).toContain('<meta name="robots" content="noindex">');
      expect(html).toMatch(new RegExp(`<link rel="canonical" href="[^"]*${BASE}/journeys/${j.id}/">`));
      expect(html).toMatch(new RegExp(`<a href="${BASE}/journeys/${j.id}/"[^>]*>Go to `));
    }
  });
});

test.describe('The journey bar', () => {
  const CASES = [
    { path: '/try-one/?journey=use-copilot', text: 'Step 1 of 4: Try one email', kind: 'practice step' },
    { path: '/labs/level-100-ask-and-delegate/?journey=use-copilot', text: 'Step 3 of 4: Ask and delegate - the whole inbox', kind: 'lab' },
    { path: '/practice/sample-table/?journey=use-copilot', text: 'Practice for step 3 of 4: Ask and delegate - the whole inbox', kind: 'practice' },
    { path: '/desks/?journey=use-copilot', text: 'Practice for step 2 of 4: See it - the Monday inbox', kind: 'desk' },
    { path: '/skill-worth/?journey=cowork-skills', text: 'Practice for step 2 of 5: Learn, create and use skills', kind: 'tool' },
    // Since #69 and #85 every step with a tool beside it is built, so no page shows "a step that is coming soon" today.
    { path: '/prompt-coach/?journey=retrieval-agent', text: 'Practice for step 4 of 7: Write instructions that hold', kind: 'tool for a retrieval step' },
  ];
  for (const c of CASES) {
    // Critic fix 4: the top bar has no "Back to path"; its path name links there. The end bar keeps "Back to path".
    test(`shows on a ${c.kind}, at the top and at the end, with a way back to the path`, async ({ page }) => {
      await page.goto(`${BASE}${c.path}`);
      await expect(bar(page)).toHaveCount(1);
      await expect(where(page)).toHaveText(c.text);
      await expect(bar(page, 'end')).toHaveCount(1);
      const id = new URL(c.path, 'http://x').searchParams.get('journey')!;
      await expect(bar(page).locator('[data-journey-back]')).toHaveCount(0);
      await expect(bar(page).locator('[data-journey-name]')).toHaveAttribute('href', `${BASE}/journeys/${id}/`);
      await expect(bar(page, 'end').locator('[data-journey-back]')).toHaveText('Back to path');
      await expect(bar(page, 'end').locator('[data-journey-back]')).toHaveAttribute('href', `${BASE}/journeys/${id}/`);
      await expect(bar(page).locator('[data-journey-name]')).toHaveText(title(id));
      await expect(bar(page)).toBeInViewport();
    });
  }

  // Critic fix 3: on a step not started yet, the top bar's bright button starts the step, so moving on uses the end bar.
  test('previous and next move inside the path, and the path name returns to it', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-50-see-it/?journey=use-copilot`);
    await expect(where(page)).toHaveText('Step 2 of 4: See it - the Monday inbox');
    await expect(bar(page).locator('[data-journey-begin]')).toHaveText('Start this step');
    await bar(page, 'end').locator('[data-journey-next]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/labs/level-100-ask-and-delegate/\\?journey=use-copilot$`));
    await expect(where(page)).toContainText('Step 3 of 4');
    await bar(page).locator('[data-journey-prev]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/labs/level-50-see-it/\\?journey=use-copilot$`));
    await bar(page, 'end').locator('[data-journey-next]').click();
    await expect(page).toHaveURL(/level-100-ask-and-delegate\/\?journey=use-copilot$/);
    await bar(page).locator('[data-journey-name]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/journeys/use-copilot/$`));
  });

  test('the last ready step points to where the path leads, not to a coming-soon step', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-100-catch-up-and-follow-up/?journey=use-copilot`);
    await expect(bar(page).locator('[data-journey-next]')).toHaveCount(0);
    await expect(bar(page).locator('[data-journey-end]')).toHaveText('Next: where this path leads');
    await expect(bar(page).locator('[data-journey-end]')).toHaveAttribute('href', `${BASE}/journeys/use-copilot/#where-next`);
  });

  test('with no ?journey= the bar shows the first path that lists the page, and an unknown value changes nothing', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-100-ask-and-delegate/`);
    await expect(where(page)).toHaveText('Step 3 of 4: Ask and delegate - the whole inbox');
    // Parity fix 4 (#72): a path step has no front-matter card; the end bar for the same path carries Previous.
    await expect(page.locator('.bb-prevnext')).toHaveCount(0);
    await expect(page.locator('[data-journey-place="end"][data-journey="use-copilot"] [data-journey-prev]')).toContainText('Previous');
    await page.goto(`${BASE}/labs/level-100-ask-and-delegate/?journey=%3Cb%3Enope%3C%2Fb%3E`);
    await expect(bar(page)).toHaveCount(1);
    await expect(bar(page)).toHaveAttribute('data-journey', 'use-copilot');
    await expect(page.locator('main')).not.toContainText('nope');
  });

  test('a page in two paths: ?journey= wins, then the path you last used, then the first path', async ({ page }) => {
    await page.goto(`${BASE}/practice/approver-chair/`);
    await expect(bar(page)).toHaveAttribute('data-journey', 'task-agent');
    await expect(where(page)).toHaveText('Practice for step 9 of 14: Ask a person before big requests');
    await page.goto(`${BASE}/practice/approver-chair/?journey=autonomous-agent`);
    // #81 built the autonomous path: the practice sits beside A0b, step 2 of 9, and leads on to A2.
    await expect(where(page)).toHaveText('Practice for step 2 of 9: Build the Bright Bikes helper yourself');
    await expect(bar(page).locator('[data-journey-prev]')).toHaveAttribute('href', `${BASE}/labs/level-200-build-a-helper/?journey=autonomous-agent`);
    await expect(bar(page).locator('[data-journey-next]')).toHaveAttribute('href', `${BASE}/labs/autonomous-guardrails/?journey=autonomous-agent`);
    // Looking is not choosing: nothing is remembered yet.
    expect(await page.evaluate((k) => localStorage.getItem(k), JOURNEY_KEY)).toBeNull();
    await page.goto(`${BASE}/journeys/autonomous-agent/`);
    await page.locator('[data-journey-start]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/labs/autonomous-setup-import/\\?journey=autonomous-agent$`));
    expect(await page.evaluate((k) => localStorage.getItem(k), JOURNEY_KEY)).toBe('autonomous-agent');
    await page.goto(`${BASE}/practice/approver-chair/`);
    await expect(bar(page)).toHaveAttribute('data-journey', 'autonomous-agent');
    await page.goto(`${BASE}/practice/approver-chair/?journey=task-agent`);
    await expect(bar(page)).toHaveAttribute('data-journey', 'task-agent');
    expect(await page.evaluate((k) => localStorage.getItem(k), JOURNEY_KEY)).toBe('autonomous-agent');
  });

  test('a shared step keeps the path you came from: Architect, All steps, F4, then onward', async ({ page }) => {
    // Navigation round (21 Dec 2026): All steps on the tour opened F4 bare, and F4 showed the task path, step 7 of 14.
    await page.goto(`${BASE}/`);
    await page.locator('[data-journey-card="architect-tour"] [data-journey-start]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/labs/foundations-map/\\?journey=architect-tour$`));
    await bar(page).locator('[data-path-all] > summary').click();
    await bar(page).locator('[data-path-all] a', { hasText: 'Connections and connection references' }).click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/labs/foundations-connection-references/\\?journey=architect-tour$`));
    await expect(bar(page)).toHaveAttribute('data-journey', 'architect-tour');
    await expect(bar(page).locator('[data-path-n]')).toHaveText('Step 5 of 13');
    await bar(page).locator('[data-path-all] > summary').click();
    await expect(bar(page).locator('[data-path-all] [data-path-next]')).toHaveAttribute('href', `${BASE}/labs/foundations-environment-variables/?journey=architect-tour`);
    // Moving on stays on the tour.
    await bar(page, 'end').locator('[data-journey-next]').click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/labs/foundations-environment-variables/\\?journey=architect-tour$`));
    await expect(bar(page).locator('[data-path-n]')).toHaveText('Step 6 of 13');
    // A foundation step remembers its path like a lab does, so a bare link later opens on the tour too.
    expect(await page.evaluate((k) => localStorage.getItem(k), JOURNEY_KEY)).toBe('architect-tour');
    await page.goto(`${BASE}/labs/foundations-connection-references/`);
    await expect(bar(page)).toHaveAttribute('data-journey', 'architect-tour');
    await expect(bar(page).locator('[data-path-n]')).toHaveText('Step 5 of 13');
    // Asked for by name, the task path still answers for the same page.
    await page.goto(`${BASE}/labs/foundations-connection-references/?journey=task-agent`);
    await expect(bar(page).locator('[data-path-n]')).toHaveText('Step 7 of 14');
  });

  test('moving along from a practice remembers nothing; moving along from a lab remembers the path', async ({ page }) => {
    // The top bar starts the step you are on (critic fix 3); the end bar moves along.
    await page.goto(`${BASE}/try-one/?journey=use-copilot`);
    await bar(page, 'end').locator('[data-journey-next]').click();
    await expect(page).toHaveURL(/level-50-see-it\/\?journey=use-copilot$/);
    expect(await storageKeys(page)).toEqual([]);
    await bar(page, 'end').locator('[data-journey-next]').click();
    await expect(page).toHaveURL(/level-100-ask-and-delegate\/\?journey=use-copilot$/);
    expect(await storageKeys(page)).toEqual([JOURNEY_KEY]);
  });

  test('dots: filled when the exercises are done, a ring when opened, a star for here, and practice never fills one', async ({ page }) => {
    const progress = {
      v: 1, days: [],
      labs: {
        'level-50-see-it': { ticks: ticks(labs['level-50-see-it'].exercises), checks: {} },
        'level-100-ask-and-delegate': { ticks: { 'exercise-1': true }, checks: {} },
      },
      practice: { 'sample-table': '2026-12-01', 'match-a-point': '2026-12-02' },
    };
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [PROGRESS, JSON.stringify(progress)]);
    await page.goto(`${BASE}/labs/level-100-catch-up-and-follow-up/?journey=use-copilot`);
    const dots = bar(page).locator('[data-journey-dot]');
    expect(await dots.evaluateAll((d) => d.map((x) => `${x.getAttribute('data-journey-dot')}:${['is-done', 'is-open', 'is-here'].filter((c) => x.classList.contains(c)).join('+')}`)))
      .toEqual(['U0:', 'U1:is-done', 'U2:is-open', 'U3:is-here']);
    await expect(bar(page).locator('[data-journey-done]')).toHaveText(' 1 of 4 steps done in this browser.');
    await expect(bar(page).locator('[data-journey-dot] svg')).toHaveCount(1);
  });

  test('the bar never changes which lab a page saves: a tick on a lab page is saved for that lab', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-50-see-it/?journey=use-copilot`);
    expect(await page.evaluate(() => document.querySelector<HTMLElement>('[data-lab]')!.dataset.slug)).toBe('level-50-see-it');
    await page.locator('[data-tick="exercise-1"]').check();
    await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}')?.labs?.['level-50-see-it']?.ticks?.['exercise-1'], PROGRESS)).toBe(true);
  });

  test('the canonical address never includes ?journey=', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-50-see-it/?journey=use-copilot`);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toMatch(new RegExp(`${BASE}/labs/level-50-see-it/$`));
  });

  test('links inside the page keep the path, so the bar follows the learner', async ({ page }) => {
    await page.goto(`${BASE}/try-one/?journey=use-copilot`);
    const next = page.locator('[data-t1-next-primary]');
    await expect(next).toHaveAttribute('href', `${BASE}/practice/match-a-point/?journey=use-copilot`);
    await next.click();
    await expect(where(page)).toHaveText('Practice for step 4 of 4: Bonus: Catch up and follow up');
    await page.goto(`${BASE}/try-one/?journey=use-copilot`);
    await expect(page.locator(`[data-t1-helpers] a[href^="${BASE}/skill-worth/"]`)).toHaveAttribute('href', `${BASE}/skill-worth/`);
  });

  // Critic fix 1: a step has no left menu; the bar's "All steps" is its one step list and marks where you are.
  test('a step has no left menu; "All steps" in the bar marks this step in the path', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a laptop layout');
    await page.goto(`${BASE}/labs/level-200-build-a-helper/?journey=autonomous-agent`);
    await expect(page.locator('nav.sidebar')).toHaveCount(0);
    await bar(page).locator('[data-path-all] > summary').click();
    await expect(bar(page).locator('[data-path-all] [aria-current="step"]')).toContainText('(you are here)');
    await page.goto(`${BASE}/labs/level-50-see-it/`);
    await expect(page.locator('nav.sidebar')).toHaveCount(0);
    await expect(bar(page).locator('[data-path-all] [aria-current="step"]')).toContainText('See it - the Monday inbox');
  });

  test('on a 390 by 844 phone the bar sits above the fold with the path, the step and a way back', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    for (const path of ['/labs/level-100-ask-and-delegate/', '/labs/level-300-measure-and-scale/?journey=autonomous-agent', '/try-one/']) {
      await page.goto(`${BASE}${path}`);
      const box = await bar(page).boundingBox();
      expect(box, path).not.toBeNull();
      expect(box!.y + box!.height, path).toBeLessThanOrEqual(844);
      for (const s of ['[data-journey-name]', '[data-journey-where]', '[data-path-all] > summary']) await expect(bar(page).locator(s)).toBeInViewport();
      expect(await overflow(page), path).toBeLessThanOrEqual(0);
    }
    await ctx.close();
  });

  // Contract v2 (#64) finds the bar as [data-journey-bar] and budgets 48 px on a laptop and 104 px on a phone, dots included.
  test('contract v2: one [data-journey-bar], the top bar you see, within 48 px on a laptop and 104 px on a phone', async ({ browser }, info) => {
    test.skip(info.project.name !== 'desktop', 'this test sets its own viewports');
    test.setTimeout(180_000);
    // [page, dots]: a path with one ready step shows no dots. 'js': without JavaScript, ?journey= cannot pick the bar,
    // so the first path that lists the page shows, and that path (task-agent) has one ready step.
    const pages = [['/labs/level-100-ask-and-delegate/', true], ['/labs/level-300-measure-and-scale/?journey=autonomous-agent', true], ['/practice/approver-chair/', false],
      ['/practice/approver-chair/?journey=autonomous-agent', 'js'], ['/desks/?journey=use-copilot', true], ['/skill-worth/?journey=cowork-skills', false], ['/try-one/', true]] as const;
    for (const [width, height, budget] of [[1366, 768, 48], [390, 844, 104]] as const) {
      for (const javaScriptEnabled of [true, false]) {
        const ctx = await browser.newContext({ viewport: { width, height }, javaScriptEnabled });
        const page = await ctx.newPage();
        for (const [path, dots] of pages) {
          const at = `${path} at ${width} px, JavaScript ${javaScriptEnabled ? 'on' : 'off'}`;
          await page.goto(`${BASE}${path}`);
          const marked = page.locator('[data-journey-bar]');
          await expect(marked, at).toHaveCount(1);
          await expect(marked, at).toBeVisible();
          await expect(marked, at).toHaveAttribute('data-journey-place', 'top');
          if (dots === true || (dots === 'js' && javaScriptEnabled)) await expect(marked.locator('[data-journey-dot]').first(), at).toBeVisible();
          expect((await marked.boundingBox())!.height, at).toBeLessThanOrEqual(budget);
          expect(await overflow(page), at).toBeLessThanOrEqual(0);
        }
        await ctx.close();
      }
    }
  });
});

test.describe('Progress per path is honest', () => {
  const useCounts = { 'level-50-see-it': labs['level-50-see-it'].exercises, 'level-100-ask-and-delegate': labs['level-100-ask-and-delegate'].exercises };
  const progress = {
    v: 1, days: ['2026-12-01'],
    labs: {
      'level-50-see-it': { ticks: ticks(useCounts['level-50-see-it']), checks: {} },
      'level-100-ask-and-delegate': { ticks: {}, checks: {}, quiz: { best: 4, last: 4, total: 4, attempts: 1, passed: true, at: '2026-12-01T10:00:00.000Z' } },
    },
    practice: { 'sample-table': '2026-12-01' },
  };

  test('a quiz alone is not done, a practice never ticks a lab, and Continue goes to the right step', async ({ page }, info) => {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [PROGRESS, JSON.stringify(progress)]);
    await page.goto(`${BASE}/journeys/use-copilot/`);
    await expect(page.locator('[data-step="U1"] [data-step-state]')).toHaveText(`Exercises done: all ${useCounts['level-50-see-it']} ticked`);
    await expect(page.locator('[data-step="U2"] [data-step-state]')).toHaveText('Quiz passed. The exercises are not done yet');
    await expect(page.locator('[data-step="U0"] [data-step-state]')).toHaveText('Practice: it saves nothing');
    await expect(page.locator('[data-step="U3"] [data-step-state]')).toHaveText('Not started');
    await expect(page.locator('[data-step="U2"] [data-with="/practice/sample-table/"] + [data-practised]')).toBeVisible();
    await expect(page.locator('[data-journey-start]')).toHaveText(/Continue: step 3 of 4/);
    // A quiz alone leaves U2 unfinished, so Continue opens it at the first exercise not ticked (navigation round).
    await expect(page.locator('[data-journey-start]')).toHaveAttribute('href', `${BASE}/labs/level-100-ask-and-delegate/?journey=use-copilot#exercise-1-title`);
    await page.goto(`${BASE}/`);
    const card = page.locator('[data-journey-card="use-copilot"]');
    await expect(card.locator('[data-journey-start]')).toHaveText(/Continue: step 3 of 4/);
    await expect(card.locator('[data-journey-status]')).toHaveText('In progress in this browser.');
    await expect(page.locator('[data-journey-card="cowork-skills"] [data-journey-start]')).toHaveText(/Start path/);
    expect(JSON.parse((await page.evaluate((k) => localStorage.getItem(k), PROGRESS))!)).toEqual(progress);
    await shot(page, info.project.name, 'home-continue');
  });

  test('an old backup loaded on the trophy shelf shows the same states', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    const old = { v: 1, days: ['2026-11-02'], labs: progress.labs };
    await page.locator('[data-import]').setInputFiles({ name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(old)) });
    await expect(page.locator('[data-backup-status]')).toContainText('Loaded.');
    await page.waitForTimeout(800);
    await page.goto(`${BASE}/journeys/use-copilot/`);
    await expect(page.locator('[data-step="U1"] [data-step-state]')).toContainText('Exercises done');
    await expect(page.locator('[data-step="U2"] [data-step-state]')).toContainText('Quiz passed');
    await expect(page.locator('[data-journey-start]')).toHaveText(/Continue: step 3 of 4/);
  });

  test('a path with every required step done says so, and an optional step never blocks it', async ({ page }) => {
    // #81 built the autonomous path: every required step ticked, and the optional A0b (build it yourself) left alone.
    const required = JOURNEYS.find((j) => j.id === 'autonomous-agent')!.steps.filter((s) => s.lab && !s.optional).map((s) => s.lab!);
    const done = { v: 1, days: [], labs: Object.fromEntries(required.map((slug) => [slug, { ticks: ticks(labs[slug].exercises), checks: {} }])) };
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [PROGRESS, JSON.stringify(done)]);
    await page.goto(`${BASE}/`);
    const card = page.locator('[data-journey-card="autonomous-agent"]');
    await expect(card).toHaveAttribute('data-journey-state', 'done');
    await expect(card.locator('[data-journey-start]')).toHaveText(/See what is next/);
    await expect(card.locator('[data-journey-start]')).toHaveAttribute('href', `${BASE}/journeys/autonomous-agent/#where-next`);
  });

  test('the remembered path is listed on the privacy page and cleared with everything else', async ({ page }) => {
    await page.goto(`${BASE}/privacy/`);
    await expect(page.locator('main')).toContainText(`${JOURNEY_KEY}: the last learning path you used`);
    await page.goto(`${BASE}/journeys/use-copilot/`);
    await page.locator('[data-journey-start]').click();
    await page.goto(`${BASE}/trophies/`);
    expect(await page.evaluate((k) => localStorage.getItem(k), JOURNEY_KEY)).toBe('use-copilot');
    page.once('dialog', (d) => d.accept());
    await page.locator('[data-clear]').click();
    await page.waitForLoadState('load');
    expect(await page.evaluate((k) => localStorage.getItem(k), JOURNEY_KEY)).toBeNull();
  });
});

test.describe('New pages are accessible, quiet and readable', () => {
  const PAGES = ['/', '/journeys/', ...JOURNEYS.map((j) => `/journeys/${j.id}/`), '/journeys/pick/', '/tools/', '/labs/level-100-ask-and-delegate/', '/labs/level-100-ask-and-delegate/?journey=use-copilot', '/desks/?journey=use-copilot', '/prompt-coach/?journey=retrieval-agent'];
  for (const path of PAGES) {
    test(`${path} passes axe in light and dark`, async ({ page }) => {
      await page.goto(`${BASE}${path}`);
      await pickTheme(page, 'light');
      await axe(page);
      await pickTheme(page, 'dark');
      await axe(page);
    });
  }

  // Critic fixes 3 and 5: the first card is the first-win door, and the top bar's bright button starts the step.
  test('keyboard only: the picker link, the cards in order, then the bar starts the step and the end bar moves on', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'keyboard is a desktop check');
    await page.goto(`${BASE}/`);
    const order: string[] = [];
    for (let i = 0; i < 24; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const card = el.closest('[data-journey-card]')?.getAttribute('data-journey-card');
        return card ? `card:${card}` : el.dataset.pickerLink !== undefined ? 'picker' : (el.textContent ?? '').trim().slice(0, 20);
      }));
    }
    const at = (s: string) => order.indexOf(s);
    const cards = JOURNEYS.map((j) => at(`card:${j.id}`));
    expect(cards.every((i) => i > -1)).toBe(true);
    expect([...cards].sort((a, b) => a - b)).toEqual(cards);
    expect(at('picker')).toBeGreaterThan(-1);
    expect(at('picker')).toBeLessThan(cards[0]);
    // 24 tabs walk past the cards (more cards have a start link since #76 and #85), so look from the top:
    // the picker link must sit on the first screen.
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator('[data-picker-link]')).toBeInViewport();
    await page.locator('[data-journey-start]').first().focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/try-one\/\?journey=use-copilot$/);
    await bar(page).locator('[data-journey-begin]').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/try-one\/\?journey=use-copilot#step-1$/);
    await bar(page, 'end').locator('[data-journey-next]').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/level-50-see-it\/\?journey=use-copilot$/);
    await page.goto(`${BASE}/journeys/pick/`);
    await page.locator('input[name="pick-goal"]').first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('input[name="pick-goal"][value="answers"]')).toBeChecked();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-pick-count]')).toHaveText('Question 2 of 3');
    await expect(page.locator('input[name="pick-opens"]').first()).toBeFocused();
  });

  test('keyboard focus is never hidden behind the sticky header (WCAG 2.4.11)', async ({ page }) => {
    test.setTimeout(90_000);
    const hidden: string[] = [];
    for (const path of ['/', '/journeys/use-copilot/', '/journeys/pick/', '/labs/level-100-ask-and-delegate/?journey=use-copilot']) {
      await page.goto(`${BASE}${path}`);
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab');
        // The focused element must be the topmost thing at its own centre, so nothing covers it.
        const covered = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const b = el.getBoundingClientRect();
          if (b.width < 1 || b.height < 1 || b.bottom <= 0 || b.top >= innerHeight) return null;
          const x = Math.min(Math.max(b.left + b.width / 2, 0), innerWidth - 1);
          const y = Math.min(Math.max(b.top + b.height / 2, 0), innerHeight - 1);
          const top = document.elementFromPoint(x, y);
          return top && (el === top || el.contains(top) || top.contains(el)) ? null : (el.textContent ?? el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
        });
        if (covered) hidden.push(`${path}: ${covered}`);
      }
    }
    expect(hidden).toEqual([]);
  });

  test('phones at 200% zoom and 320 pixel screens never scroll sideways', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'this test sets its own sizes');
    test.setTimeout(180_000);
    const wide: string[] = [];
    for (const [width, zoom] of [[412, '2'], [320, '1'], [320, '2']] as const) {
      await page.setViewportSize({ width, height: 840 });
      for (const path of PAGES) {
        await page.goto(`${BASE}${path}`);
        await page.evaluate((z) => { document.documentElement.style.zoom = z; }, zoom);
        const over = await overflow(page);
        if (over > 0) wide.push(`${path} at ${width}px, zoom ${zoom}: ${over}px`);
      }
    }
    expect(wide).toEqual([]);
  });

  test('reduced motion: cards and bar buttons do not move', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`);
    const durations = await page.locator('[data-journey-start]').first().evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(durations.split(',').every((d) => parseFloat(d) < 0.01)).toBe(true);
    await ctx.close();
  });

  test('without JavaScript the cards, path pages, steps and the bar can still be read and followed', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`);
    await expect(page.locator('[data-journey-card]')).toHaveCount(6);
    await expect(page.locator('[data-journey-start]').first()).toHaveText(/Start path/);
    await page.goto(`${BASE}/journeys/task-agent/`);
    await expect(page.locator('.jr-steps [data-step]')).toHaveCount(view('task-agent').journey.steps.length);
    await expect(page.locator('[data-step-state]:visible')).toHaveCount(0);
    await page.goto(`${BASE}/labs/level-100-ask-and-delegate/`);
    await expect(where(page)).toHaveText('Step 3 of 4: Ask and delegate - the whole inbox');
    await expect(bar(page).locator('[data-journey-next]')).toHaveAttribute('href', `${BASE}/labs/level-100-catch-up-and-follow-up/?journey=use-copilot`);
    await expect(page.locator('h1')).toHaveText('Ask and delegate - the whole inbox');
    await ctx.close();
  });

  test('path pages, the bar and the picker make no request outside the site and add no storage by looking', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (r) => outside.push(r.url()));
    await page.goto(`${BASE}/journeys/autonomous-agent/`);
    await page.goto(`${BASE}/labs/level-300-measure-and-scale/?journey=autonomous-agent`);
    await page.goto(`${BASE}/journeys/pick/`);
    await page.goto(`${BASE}/`);
    const origin = new URL(page.url()).origin;
    expect(outside.filter((u) => !u.startsWith(origin) && !u.startsWith('data:'))).toEqual([]);
    expect(await storageKeys(page)).toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
  });
});

test.describe('Lab pages show their facts as chips under the title', () => {
  test('time, level, what the floor needs, credits and the sample check status', async ({ page }) => {
    // Level 200 (#81) and both Level 100 inbox labs (U2, U3) are v2 mission pages now (mission chips), so the one lab
    // still written before v2, the template sample, shows these chips.
    await page.goto(`${BASE}/labs/sample-placeholder/`);
    const chips = page.locator('[data-lab-chips] li');
    await expect(chips).toHaveCount(5);
    await expect(chips.nth(0)).toHaveText(`${labs['sample-placeholder'].duration} minutes`);
    await expect(chips.nth(1)).toHaveText('Level 100');
    await expect(page.locator('[data-lab-needs]')).toHaveText('Floor path needs Copilot Chat');
    await expect(page.locator('[data-lab-credits]')).toHaveText('Credits: None');
    await expect(chips.nth(4)).toHaveText('Not walked yet');
    await expect(page.locator('[data-fresh], [data-lab-chips] time')).toHaveCount(0);
    await expect(page.locator('.bb-details')).toContainText('Not walked yet');
  });
});
