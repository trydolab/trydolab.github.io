// The autonomous path (S7): the credits warning, the credit calculator, the sorting game,
// the safety card, the good design, the quizzes, accessibility and phone layout.
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { BASE } from '../playwright.config';
import { labSchema } from '../src/lib/lab-schema.mjs';
import { AUTONOMOUS_LABS, GOOD_DESIGN_LABS, SORTER_EMAILS, OUTCOMES, DESIGN_ROWS, PATH_BUDGET, CREDITS_WARNING } from '../src/data/autonomous.mjs';
import { LEVEL_START } from '../src/data/level-starts.mjs';
import { isEnableStep } from '../scripts/audit/checks.mjs';
import { openPhoneFold } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const lab = (slug: string) => labSchema.parse(parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${slug}.md`, 'utf8'))![1]));
const LABS = AUTONOMOUS_LABS.map((slug) => ({ slug, data: lab(slug) }));
const CALC = `${BASE}/autonomous/credits/`;
const SORTER = `${BASE}/autonomous/which-emails/`;
const CARD = `${BASE}/autonomous/safety-card/`;
const storageKeys = (page: Page) => page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);

test.describe('The credits warning', () => {
  // Owner decision (14 December 2026): one line above the finish card on every stage: autonomous page, on the first
  // screen at 1366 x 768 and 390 x 844. The foundations pages on the path (F6, F11, F12) keep the lines in the finish card.
  for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
    test(`at ${viewport.width} x ${viewport.height}, the one-line credits banner is on the first screen of every autonomous page`, async ({ browser }) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      const { lead, link, tail, short } = CREDITS_WARNING.banner;
      const words = viewport.width < 576 ? short.link + short.tail : lead + link + tail;
      for (const { slug, data } of LABS) {
        await page.goto(`${BASE}/labs/${slug}/`);
        const banner = page.locator('[data-credits-warning="banner"]');
        if (data.stage !== 'autonomous') {
          await expect(banner, slug).toHaveCount(0);
          await expect(page.locator('.bb-promise [data-credits-warning="top"]'), slug).toHaveCount(1);
          continue;
        }
        await expect(banner, slug).toHaveCount(1);
        await expect(banner).toHaveAttribute('data-pagefind-ignore', '');
        const shown = banner.locator('[data-banner-text]:visible');
        await expect(shown, slug).toHaveCount(1);
        await expect(shown).toHaveText(words);
        await expect(shown.getByRole('link')).toHaveAttribute('href', CALC);
        const box = (await banner.boundingBox())!;
        expect(box.y, `${slug}: on screen`).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, `${slug}: inside the first screen`).toBeLessThanOrEqual(viewport.height);
        expect(box.y + box.height, `${slug}: above the finish card`).toBeLessThanOrEqual((await page.locator('.bb-promise').boundingBox())!.y);
        // One line: every line box of the visible text sits at the same height.
        const lines = await shown.evaluate((el) => new Set([...el.getClientRects()].map((r) => Math.round(r.top))).size);
        expect(lines, `${slug}: one line`).toBe(1);
      }
      await context.close();
    });
  }

  test('A0 opens with the full warning: one thing to read, the measured number, the 100-a-day example', async ({ page }) => {
    await page.goto(`${BASE}/labs/autonomous-setup-import/`);
    const box = page.locator('[data-credits-warning="full"]');
    await expect(box).toBeVisible();
    await expect(box.getByRole('heading', { level: 2 })).toHaveText('Careful: an autonomous agent can use many credits');
    await expect(box).toContainText('If you only read one thing:');
    // Measured in our demo tenant (#94, read 15 Dec 2026): two numbers, metered and billed, and the newer designer route.
    for (const t of ['6.78 credits metered on our standard route (0.78 billed), or 61.7 on the newer designer route, measured in our demo tenant', '678 credits metered, or 6,170 on the newer designer route', 'Metered is what a run uses. Billed is what your organisation pays for.', 'cloud flows use no Copilot Credits', 'test environment', 'An agent limit turns the agent off, not the flow that calls it', 'fixed credit allocation', 'billed at the standard rate', 'about $0.07 metered', 'about 160 credits metered', 'Monitor the next day', 'Standard route, metered (6.78)', 'Newer designer route, billed (61.7)']) {
      await expect(box).toContainText(t);
    }
    await expect(box.getByRole('link', { name: /credit calculator/ })).toHaveAttribute('href', CALC);
    // The Metered vs billed explainer sits in the box, with Learn's billing rates footnote.
    await expect(box.locator('[data-metered-billed]')).toContainText('Metered vs billed');
    await expect(box.locator('[data-metered-billed-source]')).toHaveAttribute('href', /requirements-messages-management/);
    // It sits above the first exercise, near the finish line, and before the story and the chips (tester: prominent).
    const warn = (await box.boundingBox())!.y;
    expect(warn).toBeLessThan((await page.locator('#exercise-1').boundingBox())!.y);
    expect(warn).toBeGreaterThan((await page.locator('.bb-promise').boundingBox())!.y);
    expect(warn).toBeLessThan((await page.locator('[data-scenario-card]').boundingBox())!.y);
    expect(warn).toBeLessThan((await page.locator('[data-mission-chips]').boundingBox())!.y);
  });

  // Critic fix 1 and 8 (#88): two lines right under the finish line, inside the first screen, on every page of the path.
  // The critic's viewports: desktop 1440x900 and phone 390x844. On the desktop the first line is fully on the first
  // screen. On the phone the site's title and reading tools come first, so the box starts on the first screen; on a
  // stage: autonomous page the one-line banner above the finish card is the phone's first-screen warning instead
  // (owner decision, 14 December 2026; its own test is above), so the phone check here covers the foundations pages.
  test('every page of the path opens with the two lines, in the finish-line card, on the first screen', async ({ browser }) => {
    test.setTimeout(120_000);
    for (const { viewport, whole } of [{ viewport: { width: 1440, height: 900 }, whole: true }, { viewport: { width: 390, height: 844 }, whole: false }]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      for (const { slug } of LABS) {
        await page.goto(`${BASE}/labs/${slug}/`);
        const top = page.locator('.bb-promise [data-credits-warning="top"]');
        await expect(top, slug).toHaveCount(1);
        await expect(top).toContainText('If you only read one thing:');
        await expect(top).toContainText('100 emails a day could be 678 credits metered, or 6,170 on the newer route.');
        const box = (await top.boundingBox())!;
        const line = (await top.locator('p').first().boundingBox())!;
        expect(box.y, `${slug}: under the finish line`).toBeGreaterThan((await page.locator('.bb-promise-text').boundingBox())!.y);
        const banner = await page.locator('[data-credits-warning="banner"]').count();
        if (whole || !banner) expect(whole ? line.y + line.height : box.y, `${slug} at ${viewport.width}: on the first screen`).toBeLessThan(viewport.height);
      }
      await context.close();
    }
  });

  test('every other page on the path carries the short warning, linked to A0 and the calculator', async ({ page }) => {
    // Tester: F6, F11 and F12 move or switch on the mail workflow too, so they carry it as well.
    test.setTimeout(90_000);
    for (const { slug } of LABS.filter((l) => l.slug !== 'autonomous-setup-import')) {
      await page.goto(`${BASE}/labs/${slug}/`);
      const short = page.locator('[data-credits-warning="short"]');
      await expect(short, slug).toHaveCount(1);
      await expect(short).toContainText('6.78 credits metered on our standard route (0.78 billed in our demo)');
      await expect(short.locator(`a[href="${BASE}/labs/autonomous-setup-import/#credits-warning"]`)).toHaveCount(1);
    }
  });

  test('A0 shows where the path ends up: two real run pictures and when the first run comes', async ({ page }) => {
    await page.goto(`${BASE}/labs/autonomous-setup-import/`);
    const strip = page.locator('[data-first-run]');
    // The pictures load lazily; bring them into view first (the banner moved the strip below a phone's lazy-load reach).
    await strip.scrollIntoViewIfNeeded();
    await expect(strip.locator('img.bb-shot-light')).toHaveCount(2);
    // Trunk (#72): the path bar comes first, so on a phone the strip starts below the first screen and its lazy
    // pictures load as it scrolls in.
    await strip.scrollIntoViewIfNeeded();
    for (const img of await strip.locator('img.bb-shot-light').all()) await expect(img).toHaveJSProperty('complete', true);
    // Route swap: the starter exists, so the first run by itself is A0's last exercise.
    await expect(strip.locator('[data-first-run-when]')).toContainText(/exercise 5 of this page, about \d+ minutes in/);
    await expect(strip.locator('[data-first-run-when] a')).toHaveAttribute('href', '#exercise-5-title');
    await expect(strip.locator('[data-starter-note]')).toContainText('The starter is ready.');
  });

  test('the warning comes right before every step that switches a trigger on', async ({ page }) => {
    let seen = 0;
    for (const { slug, data } of LABS) {
      const steps = data.exercises.flatMap((e, i) => e.steps.map((s, j) => ({ s, id: `exercise-${i + 1}-step-${j + 1}` })));
      const enable = steps.filter(({ s }) => isEnableStep(s.instruction));
      for (const { s } of enable) expect(s.caution, `${slug}: ${s.instruction}`).toBe('credits');
      if (!enable.length) continue;
      await page.goto(`${BASE}/labs/${slug}/`);
      for (const { id } of enable) {
        const li = page.locator(`#${id}`);
        const warn = li.locator('[data-credits-warning="step"]');
        await expect(warn, `${slug} ${id}`).toBeVisible();
        await expect(warn).toContainText('Before you switch it on.');
        await expect(warn).toContainText('If you only read one thing:');
        await expect(warn).toContainText('An agent limit turns the agent off, not the flow that calls it.');
        expect((await warn.boundingBox())!.y).toBeLessThan((await li.locator('.bb-step-text').boundingBox())!.y);
        seen++;
      }
    }
    // A0 for one safe run, A1 for the gate check and for one email, A3 for a measured window, A4 after the roll-forward.
    expect(seen).toBeGreaterThanOrEqual(5);
  });
});

