// Session S4: the retrieval path pilot (R0, R1, R4) and the "Spot the made-up answer" practice.
// Path context, honest completion, no JavaScript, phone and accessibility.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, existsSync } from 'node:fs';
import { parse } from 'yaml';
import { BASE } from '../playwright.config';
import { labSchema } from '../src/lib/lab-schema.mjs';
import { LEVEL_START } from '../src/data/level-starts.mjs';
import { JOURNEYS_DRAFT, journeyIndex } from '../src/lib/journey-index.mjs';
import { openPhoneFold } from './helpers';

const PROGRESS = 'copilot-skills-labs:progress:v1';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const R0 = 'agent-builder-check';
const R1 = 'agent-builder-web-research';
const R4 = 'agent-builder-test-answers';
const PRACTICE = 'spot-the-made-up-answer';
const lab = (slug: string) => labSchema.parse(parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${slug}.md`, 'utf8'))![1]));
const at = (slug: string, query = '') => `${BASE}/labs/${slug}/${query}`;
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), PROGRESS);
const pick = (page: Page, q: string, choice: string) => page.locator(`[data-pq="${q}"] details[data-pick="${choice}"] > summary`).click();
// The path in order, and which steps have a lab yet. These tests hold before and after R2, R3, R5 and R6 land.
const STEPS: { id: string; slug: string; title: string }[] = journeyIndex({ draft: readFileSync(JOURNEYS_DRAFT, 'utf8') }).journeys.get('retrieval-agent').steps;
const BUILT = STEPS.filter((s) => existsSync(`src/content/labs/${s.slug}.md`)).map((s) => s.slug);
const KICKER = (slug: string) => (BUILT.length < STEPS.length
  ? `Build a retrieval agent, step ${BUILT.indexOf(slug) + 1} of ${BUILT.length} in this pilot`
  : `Build a retrieval agent, step ${STEPS.findIndex((s) => s.slug === slug) + 1} of ${STEPS.length}`);
const SOON = (slug: string) => {
  const out = [];
  for (const s of STEPS.slice(STEPS.findIndex((x) => x.slug === slug) + 1)) { if (BUILT.includes(s.slug)) break; out.push(s.title); }
  return out;
};

test.use({ reducedMotion: 'reduce' });

test.describe('Retrieval path pages', () => {
  // S4 (#69): each level's start link opens that level's own lab, never a path lab. In the trunk the home ladder sits
  // behind "More ways to learn" (critic fix 10), and Phase 16's header has no level menu, so only the ladder is checked.
  test('each level opens its own start lab from the home ladder, never a path lab', async ({ page }) => {
    const START = LEVEL_START;
    await page.goto(`${BASE}/`);
    await page.locator('[data-home-more] > summary').click();
    for (const [level, slug] of Object.entries(START)) {
      const links = page.getByRole('link', { name: `Start Level ${level}`, exact: true });
      expect(await links.count()).toBeGreaterThan(0);
      for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) expect(href).toBe(`${BASE}/labs/${slug}/`);
    }
    for (const a of await page.getByRole('link', { name: /^Start Level \d+$/ }).all()) expect(await a.getAttribute('href')).not.toContain('/labs/agent-builder-');
  });
  // The journey bar names the path and the step. Steps count built labs only (pilot-preview-notes.md).
  for (const slug of [R0, R1, R4]) {
    test(`${slug}: the path and step, retrieval chips, and no Bright Bikes extras`, async ({ page }) => {
      const l = lab(slug);
      await page.goto(at(slug));
      const bar = page.locator('[data-journey-bar="top"]');
      await expect(bar.locator('[data-journey-name]')).toHaveText('Build a retrieval agent');
      await expect(bar.locator('[data-path-n]')).toHaveText(`Step ${BUILT.indexOf(slug) + 1} of ${BUILT.length}`);
      await expect(bar).toBeInViewport();
      // Parity fix 1 (#72): on a phone, the chips and the needs sit in the closed Details box after the story.
      await openPhoneFold(page);
      const chips = page.locator('[data-mission-chips]');
      await expect(chips.locator('.bb-chip-path')).toContainText('Build a retrieval agent');
      await expect(chips.locator('[data-stage="retrieve"]')).toBeVisible();
      // Walked in the live capture pass (wave 1, 14 December 2026), so the chips carry that date, once.
      await expect(chips.locator('[data-not-walked]')).toHaveCount(0);
      await expect(chips.locator('[data-last-verified] time')).toHaveAttribute('datetime', '2026-12-14');
      await expect(page.locator('[data-last-verified]')).toHaveCount(1);
      await expect(page.locator('.bb-details')).not.toContainText('Checked on');
      // The need line names the licence, says what must exist first, and comes before the scenario card.
      const line = page.locator('[data-need-line]');
      await expect(line).toContainText(`You need: ${l.licence_name}`);
      if (slug === R4) {
        // Integration critic (navigation round): R4 tests an agent you made in R1 or R2, so it says so, with links back.
        await expect(line.locator('[data-prior-agent]')).toHaveText('An Agent Builder agent you made in Build a web research agent or Ground it in your files. No Power Platform setup.');
        await expect(line.locator('[data-prior-agent] a').first()).toHaveAttribute('href', `${BASE}/labs/${R1}/?journey=retrieval-agent`);
        await expect(line).not.toContainText('Nothing to build');
      } else {
        await expect(line).toContainText('Nothing to build or set up first.');
      }
      // The path bar's bright button starts step 1; the need line no longer repeats it (navigation round).
      await expect(line.locator('[data-start-step]')).toHaveCount(0);
      await expect(page.locator('[data-journey-bar="top"] [data-journey-begin]')).toHaveAttribute('href', '#exercise-1-title');
      expect((await line.boundingBox())!.y).toBeLessThan((await page.locator('[data-scenario-card]').boundingBox())!.y);
      // The seven rows wait in a closed fold. The five foundation rows say Not needed.
      const need = page.locator('[data-what-you-need]');
      await expect(need.locator('[data-need-summary]')).toContainText(l.licence_name!);
      const rows = need.locator('[data-need-rows]');
      await expect(rows).not.toHaveAttribute('open', '');
      await expect(rows.locator('> summary')).toHaveText('All seven rows, for the curious');
      for (const row of ['environment', 'solution', 'publisher', 'connection_reference', 'environment_variable']) {
        await expect(rows.locator(`tr[data-row="${row}"]`)).toContainText('Not needed');
      }
      await expect(rows.locator('tr[data-row="licence"] .bb-need-help')).toHaveText(l.licence_name!);
      // "Do I need a solution?" is open on the path's setup step (R0) and folded with the rows elsewhere.
      const card = need.locator('[data-solution-card]');
      await expect(card.locator('[data-current]')).toContainText('Agent Builder agent?');
      await expect(card.locator('[data-solution-move]')).toContainText('Move to Copilot Studio when it must act');
      await expect(card.locator('[data-solution-others]')).not.toHaveAttribute('open', '');
      if (slug === R0) {
        await expect(card.locator('[data-current]')).toBeVisible();
        await expect(rows.locator('[data-solution-card]')).toHaveCount(0);
      } else {
        await expect(card).toBeHidden();
        await expect(rows.locator('[data-solution-card]')).toHaveCount(1);
      }
      await expect(page.locator('[data-desk-callout]')).toHaveCount(0);
      await expect(page.locator('main').getByRole('link', { name: 'Try the practice inbox' })).toHaveCount(0);
      await expect(page.locator('main')).not.toContainText('Bright Bikes');
      await expect(page.locator('[data-path-practice] a')).toHaveAttribute('href', `${BASE}/practice/${PRACTICE}/`);
      await expect(page.locator('[data-stuck-practice] a').first()).toHaveAttribute('href', `${BASE}/practice/${PRACTICE}/`);
    });
  }
  test('every retrieval path lab shows only real captures and page or file cards: no placeholder, drawing or example card', async ({ page }) => {
    // Capture waves 1 and 3 (#89) filled every product step. The quiet "Picture coming" slot stays for future placeholder labs.
    for (const slug of STEPS.map((s) => s.slug)) {
      await page.goto(at(slug));
      await expect(page.locator('[data-picture-coming]'), slug).toHaveCount(0);
      await expect(page.locator('img[alt^="Example card"], img[alt^="Placeholder"], [data-see="drawing"]'), slug).toHaveCount(0);
    }
    for (const slug of [R0, R1, R4]) {
      await page.goto(at(slug));
      expect(await page.locator('[data-see="page"], [data-see="file"]').count(), slug).toBeGreaterThan(0);
    }
    await page.goto(at(R1));
    await expect(page.locator('#exercise-1-step-2 img.bb-shot-light')).toHaveAttribute('src', /agent-builder-web-research\/r0-new-agent-describe\.light\.webp$/);
    // Capture wave 7: step 1.4 shows its own picture, the drafted skill row under Agents & Skills, outlined.
    await expect(page.locator('#exercise-1-step-4 img.bb-shot-light')).toHaveAttribute('src', /agent-builder-web-research\/r1-drafted-skill-row\.light\.webp$/);
  });

  test('a phone gets one plain line: Agent Builder needs a computer', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(at(R1));
    await expect(page.locator('[data-phone-note]')).toBeVisible();
    await expect(page.locator('[data-phone-note] a')).toHaveAttribute('href', `${BASE}/practice/${PRACTICE}/`);
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.locator('[data-phone-note]')).toBeHidden();
  });

  test('walking Next from R0 reaches R6 through every path step, never dead-ending or skipping', async ({ page }) => {
    // Every step on the retrieval path has a lab now (#84 asked for this walk). Previous links walk back the same way.
    expect(BUILT).toEqual(STEPS.map((s) => s.slug));
    // Parity critic fix 4 (#72): the end bar, not a front-matter card, carries Previous and Next on a path step.
    const nav = page.locator('[data-journey-place="end"]:not([hidden])');
    await page.goto(at(BUILT[0], '?journey=retrieval-agent'));
    await expect(page.locator('.bb-prevnext')).toHaveCount(0);
    await expect(nav.locator('[data-journey-prev]')).toHaveCount(0);
    for (let i = 1; i < BUILT.length; i++) {
      await expect(nav.locator('[data-journey-next]'), `Next on ${BUILT[i - 1]}`).toHaveCount(1);
      await nav.locator('[data-journey-next]').click();
      await expect(page).toHaveURL(at(BUILT[i], '?journey=retrieval-agent'));
      await expect(nav.locator('[data-journey-prev]')).toHaveAttribute('href', at(BUILT[i - 1], '?journey=retrieval-agent'));
    }
    await expect(nav.locator('[data-journey-next]')).toHaveCount(0);
    // The canonical address never carries the path.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/labs/${BUILT.at(-1)}/$`));
  });

  test('All labs lists the path in order, with its own floor and the date it was walked', async ({ page }) => {
    await page.goto(`${BASE}/labs/`);
    await page.locator('#by-level > summary').click();
    const cards = page.locator('[data-level-section="100"] [data-lab-card]');
    const titles = await cards.locator('h3').allInnerTexts();
    const at100 = [R0, R1, R4].map((s) => titles.indexOf(lab(s).title));
    expect(at100.every((i) => i > 0)).toBe(true);
    expect(at100).toEqual([...at100].sort((a, b) => a - b));
    for (const slug of [R0, R1, R4]) {
      const card = cards.filter({ has: page.locator(`h3 a[href="${BASE}/labs/${slug}/"]`) });
      await expect(card).toContainText(lab(slug).setup.floor.summary);
      await expect(card).toContainText(lab(slug).licence_name!);
      await expect(card).not.toContainText(/sample emails|Cowork/);
      // Walked in the live capture pass on 14 December 2026, so the card shows that date, not "Not walked yet".
      await expect(card.locator('[data-not-walked]')).toHaveCount(0);
      await expect(card.locator('time[datetime="2026-12-14"]')).toHaveCount(1);
    }
  });

  test('steps not built yet show as Coming soon, never as a link', async ({ page }) => {
    for (const slug of [R0, R1, R4]) {
      await page.goto(at(slug));
      const soon = page.locator('[data-coming-soon]');
      const titles = SOON(slug);
      if (!titles.length) { await expect(soon, slug).toHaveCount(0); continue; }
      await expect(soon.locator('li')).toHaveText(titles.map((t) => `${t} Coming soon`));
      await expect(soon.locator('a')).toHaveCount(0);
      const last = BUILT.at(-1) === slug;
      await expect(soon).toContainText(last ? 'This is the last lab on this path for now.' : 'The next lab works without these steps.');
      // The last built lab names what comes next, until that lab exists.
      if (last) await expect(page.locator('[data-next-soon]')).toHaveText(`Next: ${titles[0]}. Coming soon.`);
      else await expect(page.locator('[data-next-soon]')).toHaveCount(0);
    }
  });

  for (const slug of [R0, R1, R4]) {
    test(`${slug}: the right quiz answers pass, but a draft earns no tick, points or rank`, async ({ page }) => {
      const quiz = lab(slug).quiz;
      await page.goto(at(slug));
      const fields = page.locator('#quiz fieldset[data-q]');
      await expect(fields).toHaveCount(quiz.questions.length);
      for (const [i, q] of quiz.questions.entries()) {
        const field = fields.nth(i);
        for (const o of q.options.filter((x) => x.correct)) await field.getByLabel(o.text, { exact: true }).check();
        await field.getByRole('button', { name: 'Check my answer' }).click();
      }
      await expect(page.locator('[data-score-line]')).toContainText(`${quiz.questions.length}`);
      // Released (capture wave 1): the quiz earns its badge, and the line asks for the exercise ticks.
      await expect(page.locator('[data-score-line]')).not.toContainText('not walked yet');
      await expect(page.locator('[data-score-exercises]')).toContainText('Tick each one to finish the lab.');
      await expect(page.locator('[data-score-links]')).toBeVisible();
      // Max and the other hosts are Bright Bikes staff, so they never speak here.
      await expect(page.locator('#quiz .bb-char')).toHaveCount(0);
      await expect(fields.first().locator('[data-result]')).toHaveText("That's right.");
      const saved = await stored(page);
      expect(saved.labs[slug].quiz).toMatchObject({ passed: true });
      // Honest completion: a quiz alone is not Done, and a path lab never ticks a level.
      await page.goto(`${BASE}/progress/`);
      await expect(page.locator('[data-labs] li', { hasText: lab(slug).title })).toHaveAttribute('data-state', 'quiz');
      // Trunk (#72): Level 200 and 300 are v2 drafts since #81, so the ladder counts the two released levels, 50 and 100.
      await expect(page.locator('[data-stat="levels"]')).toHaveText('0 of 4'); // Levels 50 to 300: A3 left draft in waves 13a and 13b, and A0b (Level 200) in wave 13e (#72).
      await page.goto(`${BASE}/trophies/`);
      const slot = page.locator(`[data-slot="${slug}"]`);
      await expect(slot).toHaveCount(1);
      await expect(slot).toContainText(`Exercises ticked: 0 of ${lab(slug).exercises.length}.`);
      await expect(slot).not.toContainText('Done.');
    });
  }
});

