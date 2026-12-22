// Pilot U0 (/try-one/) and U1 (level-50-see-it) on contract v2: where you are, finish line first,
// honest completion, the quiz, phone, no JavaScript, accessibility and the role lenses.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { BASE } from '../playwright.config';
import { pickTheme } from './helpers';

const U0 = `${BASE}/try-one/`;
const U1 = `${BASE}/labs/level-50-see-it/`;
const KEY = 'copilot-skills-labs:progress:v1';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const lab = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync('src/content/labs/level-50-see-it.md', 'utf8'))![1]);
const ownKeys = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('copilot-skills-labs:')));
const axe = async (page: Page) => {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
};

test.describe('Where you are: Use Copilot every day, step n of 4', () => {
  test('U0 is step 1 of 4, marked practice, and points to U1 next', async ({ page }) => {
    await page.goto(U0);
    const bar = page.locator('[data-path-step]');
    await expect(bar).toContainText('Use Copilot every day');
    await expect(bar.locator('[data-path-n]')).toHaveText('Step 1 of 4');
    await expect(bar.locator('[data-path-practice]')).toHaveText('Practice');
    await expect(bar.locator('[data-path-prev]')).toHaveCount(0);
    await expect(bar.locator('[data-path-next]')).toHaveAttribute('href', `${U1}?journey=use-copilot`);
    await expect(page.locator('[data-path-end-next]')).toHaveAttribute('href', U1);
    await expect(bar).toBeInViewport();
  });

  test('U1 is step 2 of 4, with previous, next and all four steps', async ({ page }) => {
    await page.goto(U1);
    const bar = page.locator('[data-path-step]');
    await expect(bar.locator('[data-path-n]')).toHaveText('Step 2 of 4');
    // Every step link in All steps keeps the path (navigation round, 21 Dec 2026).
    await expect(bar.locator('[data-path-prev]')).toHaveAttribute('href', `${U0}?journey=use-copilot`);
    await expect(bar.locator('[data-path-next]')).toHaveAttribute('href', `${BASE}/labs/level-100-ask-and-delegate/?journey=use-copilot`);
    await bar.locator('[data-path-all] > summary').click();
    const items = bar.locator('[data-path-all] li');
    await expect(items).toHaveCount(4);
    await expect(bar.locator('[aria-current="step"]')).toContainText('See it - the Monday inbox (you are here)');
    await expect(items.first()).toContainText('Practice, never counts as done.');
    await expect(bar).toBeInViewport();
  });
});

