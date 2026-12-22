// Go further (parity row 23): T5 "Give your agent a skill" and T6 "Connect more", two optional steps after F8.
// Finish line first, chips and harness, quizzes, optional steps that never block, no JavaScript, phone and axe.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { BASE } from '../playwright.config';
import { labSchema } from '../src/lib/lab-schema.mjs';
import { JOURNEYS } from '../src/data/journeys';

const PROGRESS = 'copilot-skills-labs:progress:v1';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const T5 = 'studio-agent-skill';
const T6 = 'studio-connect-more';
const lab = (slug: string) => labSchema.parse(parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${slug}.md`, 'utf8'))![1]));
const at = (slug: string, query = '') => `${BASE}/labs/${slug}/${query}`;
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.use({ reducedMotion: 'reduce' });

test.describe('Go further steps', () => {
  for (const [slug, harness, name, step] of [[T5, 'microsoft-copilot', 'Microsoft Copilot harness', 13], [T6, 'standard', 'Standard harness', 14]] as const) {
    test(`${slug}: finish line, scenario card, then chips with the task stage and the ${harness} harness`, async ({ page }) => {
      await page.goto(at(slug));
      const promise = await page.locator('.bb-promise').boundingBox();
      const card = await page.locator('[data-scenario-card]').boundingBox();
      const chips = await page.locator('[data-mission-chips]').boundingBox();
      expect(promise!.y).toBeLessThan(card!.y);
      expect(card!.y).toBeLessThan(chips!.y);
      await expect(page.locator('[data-scenario-card]').getByRole('heading', { name: 'The Request Desk Helper' })).toBeVisible();
      const c = page.locator('[data-mission-chips]');
      await expect(c.locator('[data-stage="task"]')).toHaveText(/Stage\s+Task/);
      await expect(c.locator(`[data-harness="${harness}"]`)).toHaveText(new RegExp(`Harness\\s+${name}`));
      await expect(c.locator('.bb-chip-path')).toContainText('Build a task agent');
      // Released in capture wave 12 (2026-12-14): every product step has a real, outlined pair, so the chips carry the
      // walked date, not "Not walked yet".
      await expect(c.locator('[data-not-walked]')).toHaveCount(0);
      await expect(c.locator('[data-last-verified] time')).toHaveAttribute('datetime', lab(slug).last_verified.toISOString().slice(0, 10));
      const top = page.locator('[data-journey-bar="top"]');
      await expect(top.locator('[data-journey-name]')).toHaveText('Build a task agent');
      await expect(top.locator('[data-path-n]')).toHaveText(`Step ${step} of 14`);
    });

    test(`${slug}: one check per exercise, a 4-question quiz that passes, and a quiz alone is not done`, async ({ page }) => {
      const l = lab(slug);
      await page.goto(at(slug));
      for (let i = 1; i <= l.exercises.length; i++) await expect(page.locator(`[data-check-q="exercise-${i}"]`)).toHaveCount(1);
      const fields = page.locator('#quiz fieldset[data-q]');
      await expect(fields).toHaveCount(4);
      for (const [i, q] of l.quiz.questions.entries()) {
        const field = fields.nth(i);
        for (const o of q.options.filter((x) => x.correct)) await field.getByLabel(o.text, { exact: true }).check();
        await field.getByRole('button', { name: 'Check my answer' }).click();
      }
      await expect(page.locator('[data-score-line]')).toContainText('4');
      const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), PROGRESS);
      expect(saved.labs[slug].quiz).toMatchObject({ passed: true });
      expect(Object.values(saved.labs[slug].ticks ?? {}).filter(Boolean)).toHaveLength(0);
    });
  }

  test('T5 builds a second agent for the skill, proves it in the trace, and compares Cowork and Copilot Studio skills', async ({ page }) => {
    await page.goto(at(T5));
    await expect(page.locator('.bb-promise-text')).toContainText('the trace shows the skill ran');
    await expect(page.locator('#exercise-1')).toContainText('Skills live on the Microsoft Copilot harness. Your Request Desk Helper runs on the standard harness.');
    await expect(page.locator('#exercise-1')).toContainText('Checked by the request-check skill.');
    await expect(page.locator('#exercise-1 a[href*="/labs/level-100-learn-create-use-skills/"]')).toHaveCount(1);
    await expect(page.locator('[data-mission-traps]')).toContainText('Looking for skills on the standard-harness helper.');
    const table = page.getByRole('table').filter({ hasText: 'A Cowork skill' });
    await expect(table).toContainText('In your OneDrive.');
    // Capture wave 12 (2026-12-14): the skill did not travel in an unmanaged solution export, so the table says so, and
    // a section says to keep the file in source control and upload it again after each import.
    await expect(table).toContainText('Inside the agent. It does not travel in the solution.');
    await expect(page.getByRole('heading', { name: 'Does the skill travel in the solution?' })).toBeVisible();
    await expect(page.locator('main')).toContainText('Keep request-check.md in source control, next to the solution.');
    // Critic top-10 item 7 (#72): an unchecked fact reads as a calm badge on the page; the source keeps TO VERIFY.
    expect(await page.locator('main [data-unchecked]').count()).toBeGreaterThan(0);
    await expect(page.locator('main')).not.toContainText('TO VERIFY');
    // Capture wave 12 (2026-12-14) filled all 10 product steps, so no quiet "Picture coming" slot is left, and the
    // first Build step shows the real Agent card picture.
    await expect(page.locator('[data-shot][data-picture-coming]')).toHaveCount(0);
    await expect(page.locator('#exercise-2-step-1 img.bb-shot-light')).toHaveAttribute('src', /studio-agent-skill\/t5-agent-card\.light\.webp$/);
  });

  test('T6 is a decision first: its hands-on is optional, read-only, and governance has a row per choice', async ({ page }) => {
    await page.goto(at(T6));
    await expect(page.locator('#exercise-1 [data-optional-chip]')).toHaveCount(0);
    await expect(page.locator('#exercise-2 [data-optional-chip]')).toHaveCount(0);
    await expect(page.locator('#exercise-3 [data-optional-chip]')).toHaveText('Optional. It does not block "done".');
    await expect(page.locator('#exercise-3')).toContainText('https://learn.microsoft.com/api/mcp');
    // Capture wave 12 (2026-12-14): the docs answer showed no Learn citation, but the trace showed the docs tool ran.
    await expect(page.locator('[data-mission-traps]')).toContainText('Check the trace, not just the citations.');
    const gov = page.getByRole('table').filter({ hasText: 'Data policy' });
    for (const row of ['An MCP server', 'A connected agent', 'The Microsoft Copilot harness']) await expect(gov.getByRole('rowheader', { name: row }).or(gov.getByRole('cell', { name: row }))).toHaveCount(1);
    await expect(page.locator('main')).toContainText('The modern workflow route failed the same test.');
  });
});

test.describe('The task path with Go further', () => {
  test('the path page lists T5 and T6 last, tagged Go further and Optional, and leaves them out of the time', async ({ page }) => {
    await page.goto(`${BASE}/journeys/task-agent/`);
    const steps = page.locator('.jr-steps [data-step-n]');
    await expect(steps).toHaveCount(14);
    for (const id of ['T5', 'T6']) {
      const li = page.locator(`.jr-steps [data-step="${id}"]`);
      await expect(li.locator('[data-further]')).toHaveText('Go further');
      await expect(li.locator('.jr-tag', { hasText: 'Optional' })).toHaveCount(1);
    }
    await expect(page.locator('.jr-steps [data-further]')).toHaveCount(2);
    const task = JOURNEYS.find((j) => j.id === 'task-agent')!;
    const required = task.steps.filter((s) => !s.optional).reduce((t, s) => t + lab(s.lab!).duration, 0);
    await expect(page.locator('[data-journey-time]')).toHaveAttribute('data-journey-time', String(required));
  });

  test('optional steps never block: every core step done, T5 and T6 untouched, and the path is finished', async ({ page }) => {
    const task = JOURNEYS.find((j) => j.id === 'task-agent')!;
    const quiz = { best: 3, last: 3, total: 3, attempts: 1, passed: true, at: '2026-12-14T10:00:00Z' };
    const labs = Object.fromEntries(task.steps.filter((s) => !s.optional).map((s) => {
      const n = lab(s.lab!).exercises.length;
      return [s.lab, { ticks: Object.fromEntries(Array.from({ length: n }, (_, i) => [`exercise-${i + 1}`, true])), checks: {}, quiz }];
    }));
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [PROGRESS, JSON.stringify({ v: 1, days: [], labs })]);
    await page.goto(`${BASE}/journeys/task-agent/`);
    await expect(page.locator('[data-journey-label]')).toHaveText('See where next');
    await expect(page.locator('[data-journey-status]')).toHaveText('You finished every ready step in this browser.');
    await expect(page.locator('[data-step="T5"] [data-step-state]')).toHaveText('Not started');
  });

  test('F8 points onward to the optional steps, and the bar goes F8, T5, T6', async ({ page }) => {
    await page.goto(at('foundations-data-policies', '?journey=task-agent'));
    await expect(page.locator('[data-path-end]')).toContainText('Or go further first: two optional steps on the Task path add a skill and an MCP server.');
    await page.goto(at(T5, '?journey=task-agent'));
    const bar = page.locator('[data-journey-bar="top"]');
    await expect(bar.locator('a[href*="/labs/foundations-data-policies/"]').first()).toBeAttached();
    await expect(bar.locator(`a[href*="/labs/${T6}/"]`).first()).toBeAttached();
  });
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const slug of [T5, T6]) {
    test(`${slug} reads in full: bar, card, chips, needs, steps, traps and quiz answers`, async ({ page }) => {
      const l = lab(slug);
      await page.goto(at(slug));
      for (const sel of ['[data-journey-bar="top"] [data-path-n]', '[data-scenario-card]', '[data-mission-chips]', '[data-what-you-need]', `#exercise-${l.exercises.length}`, '[data-mission-traps]']) {
        await expect(page.locator(sel), sel).toBeVisible();
      }
      const answers = page.locator('#quiz [data-nojs]').first();
      await answers.locator('summary').click();
      await expect(answers).toContainText(l.quiz.questions[0].options.find((o) => o.correct)!.text);
    });
  }
});