test.describe('The credit calculator', () => {
  test('it multiplies matching emails by the measured cost, and the cost can be changed', async ({ page }) => {
    const before = await (async () => { await page.goto(`${BASE}/`); return storageKeys(page); })();
    const others: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith(new URL(page.url() || 'http://127.0.0.1').origin)) others.push(r.url()); });
    await page.goto(CALC);
    const form = page.locator('[data-calc-form]');
    await expect(form).toBeVisible();
    await expect(page.locator('[data-calc-nojs]')).toBeHidden();
    // Measured (#94): the standard route's metered cost is the default; billed and the newer route are presets.
    await expect(page.getByLabel('Credits for one email')).toHaveValue('6.78');
    await expect(page.getByRole('radio', { name: 'Standard route, metered (6.78)' })).toBeChecked();
    await expect(page.locator('[data-calc-result-label]')).toHaveText('Standard route, metered (6.78)');
    await page.getByLabel('Matching emails a day').fill('100');
    await expect(page.locator('[data-calc-out="day"]')).toHaveText('678');
    await expect(page.locator('[data-calc-out="week"]')).toHaveText('4,746');
    await expect(page.locator('[data-calc-out="month"]')).toHaveText('20,340');
    // The second line: what our demo billed for the same emails.
    await expect(page.locator('[data-calc-billed]')).toBeVisible();
    await expect(page.locator('[data-calc-billed-out="day"]')).toHaveText('78');
    await expect(page.locator('[data-calc-billed-out="month"]')).toHaveText('2,340');
    await page.getByRole('radio', { name: 'Newer designer route, billed (61.7)' }).check();
    await expect(page.locator('[data-calc-billed]')).toBeHidden();
    await expect(page.getByLabel('Credits for one email')).toHaveValue('61.7');
    await expect(page.locator('[data-calc-out="day"]')).toHaveText('6,170');
    await expect(page.locator('[data-calc-out="month"]')).toHaveText('185,100');
    await expect(page.locator('[data-calc-result-label]')).toHaveText('Newer designer route, billed (61.7)');
    // A typed cost is your own number: no preset claims it.
    await page.getByLabel('Credits for one email').fill('13.44');
    await expect(page.locator('[data-calc-out="day"]')).toHaveText('1,344');
    await expect(page.locator('[data-calc-result-label]')).toHaveText('Your own number');
    await expect(page.getByRole('radio', { name: 'Newer designer route, billed (61.7)' })).not.toBeChecked();
    await page.getByLabel('Matching emails a day').fill('-3');
    await expect(page.locator('[data-calc-error]')).toBeVisible();
    await expect(page.locator('[data-calc-out="day"]')).toHaveText('-');
    // The price box starts empty: no money until you type a price.
    await page.getByLabel('Matching emails a day').fill('100');
    await page.getByLabel('Credits for one email').fill('60');
    await expect(page.getByLabel('Price of one credit (optional)')).toHaveValue('');
    await expect(page.locator('[data-calc-money]')).toBeHidden();
    await page.getByLabel('Price of one credit (optional)').fill('0.01');
    await expect(page.locator('[data-calc-money-out="day"]')).toHaveText('60.00');
    await expect(page.locator('[data-calc-money-out="month"]')).toHaveText('1,800.00');
    await page.getByLabel('Price of one credit (optional)').fill('');
    await expect(page.locator('[data-calc-money]')).toBeHidden();
    // Stores nothing and talks to nobody. (Starlight keeps its own sidebar state; that is not ours.)
    expect((await storageKeys(page)).filter((k) => !before.includes(k) && !k.startsWith('sl-'))).toEqual([]);
    expect(others).toEqual([]);
  });

  test('without JavaScript, the table answers the same sums and the form stays hidden', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(CALC);
    await expect(page.locator('[data-calc-form]')).toBeHidden();
    await expect(page.locator('[data-calc-nojs]')).toBeVisible();
    // One table per preset: metered first, then billed in our demo, then the newer designer route.
    await expect(page.locator('[data-calc-table="metered"] [data-calc-row="100"] td')).toHaveText(['678', '4,746', '20,340']);
    await expect(page.locator('[data-calc-table="metered"] [data-calc-row="1"] td').first()).toHaveText('6.78');
    await expect(page.locator('[data-calc-table="billed"] [data-calc-row="1"] td').first()).toHaveText('0.78');
    await expect(page.locator('[data-calc-table="modern"] [data-calc-row="100"] td')).toHaveText(['6,170', '43,190', '185,100']);
    await expect(page.locator('[data-calc-label]').first()).toContainText('Measured in our demo tenant, 14 Dec 2026');
    await expect(page.locator('[data-calc-label]').nth(2)).toContainText('Measured in our demo tenant, 13 Dec 2026, 4 runs, all billed');
    await expect(page.locator('[data-calc-estimate-basis]')).toContainText('cloud flows use no Copilot Credits');
    // The money line, the licence line and the whole-path budget read without JavaScript too.
    await expect(page.locator('[data-calc-price-line]')).toContainText('about $0.07 metered');
    await expect(page.locator('[data-calc-licence]')).toContainText('billed at the standard rate');
    await expect(page.locator('[data-calc-path]')).toContainText('about 160 credits metered (about 18 billed in our demo), or about 1,500');
    await expect(page.locator('[data-calc-path-table] tbody tr')).toHaveCount(PATH_BUDGET.emails.length);
    await context.close();
  });
});