test.describe('Spot the made-up answer', () => {
  test('right first picks give a practice receipt, and no lab is ticked', async ({ page }) => {
    await page.goto(`${BASE}/practice/${PRACTICE}/`);
    const root = page.locator(`[data-practice="${PRACTICE}"]`);
    await expect(root.locator('[data-score-sheet]')).toBeHidden();
    await pick(page, 'pick', 'a3');
    await pick(page, 'check', 'days');
    await pick(page, 'score', 's2');
    await expect(root).toHaveAttribute('data-practice-done', 'yes');
    await expect(root.locator('[data-practice-receipt]')).toContainText('Practice receipt: Caught a made-up answer.');
    await expect(root.locator('[data-practice-receipt]')).toContainText('The lab is not ticked.');
    await expect(root.locator('[data-score-sheet] tr[data-mark="pass"]')).toHaveCount(2);
    await expect(root.locator('[data-practice-keep]')).toContainText('Does that page say the same thing?');
    const saved = await stored(page);
    expect(Object.keys(saved.practice ?? {})).toEqual([PRACTICE]);
    expect(saved.labs ?? {}).toEqual({});
    await page.goto(at(R4));
    await expect(page.locator('input[data-tick]:checked')).toHaveCount(0);
    expect((await stored(page)).labs ?? {}).toEqual({});
  });

  test('a wrong first pick earns no receipt; the review fact is the made-up answer number', async ({ page }) => {
    await page.goto(`${BASE}/practice/${PRACTICE}/`);
    await pick(page, 'pick', 'a1');
    await pick(page, 'pick', 'a3');
    await pick(page, 'check', 'days');
    await pick(page, 'score', 's2');
    await expect(page.locator('[data-practice-receipt]')).toBeHidden();
    await page.locator('[data-review-fact]').fill('3');
    await page.getByRole('button', { name: 'Keep my correction' }).click();
    await expect(page.locator('[data-practice-corrected]')).toContainText('Corrected on review: caught a made-up answer after reading the source pages.');
  });

  test('the practice list and R0 both offer it', async ({ page }) => {
    await page.goto(`${BASE}/practice/`);
    await expect(page.locator('#path-practices ~ .px-shelf [data-practice-card="spot-the-made-up-answer"]')).toHaveCount(1);
    await page.goto(at(R0, '#exercise-3'));
    await expect(page.locator('#exercise-3 [data-practice-card="spot-the-made-up-answer"]')).toHaveCount(1);
  });
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('R1 reads in full: card, chips, needs, steps, quiz answers and navigation', async ({ page }) => {
    await page.goto(at(R1));
    for (const sel of ['[data-scenario-card]', '[data-mission-chips]', '[data-what-you-need]', '#exercise-4', '[data-mission-traps]']) {
      await expect(page.locator(sel)).toBeVisible();
    }
    await expect(page.locator('[data-journey-bar="top"] [data-path-n]')).toBeVisible();
    const answers = page.locator('#quiz [data-nojs]').first();
    await answers.locator('summary').click();
    await expect(answers).toContainText('In the knowledge section');
    // Parity fix 4 (#72): without JavaScript the end bar for the first path carries Next, with ?journey= kept.
    await expect(page.locator('[data-journey-place="end"][data-journey-default] [data-journey-next]')).toHaveAttribute('href', at(BUILT[BUILT.indexOf(R1) + 1], '?journey=retrieval-agent'));
  });

  test('the practice shows every step and answer', async ({ page }) => {
    await page.goto(`${BASE}/practice/${PRACTICE}/`);
    for (const q of ['pick', 'check', 'score']) await expect(page.locator(`[data-pq="${q}"]`)).toBeVisible();
    await pick(page, 'pick', 'a3');
    await expect(page.locator('[data-pq="pick"] details[data-pick="a3"]')).toContainText('it was made up');
    await expect(page.locator('[data-score-sheet]')).toBeVisible();
  });
});

test.describe('Phone and accessibility', () => {
  test('390 x 844: path and step above the fold, no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const slug of [R0, R1, R4]) {
      await page.goto(at(slug));
      const box = await page.locator('[data-journey-bar="top"] [data-path-n]').boundingBox();
      expect(box!.y + box!.height, slug).toBeLessThan(844);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), slug).toBeLessThanOrEqual(0);
    }
    await page.goto(`${BASE}/practice/${PRACTICE}/`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`axe finds no violations on the three labs and the practice (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
      for (const url of [at(R0), at(R1), at(R4), `${BASE}/practice/${PRACTICE}/`]) {
        await page.goto(url);
        const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(r.violations.map((v) => `${url} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      }
    });
  }
});
