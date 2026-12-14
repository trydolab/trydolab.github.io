// Contract v2: the mission page template (site-ia.md E6, as corrected by the architect review).
import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { BASE } from '../playwright.config';
import { openPhoneFold } from './helpers';
import { beforeFinishFindings } from '../scripts/audit/checks.mjs';

const V2 = `${BASE}/labs/sample-mission-v2/`;
const OLD = `${BASE}/labs/sample-placeholder/`;

test('the v2 sections come in the E6 order', async ({ page }) => {
  await page.goto(V2);
  // On a phone the middle sections sit in one closed Details box (PhoneFold, trunk #72); open it to measure the order.
  await openPhoneFold(page);
  const order = ['.bb-promise', '[data-scenario-card]', '[data-mission-chips]', '[data-mission-why]', '[data-mission-model]', '[data-what-you-need]', '#exercise-1', '[data-mission-verify]', '[data-mission-traps]', '[data-mission-keep]', '#quiz', '.bb-deeper', '[data-mission-cleanup]'];
  const tops: number[] = [];
  for (const sel of order) {
    const box = await page.locator(sel).first().boundingBox();
    expect(box, sel).not.toBeNull();
    tops.push(box!.y);
  }
  for (let i = 1; i < tops.length; i++) expect(tops[i], `${order[i]} after ${order[i - 1]}`).toBeGreaterThan(tops[i - 1]);
});

test('finish line first, then the scenario card, without repeating the story', async ({ page }) => {
  await page.goto(V2);
  await expect(page.locator('.bb-promise .bb-scenario')).toHaveCount(0);
  const card = page.locator('[data-scenario-card]');
  await expect(card.getByRole('heading', { name: 'A busy help desk' })).toBeVisible();
  for (const t of ['Who', 'What goes wrong today', 'What you build']) await expect(card.getByText(t, { exact: true })).toBeVisible();
  await expect(card.getByText('In this step.')).toBeVisible();
});

test('the chips name the path, stage, access and say the draft is not walked', async ({ page }) => {
  await page.goto(V2);
  // Parity fix 1 (#72): on a phone the chips sit in the closed Details box after the story.
  await openPhoneFold(page);
  const chips = page.locator('[data-mission-chips]');
  await expect(chips.locator('.bb-chip-path')).toContainText('Build a retrieval agent');
  await expect(chips.locator('[data-stage="retrieve"]')).toHaveText(/Stage\s+Retrieve/);
  // A "none" harness is not a chip (fix 9); there is nothing to choose.
  await expect(chips.locator('[data-harness]')).toHaveCount(0);
  await expect(page.locator('[data-harness-choice]')).toHaveCount(0);
  // Labels in the access chip read as the real words (tester N9).
  await expect(chips.locator('[data-access]')).toHaveText(/Access\s+Copilot Chat is enough/);
  for (const l of ['Level', 'Time', 'Credits', 'Products']) await expect(chips.getByText(l, { exact: true })).toBeVisible();
  // The template sample was never walked: no date, no "Fresh" (fix 7), and the date is not repeated below.
  await expect(chips.locator('[data-not-walked]')).toContainText('Not walked yet');
  await expect(page.locator('[data-fresh]')).toHaveCount(0);
  await expect(page.locator('.bb-details').getByText('Checked on')).toHaveCount(0);
});