test.describe('Which emails would start it?', () => {
  test('each pick explains itself and the score counts right answers', async ({ page }) => {
    await page.goto(SORTER);
    for (const e of SORTER_EMAILS) {
      const card = page.locator(`[data-sorter-card="${e.id}"]`);
      await card.getByLabel(OUTCOMES[e.outcome as keyof typeof OUTCOMES]).check();
      await expect(card.locator('[data-sorter-feedback]')).toContainText('Right.');
    }
    await expect(page.locator('[data-sorter-score]')).toHaveText(`You sorted all ${SORTER_EMAILS.length}. ${SORTER_EMAILS.length} right.`);
    const s2 = page.locator('[data-sorter-card="S2"]');
    await s2.getByLabel(OUTCOMES.runs).check();
    await expect(s2.locator('[data-sorter-feedback]')).toContainText('Not quite.');
  });

  test('without JavaScript, every answer is still there to read', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(SORTER);
    await expect(page.locator('[data-sorter-answer]')).toHaveCount(SORTER_EMAILS.length);
    await page.locator('[data-sorter-card="S5"] summary').click();
    await expect(page.locator('[data-sorter-card="S5"] [data-sorter-answer]')).toContainText('message id');
    await context.close();
  });
});

test('the safety card prints alone, on paper-friendly colours', async ({ page }) => {
  await page.goto(CARD);
  await expect(page.locator('[data-safety-card]')).toContainText('If you only read one thing:');
  await expect(page.getByRole('button', { name: 'Print this card' })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('[data-safety-card]')).toBeVisible();
  await expect(page.locator('.bb-safety-actions')).toBeHidden();
});