test.describe('Finish line first', () => {
  // Critic fix 2 (#74): the one path bar now sits above the title on every step, so the lab body starts with the finish
  // line. Nothing but the bar and the title (with its one "Reading tools" button) comes before it.
  test('U1: nothing but the path bar and the title come before the finish line, and it shows on the first screen', async ({ page }) => {
    await page.goto(U1);
    const order = await page.locator('[data-lab] > *').evaluateAll((els) =>
      els.filter((el) => (el as HTMLElement).offsetParent !== null || el.tagName === 'NAV').slice(0, 3).map((el) => (el.matches('[data-path-step]') ? 'path' : el.matches('.bb-promise') ? 'finish' : el.className)));
    expect(order[0]).toBe('finish');
    const [barY, titleY, finishY] = await Promise.all(['[data-path-step]', 'h1', '.bb-promise'].map(async (s) => (await page.locator(s).first().boundingBox())!.y));
    expect(barY).toBeLessThan(titleY);
    expect(titleY).toBeLessThan(finishY);
    const finish = page.locator('.bb-promise .bb-promise-text');
    await expect(finish).toHaveText(lab.promise);
    await expect(finish).toBeInViewport();
    // The scenario card follows, then the chips. The story is not repeated in the finish line.
    await expect(page.locator('.bb-promise .bb-scenario')).toHaveCount(0);
    const tops = await Promise.all(['.bb-promise', '[data-scenario-card]', '[data-mission-chips]', '[data-mission-details]', '#exercise-1'].map(async (s) => (await page.locator(s).boundingBox())!.y));
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    await expect(page.locator('[data-scenario-card] dt').nth(2)).toHaveText('What you get');
    const need = page.locator('[data-need-line]');
    await expect(need).toContainText('You need: Copilot Chat with a work or school account.');
    await expect(need).toContainText('Nothing to build or set up first.');
    // Walked live on 2026-12-13: a real date, shown once, in the chips.
    await expect(page.locator('[data-mission-chips] [data-last-verified] time')).toHaveAttribute('datetime', '2026-12-13');
    await expect(page.locator('[data-not-walked]')).toHaveCount(0);
    await expect(page.locator('[data-banner="draft"]')).toHaveCount(0);
    await expect(page.locator('[data-mission-chips] .bb-chip-credits-v2')).toContainText('None on the floor path');
    await expect(page.locator('tr[data-row="credits"]')).toContainText('Optional');
    // Critic fix 1: first decision, why, plain words, lab details, what you need and before you start wait in one closed fold.
    const fold = page.locator('[data-mission-details]');
    await expect(fold).not.toHaveAttribute('open', /.*/);
    for (const sel of ['[data-first-decision]', '[data-mission-why]', '[data-mission-model]', '[data-what-you-need]', '.bb-setup']) await expect(fold.locator(sel)).toHaveCount(1);
    await expect(fold.locator('[data-what-you-need]')).toBeHidden();
    // Critic fix 7: what it saves, honestly, near the top, with a jump to the learner's own box.
    const saves = page.locator('[data-saves-line]');
    await expect(saves).toContainText('What it saves: we have not timed a real team yet.');
    await saves.locator('[data-saves-jump]').click();
    await expect(page.locator('#before-after-title')).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    // The path bar's bright button starts the step; the need line no longer repeats it (navigation round).
    await expect(need.locator('[data-start-step]')).toHaveCount(0);
    await page.locator('[data-journey-bar="top"] [data-journey-begin]').click();
    await expect(page.locator('#exercise-1-title')).toBeInViewport();
  });

  test('U0: the finish line comes straight after the path bar and the title, then the scenario card', async ({ page }) => {
    await page.goto(U0);
    const first = await page.locator('.sl-markdown-content > *').evaluateAll((els) => els.slice(0, 2).map((el) => (el.matches('[data-path-step]') ? 'path' : el.matches('[data-t1-lead]') ? 'finish' : el.querySelector('[data-scenario-card]') ? 'scenario' : el.className)));
    expect(first).toEqual(['finish', 'scenario']);
    const [barY, titleY] = await Promise.all(['[data-path-step]', 'h1'].map(async (s) => (await page.locator(s).first().boundingBox())!.y));
    expect(barY).toBeLessThan(titleY);
    await expect(page.locator('[data-t1-lead]')).toBeInViewport();
    await expect(page.locator('[data-t1-level]')).toHaveText('Level 50');
    await expect(page.locator('[data-t1-credits]')).toHaveText('No credits used');
  });

  // #64's tester rule L-a on the two path pages. The path bar stands in for Phase 16's journey bar, which
  // replaces it (u0-u1-notes.md row 4), so the bar's budget (48 px desktop, 104 px phone) is spent on the path
  // bar first; only the part it does not use is added as a stand-in. Stacking both bars puts U1's phone finish
  // line 79 px below the first screen, which is why Phase 16 must replace the path bar, not sit above it.
  for (const [w, h, bar] of [[1366, 768, 48], [390, 844, 104]] as const) {
    test(`at ${w} x ${h}, both finish lines end on the first screen with the journey bar budget`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await context.newPage();
      for (const [url, finish] of [[U0, '[data-t1-lead]'], [U1, '.bb-promise']] as const) {
        await page.goto(url);
        const path = (await page.locator('[data-path-step]').first().boundingBox())!.height;
        await page.evaluate((height) => {
          if (document.querySelector('[data-journey-bar]') || height <= 0) return;
          const stand = document.createElement('div');
          stand.setAttribute('data-journey-bar', 'stand-in');
          stand.style.height = `${height}px`;
          const main = document.querySelector('main')!;
          main.insertBefore(stand, main.firstChild);
        }, Math.max(0, bar - path));
        const bottom = await page.locator(finish).evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
        expect(bottom, `${url} finish line bottom`).toBeLessThanOrEqual(h);
      }
      // On U1 the notices (report link, progress line, resume) come after the finish line and the need line.
      const need = await page.locator('[data-need-line]').evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
      const notes = await page.locator('[data-site-notes-top]').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
      expect(notes).toBeGreaterThan(need);
      await context.close();
    });
  }
});

