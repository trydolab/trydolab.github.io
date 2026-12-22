// Calm journey pages (critic-front-door.md, draft PR #74): fewer choices on the first laptop screen, one bar
// above the title, no left menu, folded tools, and a bright button that starts the step instead of skipping it.
// "Choices" are visible links, buttons, form fields and summaries that touch the first 1366 x 768 screen.
import { test, expect, type Page } from '@playwright/test';
import { BASE } from '../playwright.config';

const PROGRESS = 'copilot-skills-labs:progress:v1';

const choices = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('a[href], button, input:not([type="hidden"]), select, textarea, summary')]
      .filter((el) => {
        if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
        // A skip link is clipped away until it gets focus; it is not a choice on screen.
        const cs = getComputedStyle(el);
        if (cs.clip.startsWith('rect(0') || cs.clipPath.includes('inset(50%')) return false;
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      })
      .map((el) => (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40) || el.getAttribute('aria-label') || el.tagName),
  );

test.describe('Choices on the first laptop screen', () => {
  test.use({ viewport: { width: 1366, height: 768 } });
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'the counts are for a laptop'));

  const CASES: [string, string, number][] = [
    ['home', '/', 12],
    ['path page', '/journeys/use-copilot/', 20],
    ['path page', '/journeys/retrieval-agent/', 20],
    ['step page', '/labs/agent-builder-check/?journey=retrieval-agent', 15],
    ['step page', '/labs/agent-builder-web-research/?journey=retrieval-agent', 15],
    ['step page', '/labs/level-50-see-it/?journey=use-copilot', 15],
    ['step page', '/try-one/?journey=use-copilot', 15],
  ];
  for (const [kind, path, most] of CASES) {
    test(`${kind} ${path}: at most ${most} choices`, async ({ page }) => {
      await page.goto(`${BASE}${path}`);
      const found = await choices(page);
      expect(found.length, found.join(' | ')).toBeLessThanOrEqual(most);
    });
  }
});

test.describe('Journey pages are one calm column', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('no left menu, and "On this page" is one line, not a rail', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a laptop layout');
    for (const path of ['/journeys/retrieval-agent/', '/labs/agent-builder-web-research/?journey=retrieval-agent']) {
      await page.goto(`${BASE}${path}`);
      await expect(page.locator('nav.sidebar')).toHaveCount(0);
      await expect(page.locator('.right-sidebar-panel')).toBeHidden();
      await expect(page.locator('mobile-starlight-toc summary')).toBeVisible();
    }
    // A step's screenshot uses the freed width.
    const shot = page.locator('figure[data-shot] img.bb-shot-light').first();
    await shot.scrollIntoViewIfNeeded();
    expect((await shot.boundingBox())!.width).toBeGreaterThan(800);
  });

  test('the path bar comes first, above the title, and the reading tools are one button', async ({ page }) => {
    for (const path of ['/labs/agent-builder-check/', '/labs/level-50-see-it/', '/try-one/', '/labs/level-200-build-a-helper/']) {
      await page.goto(`${BASE}${path}`);
      const bar = page.locator('[data-journey-bar="top"]');
      await expect(bar).toHaveCount(1);
      const barTop = (await bar.boundingBox())!.y;
      expect(barTop, path).toBeLessThan((await page.locator('h1').boundingBox())!.y);
      await expect(page.locator('[data-reading-fold] > summary')).toHaveText('Reading tools');
      await expect(page.locator('[data-ra-play]')).toBeHidden();
      await expect(bar.locator('[data-journey-back]')).toHaveCount(0);
      await expect(bar.locator('[data-path-all] > summary')).toBeVisible();
    }
  });
});

