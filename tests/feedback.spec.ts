import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BASE } from '../playwright.config';
import { PUBLIC_EXPORT } from '../scripts/lib/public-export.mjs';
import { latestNews } from '../src/lib/changelog.mjs';
import { openStepHelp, pickTheme } from './helpers';

const LAB = `${BASE}/labs/level-50-see-it/`;
const NEW_PAGES = ['/feedback/', '/roadmap/', '/changelog/', '/you-said-we-did/'];

// Phones hide per-step votes below the task until the learner asks for them. Calm layout (#72): every step's votes
// sit in its one "Help" fold, so the fold opens first.
async function showStepVotes(page: import('@playwright/test').Page, project: string) {
  await openStepHelp(page);
  if (project !== 'mobile') return;
  await page.getByRole('button', { name: 'Show feedback buttons on each step' }).click();
}

test.describe('header and home', () => {
  // Phase 16: the header keeps the name, search and theme, and its places are now Paths, Practice, Tools and
  // Facilitators (site-ia S6). "Report a problem" and "Start here" moved to every footer, so they stay one click away.
  test('header has the name, the places, search and theme; report and start here are in every footer', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the mobile header folds these into the menu');
    await page.goto(`${BASE}/`);
    const header = page.locator('header');
    await expect(header.locator('.site-title')).toBeVisible();
    await expect(header.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Paths' })).toBeVisible();
    await expect(header.locator('starlight-theme-select')).toBeVisible();
    await expect(header.locator('site-search')).toBeVisible();
    const footer = page.locator('.bb-footer');
    await expect(footer.getByRole('link', { name: 'Report a problem' })).toHaveAttribute('href', /issues\/new/);
    await expect(footer.getByRole('link', { name: 'Start here' })).toHaveAttribute('href', `${BASE}/how-to-use/`);
  });

  test('phones can always reach the theme picker and a report link', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'phone layout only');
    for (const p of ['/', '/labs/', '/labs/level-50-see-it/', '/simulator/', '/how-to-use/']) {
      await page.goto(`${BASE}${p}`);
      const menu = page.locator('button.sl-menu-button');
      if (await menu.isVisible()) await menu.click();
      await expect(page.locator('starlight-theme-select select:visible'), p).toHaveCount(1);
      await expect(page.locator('.bb-footer').getByRole('link', { name: 'Report a problem' }), p).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), p).toBeLessThanOrEqual(1);
    }
  });

  // Phase 16: the product names now sit in the two group headings and the path cards, as plain text.
  test('product names are text only, with no images or icons, and the honest access notes stay', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.getByRole('link', { name: /^(read more|more|here|click here)$/i })).toHaveCount(0);
    const heads = page.locator('[data-journey-group] .jr-group-head');
    await expect(heads).toContainText(['Microsoft Copilot', 'Copilot Studio']);
    await expect(page.locator('[data-journey-cards]')).toContainText('Power Platform');
    expect(await heads.locator('img, svg, picture').count()).toBe(0);
    expect(await page.locator('[data-journey-cards] img, [data-journey-cards] picture').count()).toBe(0);
    // Calm home (#72, critic fix 5): "No sign-in" now leads the first card instead of a separate link.
    await expect(page.locator('[data-journey-card="use-copilot"] .jr-card-lines')).toContainText('First win in 5 minutes. No sign-in.');
    await expect(page.locator('[data-journey-card="task-agent"] [data-access-chip]')).toHaveText('Needs Copilot Studio and credits');
  });
});

test.describe('lab cards', () => {
  test('opening the floor and ceiling keeps the learner on the catalogue', async ({ page, isMobile }) => {
    await page.goto(`${BASE}/labs/`);
    await page.locator('#by-level > summary').click();
    const url = page.url();
    const fold = page.locator('[data-lab-card]:visible .bb-card-more').first();
    const summary = fold.locator('summary');
    if (isMobile) await summary.tap();
    else await summary.click();
    await expect(fold.locator('dl')).toBeVisible();
    await expect(page).toHaveURL(url);
  });

  test('cards show the details and the filters narrow them', async ({ page }) => {
    await page.goto(`${BASE}/labs/`);
    // Navigation round: the level list is one closed disclosure under the mini labs; open it as a learner would.
    await page.locator('#by-level > summary').click();
    const cards = page.locator('[data-lab-card]');
    const all = await cards.count();
    expect(all).toBeGreaterThanOrEqual(4);
    await expect(cards.first()).toContainText('What you need');
    await page.locator('label.bb-filter-opt', { hasText: '200' }).click();
    // As many cards as there are Level 200 labs (the architect's tour adds one), and no others.
    const level200 = await page.locator('[data-lab-card][data-level="200"]').count();
    expect(level200).toBeGreaterThanOrEqual(1);
    expect(level200).toBeLessThan(all);
    await expect(page.locator('[data-filter-status]')).toContainText(`Showing ${level200} of ${all} labs.`);
    await expect(page.locator('[data-lab-card]:visible')).toHaveCount(level200);
    await expect(page.locator('[data-lab-card][data-level="200"]:visible')).toHaveCount(level200);
    await expect(page.locator('#level-50')).toBeHidden();
    await page.locator('input[name="level"][value=""]').check({ force: true });
    await expect(page.locator('[data-lab-card]:visible')).toHaveCount(all);
  });
});