test('what you need: one plain line first, the seven rows folded, the licence named', async ({ page }) => {
  await page.goto(V2);
  await openPhoneFold(page);
  const need = page.locator('[data-what-you-need]');
  await expect(need.locator('[data-need-summary]')).toHaveText('Copilot Chat with a work or school account. No add-on licence. Nothing to build or set up first.');
  // A Chat-only learner does not meet the five foundation words unless they open the fold (S7).
  const fold = need.locator('[data-need-rows]');
  await expect(fold).not.toHaveAttribute('open', '');
  await expect(need.locator('tr[data-row="environment"]')).toBeHidden();
  await fold.locator(':scope > summary').click();
  await expect(need.locator('tbody tr')).toHaveCount(7);
  for (const row of ['environment', 'solution', 'publisher', 'connection_reference', 'environment_variable']) {
    await expect(page.locator(`tr[data-row="${row}"]`)).toContainText('Not needed');
  }
  await expect(page.locator('tr[data-row="licence"]')).toContainText('Needed Copilot Chat with a work or school account. No add-on licence.');
  // The solution card shows only this page's case; the others, and the copy, sit in a fold (fix 5).
  const card = page.locator('[data-solution-card]');
  await expect(card.getByRole('heading', { name: 'Do I need a solution?' })).toBeVisible();
  await expect(card.locator('[data-current]')).toHaveText(/^Agent Builder agent\? No\./);
  await expect(card.locator('[data-solution-others]')).not.toHaveAttribute('open', '');
  await expect(card.locator('[data-solution-others] li')).toHaveCount(3);
  await expect(card).toContainText('Cowork skill? No. Your own skills save to your OneDrive. Plugins come from the Plugins page and your admin.');
  await expect(card).not.toContainText('or app');
});

test('the architect view folds; verify, traps, keep and clean up are present', async ({ page }) => {
  await page.goto(V2);
  // Parity fix 1 (#72): on a phone the why and plain words sit in the closed Details box after the story.
  await openPhoneFold(page);
  const fold = page.locator('[data-architect]');
  await expect(fold).not.toHaveAttribute('open', '');
  await fold.locator(':scope > summary').click();
  await expect(fold).toContainText('architect');
  await expect(page.locator('[data-mission-verify] li')).toHaveCount(2);
  await expect(page.locator('[data-mission-traps] [data-trap-type="skip"]')).toContainText('What breaks if you skip it:');
  await expect(page.locator('[data-mission-traps] [data-trap-type="mistake"]')).toContainText('What goes wrong:');
  await expect(page.locator('[data-mission-keep]')).toContainText('What you take away:');
  await expect(page.getByRole('heading', { name: 'Keep', exact: true })).toBeVisible();
  await expect(page.locator('[data-mission-cleanup] li')).toHaveCount(2);
  await expect(page.locator('.bb-finish h3', { hasText: 'Clean up' })).toHaveCount(0);
});

test('a highlighted step draws its numbered box on both pictures, with labels expanded', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => localStorage.setItem('starlight-theme', 'light'));
  await page.goto(V2);
  const step = page.locator('#exercise-1-step-1');
  await expect(step.locator('.bb-marker[data-marker="1"]')).toHaveCount(1);
  await expect(step.locator('.bb-step-text')).not.toContainText('(1)');
  await expect(step.locator('[data-shot]')).toHaveAttribute('data-highlight', '1');
  // An overlay (site drawing) gets drawn boxes; a burned real capture already has them in the picture.
  await expect(step.locator('[data-shot]')).toHaveAttribute('data-highlight-mode', 'overlay');
  // Fix 3: the box is drawn on the picture, in percent of the 1280 x 720 picture (box 260, 160, 760 x 400).
  const box = step.locator('[data-boxes="light"] .bb-hl[data-box="1"]');
  await expect(box).toBeVisible();
  await expect(box).toHaveAttribute('style', 'left:20.313%;top:22.222%;width:59.375%;height:55.556%');
  await expect(box.locator('.bb-hl-num')).toHaveText('1');
  const img = await step.locator('img.bb-shot-light').boundingBox();
  const drawn = await box.boundingBox();
  expect(Math.abs(drawn!.x - (img!.x + img!.width * 0.20313))).toBeLessThan(2);
  expect(Math.abs(drawn!.width - img!.width * 0.59375)).toBeLessThan(2);
  await expect(step.locator('[data-boxes="dark"]')).toBeHidden();
  // Labels in the caption and the alt text read as the real words (fix 3, tester N8).
  await expect(step.locator('[data-caption]')).toHaveText('Placeholder caption. Look for the Copilot Chat box.');
  await expect(step.locator('img.bb-shot-light')).toHaveAttribute('alt', 'Placeholder picture. A real mission shows Copilot Chat with the chat box outlined.');
  await step.locator('figure[data-shot] .bb-shot-link').click();
  await expect(page.locator('dialog.bb-lightbox img')).toHaveAttribute('alt', /Copilot Chat with the chat box outlined/);
  expect(await page.content()).not.toContain('{{ui:');
});

