import { test, expect, type Page, type Route } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { BASE } from '../playwright.config';
import { openPhoneFold, pickTheme } from './helpers';

const LAB = `${BASE}/labs/sample-placeholder/`;
const SLUG = 'sample-placeholder';
const KEY = 'copilot-skills-labs:progress:v1';
const raw = readFileSync('src/content/labs/sample-placeholder.md', 'utf8');
const lab = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)![1]);
const prompts: string[] = lab.exercises.flatMap((e: any) => e.steps.map((s: any) => s.prompt).filter(Boolean));
const steps: number = lab.exercises.reduce((n: number, e: any) => n + e.steps.length, 0);

/** Answer one fieldset by option text. */
async function answer(page: Page, fieldset: ReturnType<Page['locator']>, texts: string[]) {
  for (const t of texts) await fieldset.getByLabel(t, { exact: true }).check();
  await fieldset.getByRole('button', { name: 'Check my answer' }).click();
}

test.describe('copy button', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('copies the exact multi-line prompt', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium only');
    await page.goto(LAB);
    const buttons = page.getByRole('button', { name: /^Cop(y|ied)$/ });
    await expect(buttons).toHaveCount(prompts.length);
    for (let i = 0; i < prompts.length; i++) {
      await buttons.nth(i).click();
      await expect(buttons.nth(i)).toContainText('Copied');
      const text = await page.evaluate(() => navigator.clipboard.readText());
      expect(text.replace(/\r\n/g, '\n')).toBe(prompts[i].replace(/\s+$/, ''));
      expect(text.includes('\n')).toBe(true);
    }
  });

  test('announces the copy to screen readers', async ({ page }) => {
    await page.goto(LAB);
    await page.getByRole('button', { name: /^Cop(y|ied)$/ }).first().click();
    await expect(page.getByRole('status').filter({ hasText: 'Prompt copied' })).toHaveCount(1);
  });
});

test('prompt lines are not hard-wrapped in the page', async ({ page }) => {
  await page.goto(LAB);
  const texts = await page.locator('.bb-prompt-body code').allTextContents();
  expect(texts).toEqual(prompts.map((p) => p.replace(/\s+$/, '')));
});

test('lab page has every template part', async ({ page }) => {
  await page.goto(LAB);
  await expect(page.getByRole('heading', { name: 'Lab details' })).toBeVisible();
  await expect(page.getByText('The finish line', { exact: true })).toBeVisible();
  await expect(page.locator('.bb-promise + .bb-details')).toHaveCount(1);
  await expect(page.getByText('Placeholder lab.')).toBeVisible();
  await expect(page.locator('.bb-badge-preview').first()).toBeVisible();
  await expect(page.locator('.bb-chip-credits')).toContainText('Floor: None');
  await expect(page.locator('time[datetime="2026-12-10"]').first()).toBeVisible();
  await expect(page.locator('details.bb-details-box')).not.toHaveAttribute('open', '');
  await expect(page.locator('.bb-exercise')).toHaveCount(lab.exercises.length);
  for (const [idx, e] of lab.exercises.entries()) {
    await expect(page.locator('.bb-exercise').nth(idx).locator('.bb-steps > li')).toHaveCount(e.steps.length);
  }
  await expect(page.getByText('Bring your own work', { exact: true })).toBeVisible();
  await expect(page.locator('#quiz')).toBeVisible();
});

