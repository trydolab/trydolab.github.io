// Navigation round (owner request, 21 Dec 2026): "make the navigation easy, like the mcs-labs modules page, with mini labs".
// One catalogue (/labs/), mini labs first; full labs by path and every lab by level as closed choices; Labs in the
// header; the lesson bar never pulls a learner out of an unfinished lab; long run-ins and secondary billing detail fold.
import { test, expect, type Page } from '@playwright/test';
import { BASE } from '../playwright.config';
import { JOURNEYS } from '../src/data/journeys';
import { MINI_LABS } from '../src/data/mini-labs';

const PROGRESS = 'copilot-skills-labs:progress:v1';
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const ticks = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`exercise-${i + 1}`, true]));

test.describe('All labs: mini labs first, the rest one choice away', () => {
  for (const [w, h] of [[390, 844], [360, 800], [360, 740], [1366, 768], [1280, 720]] as const) {
    test(`${w} x ${h}: the first mini lab's title is on the first screen, whole`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'This test sets its own screen size.');
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`${BASE}/labs/`);
      const first = page.locator('[data-mini-link]').first();
      await expect(first).toHaveText(MINI_LABS[0].title);
      await expect(first).toBeInViewport({ ratio: 1 });
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      // Every header place shows whole, so Facilitators is not cut off on a small phone.
      for (const link of await page.locator('header').getByRole('navigation', { name: 'Main' }).getByRole('link').all()) {
        await expect(link).toBeInViewport({ ratio: 1 });
      }
    });
  }

  test('a compact grid of every mini lab, with an anchor for each path, then two closed choices', async ({ page }) => {
    await page.goto(`${BASE}/labs/`);
    const cards = page.locator('[data-mini-labs] .bb-mini-card');
    await expect(cards).toHaveCount(MINI_LABS.length);
    for (const [i, m] of MINI_LABS.entries()) {
      await expect(cards.nth(i).locator('h3 a')).toHaveAttribute('href', `${BASE}/mini-labs/${m.slug}/`);
      await expect(cards.nth(i).locator('.bb-mini-meta')).toContainText(`${m.minutes} min. Level ${m.level}.`);
    }
    await expect(page.locator('[data-mini-labs] .bb-mini-lead')).toContainText('No sign-in');
    for (const j of JOURNEYS.filter((x) => MINI_LABS.some((m) => m.journey === x.id))) {
      await expect(page.locator(`#mini-${j.id}`)).toHaveAttribute('data-journey', j.id);
    }
    // Full labs and By level are choices, not a longer page: both closed, one tap each.
    await expect(page.locator('#full-labs')).not.toHaveAttribute('open', '');
    await expect(page.locator('#by-level')).not.toHaveAttribute('open', '');
    const jumps = page.locator('[data-cat-jump] a');
    await expect(jumps).toHaveText(['Mini labs', 'Full labs', 'By level']);
    await jumps.filter({ hasText: 'By level' }).click();
    await expect(page.locator('#by-level')).toHaveAttribute('open', '');
    await expect(page.locator('label.bb-filter-opt').first()).toBeVisible();
    await jumps.filter({ hasText: 'Full labs' }).click();
    await expect(page.locator('#full-labs')).toHaveAttribute('open', '');
    // Each full path is listed once, linking to its path page.
    await expect(page.locator('#full-labs [data-cat-link]')).toHaveCount(JOURNEYS.length);
  });

  test('old deep links still land: a level, a path and the level list open their choice', async ({ page }) => {
    await page.goto(`${BASE}/labs/#level-100`);
    await expect(page.locator('#by-level')).toHaveAttribute('open', '');
    await expect(page.locator('#level-100')).toBeInViewport();
    await page.goto(`${BASE}/labs/#path-task-agent`);
    await expect(page.locator('#full-labs')).toHaveAttribute('open', '');
    await expect(page.locator('#path-task-agent')).toBeInViewport();
  });

  test('without JavaScript the choices open by hand and every link is a plain address', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${BASE}/labs/`);
    await expect(page.locator('[data-mini-link]').first()).toBeVisible();
    await page.locator('#by-level > summary').click();
    await expect(page.locator('[data-lab-card]').first()).toBeVisible();
    await context.close();
  });
});

test.describe('Two taps to a mini lab, and back', () => {
  test('home, Labs, a mini lab; Back returns to the grid', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await page.locator('header').getByRole('link', { name: 'Labs', exact: true }).click();
    await expect(page).toHaveURL(`${BASE}/labs/`);
    await page.locator('[data-mini-link]').first().click();
    await expect(page).toHaveURL(`${BASE}/mini-labs/${MINI_LABS[0].slug}/`);
    await expect(page.locator('header').getByRole('link', { name: 'Labs', exact: true })).toHaveAttribute('aria-current', 'true');
    await page.goBack();
    await expect(page).toHaveURL(`${BASE}/labs/`);
    await expect(page.locator('[data-mini-link]').first()).toBeInViewport();
    await page.goto(`${BASE}/mini-labs/${MINI_LABS[3].slug}/`);
    await page.getByRole('link', { name: 'Back to mini labs' }).first().click();
    await expect(page).toHaveURL(`${BASE}/labs/#mini-labs`);
    await expect(page.locator('#mini-labs-title')).toBeInViewport();
  });

  test('each path page links to its own mini labs, and the link lands on them', async ({ page }) => {
    for (const j of JOURNEYS.filter((x) => MINI_LABS.some((m) => m.journey === x.id))) {
      await page.goto(`${BASE}/journeys/${j.id}/`);
      const link = page.locator('[data-path-minis] a');
      await expect(link).toHaveAttribute('href', `${BASE}/labs/#mini-${j.id}`);
    }
    await page.goto(`${BASE}/journeys/architect-tour/`);
    await page.locator('[data-path-minis] a').click();
    await expect(page.locator('#mini-architect-tour')).toBeInViewport();
  });
});

