// S8: the Cowork path (C0, C1, C3, C2, C4). Each test fails on a page that breaks an owner rule:
// no Power Platform foundations, a quiz that teaches what you need, drafts earn nothing,
// readable with no JavaScript, fits a phone, and passes axe.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { BASE } from '../playwright.config';
import { openPhoneFold } from './helpers';
import { LEVEL_START } from '../src/data/level-starts.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PATH = ['cowork-check', 'level-100-learn-create-use-skills', 'cowork-plugins-share', 'cowork-projects', 'cowork-safe-delegation'];
// The live capture wave (2026-12-14) finished every product picture on four pages; wave 8b (the C1 5.4 "after"
// picture) finished the skills lab, so no Cowork page is a draft now.
const DRAFTS: string[] = [];
const FOUNDATIONS = ['environment', 'solution', 'publisher', 'connection_reference', 'environment_variable'];
const lab = (slug: string) => parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${slug}.md`, 'utf8'))![1]);
const url = (slug: string) => `${BASE}/labs/${slug}/`;
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('Cowork path pages', () => {
  for (const slug of PATH) {
    test(`${slug}: finish line first, the five build rows say Not needed, and walked only when every picture is real`, async ({ page }) => {
      await page.goto(url(slug));
      const promise = await page.locator('.bb-promise').boundingBox();
      const card = await page.locator('[data-scenario-card]').boundingBox();
      expect(promise!.y).toBeLessThan(card!.y);
      await expect(page.locator('[data-mission-chips] .bb-chip-path')).toContainText('Extend Cowork with skills and plugins');
      if (DRAFTS.includes(slug)) await expect(page.locator('[data-mission-chips] [data-not-walked]')).toContainText('Not walked yet');
      else {
        await expect(page.locator('[data-mission-chips] [data-not-walked]')).toHaveCount(0);
        await expect(page.locator('[data-mission-chips] [data-last-verified]')).toHaveCount(1);
      }
      // On a phone, What you need sits in the closed Details box (PhoneFold, trunk #72).
      await openPhoneFold(page);
      await expect(page.locator('[data-need-line]')).toContainText('Nothing to build or set up first.');
      const need = page.locator('[data-what-you-need]');
      await need.locator('[data-need-rows] > summary').click();
      for (const row of FOUNDATIONS) await expect(need.locator(`tr[data-row="${row}"]`)).toContainText('Not needed');
      await expect(page.locator('[data-solution-card] [data-current]')).toHaveText(/^Cowork skill\? No\. Your own skills save to your OneDrive\./);
      // No {{ui:id}} token leaks into the page as raw text.
      await expect(page.locator('main')).not.toContainText('{{ui:');
      // The Cowork path is not inbox triage: no bike-shop host, practice inbox or desks (owner decision).
      await expect(page.locator('#quiz .bb-char')).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Try the practice inbox' })).toHaveCount(0);
      await expect(page.locator('[data-desk-callout]')).toHaveCount(0);
    });
  }

  test('every quiz answer works; a finished page earns its badge slot, and the draft earns nothing', async ({ page }) => {
    test.setTimeout(90_000);
    for (const slug of PATH) {
      await page.goto(url(slug));
      const questions = lab(slug).quiz.questions as { options: { text: string; correct: boolean }[] }[];
      const fields = page.locator('#quiz fieldset[data-q]');
      for (const [i, q] of questions.entries()) {
        for (const o of q.options.filter((x) => x.correct)) await fields.nth(i).getByLabel(o.text, { exact: true }).check();
        await fields.nth(i).getByRole('button', { name: 'Check my answer' }).click();
      }
      await expect(page.locator('[data-summary]'), slug).toContainText(`quiz best ${questions.length} of ${questions.length}`);
      await expect(page.locator('#quiz'), slug).not.toContainText('Max says');
    }
    await page.goto(`${BASE}/trophies/`);
    for (const slug of PATH) await expect(page.locator(`[data-slot="${slug}"]`)).toHaveCount(DRAFTS.includes(slug) ? 0 : 1);
    await expect(page.locator('[data-xp]')).not.toHaveText('0');
  });

  test('the what-you-need question marks every foundation wrong, with a reason', async ({ page }) => {
    await page.goto(url('cowork-plugins-share'));
    const field = page.locator('#quiz fieldset[data-q]').filter({ hasText: 'What do you need to build this?' });
    await field.getByLabel('A solution', { exact: true }).check();
    await field.getByRole('button', { name: 'Check my answer' }).click();
    await expect(field).toContainText('Not on this path. Your own skills save to your OneDrive.');
    await expect(page.locator('#quiz')).not.toContainText('Do you need a solution?');
  });

  test('every page reads without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const slug of PATH) {
      await page.goto(url(slug));
      for (const sel of ['[data-scenario-card]', '[data-what-you-need]', '#exercise-1', '[data-mission-traps]', '#quiz', '[data-mission-cleanup]']) {
        await expect(page.locator(sel).first(), `${slug} ${sel}`).toBeVisible();
      }
      await expect(page.locator('#exercise-1 li').first()).toBeVisible();
    }
    await context.close();
  });

  test.describe('on a 390 by 844 phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });
    test('no page scrolls sideways and axe finds nothing', async ({ page }) => {
      test.setTimeout(120_000);
      for (const slug of PATH) {
        await page.goto(url(slug));
        expect(await noOverflow(page), slug).toBeLessThanOrEqual(0);
        expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations, slug).toEqual([]);
      }
    });
  });
});

test.describe('The skill tools on the Cowork path', () => {
  test('the plugins lab links to the Skill Starter, and both tools show the 50 skill limit', async ({ page }) => {
    await page.goto(url('cowork-plugins-share'));
    await page.locator('main a[href$="/skill-starter/"]').first().click();
    await expect(page.getByRole('heading', { name: 'Write your skill' })).toBeVisible();
    await expect(page.locator('main')).toContainText('Cowork keeps up to 50 custom skills.');
    await page.goto(`${BASE}/skill-worth/`);
    await expect(page.locator('main')).toContainText('Cowork keeps up to 50 custom skills.');
  });

  test('the reframed skills lab sits on the Cowork path, between the access check and the plugins lab', async ({ page }) => {
    await page.goto(url('level-100-learn-create-use-skills'));
    // Parity fix 4 (#72): the step bar is the one previous and next on a path step; it keeps ?journey= without JavaScript.
    const nav = page.locator('[data-journey-place="end"]:not([hidden])');
    await expect(page.locator('.bb-prevnext')).toHaveCount(0);
    await expect(nav.locator('[data-journey-prev]')).toHaveAttribute('href', `${url('cowork-check')}?journey=cowork-skills`);
    await expect(nav.locator('[data-journey-next]')).toHaveAttribute('href', `${url('cowork-plugins-share')}?journey=cowork-skills`);
    // What already worked stays: the no-sign-in pack and the two browser tools. On a phone the pack line sits in the
    // closed Details box (PhoneFold, trunk #72).
    await openPhoneFold(page);
    await expect(page.getByRole('link', { name: 'download the Bright Bikes pack', exact: true })).toBeVisible();
    for (const tool of ['skill-worth', 'skill-starter']) await expect(page.locator(`main a[href$="/${tool}/"]`).first()).toBeVisible();
  });

  test('C1 5.4 shows the real 81 picture as the after, and folds an optional stretch with one worked challenge', async ({ page }) => {
    await page.goto(url('level-100-learn-create-use-skills'));
    const after = page.locator('#exercise-5 [data-step-compare] [data-compare-side="after"]');
    await expect(after.locator('img[src*="c1-skill-report-after"]').first()).toBeAttached();
    await expect(after).not.toContainText('Picture coming');
    const stretch = page.locator('#exercise-5 [data-step-stretch]');
    await expect(stretch).toHaveCount(1);
    await expect(stretch).not.toHaveAttribute('open', '');
    await stretch.locator('summary').click();
    await expect(stretch.locator('summary')).toHaveText('Optional: Make it even better');
    await expect(stretch.locator('li')).toHaveCount(4);
    await expect(stretch.locator('li').first()).toContainText('Worked for you:');
    await expect(stretch.locator('li strong')).toHaveCount(1);
    await expect(stretch).toContainText('Re-check costs about 120–130 credits, so batch your edits first.');
  });
});

// New path pages sort before the level labs, so "the first lab at a level" is not a safe rule.
test('each Start Level N link points to its LEVEL_START slug', async ({ page }) => {
  await page.goto(`${BASE}/`);
  // Trunk (#72): the Phase 16 header has no "Levels" bar; the Start Level N links live in the home ladder
  // inside "More ways to learn". Each one must still point at its LEVEL_START slug.
  for (const [level, slug] of Object.entries(LEVEL_START)) {
    const links = page.getByRole('link', { name: `Start Level ${level}`, exact: true, includeHidden: true });
    await expect(links.first()).toBeAttached();
    for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) expect(href, `Start Level ${level}`).toBe(`${BASE}/labs/${slug}/`);
  }
});