test.describe('The bright button never skips the step you are on', () => {
  test('a step not started yet: "Start this step" goes to the first exercise, and Next waits', async ({ page }) => {
    await page.goto(`${BASE}/labs/agent-builder-check/?journey=retrieval-agent`);
    const bar = page.locator('[data-journey-bar="top"]');
    await expect(bar.locator('[data-journey-begin]')).toHaveText('Start this step');
    await expect(bar.locator('[data-journey-next]')).toBeHidden();
    await bar.locator('[data-journey-begin]').click();
    await expect(page).toHaveURL(/agent-builder-check\/\?journey=retrieval-agent#exercise-1-title$/);
    await expect(page.locator('#exercise-1-title')).toBeInViewport();
  });

  test('a started, unfinished step resumes where you were; only a finished step shows Next', async ({ page }) => {
    // Critic (navigation round): a half-done lab offered Next and left the lab. Now the bright button resumes it.
    await page.addInitScript(([k]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, days: [], labs: { 'agent-builder-check': { ticks: { 'exercise-1': true }, checks: {} } } })); }, [PROGRESS]);
    await page.goto(`${BASE}/labs/agent-builder-check/?journey=retrieval-agent`);
    const bar = page.locator('[data-journey-bar="top"]');
    await expect(bar.locator('[data-journey-begin]')).toHaveText('Resume exercise 2');
    await expect(bar.locator('[data-journey-begin]')).toHaveAttribute('href', '#exercise-2-title');
    await expect(bar.locator('[data-journey-next]')).toBeHidden();
    const count = (await page.locator('section.bb-exercise').count());
    await page.evaluate(([k, n]) => localStorage.setItem(k, JSON.stringify({ v: 1, days: [], labs: { 'agent-builder-check': { ticks: Object.fromEntries(Array.from({ length: n }, (_, i) => [`exercise-${i + 1}`, true])), checks: {} } } })), [PROGRESS, count] as const);
    await page.reload();
    await expect(bar.locator('[data-journey-begin]')).toBeHidden();
    await expect(bar.locator('[data-journey-next]')).toBeVisible();
    await expect(bar.locator('[data-journey-next]')).toHaveAttribute('href', `${BASE}/labs/agent-builder-web-research/?journey=retrieval-agent`);
  });

  test('A0b, 3 of 5 ticked and read to exercise 4: resume there first, from the lab and from Continue', async ({ page }) => {
    const ticks = { 'exercise-1': true, 'exercise-2': true, 'exercise-3': true };
    await page.addInitScript(([k, t]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, days: [], labs: { 'level-200-build-a-helper': { ticks: t, checks: {}, at: 'exercise-4-step-2' } } })); }, [PROGRESS, ticks] as const);
    // The path page's Continue lands on the same place, not the top of the lab. (Read first: reading the lab moves the place.)
    await page.goto(`${BASE}/journeys/autonomous-agent/`);
    await expect(page.locator('[data-journey-start]')).toHaveAttribute('href', `${BASE}/labs/level-200-build-a-helper/?journey=autonomous-agent#exercise-4-step-2`);
    await page.goto(`${BASE}/labs/level-200-build-a-helper/?journey=autonomous-agent`);
    const bar = page.locator('[data-journey-bar="top"]');
    await expect(bar.locator('[data-journey-begin]')).toHaveText('Resume exercise 4');
    await expect(bar.locator('[data-journey-begin]')).toBeInViewport();
    await expect(bar.locator('[data-journey-next]')).toBeHidden();
    await bar.locator('[data-journey-begin]').click();
    await expect(page).toHaveURL(/level-200-build-a-helper\/\?journey=autonomous-agent#exercise-4-step-2$/);
    await expect(page.locator('#exercise-4-step-2')).toBeInViewport();
    // An address with its own step is a deep link: it stays where it points.
    await page.goto(`${BASE}/labs/level-200-build-a-helper/?journey=autonomous-agent#exercise-2-step-1`);
    await expect(page.locator('#exercise-2-step-1')).toBeInViewport();
    await expect(page).toHaveURL(/#exercise-2-step-1$/);
  });

  test('without JavaScript the bar still starts the step, and the end bar moves on', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${BASE}/labs/agent-builder-check/`);
    await expect(page.locator('[data-journey-place="top"] [data-journey-begin]')).toHaveAttribute('href', '#exercise-1-title');
    await expect(page.locator('[data-journey-place="end"] [data-journey-next]')).toHaveAttribute('href', `${BASE}/labs/agent-builder-web-research/?journey=retrieval-agent`);
    await context.close();
  });
});

test.describe('Each step keeps its help in one fold', () => {
  test('one "Help" button per step opens click-by-click help, Stuck, and the feedback tools', async ({ page }, info) => {
    await page.goto(`${BASE}/labs/level-50-see-it/`);
    const fold = page.locator('[data-step-fold]').first();
    await expect(fold.locator('> summary')).toContainText('Help');
    await expect(fold.locator('.bb-stephelp > summary')).toBeHidden();
    await fold.locator('> summary').click();
    await expect(fold.locator('.bb-stephelp > summary')).toBeVisible();
    // Phones keep the per-step votes behind their own "Show feedback buttons" switch (feedback.spec.ts).
    if (info.project.name === 'desktop') await expect(fold.locator('[data-suggest-step]')).toBeVisible();
  });
});

test.describe('Retrieval and Cowork pages do not offer the Bright Bikes pack', () => {
  test('the menu link to the pack is gone on their practices, helpers and guides, and stays for the inbox labs', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the menu is a laptop column');
    for (const path of ['/practice/spot-the-made-up-answer/', '/skill-worth/', '/skill-starter/', '/facilitators/retrieval-build/']) {
      await page.goto(`${BASE}${path}`);
      await expect(page.locator('nav.sidebar'), path).toHaveCount(1);
      await expect(page.locator(`nav.sidebar a[href="${BASE}/download-pack/"]`), path).toHaveCount(0);
    }
    // Retrieval and Cowork steps have no left menu at all.
    for (const path of ['/labs/agent-builder-web-research/', '/labs/level-100-learn-create-use-skills/']) {
      await page.goto(`${BASE}${path}`);
      await expect(page.locator('nav.sidebar'), path).toHaveCount(0);
    }
    await page.goto(`${BASE}/practice/sample-table/`);
    await expect(page.locator(`nav.sidebar a[href="${BASE}/download-pack/"]`)).toHaveCount(1);
  });
});

test.describe('The picker keeps its answer when you come back', () => {
  test('Back from the path page shows the same verdict again, and nothing is stored', async ({ page }) => {
    await page.goto(`${BASE}/journeys/pick/`);
    for (const [name, value] of [['goal', 'answers'], ['opens', 'chat'], ['who', 'team']]) {
      await page.locator(`input[name="pick-${name}"][value="${value}"]`).check();
      await page.locator('[data-pick-next]').click();
    }
    await expect(page.locator('[data-pick-title]')).toHaveText('Build a retrieval agent');
    await page.locator('[data-pick-page]').click();
    await expect(page).toHaveURL(/\/journeys\/retrieval-agent\/$/);
    await page.goBack();
    await expect(page.locator('[data-pick-result]')).toBeVisible();
    await expect(page.locator('[data-pick-title]')).toHaveText('Build a retrieval agent');
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('copilot-skills-labs:')))).toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
    // "Change my answers" starts again and clears the address.
    await page.locator('[data-pick-again]').click();
    await expect(page).toHaveURL(/\/journeys\/pick\/$/);
  });
});

test.describe('On a phone, a mission page folds its details so exercise 1 comes sooner', () => {
  // Retrieval, Cowork and task steps, setup steps too (parity fix 1). Use pages keep their own Details box.
  const PAGES = ['/labs/agent-builder-web-research/', '/labs/cowork-plugins-share/', '/labs/studio-create-agent/'];
  const PARTS = ['#lab-details-title', '#need-title', '#setup-title'];
  const top = (page: Page) => page.locator('#exercise-1-title').evaluate((el) => el.getBoundingClientRect().top + scrollY);

  test('390 x 844: one closed Details box holds lab details, what you need and before you start', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of PAGES) {
      await page.goto(`${BASE}${path}`);
      const fold = page.locator('[data-phone-fold]');
      await expect(fold, path).toHaveCount(1);
      await expect(fold, path).not.toHaveAttribute('open');
      for (const part of PARTS) await expect(fold.locator(part), `${path} ${part}`).toBeHidden();
      const closed = await top(page);
      await fold.locator('> summary').click();
      for (const part of PARTS) await expect(fold.locator(part), `${path} ${part}`).toBeVisible();
      // The Lab details box inside opens with it, so there is one fold to open, not two.
      await expect(fold.locator('[data-lab-details-fold] table'), path).toBeVisible();
      expect(closed, `${path}: exercise 1 comes sooner`).toBeLessThan((await top(page)) - 300);
    }
  });

  test('1366 x 768: a laptop folds the same box, with its summary, so step 1 comes sooner there too', async ({ page }) => {
    // Independent review (navigation round, 21 Dec 2026): laptops had 4 to 9 screens before step 1. The box now folds
    // on every screen, like a phone and like a Use page. One click opens it, and nothing inside is lost.
    await page.setViewportSize({ width: 1366, height: 768 });
    for (const path of PAGES) {
      await page.goto(`${BASE}${path}`);
      const fold = page.locator('[data-phone-fold]');
      await expect(fold, path).not.toHaveAttribute('open');
      await expect(fold.locator('> summary'), path).toBeVisible();
      for (const part of PARTS) await expect(fold.locator(part), `${path} ${part}`).toBeHidden();
      const closed = await top(page);
      await fold.locator('> summary').click();
      for (const part of PARTS) await expect(fold.locator(part), `${path} ${part}`).toBeVisible();
      expect(closed, `${path}: exercise 1 comes sooner`).toBeLessThan((await top(page)) - 300);
    }
  });

  test('a setup step folds too, so its step 1 comes within three screens, and a Use page keeps its own Details box', async ({ page }) => {
    // Parity critic fix 1 (#72): a setup step kept its needs open on a phone, so T0 step 1 sat 15.4 screens down.
    // Its needs card now sits in the same closed Details box as every other v2 page; one tap opens it.
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/labs/agent-builder-check/', '/labs/studio-setup-mission/']) {
      await page.goto(`${BASE}${path}`);
      const fold = page.locator('[data-phone-fold]');
      await expect(fold, path).toHaveCount(1);
      await expect(fold.locator('#need-title'), path).toBeHidden();
      expect((await top(page)) / 844, `${path}: screens to step 1`).toBeLessThanOrEqual(3);
      await fold.locator('> summary').click();
      await expect(fold.locator('#need-title'), path).toBeVisible();
    }
    await page.goto(`${BASE}/labs/level-50-see-it/`);
    await expect(page.locator('[data-phone-fold]')).toHaveCount(0);
    await expect(page.locator('[data-mission-details]')).toHaveCount(1);
  });

  test('a link to a heading inside the box opens it first', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/labs/cowork-plugins-share/#need-title`);
    await expect(page.locator('[data-phone-fold]')).toHaveAttribute('open', '');
    await expect(page.locator('#need-title')).toBeInViewport();
  });

  test('without JavaScript the box is open on a phone, so the page reads', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/labs/cowork-plugins-share/`);
    await expect(page.locator('[data-phone-fold]')).toHaveAttribute('open', '');
    await expect(page.locator('#setup-title')).toBeVisible();
    await context.close();
  });
});