test.describe('The lesson bar never pulls you out of an unfinished lab', () => {
  test('Next step shows, labelled, only once every exercise is ticked; the path is words, not a link', async ({ page }) => {
    // Independent review: A0b with 3 of 5 ticked offered Next above the new Resume.
    await page.addInitScript(([k, t]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, days: [], labs: { 'level-200-build-a-helper': { ticks: t, checks: {}, at: 'exercise-4-step-1' } } })); }, [PROGRESS, ticks(3)] as const);
    await page.goto(`${BASE}/labs/level-200-build-a-helper/?journey=autonomous-agent`);
    await expect(page.locator('[data-journey-bar="top"] [data-journey-begin]')).toHaveText('Resume exercise 4');
    await expect(page.locator('[data-lesson-next]')).toBeHidden();
    await expect(page.locator('a[data-lesson-path]')).toHaveCount(0);
    const count = await page.locator('section.bb-exercise').count();
    await page.evaluate(([k, n]) => localStorage.setItem(k, JSON.stringify({ v: 1, days: [], labs: { 'level-200-build-a-helper': { ticks: Object.fromEntries(Array.from({ length: n }, (_, i) => [`exercise-${i + 1}`, true])), checks: {} } } })), [PROGRESS, count] as const);
    await page.reload();
    const next = page.locator('[data-lesson-next]');
    await expect(next).toBeVisible();
    await expect(next).toContainText('Next step');
    await expect(next).toHaveAttribute('href', /\?journey=autonomous-agent/);
  });
});