// Tester: "one printable page" printed on three sheets, and in the dark theme as pale grey on white paper.
for (const theme of ['light', 'dark'] as const) {
  test(`the safety card fits one A4 and one Letter sheet, in black ink (${theme} theme)`, async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: theme });
    await context.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
    const page = await context.newPage();
    await page.goto(CARD);
    for (const format of ['A4', 'Letter'] as const) {
      const pdf = await page.pdf({ format, displayHeaderFooter: false });
      expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g), format).toHaveLength(1);
    }
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('[data-reading-tools]')).toBeHidden();
    for (const sel of ['[data-safety-card] h2', '[data-safety-card] li', '[data-safety-card] footer p']) {
      expect(await page.locator(sel).first().evaluate((el) => getComputedStyle(el).color), sel).toBe('rgb(0, 0, 0)');
    }
    await context.close();
  });
}

test('A2 and A1 show risky design next to good design, with the practice links', async ({ page }) => {
  for (const slug of GOOD_DESIGN_LABS) {
    await page.goto(`${BASE}/labs/${slug}/`);
    // Parity fix 1 (#72): on a phone the design table sits in the closed Details box after the story.
    await openPhoneFold(page);
    const design = page.locator('[data-design-compare]');
    await expect(design.getByRole('heading', { name: 'Risky design vs good design' })).toBeVisible();
    await expect(design.locator('tbody tr')).toHaveCount(DESIGN_ROWS.length);
    for (const t of ['No send tool', 'message id', 'kill switch', 'preview', 'RE:, FW: and automatic replies', 'fixed test allocation']) await expect(design).toContainText(t);
    await expect(design.locator(`a[href="${SORTER}"]`)).toHaveCount(1);
    await expect(design.locator(`a[href="${CARD}"]`)).toHaveCount(1);
  }
});