test.describe('Phone and accessibility', () => {
  test('390 x 844: path and step above the fold, no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const slug of [T5, T6]) {
      await page.goto(at(slug));
      const box = await page.locator('[data-journey-bar="top"] [data-path-n]').boundingBox();
      expect(box!.y + box!.height, slug).toBeLessThan(844);
      expect(await sideways(page), slug).toBeLessThanOrEqual(0);
    }
    await page.goto(`${BASE}/journeys/task-agent/`);
    expect(await sideways(page), 'task-agent path page').toBeLessThanOrEqual(0);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`axe finds no violations on T5, T6 and the task path page (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
      for (const path of [at(T5), at(T6), `${BASE}/journeys/task-agent/`]) {
        await page.goto(path);
        const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(r.violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      }
    });
  }
});

test('trunk (#72): every core step done and T5 and T6 untouched, the Task path is done on its card', async ({ page }) => {
  // The optional "Go further" steps never block "journey done" (journeyProgress counts only steps that are not optional).
  const task = JOURNEYS.find((j) => j.id === 'task-agent')!;
  const required = task.steps.filter((s) => s.lab && !s.optional).map((s) => s.lab!);
  expect(task.steps.filter((s) => s.lab === T5 || s.lab === T6).every((s) => s.optional)).toBe(true);
  const ticks = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`exercise-${i + 1}`, true]));
  const labs = Object.fromEntries(required.map((slug) => [slug, { ticks: ticks(lab(slug).exercises.length), checks: {} }]));
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [PROGRESS, JSON.stringify({ v: 1, days: ['2026-12-14'], labs })]);
  await page.goto(`${BASE}/`);
  const card = page.locator('[data-journey-card="task-agent"]');
  await expect(card.locator('[data-journey-status]')).toHaveText('Done: every ready step. Quiz marks are on the path page.');
  await expect(card.locator('[data-journey-label]')).toHaveText('See what is next');
});