test('in dark mode the dark picture gets its own box layer', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('starlight-theme', 'dark'));
  await page.goto(V2);
  const step = page.locator('#exercise-1-step-1');
  await expect(step.locator('[data-boxes="dark"] .bb-hl[data-box="1"]')).toBeVisible();
  await expect(step.locator('[data-boxes="light"]')).toBeHidden();
});

test('under the finish line: what you need in one line, and a link to step 1', async ({ page }) => {
  await page.goto(V2);
  const line = page.locator('[data-need-line]');
  await expect(line).toContainText('You need: Copilot Chat with a work or school account. No add-on licence. Nothing to build or set up first.');
  await expect(line.getByRole('link', { name: 'Start step 1' })).toHaveAttribute('href', '#exercise-1-title');
  const finish = await page.locator('.bb-promise').boundingBox();
  const lineBox = await line.boundingBox();
  const card = await page.locator('[data-scenario-card]').boundingBox();
  expect(lineBox!.y).toBeGreaterThan(finish!.y);
  expect(lineBox!.y).toBeLessThan(card!.y);
});

test('one name per thing: the path as the kicker, "Check yourself" on every lab page', async ({ page }) => {
  await page.goto(V2);
  await expect(page.locator('[data-kicker]')).toHaveText('Build a retrieval agent');
  await expect(page.locator('.bb-lab-kicker')).not.toContainText('Ask and Delegate');
  await expect(page.locator('#quiz-title')).toHaveText('Check yourself');
  await expect(page.locator('a[href="#quiz-title"]').first()).toHaveText('Check yourself');
  for (const slug of ['level-50-see-it', 'sample-placeholder']) {
    await page.goto(`${BASE}/labs/${slug}/`);
    await expect(page.locator('#quiz-title')).toHaveText('Check yourself');
    await expect(page.locator('a[href="#quiz-title"]').first()).toHaveText('Check yourself');
  }
});

test('a retrieval page tells its own story: no practice inbox, desks or Bright Bikes pack', async ({ page }) => {
  await page.goto(V2);
  await expect(page.getByRole('link', { name: 'Try the practice inbox' })).toHaveCount(0);
  await expect(page.locator('[data-desk-callout]')).toHaveCount(0);
  await expect(page.locator('.bb-setup').getByRole('link', { name: /Bright Bikes pack/ })).toHaveCount(0);
  await expect(page.locator('.bb-cheat')).not.toContainText('Bright Bikes');
});

test('passing the template sample quiz earns no badge, no points and no rank', async ({ page }) => {
  await page.goto(V2);
  const qs = page.locator('#quiz fieldset[data-q]');
  const answer = async (i: number, texts: string[]) => {
    for (const text of texts) await qs.nth(i).getByLabel(text, { exact: true }).check();
    await qs.nth(i).getByRole('button', { name: 'Check my answer' }).click();
  };
  await answer(0, ['A work or school account that opens Copilot Chat']);
  await answer(1, ['It names the page it came from', 'It says "I do not know" when the pages are silent']);
  await answer(2, ['No. Practice is a receipt, not a tick.']);
  await expect(page.locator('[data-score-line]')).toContainText('3');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('copilot-skills-labs:progress:v1')!));
  expect(saved.labs['sample-mission-v2'].quiz.passed).toBe(true);
  await page.goto(`${BASE}/trophies/`);
  await expect(page.locator('[data-slot="sample-mission-v2"]')).toHaveCount(0);
  await expect(page.locator('[data-xp]')).toHaveText('0');
  await expect(page.locator('[data-rank]')).toHaveText('New in the shop');
});