test.describe('the template banner shows only on the sample lab', () => {
  const labs = readdirSync('src/content/labs').filter((f) => f.endsWith('.md')).map((f) => {
    const d = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${f}`, 'utf8'))![1]);
    return { slug: d.slug as string, sample: !!d.sample, placeholder: !!d.placeholder };
  });

  test('there is one sample lab per contract version and at least one real lab', () => {
    // sample-mission-v2 tests the contract v2 mission template (S2). It is template-only, like the first.
    expect(labs.filter((l) => l.sample).map((l) => l.slug).sort()).toEqual(['sample-mission-v2', SLUG]);
    expect(labs.filter((l) => l.sample).every((l) => l.placeholder)).toBe(true);
    expect(labs.some((l) => !l.sample)).toBe(true);
  });

  for (const l of labs) {
    test(`${l.slug}`, async ({ page }) => {
      await page.goto(`${BASE}/labs/${l.slug}/`);
      const template = page.getByText('only tests the lab template');
      if (l.sample) {
        await expect(template).toBeVisible();
        await expect(page.locator('[data-banner="draft"]')).toHaveCount(0);
      } else {
        await expect(template).toHaveCount(0);
        await expect(page.getByText('Placeholder lab.')).toHaveCount(0);
        await expect(page.locator('[data-banner="draft"]')).toHaveCount(l.placeholder ? 1 : 0);
      }
    });
  }
});

test('every step has a Show me picture with alt text, a date and a note', async ({ page }) => {
  await page.goto(LAB);
  const shots = page.locator('figure.bb-shot');
  await expect(shots).toHaveCount(steps);
  for (let i = 0; i < steps; i++) {
    const s = shots.nth(i);
    await expect(s.getByText('Show me', { exact: true })).toBeVisible();
    await expect(s.locator('img.bb-shot-light')).toHaveAttribute('alt', /\S{10,}/);
    await expect(s.locator('img.bb-shot-dark')).toHaveAttribute('alt', /\S{10,}/);
    const placeholder = (await s.locator('.bb-shot-link').getAttribute('data-placeholder')) === 'yes';
    await expect(s.locator('figcaption')).toContainText(placeholder ? 'not a real screenshot' : 'may have changed');
    await expect(s.locator('figcaption time')).toHaveAttribute('datetime', '2026-12-10');
  }
  const hasHelp = await page.locator('details.bb-help').first();
  await expect(hasHelp).not.toHaveAttribute('open', '');
});

test('the light picture shows in light mode and the dark picture in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => localStorage.setItem('starlight-theme', 'light'));
  await page.goto(LAB);
  const shot = page.locator('figure.bb-shot').first();
  await shot.scrollIntoViewIfNeeded();
  await expect(shot.locator('img.bb-shot-light')).toBeVisible();
  await expect(shot.locator('img.bb-shot-light')).not.toHaveJSProperty('naturalWidth', 0);
  await expect(shot.locator('img.bb-shot-dark')).toBeHidden();
  await pickTheme(page, 'dark');
  await expect(shot.locator('img.bb-shot-dark')).toBeVisible();
  await expect(shot.locator('img.bb-shot-dark')).not.toHaveJSProperty('naturalWidth', 0);
  await expect(shot.locator('img.bb-shot-light')).toBeHidden();
});

test.describe('pictures on a poor connection', () => {
  const FIRST = `${BASE}/screenshots/level-50-see-it/sim-inbox.light.webp`;
  const MANY = `${BASE}/labs/level-200-build-a-helper/`;
  const isPicture = (url: URL) => url.pathname.startsWith(`${BASE}/screenshots/`);
  const srcsOf = (page: Page, theme: 'light' | 'dark') =>
    page.locator(`[data-lab] img.bb-shot-${theme}`).evaluateAll((imgs) => imgs.map((i) => new URL((i as HTMLImageElement).src).pathname));

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('starlight-theme', 'light'));
  });

  test('a slow picture says so in its own space, then takes over', async ({ page }) => {
    let held: Route | undefined;
    await page.route((url) => url.pathname === FIRST, (route) => { held = route; });
    await page.goto(`${BASE}/labs/level-50-see-it/`, { waitUntil: 'domcontentloaded' });
    const img = page.locator(`img.bb-shot-light[src="${FIRST}"]`);
    const frame = page.locator('.bb-shot-frame', { has: img });
    const boxes = frame.locator('.bb-shot-boxes.bb-shot-light');
    await frame.scrollIntoViewIfNeeded();
    const height = (await frame.boundingBox())!.height;
    expect(await frame.evaluate((el) => getComputedStyle(el, '::before').content)).toContain('Picture loading');
    await expect.poll(() => frame.evaluate((el) => getComputedStyle(el, '::before').opacity)).toBe('1');
    await expect(boxes).toBeHidden();
    await expect(frame.getByText('This picture is taking a long time.')).toBeVisible({ timeout: 20_000 });
    await expect(frame.getByRole('link', { name: 'Open the picture in a new tab' })).toHaveAttribute('href', new RegExp(`${FIRST}$`));
    expect((await frame.boundingBox())!.height).toBe(height);
    await frame.getByRole('button', { name: 'Try again' }).focus();
    await held!.continue();
    await expect(frame.locator('[data-picture-state]')).toHaveCount(0);
    await expect(img).toHaveClass(/bb-img-ok/);
    await expect(boxes).toBeVisible();
    // The keyboard's place stays on the picture when the note goes.
    await expect(frame.locator('.bb-shot-link')).toBeFocused();
  });

  test('Try again on a slow picture brings it in while the first request is still open', async ({ page }) => {
    await page.route((url) => url.pathname === FIRST && !url.search, () => {}); // never answered
    await page.goto(`${BASE}/labs/level-50-see-it/`, { waitUntil: 'domcontentloaded' });
    const img = page.locator(`img.bb-shot-light[src^="${FIRST}"]`);
    const frame = page.locator('.bb-shot-frame', { has: img });
    await frame.scrollIntoViewIfNeeded();
    await expect(frame.getByText('This picture is taking a long time.')).toBeVisible({ timeout: 20_000 });
    await frame.getByRole('button', { name: 'Try again' }).click();
    await expect(img).toHaveClass(/bb-img-ok/);
    await expect(frame.locator('[data-picture-state]')).toHaveCount(0);
    await expect(frame.locator('.bb-shot-link')).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: 'Picture loaded.' })).toHaveCount(1);
    // Zoom uses the picture that arrived, not the address that is still waiting.
    await frame.locator('.bb-shot-link').click();
    await expect(page.getByRole('dialog').locator('img')).toHaveClass(/bb-img-ok/);
  });

  test('a failed picture says so, and Try again brings it back by keyboard', async ({ page }) => {
    let tries = 0;
    await page.route((url) => url.pathname === FIRST, (route) => (tries++ ? route.continue() : route.abort('connectionfailed')));
    await page.goto(`${BASE}/labs/level-50-see-it/`);
    const img = page.locator(`img.bb-shot-light[src^="${FIRST}"]`);
    const frame = page.locator('.bb-shot-frame', { has: img });
    await frame.scrollIntoViewIfNeeded();
    await expect(frame.getByText('This picture did not load.')).toBeVisible();
    await expect(frame.locator('.bb-shot-boxes.bb-shot-light')).toBeHidden();
    await frame.getByRole('button', { name: 'Try again' }).focus();
    await page.keyboard.press('Enter');
    await expect(frame.locator('[data-picture-state]')).toHaveCount(0);
    await expect(img).not.toHaveJSProperty('naturalWidth', 0);
    await expect(frame.locator('.bb-shot-link')).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: 'Picture loaded.' })).toHaveCount(1);
  });

  test('a failed wide picture keeps its space on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    const lab = `${BASE}/labs/agent-builder-ground-in-files/`;
    const img = page.locator('img.bb-shot-light[src*="/r2-attach-cloud-files."]');
    const frame = page.locator('.bb-shot-frame', { has: img });
    await page.goto(lab);
    await frame.scrollIntoViewIfNeeded();
    await expect(img).toHaveClass(/bb-img-ok/);
    const loaded = (await frame.boundingBox())!.height;
    await page.route(isPicture, (route) => route.abort('connectionfailed'));
    await page.reload();
    await frame.scrollIntoViewIfNeeded();
    await expect(frame.getByText('This picture did not load.')).toBeVisible();
    // Its long alt text must not stretch the picture and move the steps below.
    await expect.poll(async () => Math.abs((await frame.boundingBox())!.height - loaded)).toBeLessThan(1);
    await expect(frame.getByRole('button', { name: 'Try again' })).toBeInViewport({ ratio: 1 });
    await expect(frame.getByRole('link', { name: 'Open the picture in a new tab' })).toBeInViewport({ ratio: 1 });
    // No room for the description here, so it is left out, not cut in half. It returns where it fits.
    await expect(frame.locator('.bb-shot-state-alt:visible')).toHaveCount(0);
    await page.setViewportSize({ width: 1280, height: 900 });
    await frame.scrollIntoViewIfNeeded();
    await expect(frame.locator('.bb-shot-state-alt:visible')).toBeInViewport({ ratio: 1 });
    // A late page font can make only the description taller.
    await page.addStyleTag({ content: '.bb-shot-state-alt { font-size: 6rem !important; }' });
    await expect(frame.locator('.bb-shot-state-alt:visible')).toHaveCount(0);
  });

  test('the smallest failed pictures still show the title and both actions', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.route(isPicture, (route) => route.abort('connectionfailed'));
    for (const [lab, picture] of [['autonomous-setup-import', 'mail-run-succeeded'], ['autonomous-setup-import', 'level-200-build-a-helper/activity'], ['agent-builder-check', 'r1-knowledge-settings']]) {
      await page.goto(`${BASE}/labs/${lab}/`);
      const frame = page.locator('.bb-shot-frame', { has: page.locator(`img.bb-shot-light[src*="/${picture}."]`) });
      await frame.scrollIntoViewIfNeeded();
      const box = frame.locator('[data-picture-state="failed"].bb-shot-light');
      for (const part of [box.getByText('This picture did not load.'), box.getByRole('button'), box.getByRole('link')]) {
        await expect(part).toBeInViewport({ ratio: 1 });
      }
    }
  });

  test('pictures far down are asked for before scrolling, for the theme on screen only', async ({ page }) => {
    const asked = new Set<string>();
    page.on('request', (r) => { const url = new URL(r.url()); if (isPicture(url)) asked.add(url.pathname); });
    await page.goto(MANY);
    const light = await srcsOf(page, 'light');
    const dark = (await srcsOf(page, 'dark')).filter((s) => !light.includes(s));
    expect(light.length).toBeGreaterThan(10);
    await expect.poll(() => light.filter((s) => !asked.has(s)), { timeout: 20_000 }).toEqual([]);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect(dark.filter((s) => asked.has(s))).toEqual([]);
    await pickTheme(page, 'dark');
    await expect.poll(() => dark.filter((s) => !asked.has(s)), { timeout: 20_000 }).toEqual([]);
  });

  test('with data saving on, pictures still wait until the learner gets near', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }));
    const asked = new Set<string>();
    page.on('request', (r) => asked.add(new URL(r.url()).pathname));
    await page.goto(MANY);
    // Early loading is queued as an idle task at page load, so it would have run before this one.
    await page.evaluate(() => new Promise((done) => requestIdleCallback(() => done(null), { timeout: 3000 })));
    const light = await srcsOf(page, 'light');
    expect(asked.has(light.at(-1)!)).toBe(false);
    expect(await page.locator('[data-lab] img.bb-shot-light').evaluateAll((imgs) => imgs.every((i) => (i as HTMLImageElement).loading === 'lazy'))).toBe(true);
  });
});

test('click to zoom opens a dialog that closes with Escape', async ({ page }) => {
  await page.goto(LAB);
  const link = page.locator('.bb-shot-link').first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  const dialog = page.getByRole('dialog', { name: 'Larger picture' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close picture' })).toBeFocused();
  await expect(dialog.locator('img')).toHaveAttribute('alt', /Placeholder picture/);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('reveal and stuck open and close', async ({ page }) => {
  await page.goto(LAB);
  const reveal = page.locator('details.bb-reveal').first();
  await expect(reveal).not.toHaveAttribute('open', '');
  await reveal.locator('summary').click();
  await expect(reveal.locator('p')).toBeVisible();
  const stuck = page.locator('details.bb-stuck').first();
  await stuck.locator('summary').click();
  await expect(stuck.locator('dd').first()).toBeVisible();
});

test('lab details work from the keyboard', async ({ page }) => {
  await page.goto(LAB);
  await page.locator('details.bb-details-box > summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('details.bb-details-box')).toHaveAttribute('open', '');
});

test.describe('knowledge check', () => {
  test('a wrong answer gets a plain explanation and a retry, a right one is saved', async ({ page }) => {
    await page.goto(LAB);
    const fs = page.locator('[data-check-q="exercise-1"] fieldset');
    await answer(page, fs, [lab.exercises[0].check.incorrect.answer]);
    await expect(fs.locator('[data-result]')).toContainText('Read the notes');
    await expect(fs.locator('[data-result]')).toContainText('Not quite.');
    await fs.getByRole('button', { name: 'Try again' }).click();
    await answer(page, fs, [lab.exercises[0].check.correct.answer]);
    await expect(fs.locator('[data-result]')).toContainText('Max says');
    const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
    expect(saved.labs[SLUG].checks['exercise-1']).toBe(true);
  });

  test('"I can see this" ticks persist across a reload', async ({ page }) => {
    await page.goto(LAB);
    await page.getByLabel('I can see this on my screen').first().check();
    await expect(page.locator('[data-summary]')).toContainText('1 of 2 exercises ticked');
    await page.reload();
    await expect(page.getByLabel('I can see this on my screen').first()).toBeChecked();
  });
});

test.describe('end-of-lab quiz', () => {
  const qs = lab.quiz.questions;
  const rightTexts = (i: number) => qs[i].options.filter((o: any) => o.correct).map((o: any) => o.text);
  const wrongText = (i: number) => qs[i].options.find((o: any) => !o.correct).text;

  test('has 3 or 4 short questions, single and multiple choice', async ({ page }) => {
    await page.goto(LAB);
    const n = await page.locator('#quiz fieldset[data-q]').count();
    expect(n).toBeGreaterThanOrEqual(3);
    expect(n).toBeLessThanOrEqual(4);
    expect(await page.locator('#quiz input[type=radio]').count()).toBeGreaterThan(0);
    expect(await page.locator('#quiz input[type=checkbox]').count()).toBeGreaterThan(0);
  });

  test('scores, explains, saves, passes, and lets you retry', async ({ page }) => {
    await page.goto(LAB);
    const fields = page.locator('#quiz fieldset[data-q]');
    await answer(page, fields.nth(0), [wrongText(0)]);
    await expect(fields.nth(0).locator('[data-why]:not([hidden])').first()).toBeVisible();
    await answer(page, fields.nth(1), rightTexts(1));
    await answer(page, fields.nth(2), rightTexts(2));
    await expect(page.locator('[data-score-line]')).toHaveText('Quiz passed: 2 of 3. Look back at the decision you missed.');
    await expect(page.locator('[data-score-review] a')).toHaveText(['Look at question 1 again']);
    await expect(page.locator('[data-score-review] a')).toHaveAttribute('href', '#' + (await fields.nth(0).getAttribute('id')));
    await expect(page.locator('[data-score-exercises]')).toContainText('Tick each one to finish the lab.');
    let saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
    expect(saved.labs[SLUG].quiz).toMatchObject({ best: 2, total: 3, passed: true, attempts: 1 });

    await page.getByRole('button', { name: 'Try the quiz again' }).click();
    await expect(page.locator('[data-score]')).toBeHidden();
    for (const [i] of qs.entries()) await answer(page, fields.nth(i), rightTexts(i));
    await expect(page.locator('[data-score-line]')).toHaveText('Quiz passed: 3 of 3. You caught every one.');
    await expect(page.locator('[data-score-review]')).toBeHidden();
    saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
    expect(saved.labs[SLUG].quiz).toMatchObject({ best: 3, attempts: 2 });

    await page.reload();
    await expect(page.locator('[data-score-best]')).toContainText('best score so far: 3 out of 3');
  });

  test('a failed quiz does not pass or celebrate', async ({ page }) => {
    await page.goto(LAB);
    const fields = page.locator('#quiz fieldset[data-q]');
    for (const [i] of qs.entries()) await answer(page, fields.nth(i), [wrongText(i)]);
    await expect(page.locator('[data-score-line]')).toContainText('Try again to pass');
    await expect(page.locator('.bb-celebrate')).toHaveCount(0);
    const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
    expect(saved.labs[SLUG].quiz.passed).toBe(false);
  });

  test('checking an answer keeps keyboard focus in the quiz', async ({ page }) => {
    await page.goto(LAB);
    const fields = page.locator('#quiz fieldset[data-q]');
    const first = fields.first();
    await first.getByRole('radio').first().focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await expect(first.getByRole('button', { name: 'Check my answer' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(first.getByRole('status')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(fields.nth(1).locator('input').first()).toBeFocused();
  });

  test('passing shows the celebration, and the badge is on the trophy shelf', async ({ page }) => {
    await page.goto(LAB);
    const fields = page.locator('#quiz fieldset[data-q]');
    for (const [i] of qs.entries()) await answer(page, fields.nth(i), rightTexts(i));
    const card = page.locator('.bb-celebrate-card');
    await expect(card).toBeVisible();
    await expect(card).toContainText('You passed the quiz and won the quiz badge');
    await expect(card.getByRole('button', { name: 'Close' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.bb-celebrate')).toHaveCount(0);

    await page.goto(`${BASE}/trophies/`);
    const coin = page.locator(`[data-coin][data-title="${lab.title}"]`);
    await expect(coin).toHaveAttribute('data-state', 'earned');
    await expect(coin).toHaveAttribute('aria-pressed', 'false');
    await expect(coin.locator('.bb-coin-inner')).toHaveCSS('animation-name', 'none');
    await coin.click();
    await expect(coin).toHaveClass(/is-flipped/);
    await expect(coin).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Make a quiz certificate' })).toBeVisible();
    await expect(page.locator('[data-streak]')).toContainText('1 day in a row');
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the celebration is skipped but the pass is still shown', async ({ page }) => {
    const loaded: string[] = [];
    page.on('request', (request) => loaded.push(request.url()));
    await page.goto(LAB);
    const qs = lab.quiz.questions;
    const fields = page.locator('#quiz fieldset[data-q]');
    for (const [i, q] of qs.entries()) await answer(page, fields.nth(i), q.options.filter((o: any) => o.correct).map((o: any) => o.text));
    await expect(page.locator('[data-score-line]')).toContainText('Quiz passed');
    await expect(page.locator('.bb-celebrate')).toHaveCount(0);
    expect(loaded.some((url) => /\/celebrate[.-]/.test(url))).toBe(false);
  });
});

test('a help note can be made for a friend', async ({ browser }) => {
  const ctx = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  await page.goto(LAB);
  await page.locator('details.bb-stuck').first().locator('summary').click();
  await page.getByRole('button', { name: 'Make a help note' }).first().click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain('Sample lab - sort one email');
  expect(text).toContain('exercise 1');
  expect(text).toContain('do not share passwords');
  await ctx.close();
});

test('the Oops finder lists every stuck item and filters', async ({ page }) => {
  await page.goto(`${BASE}/oops/`);
  const labs = readdirSync('src/content/labs')
    .filter((f) => f.endsWith('.md'))
    .map((f) => parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${f}`, 'utf8'))![1]));
  // Template sample labs are for maintainers, so their placeholder Stuck boxes stay off the learner list.
  for (const l of labs.filter((x: any) => x.sample)) await expect(page.locator('.bb-oops-list')).not.toContainText(l.title);
  const items = labs
    .filter((l: any) => !l.sample)
    .flatMap((l: any) =>
      l.exercises.flatMap((e: any) =>
        e.stuck.map((s: any) => `${s.problem} ${s.fix} ${l.title} ${e.verb}: ${e.title}`.toLowerCase()),
      ),
    );
  await expect(page.locator('[data-oops-item]:visible')).toHaveCount(items.length);
  const matches = items.filter((t: string) => t.includes('price') && t.includes('list')).length;
  expect(matches).toBeGreaterThan(0);
  expect(matches).toBeLessThan(items.length);
  await page.getByLabel(/Type a word/).fill('price list');
  await expect(page.locator('[data-oops-item]:visible')).toHaveCount(matches);
  await page.getByLabel(/Type a word/).fill('zzzz');
  await expect(page.locator('[data-oops-count]')).toHaveText('No match yet. Try one word like "copy", or clear the search to see every fix.');
});