test('every autonomous-path quiz can be answered in full', async ({ page }) => {
  test.setTimeout(120_000);
  for (const { slug, data } of LABS) {
    await page.goto(`${BASE}/labs/${slug}/`);
    const qs = page.locator('#quiz fieldset[data-q]');
    await expect(qs, slug).toHaveCount(data.quiz.questions.length);
    for (const [i, q] of data.quiz.questions.entries()) {
      for (const o of q.options.filter((x) => x.correct)) await qs.nth(i).getByLabel(o.text, { exact: true }).check();
      await qs.nth(i).getByRole('button', { name: 'Check my answer' }).click();
    }
    await expect(page.locator('[data-score-line]'), slug).toContainText(String(data.quiz.questions.length));
  }
});

test('the new pages pass axe', async ({ page }) => {
  test.setTimeout(180_000);
  for (const path of [`${BASE}/labs/autonomous-setup-import/`, `${BASE}/labs/autonomous-guardrails/`, `${BASE}/labs/autonomous-trigger/`, CALC, SORTER, CARD]) {
    await page.goto(path);
    expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations, path).toEqual([]);
  }
});

test('on a phone, nothing on the new pages scrolls sideways', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 } });
  const page = await context.newPage();
  for (const path of [`${BASE}/labs/autonomous-guardrails/`, `${BASE}/labs/autonomous-setup-import/`, CALC, SORTER, CARD]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
  await context.close();
});

test('each "Start Level N" link points at its LEVEL_START lab', async ({ page }) => {
  await page.goto(`${BASE}/`);
  for (const [level, slug] of Object.entries(LEVEL_START)) {
    const links = page.locator('.bb-ladder').getByRole('link', { name: `Start Level ${level}`, exact: true, includeHidden: true });
    await expect(links).toHaveCount(1);
    await expect(links).toHaveAttribute('href', `${BASE}/labs/${slug}/`);
  }
});
