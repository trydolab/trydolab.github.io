import { expect, test, type Page } from '@playwright/test';
import { BASE } from '../playwright.config';
import { JOURNEYS } from '../src/data/journeys.ts';
import { viewJourney, withJourney } from '../src/lib/journeys.ts';
import { labsFromFiles } from '../scripts/audit/journeys.mjs';

// Phase 16 tester: defects found by walking the front door as three newcomers. See docs/findings/tester-front-door.md.
const JOURNEY_KEY = 'copilot-skills-labs:journey:v1';
const HELPER = '/labs/level-200-build-a-helper/';
const labs = labsFromFiles();
const bar = (page: Page) => page.locator('[data-journey-bar]');
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('the long Task path keeps its dots round and level', async ({ page, isMobile }) => {
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1280, height: 900 });
  await page.goto(`${BASE}/labs/studio-create-agent/?journey=task-agent`);
  await page.evaluate(() => document.fonts.ready);
  const track = bar(page).locator('.jr-track');
  expect(await track.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  const dots = await bar(page).locator('[data-journey-dot]').evaluateAll((items) => items.map((item) => {
    const { width, height, top } = item.getBoundingClientRect();
    return { width, height, center: top + height / 2 };
  }));
  expect(dots).toHaveLength(14);
  for (const dot of dots) {
    expect(dot.width).toBeGreaterThan(4);
    expect(dot.height).toBeCloseTo(dot.width, 1);
    expect(dot.center).toBeCloseTo(dots[0].center, 1);
  }
});

async function pick(page: Page, answers: [string, string][]) {
  await page.goto(`${BASE}/journeys/pick/`);
  for (const [name, value] of answers) {
    await page.locator(`input[name="pick-${name}"][value="${value}"]`).check();
    await page.locator('[data-pick-next]').click();
  }
  await expect(page.locator('[data-pick-result]')).toBeVisible();
}