test('the print cheat sheet holds every prompt', async ({ page }) => {
  await page.goto(LAB);
  const texts = await page.locator('.bb-cheat-block pre').allTextContents();
  expect(texts).toEqual(prompts.map((p) => p.replace(/\s+$/, '')));
  await expect(page.locator('.bb-cheat')).toBeHidden();
});

test.describe('What you should see cards', () => {
  const L50 = `${BASE}/labs/level-50-see-it/`;
  // Contract v2: a drawing never stands in for a product step on a released mission page. Level 50 and both Level 100
  // inbox labs (U2, U3) now show real pictures or pack-file cards. Trunk (#72): capture wave 13b replaced Level 300's
  // last drawing card, so no lab of any kind shows one now. The rule still holds for any drawing card that comes back:
  // it is marked as a drawing, and the drawings banner never shows on a page without one. The light-only check still
  // runs on L100.
  const L100 = `${BASE}/labs/level-100-ask-and-delegate/`;

  test('a drawing is marked as a drawing wherever one shows, and no learner lab shows one now', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'one scan of the built files is enough');
    let learnerDrawings = 0;
    for (const slug of readdirSync('dist/labs', { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
      const html = readFileSync(`dist/labs/${slug}/index.html`, 'utf8');
      const cards = html.match(/<figure class="bb-see bb-see-drawing"[\s\S]*?<\/figure>/g) ?? [];
      for (const card of cards) {
        expect(card, slug).toContain('Drawing, not a real screenshot');
        expect(card, slug).toMatch(/data-coming[^>]*>Real screenshot coming</);
        expect(card, slug).toMatch(/aria-label="[^"]*Not a real screenshot\."/);
      }
      if (!cards.length) expect(html, slug).not.toContain('data-banner="drawings"');
      if (!slug.startsWith('sample-')) learnerDrawings += cards.length;
    }
    expect(learnerDrawings).toBe(0);
    await page.goto(L100);
    await expect(page.locator('figure[data-see="drawing"]')).toHaveCount(0);
  });

  test('a file card shows the real lines from the pack file', async ({ page }) => {
    await page.goto(L50);
    const real = readFileSync('pack/bright-bikes/emails/04-angry-customer.eml', 'utf8').split(/\r?\n/)[0];
    const card = page.locator('figure[data-see="file"]').filter({ hasText: real }).first();
    await expect(card).toContainText('04-angry-customer.eml');
    // Level 50 is a Use page, so its card is compact: the lines show, and the whole file waits in the "Read all" fold.
    await expect(card.locator('pre.bb-see-lines')).toContainText(real);
    await expect(card.locator('[data-see-more] > summary')).toContainText('Read all');
  });

  test('on a Use page a file card is compact: one header line, the lines, and the rest folded', async ({ page }) => {
    // Capture wave 13f (#72) put a real picture on U2 2.1, so the check moves to U3 5.2. It still shows a file card,
    // and its words name a second pack file, which keeps its own "What is" block.
    await page.goto(`${BASE}/labs/level-100-catch-up-and-follow-up/`);
    const step = page.locator('#exercise-5-step-2');
    const card = step.locator('figure[data-see-compact]');
    await expect(card.locator('figcaption')).toContainText('Message 4 has the real date.');
    const head = card.locator('[data-see-more] > summary');
    await expect(head.locator('code')).toContainText('digest-3-days.md');
    await expect(head).toContainText('Read all');
    const box = (await head.boundingBox())!;
    expect(box.height, 'the header is one line').toBeLessThan(50);
    const lines = readFileSync('pack/bright-bikes/catch-up/digest-3-days.md', 'utf8').split(/\r?\n/);
    const shown = lines.slice(38).find((l) => l.trim().length > 3)!.trim();
    await expect(card.locator('pre.bb-see-lines')).toContainText(shown);
    await expect(step.locator('.bb-step-file')).toHaveCount(1);
    await expect(step.locator('.bb-step-file')).toContainText('practice-ai-summary.md');
    // The fold keeps what the old card said: what the file is, where the lines come from, and the whole file.
    const body = card.locator('.bb-see-more-body');
    await expect(body).toBeHidden();
    await head.click();
    await expect(body).toContainText('What is digest-3-days.md?');
    await expect(body).toContainText('This is the real text from line 39 of the file from the pack.');
    await expect(body).toContainText(lines.slice(0, 38).find((l) => l.trim().length > 10)!.trim().replace(/^#+\s*/, ''));
    // A page on another path keeps the full card.
    await page.goto(`${BASE}/labs/level-100-learn-create-use-skills/`);
    await expect(page.locator('figure[data-see="file"]').first()).toBeAttached();
    await expect(page.locator('figure[data-see-compact]')).toHaveCount(0);
  });

  test('no step reuses a light picture in dark mode any more', async ({ page }) => {
    // Capture wave 10 (#72) gave L100's last three light-only pictures their real dark pair. The note
    // ("no dark-mode picture yet", Screenshot.astro data-light-only) stays for any future capture without a dark file.
    await page.goto(L100);
    await expect(page.locator('figure.bb-shot')).not.toHaveCount(0);
    await expect(page.locator('figure.bb-shot [data-light-only]')).toHaveCount(0);
    const learner = readFileSync('docs/findings/screenshot-gap-report.md', 'utf8').split('\n').find((l) => l.startsWith('| **Learner labs** |'))!;
    // Columns: Lab | Steps | Real | Dimmed dark | Light only | ...
    expect(learner.split('|').map((c) => c.trim())[5], 'Light only, all learner labs').toBe('0');
  });
});

test.describe('access switch dead end', () => {
  const visit = async (page: Page, access: string[], slug: string) => {
    await page.addInitScript(([k, a]) => localStorage.setItem(k as string, JSON.stringify({ v: 1, labs: {}, days: [], access: a })), [KEY, access]);
    await page.goto(`${BASE}/labs/${slug}/`);
  };

  test('Chat only on Level 200 says what to do instead', async ({ page }) => {
    await visit(page, ['chat'], 'level-200-build-a-helper');
    // Level 200 is a v2 autonomous step (#81): on a phone its setup sits in the closed Details box (PhoneFold, #72).
    await openPhoneFold(page);
    const note = page.locator('[data-lanes-empty]');
    await expect(note).toBeVisible();
    await expect(note.getByRole('link', { name: 'practice inbox' })).toHaveAttribute('href', /\/simulator\/$/);
    await page.getByRole('button', { name: 'Show it anyway' }).first().click();
    await expect(note).toBeHidden();
  });

  test('the note stays hidden when a path fits', async ({ page }) => {
    await visit(page, ['chat'], 'level-50-see-it');
    await expect(page.locator('[data-lanes-empty]')).toBeHidden();
    await visit(page, ['chat', 'cowork', 'studio', 'dev'], 'level-200-build-a-helper');
    await expect(page.locator('[data-lanes-empty]')).toBeHidden();
  });
});

test('Level 50 and Level 100 steps link the site pages they open, named as in the site menu', async ({ page }) => {
  // Pilot preview (#72): lab steps have no left menu, so a step links its page directly ("Open: ...") and never says
  // "in the site menu". The link text must still match the site menu, read here from the Practice page, which keeps it.
  await page.goto(`${BASE}/practice/`);
  const labels: Record<string, string> = {};
  for (const target of ['simulator', 'pilot-card', 'self-check']) {
    const links = await page.locator(`nav a[href="${BASE}/${target}/"]`).allTextContents();
    expect(links.length, target).toBeGreaterThan(0);
    labels[target] = links[0].trim();
  }
  const opens = async (step: string, target: string) => {
    const link = page.locator(`#${step} [data-step-link] a`);
    await expect(link).toHaveAttribute('href', `${BASE}/${target}/`);
    await expect(link).toHaveText(labels[target]);
    await expect(link).toBeVisible();
  };
  await page.goto(`${BASE}/labs/level-50-see-it/`);
  // Exercise 1 now starts in the practice inbox, with no download (critic-u0-u1-users.md, fix 1).
  await opens('exercise-1-step-1', 'simulator');
  await opens('exercise-4-step-1', 'pilot-card');
  await expect(page.locator('main')).not.toContainText('site menu');
  await page.goto(`${BASE}/labs/level-100-ask-and-delegate/`);
  // U2's Time exercise saves the log in its fill-in step now (u2-u3-v2-notes.md), so the self-check link is step 4.
  await opens('exercise-6-step-4', 'self-check');
  await expect(page.locator('main')).not.toContainText('site menu');
});

test('Level 100 asks Cowork for drafts and lets only the learner send', async ({ page }) => {
  await page.goto(`${BASE}/labs/level-100-ask-and-delegate/`);
  const exercise = page.locator('#exercise-7');
  await expect(exercise.locator('#exercise-7-step-2 pre').first()).toContainText('Do not open my mailbox or send any email.');
  await expect(exercise.locator('#exercise-7-step-3 .bb-step-text')).toContainText('Send it yourself, only to your own address.');
  await expect(exercise.locator('#exercise-7-step-5 pre').first()).toContainText('Do not send anything.');
});

test('a placeholder\'s "Picture coming" slot describes the picture, not a product screen', async ({ page }) => {
  // Capture wave 6 and the trunk's picture reuse (#72) gave Level 300's Monitor steps real pictures, and capture
  // wave 13c gave A0's last two slots real pictures, so this checks F11's pipeline slots (the demo has no host).
  await page.goto(`${BASE}/labs/foundations-pipelines/`);
  // Parity critic fix 3 (#72): a mission page shows a quiet "Picture coming" slot. Its note says what the picture will
  // show, never the words "Placeholder picture" (that line was garbled before).
  for (const step of ['exercise-4-step-1', 'exercise-5-step-2']) {
    const figure = page.locator(`#${step} figure[data-shot]`);
    await expect(figure.locator('.bb-shot-label')).toHaveText('Picture coming');
    await expect(figure.locator('.bb-shot-note')).toHaveText(/^It will show .+\. We add real screenshots after our next live run\.$/);
    await expect(figure).not.toContainText('Placeholder picture');
    for (const image of await figure.locator('img').all()) {
      await expect(image).toHaveAttribute('alt', /^Placeholder picture\. A real capture shows /);
    }
  }
});

// Found by reading every lab as a first-time learner. Each of these failed before its fix.
test.describe('full lab pages', () => {
  const at = (slug: string) => `${BASE}/labs/${slug}/`;

  test('an opened file card keeps a proper fold marker', async ({ page }) => {
    await page.goto(at('level-100-catch-up-and-follow-up'));
    const head = page.locator('details[data-see-more] > summary').first();
    await head.click();
    // It must finish at 90deg. The site's own 45deg chevron turn drew a broken corner here.
    await expect.poll(() => head.evaluate((s) => getComputedStyle(s, '::before').transform)).toBe('matrix(0, 1, -1, 0, 0, 0)');
  });

  test('a narrow phone keeps file names whole and quiz questions inside the page', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(at('level-100-catch-up-and-follow-up'));
    const names = page.locator('.bb-see-compact code.bb-see-file-name');
    expect(await names.count()).toBeGreaterThan(0);
    for (const name of await names.all()) {
      expect(await name.evaluate((el) => el.clientWidth > 0 && el.scrollWidth <= el.clientWidth + 1), await name.innerText()).toBe(true);
    }
    await page.goto(at('foundations-environment-variables'));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });

  test('the riding bike is clear of the pinned bar and rides as you scroll', async ({ page }) => {
    await page.goto(at('foundations-environment-variables'));
    const bike = page.locator('.bb-ridebar-bike');
    const start = (await bike.boundingBox())!.x;
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    const bar = (await page.locator('mobile-starlight-toc nav').boundingBox())!;
    await expect.poll(async () => (await bike.boundingBox())!.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
    await expect.poll(async () => (await bike.boundingBox())!.x).toBeGreaterThan(start + 100);
  });

  test('the pinned bar names the exercise on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/labs/agent-builder-ground-in-files/`);
    await page.locator('#exercise-2-step-2').evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await expect(page.locator('.bb-lesson-where')).toHaveText(/Exercise 2.*step 2/, { useInnerText: true });
  });

  test('items that sit side by side line up', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(at('agent-builder-ground-in-files'));
    const tops = await page.locator('.bb-lanes').first().locator('> *').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(tops.length).toBe(2);
    expect(tops[1]).toBe(tops[0]);
  });

  test('on paper, file lines wrap and the zoom hint is left off', async ({ page }) => {
    await page.goto(at('level-100-ask-and-delegate'));
    const cut = () => page.locator('.bb-see-file-box pre:visible').evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).length);
    expect(await cut()).toBeGreaterThan(0); // on screen these scroll; paper cannot
    await page.emulateMedia({ media: 'print' });
    expect(await cut()).toBe(0);
    await expect(page.locator('.bb-shot-zoom:visible')).toHaveCount(0);
  });

  test('help and stuck boxes name the tool the lab really uses', async ({ page }) => {
    await page.goto(at('foundations-solution'));
    const foundations = page.locator('.bb-stuck').first();
    await expect(foundations.locator('dt').first()).toHaveText("Can't build this?");
    await expect(foundations.locator('[data-stuck-practice] a')).toHaveAttribute('href', `${BASE}/solution-explorer/`);
    await page.goto(at('studio-create-agent'));
    await expect(page.locator('.bb-stuck dt').first()).toHaveText("Can't open Copilot Studio?");
  });

  test('a lab that only costs credits above the floor says so', async ({ page }) => {
    await page.goto(at('cowork-projects'));
    await expect(page.locator('.bb-chip-credits-v2')).toContainText('None on the floor path');
  });

  test('a picture with one outline and no number gets no "(1)" marker', async ({ page }) => {
    await page.goto(at('studio-workflow-tool'));
    const step = page.locator('#exercise-2-step-1');
    await expect(step.locator('.bb-step-text')).toContainText('Add a tool');
    await expect(step.locator('.bb-marker')).toHaveCount(0);
    await expect(step.locator('.bb-step-text')).not.toContainText('(1)');
  });

  test('no stray full stop after a question, and table regions have their own names', async ({ page }) => {
    await page.goto(at('level-100-catch-up-and-follow-up'));
    await expect(page.locator('.bb-verify')).toContainText('What did I miss?');
    await expect(page.locator('.bb-verify')).not.toContainText('?.');
    await page.goto(at('level-100-ask-and-delegate'));
    const names = await page.locator('.bb-pack-md-table').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label')));
    expect(names.length).toBeGreaterThan(1);
    expect(new Set(names).size).toBe(names.length);
  });
});