test.describe('Honest completion', () => {
  test('U0 has no quiz and no ticks, and finishing it saves nothing and earns nothing', async ({ page }) => {
    await page.goto(U0);
    await expect(page.locator('fieldset[data-q], [data-tick], #quiz')).toHaveCount(0);
    await expect(page.locator('[data-t1-never-done]')).toHaveText('Practice only. It never ticks a lab or a path.');
    await page.locator('[data-choice="draft"] > summary').click();
    await page.locator('[data-sentence="s2"] > summary').click();
    await page.locator('[data-t1-replace] > summary').click();
    await expect(page.locator('[data-t1-finish]')).toBeVisible();
    expect(await ownKeys(page)).toEqual([]);
    await page.goto(`${BASE}/progress/`);
    // Trunk (#72): Level 200 and 300 are v2 drafts since #81, so the ladder counts the two released levels, 50 and 100.
    await expect(page.locator('[data-stat="levels"]')).toHaveText('0 of 4'); // Levels 50 to 300: A3 left draft in waves 13a and 13b, and A0b (Level 200) in wave 13e (#72).
    await expect(page.locator('[data-stat="badges"]')).toHaveText('0');
  });

  test('U1 quiz: the right answers pass, a wrong one does not, and a pass alone is not done', async ({ page }) => {
    await page.goto(U1);
    const fields = page.locator('#quiz fieldset[data-q]');
    await expect(fields).toHaveCount(lab.quiz.questions.length);
    // First a wrong answer on question 1: it shows the reason and does not pass.
    const q1 = lab.quiz.questions[0];
    await fields.nth(0).getByLabel(q1.options.find((o: any) => !o.correct).text, { exact: true }).check();
    await fields.nth(0).getByRole('button', { name: 'Check my answer' }).click();
    await expect(fields.nth(0)).toContainText(q1.options.find((o: any) => !o.correct).why);
    for (const [i, q] of lab.quiz.questions.entries()) {
      if (i === 0) continue;
      for (const o of q.options.filter((x: any) => x.correct)) await fields.nth(i).getByLabel(o.text, { exact: true }).check();
      await fields.nth(i).getByRole('button', { name: 'Check my answer' }).click();
    }
    const line = page.locator('[data-score-line]');
    await expect(line).toContainText(`${lab.quiz.questions.length - 1} of ${lab.quiz.questions.length}`);
    await page.locator('[data-quiz-reset]').click();
    for (const [i, q] of lab.quiz.questions.entries()) {
      for (const o of q.options.filter((x: any) => x.correct)) await fields.nth(i).getByLabel(o.text, { exact: true }).check();
      await fields.nth(i).getByRole('button', { name: 'Check my answer' }).click();
    }
    await expect(line).toHaveText(`Quiz passed: ${lab.quiz.questions.length} of ${lab.quiz.questions.length}. You caught every one.`);
    // The three required exercises are a separate finish line. The pilot card and the stretch are extra (critic fix 5).
    await expect(page.locator('[data-score-exercises]')).toHaveText('Exercises: 0 of 3 ticked. Tick each one to finish the lab.');
    await expect(page.locator('[data-summary]')).toContainText('0 of 3 exercises ticked (the 2 optional ones are extra)');
    await expect(page.locator('#exercise-4 [data-optional-chip]')).toContainText('Optional.');
    await expect(page.locator('#exercise-5 [data-optional-chip]')).toContainText('Optional.');
  });

  test('U1: ticking the three required exercises finishes the lab without the optional card or stretch', async ({ page }) => {
    await page.goto(U1);
    for (const n of [1, 2, 3]) await page.locator(`[data-tick="exercise-${n}"]`).check();
    await expect(page.locator('[data-summary]')).toContainText('3 of 3 exercises ticked');
    const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), KEY);
    expect(saved.labs['level-50-see-it'].ticks['exercise-4']).toBeUndefined();
    expect(saved.labs['level-50-see-it'].ticks['exercise-5']).toBeUndefined();
  });
});