test.describe('was this helpful', () => {
  test('a vote is saved on this device and No offers a filled-in issue link', async ({ page }) => {
    await page.goto(LAB);
    const box = page.locator('.bb-helpful-page[data-ready="true"]');
    await box.getByRole('button', { name: 'No' }).click();
    await expect(box.getByRole('button', { name: 'No' })).toHaveAttribute('aria-pressed', 'true');
    const link = box.locator('[data-helpful-issue]');
    await expect(link).toBeVisible();
    const url = new URL((await link.getAttribute('href'))!);
    expect(url.searchParams.get('template')).toBe('page-feedback.yml');
    expect(url.searchParams.get('page')).toBe(new URL(LAB, 'http://x').pathname);
    expect(url.searchParams.get('step')).toBe('whole page');
    expect(url.searchParams.get('date')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    await page.reload();
    await expect(page.locator('.bb-helpful-page[data-ready="true"]').getByRole('button', { name: 'No' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('each step has its own vote and links', async ({ page }, info) => {
    await page.goto(LAB);
    await showStepVotes(page, info.project.name);
    const steps = page.locator('.bb-steps > li');
    const n = await steps.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const li = steps.nth(i);
      await expect(li.locator('[data-helpful]')).toHaveCount(1);
      await expect(li.locator('a[data-suggest-step]')).toHaveCount(1);
    }
    const first = steps.first().locator('[data-helpful]');
    await first.getByRole('button', { name: 'No' }).click();
    const url = new URL((await first.locator('[data-helpful-issue]').getAttribute('href'))!);
    expect(url.searchParams.get('step')).toMatch(/^exercise-1-step-1$/);
  });

  test('voting sends nothing and the No link holds only lab, step, page, date and vote', async ({ page, context }, info) => {
    await page.goto(LAB);
    await showStepVotes(page, info.project.name);
    await expect(page.locator('.bb-helpful-page[data-ready="true"]')).toBeVisible();
    const sent: string[] = [];
    // Lazy pictures may load as the page scrolls. Anything that could carry data must not.
    page.on('request', (r) => {
      const local = new URL(r.url()).host === new URL(page.url()).host;
      if (!local || r.method() !== 'GET' || ['fetch', 'xhr', 'ping', 'eventsource', 'websocket'].includes(r.resourceType())) sent.push(`  `);
    });
    await page.locator('.bb-helpful-page').getByRole('button', { name: 'No' }).click();
    const step = page.locator('.bb-steps > li').first().locator('[data-helpful]');
    await step.getByRole('button', { name: 'No' }).click();
    await step.getByRole('button', { name: 'Yes' }).click();
    await step.getByRole('button', { name: 'No' }).click();
    await page.waitForTimeout(500);
    expect(sent).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    const url = new URL((await step.locator('[data-helpful-issue]').getAttribute('href'))!);
    expect([...url.searchParams.keys()].sort()).toEqual(['date', 'labels', 'page', 'step', 'template', 'title', 'vote']);
    expect(url.searchParams.get('title')).toContain('level-50-see-it');
    expect(url.searchParams.get('labels')).toContain('lab:level-50-see-it');
  });

  test('voting works with the keyboard only', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'keyboard test runs on desktop');
    await page.goto(LAB);
    const yes = page.locator('.bb-helpful-page[data-ready="true"]').getByRole('button', { name: 'Yes' });
    await yes.focus();
    await page.keyboard.press('Enter');
    await expect(yes).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Tab');
    const no = page.locator('.bb-helpful-page').getByRole('button', { name: 'No' });
    await expect(no).toBeFocused();
    await page.keyboard.press('Space');
    await expect(no).toHaveAttribute('aria-pressed', 'true');
    await expect(yes).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('feedback summary page', () => {
  test('lists votes, saves them as a file and clears them', async ({ page }) => {
    await page.goto(LAB);
    await page.locator('.bb-helpful-page[data-ready="true"]').getByRole('button', { name: 'Yes' }).click();
    await page.goto(`${BASE}/feedback/`);
    await expect(page.locator('[data-fb-total]')).toContainText('1 vote');
    await expect(page.locator('[data-fb-list] tbody tr')).toHaveCount(1);
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save my votes as a file' }).click()]);
    expect(download.suggestedFilename()).toMatch(/^my-feedback-\d{4}-\d{2}-\d{2}\.json$/);
    const body = JSON.parse(await (await download.createReadStream()).toArray().then((c) => Buffer.concat(c).toString('utf8')));
    expect(JSON.stringify(body)).toContain('level-50-see-it');
    await page.getByRole('button', { name: 'Clear my votes' }).click();
    await expect(page.locator('[data-fb-empty]')).toBeVisible();
    await expect(page.locator('[data-fb-status]')).toContainText('cleared');
  });

  test('works without JavaScript for reading', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/feedback/`);
    await expect(page.locator('[data-fb-nojs]')).toBeVisible();
    await expect(page.locator('[data-fb-controls]')).toBeHidden();
    await ctx.close();
  });
});

test.describe('new pages', () => {
  for (const p of NEW_PAGES) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${p} passes axe in ${theme}`, async ({ page }) => {
        await page.goto(`${BASE}${p}`);
        await pickTheme(page, theme);
        const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(r.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      });
    }
  }

  test('you said, we did has real rows with sources', async ({ page }) => {
    await page.goto(`${BASE}/you-said-we-did/`);
    const rows = page.locator('.bb-yswd > li');
    expect(await rows.count()).toBeGreaterThanOrEqual(10);
    // The public copy leaves the reviews out, so its rows have no "Read the review" link.
    if (!PUBLIC_EXPORT) await expect(rows.first().getByRole('link')).toHaveAttribute('href', /docs\/findings\//);
  });

  test('changelog lists the releases from CHANGELOG.md', async ({ page }) => {
    await page.goto(`${BASE}/changelog/`);
    await expect(page.getByRole('heading', { level: 2, name: /feedback and a new header/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /the first build/ })).toBeVisible();
    // Learners read this page: no build codes, test hooks or unfinished-check marks.
    await expect(page.locator('main')).not.toContainText(/Phase \d|Release candidate|data-journey-bar|not yet checked/);
  });

  test('the "what is new" note keeps a quoted question inside its sentence', () => {
    const md = '## 1.0\n\n### Added\n\n- One question: "Which path?" Pick it on the home page. More.\n';
    expect(latestNews(md, 1)?.lines).toEqual(['One question: "Which path?" Pick it on the home page.']);
  });
});

test.describe('search', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Search ranking is the same on every screen.'));

  test('the search box puts an agent lesson before the catalogue', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await page.locator('site-search [data-open-modal]').click();
    const search = page.getByRole('dialog', { name: 'Search' });
    await search.getByPlaceholder('Search').fill('how do i make an agent');
    await expect(search.locator('.pagefind-ui__result-title a').first()).toHaveAttribute('href', `${BASE}/labs/studio-create-agent/`);
  });

  test('a how-to question does not open the fix finder, and an error still does', async ({ page }) => {
    await page.goto(`${BASE}/`);
    const top = (q: string) =>
      page.evaluate(async ({ q, base }) => {
        const pf = await import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`);
        // The search box uses Starlight's ranking settings, not Pagefind's own defaults.
        await pf.options({ ranking: { pageLength: 0.1, termFrequency: 0.1, termSaturation: 2, termSimilarity: 9 } });
        const s = await pf.search(q);
        return (await s.results[0].data()).url as string;
      }, { q, base: BASE });
    expect(await top('how do i make an agent')).not.toBe(`${BASE}/oops/`);
    expect(await top('error')).toBe(`${BASE}/oops/`);
  });
});

test.describe('zoom and motion', () => {
  for (const path of ['/', '/labs/', '/feedback/', '/labs/level-50-see-it/']) {
    test(`${path} has no sideways scroll at 200 percent zoom`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'zoom is a desktop check');
      // 1280 px wide at 200 percent zoom is a 640 px CSS viewport.
      await page.setViewportSize({ width: 640, height: 450 });
      await page.goto(`${BASE}${path}`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over).toBeLessThanOrEqual(1);
    });
  }

  test('helpful buttons do not animate with reduced motion', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(LAB);
    const d = await page
      .locator('.bb-helpful-btn')
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration.split(',').map((s) => parseFloat(s)));
    expect(Math.max(...d)).toBeLessThanOrEqual(0.01);
    await ctx.close();
  });
});