test('a maker who picks the task path stays on it in the lab it offers today, and nothing counts or is remembered', async ({ page }, info) => {
  await pick(page, [['goal', 'tasks'], ['opens', 'studio'], ['who', 'team']]);
  const start = page.locator('[data-pick-start]');
  // T0 is built (#76), so the picker starts the task path at its setup mission. The Level 200 lab is still offered
  // beside the path, and a maker who opens it from the path page must stay on the task path.
  await expect(start).toHaveAttribute('href', `${BASE}/labs/studio-setup-mission/?journey=task-agent`);
  await page.goto(`${BASE}/journeys/task-agent/`);
  await page.locator('[data-lab-now] a').click();
  await expect(page).toHaveURL(new RegExp(`${BASE}${HELPER}\\?journey=task-agent$`));
  await expect(bar(page)).toHaveAttribute('data-journey', 'task-agent');
  await expect(bar(page).locator('[data-journey-name]')).toHaveText('Build a task agent');
  await expect(bar(page).locator('[data-journey-where]')).toHaveText('Not a step: Build the Bright Bikes helper yourself');
  await expect(bar(page).locator('[data-journey-prev]')).toHaveCount(0);
  // The task path is built now (#76), so its bar shows the path's fourteen dots (two optional Go further); this lab is none of them.
  await expect(bar(page).locator('[data-journey-dot]')).toHaveCount(14);
  await expect(bar(page).locator('[data-journey-dot].is-here')).toHaveCount(0);
  await expect(bar(page).locator('[data-journey-end]')).toHaveAttribute('href', `${BASE}/journeys/task-agent/#where-next`);
  if (info.project.name === 'desktop') {
    // The autonomous path's step link is the same page, but it is not where this learner is.
    await expect(page.locator('nav.sidebar a[aria-current="page"][href*="journey=autonomous-agent"]')).toHaveCount(0);
  }
  // Pilot preview (#72, critic fix 4): the top bar has no "Back to path"; its path name links there.
  await bar(page).locator('[data-journey-name]').click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/journeys/task-agent/$`));
  await expect(page.locator('[data-lab-now] a')).toHaveAttribute('href', `${BASE}${HELPER}?journey=task-agent`);
  expect(await page.evaluate((k) => localStorage.getItem(k), JOURNEY_KEY)).toBeNull();
  // Opened any other way, the lab is still a step of the autonomous path: A0b, step 2 of 9 since #81 built the path.
  await page.goto(`${BASE}${HELPER}`);
  await expect(bar(page)).toHaveAttribute('data-journey', 'autonomous-agent');
  await expect(bar(page).locator('[data-journey-where]')).toHaveText('Step 2 of 9: Build the Bright Bikes helper yourself');
});

test('the bar keeps "Step n of N" whole, the full path name on a 1366 laptop, and its first words on smaller screens', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop', 'this test sets its own viewports');
  test.setTimeout(120_000);
  const pages = JOURNEYS.flatMap((j) => viewJourney(j, labs).ready.map((s) => withJourney(s.href, j.id)));
  pages.push(withJourney(HELPER, 'task-agent'), withJourney('/practice/sample-table/', 'use-copilot'), withJourney('/prompt-coach/', 'retrieval-agent'));
  expect(pages.length).toBeGreaterThan(8);
  for (const [width, height] of [[1366, 768], [1280, 900], [390, 844]] as const) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    for (const path of pages) {
      await page.goto(`${BASE}${path}`);
      const m = await bar(page).evaluate(async (b) => {
        await document.fonts.ready;
        // Fractional widths: an overflow of a fraction of a pixel already shows an ellipsis.
        const width = (start: Node, end: Node, to: number) => {
          const r = document.createRange();
          r.setStart(start, 0);
          r.setEnd(end, to);
          return r.getBoundingClientRect().width;
        };
        const name = b.querySelector<HTMLElement>('.jr-bar-name-text')!;
        const step = b.querySelector<HTMLElement>('[data-journey-where]')!;
        // A phone gives the practice count its own line, so it must fit too.
        const text = step.textContent!;
        const keep = text.startsWith('Practice') && innerWidth > 640 ? 'Practice'.length : text.indexOf(':') + 1;
        // Pilot preview (#72, critic fix 4): a step's bar shows only "Step n of N" in [data-path-n]; the title is read out.
        const counted = step.querySelector('[data-path-n]')?.firstChild ?? step.firstChild!;
        const keepLength = Math.min(keep, counted.textContent!.length);
        // When the name is cut, the ellipsis takes room after the visible words.
        const dots = document.createElement('span');
        dots.textContent = '…';
        name.after(dots);
        const ellipsis = dots.getBoundingClientRect().width;
        dots.remove();
        const nameText = name.firstChild!;
        return {
          name: name.textContent,
          nameShown: name.getBoundingClientRect().width,
          nameFull: width(nameText, nameText, name.textContent!.length),
          // At least the first three words of the path name: "Use Copilot every", "Extend Cowork with", "Build a task".
          threeWords: width(nameText, nameText, name.textContent!.split(' ').slice(0, 3).join(' ').length) + ellipsis,
          keepWidth: width(counted, counted, keepLength),
          stepShown: step.getBoundingClientRect().width,
        };
      });
      const at = `${path} at ${width} px`;
      expect(m.keepWidth, `${at}: "${m.name}" step count is cut`).toBeLessThanOrEqual(m.stepShown + 0.01);
      if (width === 1366) expect(m.nameFull, `${at}: path name "${m.name}" is cut`).toBeLessThanOrEqual(m.nameShown + 0.01);
      else expect(m.threeWords, `${at}: path name "${m.name}" shows less than three words`).toBeLessThanOrEqual(m.nameShown + 0.01);
    }
    await ctx.close();
  }
});

test('the picker verdict never scrolls sideways on a 320 px phone at 200% zoom', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop', 'this test sets its own viewport');
  const ctx = await browser.newContext({ viewport: { width: 320, height: 640 } });
  const page = await ctx.newPage();
  // The verdicts with the longest button words: "Practise first: Borrow the approver's chair" and others.
  for (const answers of [
    [['goal', 'tasks'], ['opens', 'none'], ['who', 'team']],
    [['goal', 'auto'], ['opens', 'studio'], ['who', 'many'], ['built', 'yes']],
    [['goal', 'answers'], ['opens', 'chat'], ['who', 'many']],
  ] as [string, string][][]) {
    await page.goto(`${BASE}/journeys/pick/`);
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    for (const [name, value] of answers) {
      await page.locator(`input[name="pick-${name}"][value="${value}"]`).check();
      await page.locator('[data-pick-next]').click();
    }
    await expect(page.locator('[data-pick-start]')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await overflow(page), answers[0][1]).toBeLessThanOrEqual(0);
  }
  await ctx.close();
});