test.describe('Pictures, before and after, and the role lenses', () => {
  test('a real capture carries its own numbered outline; a site picture gets one drawn by the page', async ({ page }) => {
    await page.goto(U1);
    // Run 4's capture: the outline and number are in the picture, so the page draws nothing over it.
    const burned = page.locator('#exercise-3-step-2');
    await expect(burned.locator('.bb-step-text .bb-marker[data-marker="1"]')).toHaveCount(1);
    await expect(burned.locator('.bb-step-text .bb-marker[data-marker="2"]')).toHaveCount(1);
    await expect(burned.locator('figure[data-shot]')).toHaveAttribute('data-highlight-mode', 'burned');
    await expect(burned.locator('figure[data-shot]')).toHaveAttribute('data-highlight', '1,2');
    await expect(burned.locator('[data-boxes]')).toHaveCount(0);
    await expect(burned.locator('img.bb-shot-light')).toHaveAttribute('src', `${BASE}/screenshots/level-50-see-it/copilot-chat-email-pasted.light.webp`);
    await expect(burned.locator('figcaption')).toContainText('Taken on');
    // This site's own page: the page draws the outline, hidden from screen readers.
    const overlay = page.locator('#exercise-1-step-1');
    await expect(overlay.locator('figure[data-shot]')).toHaveAttribute('data-highlight-mode', 'overlay');
    await expect(overlay.locator('[data-boxes="light"] .bb-hl[data-box="1"]')).toHaveCount(1);
    await expect(overlay.locator('[data-boxes="light"]')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.getByText('Placeholder picture')).toHaveCount(0);
  });

  test('before and after works out the learner\'s own difference and stores nothing', async ({ page }) => {
    await page.goto(U1);
    const box = page.locator('[data-before-after]');
    await expect(box).toContainText('not measured yet');
    await box.getByLabel('Before: by hand, in minutes').fill('5');
    await box.getByLabel('After: with Copilot, in minutes').fill('2');
    await expect(box.locator('[data-ba-out]')).toHaveText("Now check Copilot's two lines against Sam's email. Tick the box if they are right.");
    await box.getByLabel("I checked it. Copilot's answer was right.").check();
    await expect(box.locator('[data-ba-out]')).toContainText('You saved about 3 minutes on one email.');
    // Critic fix 2: slower with Copilot is a fair result for one short email, never the learner's fault.
    await box.getByLabel('Before: by hand, in minutes').fill('1');
    await box.getByLabel('After: with Copilot, in minutes').fill('2.5');
    await expect(box.locator('[data-ba-out]')).toHaveText(/^By hand was faster this time\. That is normal for one short email/);
    await expect(box).not.toContainText('Fast but wrong');
    await expect(box).not.toContainText('clearer prompt');
    await expect(box.locator(`a[href="${BASE}/labs/level-100-learn-create-use-skills/"]`)).toHaveCount(1);
    expect((await ownKeys(page)).filter((k) => k !== KEY)).toEqual([]);
  });

  test('the role lenses still work beside the path bar', async ({ page }) => {
    await page.goto(U0);
    const picker = page.locator('[data-desk-picker="try-one"]');
    await expect(picker.locator('a[data-desk]')).toHaveCount(4);
    await picker.locator('a[data-desk="cfo"]').click();
    await expect(page).toHaveURL(/\/desks\/cfo\/#try-one$/);
    await page.goto(U1);
    await expect(page.locator('[data-desk-callout] a[href$="/desks/"]')).toHaveCount(1);
  });
});

test.describe('Phone, no JavaScript and accessibility', () => {
  test('390 x 844: the path bar and the finish line are on the first screen, with no sideways scroll', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    for (const [url, finish] of [[U0, '[data-t1-lead]'], [U1, '.bb-promise']] as const) {
      await page.goto(url);
      await expect(page.locator('[data-path-n]')).toBeInViewport();
      await expect(page.locator(finish)).toBeInViewport();
      const bar = (await page.locator('[data-path-step]').boundingBox())!;
      expect(bar.height, `${url} path bar height`).toBeLessThan(130);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    }
    await context.close();
  });

  test('without JavaScript both pages read, the path bar works and the quiz shows its answers', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(U0);
    await expect(page.locator('[data-path-n]')).toHaveText('Step 1 of 4');
    await page.goto(U1);
    await expect(page.locator('[data-path-n]')).toHaveText('Step 2 of 4');
    await page.locator('[data-path-all] > summary').click();
    await expect(page.locator('[data-path-all] li')).toHaveCount(4);
    for (const sel of ['[data-scenario-card]', '[data-mission-chips]', '[data-mission-details]', '[data-mission-traps]', '[data-mission-keep]']) await expect(page.locator(sel)).toBeVisible();
    // The fold opens without JavaScript.
    await page.locator('[data-mission-details] > summary').click();
    await expect(page.locator('[data-what-you-need]')).toBeVisible();
    await expect(page.locator('[data-before-after] table')).toBeVisible();
    await expect(page.locator('[data-ba-form]')).toBeHidden();
    await expect(page.locator('#quiz fieldset[data-q] [data-nojs]').first()).toBeVisible();
    await expect(page.locator('[data-boxes]').first()).toBeAttached();
    await context.close();
  });

  for (const [name, url] of [['U0', U0], ['U1', U1]] as const) {
    test(`${name} has no axe violations in light and dark`, async ({ page }) => {
      await page.goto(url);
      await pickTheme(page, 'light');
      await axe(page);
      await pickTheme(page, 'dark');
      await axe(page);
    });
  }
});