test.describe('Landing on a lab saves no reading place; reading does', () => {
  // Independent tester P2 (0dc054e): a mini lab's Full lab link landed on exercise 2, LabResume saved the mid-screen
  // step after 800 ms, and home said "Continue: step 9 of 14" for a path nobody had started.
  const MINI = MINI_LABS.find((m) => m.slug === 'route-the-queue')!;
  const LAB = JOURNEYS.find((j) => j.id === MINI.journey)!.steps.find((s) => s.id === MINI.step)!.lab!;
  const saved = (page: Page) => page.evaluate(([k, s]) => JSON.parse(localStorage.getItem(k) ?? '{}')?.labs?.[s] ?? null, [PROGRESS, LAB] as const);
  const read = async (page: Page) => {
    await page.mouse.move(120, 420);
    await page.mouse.wheel(0, 240);
  };

  test('fresh: a deep link and Back save nothing; the learner scrolling saves the exact step', async ({ page }) => {
    await page.goto(`${BASE}/mini-labs/${MINI.slug}/`);
    await page.getByRole('link', { name: /^Full lab/ }).click();
    await expect(page).toHaveURL(`${BASE}/labs/${LAB}/?journey=${MINI.journey}#exercise-${MINI.exercise}`);
    await page.waitForTimeout(1500);
    expect(await saved(page)).toBeNull();
    await page.goto(`${BASE}/`);
    await expect(page.locator(`[data-journey-card="${MINI.journey}"] [data-journey-start]`)).toContainText('Start path');
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`#exercise-${MINI.exercise}$`));
    await page.waitForTimeout(1500);
    expect(await saved(page)).toBeNull();
    await read(page);
    await expect.poll(async () => (await saved(page))?.at, { timeout: 5000 }).toMatch(new RegExp(`^exercise-${MINI.exercise}-step-\\d+$`));
    expect((await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), PROGRESS)).days).toEqual([]);
    await page.goto(`${BASE}/`);
    await expect(page.locator(`[data-journey-card="${MINI.journey}"] [data-journey-start]`)).toContainText('Continue: step');
  });

  test('the first wheel over a linked picture saves the newly read step', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop wheel and linked picture layout');
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${BASE}/mini-labs/${MINI.slug}/`);
    await page.getByRole('link', { name: /^Full lab/ }).click();
    await page.evaluate(() => document.fonts.ready);
    const picture = page.locator('#exercise-2-step-1 figure .bb-shot-link');
    await picture.hover();
    const target = page.locator('#exercise-2-step-3');
    const distance = await target.evaluate((el) => el.getBoundingClientRect().top + (el.clientHeight - innerHeight) / 2);
    expect(await saved(page)).toBeNull();
    await page.mouse.wheel(0, distance);
    await expect.poll(async () => (await saved(page))?.at).toBe('exercise-2-step-3');
  });

  test('saved: a deep link keeps the old place and marks; reading moves the place, not the marks', async ({ page }) => {
    const before = { ticks: { 'exercise-1': true }, checks: {}, at: 'exercise-3-step-1' };
    await page.addInitScript(([k, s, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, days: [], labs: { [s]: v } })); }, [PROGRESS, LAB, before] as const);
    await page.goto(`${BASE}/labs/${LAB}/?journey=${MINI.journey}#exercise-${MINI.exercise}`);
    await expect(page.locator('#exercise-3-step-1')).toHaveCount(1);
    await page.waitForTimeout(1500);
    expect(await saved(page)).toEqual(before);
    await read(page);
    await expect.poll(async () => (await saved(page))?.at, { timeout: 5000 }).toMatch(new RegExp(`^exercise-${MINI.exercise}-step-\\d+$`));
    expect((await saved(page)).ticks).toEqual(before.ticks);
  });
});

test.describe('Shorter run-ins, nothing lost', () => {
  test('on a laptop the background before step 1 folds, and a link into it opens it', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a laptop layout');
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(`${BASE}/labs/foundations-publisher/?journey=task-agent`);
    const fold = page.locator('[data-phone-fold]');
    await expect(fold).not.toHaveAttribute('open', '');
    await expect(fold.locator(':scope > summary')).toBeVisible();
    expect((await page.locator('#exercise-1-step-1').boundingBox())!.y).toBeLessThan(768 * 3);
    await page.goto(`${BASE}/labs/foundations-publisher/?journey=task-agent#need-title`);
    await expect(fold).toHaveAttribute('open', '');
    await expect(page.locator('#need-title')).toBeInViewport();
  });

  test('A0 keeps the cost and stop rules in view, and folds the billing arithmetic with all its evidence', async ({ page }) => {
    await page.goto(`${BASE}/labs/autonomous-setup-import/`);
    const box = page.locator('[data-credits-warning="full"]');
    await expect(box).toContainText('If you only read one thing:');
    await expect(box.locator(':scope > ul')).toContainText('switch the trigger off');
    await expect(box.locator(':scope > ul')).toContainText('6.78 credits metered');
    const more = box.locator('[data-credits-more]');
    await expect(more).not.toHaveAttribute('open', '');
    await expect(more).toContainText('cloud flows use no Copilot Credits');
    await expect(more.locator('[data-metered-billed]')).toContainText('Metered vs billed');
    await expect(box.getByRole('link', { name: /credit calculator/ })).toBeVisible();
  });
});