test('the v2 page reads without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(V2);
  for (const sel of ['[data-scenario-card]', '[data-mission-chips]', '[data-what-you-need]', '[data-mission-verify]', '[data-mission-traps]', '[data-mission-cleanup]']) {
    await expect(page.locator(sel)).toBeVisible();
  }
  await context.close();
});

test('a page written before v2 shows none of the new sections', async ({ page }) => {
  await page.goto(OLD);
  for (const sel of ['[data-scenario-card]', '[data-mission-chips]', '[data-mission-why]', '[data-mission-model]', '[data-what-you-need]', '[data-mission-verify]', '[data-mission-traps]', '[data-mission-keep]', '[data-mission-cleanup]']) {
    await expect(page.locator(sel), sel).toHaveCount(0);
  }
  await expect(page.locator('.bb-promise .bb-scenario')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'You did it' })).toBeVisible();
});

// Tester L-a: the finish line is on the first screen, with room for Phase 16's journey bar above the
// content. Until the real bar ships, a stand-in of the budgeted height is added: one line on desktop,
// two lines plus step dots on a phone. When the real bar ([data-journey-bar]) exists, it is used instead.
for (const [w, h, bar] of [[1366, 768, 48], [390, 844, 104]] as const) {
  test(`at ${w} x ${h}, the finish line ends on the first screen, with the journey bar present`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await context.newPage();
    await page.goto(V2);
    await page.evaluate((height) => {
      if (document.querySelector('[data-journey-bar]')) return;
      const stand = document.createElement('div');
      stand.setAttribute('data-journey-bar', 'stand-in');
      stand.style.height = `${height}px`;
      const main = document.querySelector('main')!;
      main.insertBefore(stand, main.firstChild);
    }, bar);
    await expect(page.locator('[data-journey-bar]')).toHaveCount(1);
    const bottom = await page.locator('.bb-promise').evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
    expect(bottom).toBeLessThanOrEqual(h);
    // The honest notices still come straight after the finish line and the need line.
    const notice = await page.locator('[data-banner="sample"]').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const need = await page.locator('[data-need-line]').evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
    expect(notice).toBeGreaterThan(need);
    await context.close();
  });
}

// Contract: the finish line comes first. Only the kicker, the path bar, an older page's notices and, on a stage:
// autonomous page, the one-line credits banner may come before it (owner decision, 14 December 2026).
const ALL_LABS = readdirSync('src/content/labs').filter((f) => f.endsWith('.md')).map((f) => parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${f}`, 'utf8'))![1]));
test('every lab page: nothing but the allowed few comes before the finish line', async ({ page }) => {
  test.setTimeout(180_000);
  for (const lab of ALL_LABS) {
    await page.goto(`${BASE}/labs/${lab.slug}/`);
    const { kinds, mission } = await page.locator('[data-lab]').evaluate((root) => {
      const out: string[] = [];
      for (const el of Array.from(root.children) as HTMLElement[]) {
        if (el.matches('.bb-promise')) break;
        if (el.matches('script, style, template') || el.hidden || getComputedStyle(el).display === 'none') continue;
        out.push(el.matches('.bb-lab-kicker') ? 'kicker' : el.matches('[data-path-step]') ? 'path-bar' : el.matches('[data-credits-warning="banner"]') ? 'credits-banner' : `${el.tagName.toLowerCase()}.${el.classList[0] ?? ''}`);
      }
      return { kinds: out, mission: !!document.querySelector('[data-mission-chips]') };
    });
    // On an older page, its own notices sit above the finish line by design.
    const named = mission ? kinds : kinds.map((k) => (['kicker', 'path-bar', 'credits-banner'].includes(k) ? k : 'notices'));
    expect(beforeFinishFindings(named, { stage: lab.stage, mission }, lab.slug), lab.slug).toEqual([]);
  }
});