// Separate tester pass (docs/findings/tester-u0-u1.md): what confused a first-time learner.
test.describe('Tester U0-U1 fixes', () => {
  test('U0 says step 1 of 4 at the bottom too, and names step 2 in the next link', async ({ page }) => {
    await page.goto(U0);
    const end = page.locator('[data-path-end]');
    await expect(end.locator('[data-path-end-n]')).toHaveText('You are on step 1 of 4');
    await expect(end).not.toContainText('Step 2 of 4');
    await expect(end.locator('[data-path-end-next]')).toContainText('Next, step 2: See it - the Monday inbox');
  });

  test('a wrong pick on a one-answer question calls the right one "The right answer", not "Also right"', async ({ page }) => {
    await page.goto(U1);
    const q1 = page.locator('#quiz fieldset[data-q]').first();
    const wrong = lab.quiz.questions[0].options.findIndex((o: any) => !o.correct);
    const right = lab.quiz.questions[0].options.findIndex((o: any) => o.correct);
    await q1.locator('input').nth(wrong).check();
    await q1.getByRole('button', { name: 'Check my answer' }).click();
    await expect(q1.locator(`li[data-option="${right}"] [data-verdict]`)).toHaveText('The right answer.');
    await expect(q1).not.toContainText('Also right.');
  });

  test('the overlay number sits outside the outline, and zoom keeps the outline with one full stop', async ({ page }) => {
    await page.goto(U1);
    const step = page.locator('#exercise-1-step-1');
    const box = step.locator('figure [data-boxes="light"] .bb-hl[data-box="1"]');
    await box.scrollIntoViewIfNeeded();
    const b = (await box.boundingBox())!;
    const n = (await box.locator('.bb-hl-num').boundingBox())!;
    // The number may touch the 3-pixel border, never the words inside it.
    expect(n.x + n.width).toBeLessThanOrEqual(b.x + 3);
    expect(n.y + n.height).toBeLessThanOrEqual(b.y + 3);
    await step.locator('figure .bb-shot-link').click();
    const dialog = page.locator('dialog.bb-lightbox');
    await expect(dialog).toBeVisible();
    const zoomBox = dialog.locator('[data-zoom-boxes] [data-boxes="light"] .bb-hl[data-box="1"]');
    await expect(zoomBox).toBeVisible();
    await expect(dialog.locator('p')).not.toContainText('..');
    // The drawn box lands where the step's pixel box is, on the picture as shown.
    const img = dialog.locator('img');
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
    const mark = lab.exercises[0].steps[0].screenshot.highlight.marks[0].box;
    const geo = await img.evaluate((i: HTMLImageElement) => {
      const r = i.getBoundingClientRect();
      const s = Math.min(r.width / i.naturalWidth, r.height / i.naturalHeight);
      return { left: r.left + (r.width - i.naturalWidth * s) / 2, top: r.top + (r.height - i.naturalHeight * s) / 2, s };
    });
    const z = (await zoomBox.boundingBox())!;
    expect(Math.abs(z.x - (geo.left + mark.x * geo.s))).toBeLessThanOrEqual(2);
    expect(Math.abs(z.y - (geo.top + mark.y * geo.s))).toBeLessThanOrEqual(2);
    expect(Math.abs(z.width - mark.width * geo.s)).toBeLessThanOrEqual(2);
  });

  test('each "Check your result" box has its own name', async ({ page }) => {
    await page.goto(U1);
    const names = await page.locator('aside.bb-check').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    expect(names.length).toBe(lab.exercises.length);
    expect(new Set(names).size).toBe(names.length);
    expect(names[0]).toBe('Check your result, exercise 1');
  });
});