// The docs theme adds a top margin to every next sibling, which pushed side-by-side buttons, chips and cards out of line.
test.describe('Things that sit side by side stay in line', () => {
  const tops = (page: Page, selector: string) =>
    page.locator(selector).evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
  const middle = async (page: Page, selector: string) => {
    const box = (await page.locator(selector).first().boundingBox())!;
    return box.y + box.height / 2;
  };

  test('home access buttons, access cards and lab filters', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'This test sets its own screen size.');
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(`${BASE}/`);
    await page.locator('details.bb-home-more > summary').click();
    expect(new Set(await tops(page, 'p.bb-access-quick > .bb-btn')).size).toBe(1);
    expect(new Set(await tops(page, '.bb-fc > .bb-fc-card')).size).toBe(1);
    await page.goto(`${BASE}/labs/`);
    await page.locator('#by-level > summary').click();
    for (const row of ['.bb-filters fieldset:nth-of-type(1)', '.bb-filters fieldset:nth-of-type(2)']) {
      expect(Math.abs((await middle(page, `${row} legend`)) - (await middle(page, `${row} .bb-filter-opt`)))).toBeLessThanOrEqual(4);
    }
  });
});

test.describe('What just appeared is not hidden behind the header', () => {
  const clearOfHeader = async (page: Page, selector: string) => {
    const header = (await page.locator('header.header').boundingBox())!;
    const box = (await page.locator(selector).boundingBox())!;
    expect(box.y, selector).toBeGreaterThanOrEqual(header.y + header.height - 1);
    await expect(page.locator(selector)).toBeInViewport({ ratio: 1 });
  };

  for (const [w, h] of [[390, 844], [1366, 768]] as const) {
    test(`${w} x ${h}: the path picker shows each question and the verdict title`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'This test sets its own screen size.');
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`${BASE}/journeys/pick/`);
      await page.locator('input[name="pick-goal"]').first().focus();
      await page.keyboard.press('Space');
      for (let asked = 2; asked <= 3; asked++) {
        await page.keyboard.press('Enter');
        await expect(page.locator('[data-pick-count]')).toContainText(`Question ${asked}`);
        await clearOfHeader(page, '[data-question]:not([hidden]) legend');
        await page.keyboard.press('Space');
      }
      await page.keyboard.press('Enter');
      await clearOfHeader(page, '[data-pick-title]');
      await expect(page.locator('[data-picker]'), 'the questions give way to the verdict').toBeHidden();
    });
  }

  test('on a small phone the home link keeps a full target when the menu button takes its place', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'This test sets its own screen size.');
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`${BASE}/glossary/`);
    const home = page.locator('header.header a.site-title');
    expect((await home.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  });
});

test.describe('A keyboard learner keeps their place', () => {
  test('closing the What is new note moves on to the next control, not back to the top', async ({ page }) => {
    await page.addInitScript(([k]) => localStorage.setItem(k, JSON.stringify({ v: 1, labs: {}, days: ['2025-01-01'] })), [PROGRESS] as const);
    await page.goto(`${BASE}/`);
    const note = page.locator('[data-news]');
    await note.getByRole('button', { name: 'Got it' }).press('Enter');
    await expect(note).toBeHidden();
    await expect(page.locator('[data-home-more] > summary')).toBeFocused();
  });
});

test.describe('Search knows the older product names', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Search ranking is the same on every screen.'));

  test('an old or short name opens the word list first', async ({ page }) => {
    await page.goto(`${BASE}/`);
    for (const q of ['Power Virtual Agents', 'Common Data Service', 'm365 copilot']) {
      const first = await page.evaluate(async ({ q, base }) => {
        const pf = await import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`);
        return (await (await pf.search(q)).results[0]?.data())?.url;
      }, { q, base: BASE });
      expect(first, q).toBe(`${BASE}/glossary/`);
    }
  });
});
