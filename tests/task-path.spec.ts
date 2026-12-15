// The task path (S5 and S6): Request Desk Helper pages on the mission template.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdirSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { LEVEL_START } from '../src/data/level-starts.mjs';
import { openPhoneFold } from './helpers';

const TASK = ['studio-setup-mission', 'studio-create-agent', 'studio-knowledge-instructions', 'studio-workflow-tool', 'studio-human-approval'];
const FOUNDATION = ['foundations-publisher', 'foundations-solution', 'foundations-data-policies'];
// These walk the standard route, so they name its harness.
const FOUNDATION_STANDARD = ['foundations-connection-references', 'foundations-environment-variables', 'foundations-credits', 'foundations-publish-share-secure'];
const url = (slug: string) => `${BASE}/labs/${slug}/`;

test('a task step: finish line first, the scenario card, then chips that name the stage and harness', async ({ page }) => {
  await page.goto(url('studio-create-agent'));
  const promise = await page.locator('.bb-promise').boundingBox();
  const card = await page.locator('[data-scenario-card]').boundingBox();
  const chips = await page.locator('[data-mission-chips]').boundingBox();
  expect(promise!.y).toBeLessThan(card!.y);
  expect(card!.y).toBeLessThan(chips!.y);
  await expect(page.locator('[data-scenario-card]').getByRole('heading', { name: 'The Request Desk Helper' })).toBeVisible();
  const c = page.locator('[data-mission-chips]');
  await expect(c.locator('[data-stage="task"]')).toHaveText(/Stage\s+Task/);
  await expect(c.locator('[data-harness="standard"]')).toHaveText(/Harness\s+Standard harness/);
  await expect(c.locator('.bb-chip-path')).toContainText('Build a task agent');
  // Capture wave 13a (#72): every T1 picture is real and outlined, so T1 left draft and shows its walked date.
  await expect(c.locator('[data-not-walked]')).toHaveCount(0);
  await expect(c.locator('[data-last-verified]')).toHaveCount(1);
  await expect(page.locator('[data-harness-choice]')).toHaveCount(1);
  await expect(page.locator('[data-need-line]')).toContainText('You build inside your own environment, solution, publisher.');
});

test('every task step names the standard harness, every foundation step names its harness', async ({ page }) => {
  for (const slug of TASK) {
    await page.goto(url(slug));
    await expect(page.locator('[data-mission-chips] [data-harness="standard"]'), slug).toHaveCount(1);
  }
  for (const slug of FOUNDATION) {
    await page.goto(url(slug));
    const chips = page.locator('[data-mission-chips]');
    await expect(chips.locator('[data-stage="foundations"]'), slug).toHaveText(/Stage\s+Foundations/);
    // Parity critic row 8 (#72): a Copilot Studio foundation step works on any harness, and says so; we build on standard.
    await expect(chips.locator('[data-harness="any"]'), slug).toHaveText('Harness any (we build on standard)');
    await expect(chips.locator('.bb-chip-path'), slug).toContainText('Build a task agent');
    await expect(chips.locator('.bb-chip-path'), slug).toContainText("Architect's tour");
  }
  for (const slug of FOUNDATION_STANDARD) {
    await page.goto(url(slug));
    const chips = page.locator('[data-mission-chips]');
    await expect(chips.locator('[data-stage="foundations"]'), slug).toHaveText(/Stage\s+Foundations/);
    await expect(chips.locator('[data-harness="standard"]'), slug).toHaveCount(1);
  }
});

test('the approval lives in a flow a person starts, and only a yes writes', async ({ page }) => {
  await page.goto(url('studio-human-approval'));
  await expect(page.locator('.bb-promise-text')).toContainText('The chat never waits');
  const traps = page.locator('[data-mission-traps]');
  await expect(traps).toContainText("Waiting for the approval inside the agent's tool.");
  await expect(traps).toContainText('Treating no answer as a yes.');
  await expect(page.locator('[data-mission-model] figcaption')).toContainText('within 100 seconds');
  // Real captures from the task route proof: burned outlines, so the site draws no boxes, and no placeholder badge.
  const reject = page.locator('[data-shot]').filter({ has: page.locator('img[src*="t4-approval-rejected.light.webp"]') });
  await expect(reject).toHaveAttribute('data-highlight-mode', 'burned');
  await expect(reject.locator('.bb-badge-placeholder')).toHaveCount(0);
  await expect(reject.locator('[data-boxes]')).toHaveCount(0);
  // Power Automate has no dark theme: the dark file is an exact copy, so no dimmed note.
  await expect(reject.locator('[data-dimmed]')).toHaveCount(0);
});

test('the publisher form is a real picture with five numbered outlines', async ({ page }) => {
  await page.goto(url('foundations-publisher'));
  const shot = page.locator('[data-shot]').filter({ has: page.locator('img[src*="f2-publisher-form.light.webp"]') });
  await expect(shot).toHaveAttribute('data-highlight', '1,2,3,4,5');
  await expect(shot.locator('img').first()).toHaveAttribute('alt', /Preview of new object name/);
  await expect(page.locator('#exercise-2')).toContainText('Preview of new object name says rqd_Object');
});

test('the workflow step proves a read-only call and leaves the modern designer in a fold', async ({ page }) => {
  await page.goto(url('studio-workflow-tool'));
  await expect(page.locator('.bb-promise-text')).toContainText('Nothing is written anywhere.');
  const fold = page.locator('[data-architect]');
  await expect(fold).toContainText('A newer workflow designer exists. We teach it once it passes the same portability test.');
  await expect(page.locator('[data-mission-traps]')).toContainText('Leaving generative orchestration off.');
});

test('the credits step says measured or not measured yet', async ({ page }) => {
  await page.goto(url('foundations-credits'));
  await expect(page.locator('[data-mission-chips] .bb-chip-credits-v2')).toContainText('measured in our demo tenant, 14 Dec 2026');
  await expect(page.locator('#exercise-3')).toContainText('Metered: about 7.65 credits a request.');
  await expect(page.locator('#exercise-3')).toContainText('Billed: 0 for a licensed, signed-in user. 4 for a turn with no sign-in.');
  await expect(page.locator('#exercise-3')).toContainText('Measured in our demo tenant, 13 Dec 2026, on the newer designer route.');
  // The explainer follows WhyAndModel, so on a phone it sits in the closed phone fold.
  await expect(page.locator('[data-metered-billed]')).toContainText('Metered vs billed');
});

test('tester: labels written as {{ui:id}} show their words on every lab page and the oops finder', async ({ request }) => {
  const slugs = readdirSync('src/content/labs').filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));
  const leaks: string[] = [];
  for (const path of [...slugs.map((s) => `/labs/${s}/`), '/oops/']) {
    const html = await (await request.get(`${BASE}${path}`)).text();
    for (const m of html.match(/\{\{ui:[a-z0-9-]+\}\}/g) ?? []) leaks.push(`${path} ${m}`);
  }
  expect(leaks).toEqual([]);
});

test('tester: a task step offers its own pack, never the Bright Bikes skip-ahead', async ({ page }) => {
  await page.goto(url('studio-create-agent'));
  await expect(page.locator('[data-first-win] a[href$="/download-pack/"]')).toHaveCount(0);
  await page.goto(url('level-200-build-a-helper'));
  await expect(page.locator('[data-first-win] a[href$="/download-pack/"]')).toHaveCount(1);
});

test('tester: topic words open on the lesson, not on its facilitator guide', async ({ page }) => {
  await page.goto(`${BASE}/`);
  const misses: string[] = [];
  for (const q of ['publisher', 'environment variable', 'credits', 'connection reference', 'solution']) {
    const top = await page.evaluate(async (q) => {
      const pf = await import(/* @vite-ignore */ `${location.pathname.split('/').slice(0, 2).join('/')}/pagefind/pagefind.js`);
      const s = await pf.search(q);
      return (await s.results[0].data()).url as string;
    }, q);
    // Trunk (#72): a lesson's tenant-free tool may answer its topic word too (the Solution Explorer for "solution", #75;
    // the credit calculator for "credits", #81). A facilitator guide must still never come first.
    const tools: Record<string, string> = { solution: '/solution-explorer/', credits: '/autonomous/credits/' };
    const lesson = top.includes('/labs/') || (tools[q] !== undefined && top.endsWith(tools[q]));
    if (!lesson || top.includes('/facilitators/')) misses.push(`"${q}" opens on ${top}`);
  }
  expect(misses).toEqual([]);
});

test('the path ends by pointing to the step that ships the box to test, with no broken link', async ({ page }) => {
  await page.goto(url('foundations-data-policies'));
  const end = page.locator('[data-path-end]');
  await expect(end.getByRole('heading', { name: 'After the Task path: ship it to test' })).toBeVisible();
  await expect(end.locator('[data-path-end-link]')).toHaveCount(2);
  for (const li of await end.locator('[data-path-end-link]').all()) {
    // A lab that is not built yet shows as a name, never as a link.
    await expect(li.locator('a')).toHaveCount((await li.getAttribute('data-ready')) === 'true' ? 1 : 0);
  }
  await expect(end).toContainText("Architect's tour");
  await expect(end).toContainText('Autonomous path');
  await expect(page.locator('a[href="#path-end-title"]').first()).toBeAttached();
});

test('the solution step explains managed and unmanaged; the approval step shows the production shape', async ({ page }) => {
  await page.goto(url('foundations-solution'));
  const managed = page.getByRole('heading', { name: 'Managed or unmanaged?' });
  await expect(managed).toBeVisible();
  const best = await page.getByRole('heading', { name: 'Best practice' }).boundingBox();
  expect((await managed.boundingBox())!.y).toBeLessThan(best!.y);
  await page.goto(url('studio-human-approval'));
  await expect(page.getByRole('heading', { name: 'Lab simplification: the production shape' })).toBeVisible();
  await expect(page.locator('main')).toContainText('The approver is never the requester.');
});

test('the setup shortcut sits above the quiz, and the title dash never starts a line', async ({ page, request }) => {
  await page.goto(url('studio-setup-mission'));
  const shortcut = await page.getByRole('heading', { name: 'Shortcut: import the finished Request Desk Helper' }).boundingBox();
  const quiz = await page.locator('#quiz-title').boundingBox();
  expect(shortcut!.y).toBeLessThan(quiz!.y);
  // The finished starter: three files, each served, each with a hint beside it.
  const links = page.locator('.bb-starter-files a[download]');
  await expect(links).toHaveCount(3);
  for (const a of await links.all()) {
    const res = await request.get(new URL((await a.getAttribute('href'))!, page.url()).toString());
    expect(res.status()).toBe(200);
  }
  // A non-breaking space keeps the dash with "mission" when the title wraps on a phone.
  expect(await page.locator('h1').first().textContent()).toContain('Setup mission\u00A0- account');
});

test('a long architect view shows its rule first, and the detail in a second fold', async ({ page }) => {
  await page.goto(url('foundations-environment-variables'));
  // Parity fix 1 (#72): on a phone the why and plain words sit in the closed Details box after the story.
  await openPhoneFold(page);
  const arch = page.locator('[data-architect]');
  await arch.locator('> summary').click();
  const lead = (await arch.locator('> p').textContent())!.trim();
  expect(lead.split(/\s+/).length).toBeLessThanOrEqual(80);
  const more = arch.locator('[data-architect-more]');
  await expect(more.locator('> summary')).toHaveText('More for architects');
  await expect(more).not.toHaveAttribute('open', '');
  await expect(more.locator('> p')).toBeHidden();
  await more.locator('> summary').click();
  await expect(more.locator('> p')).toContainText('If a trigger condition reads the value, turn the flow off and on.');
});

test('a foundation page: best practice and the tenant-free practice sit after the traps', async ({ page }) => {
  await page.goto(url('foundations-publisher'));
  const traps = await page.locator('[data-mission-traps]').boundingBox();
  const best = await page.getByRole('heading', { name: 'Best practice' }).boundingBox();
  const practice = await page.getByRole('heading', { name: 'Practise it without a tenant' }).boundingBox();
  const keep = await page.locator('[data-mission-keep]').boundingBox();
  expect(traps!.y).toBeLessThan(best!.y);
  expect(best!.y).toBeLessThan(practice!.y);
  expect(practice!.y).toBeLessThan(keep!.y);
  // The Solution Explorer is another session's page. Until it is built, the line says so and links nowhere.
  const line = page.locator('[data-foundation-practice]');
  await expect(line).toHaveCount(1);
  if ((await line.getAttribute('data-ready')) === 'false') {
    await expect(line).toContainText('coming soon');
    await expect(page.locator('a[href*="/solution-explorer/"]')).toHaveCount(0);
  }
  // The architect's view is a fold, closed until asked for.
  await expect(page.locator('[data-architect]')).not.toHaveAttribute('open', '');
  // The body is shown once, not again after the quiz.
  await expect(page.getByRole('heading', { name: 'Best practice' })).toHaveCount(1);
});

test('the setup mission offers the Request Desk pack, and the zip is real', async ({ page, request }) => {
  await page.goto(url('studio-setup-mission'));
  const link = page.locator('[data-own-pack="request-desk"] a');
  await expect(link).toHaveText('download the Request Desk pack');
  // Bright Bikes is not this path's story.
  await expect(page.locator('.bb-setup').getByText('Bright Bikes pack')).toHaveCount(0);
  const res = await request.get(new URL((await link.getAttribute('href'))!, page.url()).toString());
  expect(res.status()).toBe(200);
  expect((await res.body()).subarray(0, 2).toString()).toBe('PK');
});

test('the seven rows are open on a task step and say what is built here', async ({ page }) => {
  await page.goto(url('studio-setup-mission'));
  const need = page.locator('[data-what-you-need]');
  await expect(need.locator('[data-need-rows]')).toHaveAttribute('open', '');
  await expect(need.locator('tr[data-row="environment"]')).toContainText('Needed');
  await expect(need.locator('tr[data-row="connection_reference"]')).toContainText('Not needed');
  await expect(need.locator('tr[data-row="licence"]')).toContainText('A trial licence can build and test, not publish.');
});

test('three exercises or more, and a quiz of 3 or 4 questions', async ({ page }) => {
  for (const slug of [...TASK, ...FOUNDATION, ...FOUNDATION_STANDARD]) {
    await page.goto(url(slug));
    const exercises = await page.locator('[id^="exercise-"][id$="-title"]').count();
    expect(exercises, slug).toBeGreaterThanOrEqual(3);
    const questions = await page.locator('#quiz fieldset[data-q]').count();
    expect(questions, slug).toBeGreaterThanOrEqual(3);
    expect(questions, slug).toBeLessThanOrEqual(4);
  }
});

test('real pictures carry a caption and no placeholder badge; the one placeholder left says so', async ({ page }) => {
  await page.goto(url('studio-create-agent'));
  const shots = page.locator('[data-shot]');
  expect(await shots.count()).toBeGreaterThan(5);
  await expect(page.locator('[data-shot] .bb-badge-placeholder')).toHaveCount(0);
  await expect(page.locator('[data-picture-coming]')).toHaveCount(0);
  for (const s of await shots.all()) await expect(s.locator('[data-caption]')).not.toBeEmpty();
  // T3's compose steps waited for the starter recapture. Capture wave 9 filled it (t3-add-condition, Decide outlined),
  // so T3 now has no quiet "Picture coming" slot, and its compose step shows the real flow with a Decide caption.
  await page.goto(url('studio-workflow-tool'));
  await expect(page.locator('[data-picture-coming]')).toHaveCount(0);
  await expect(page.locator('#exercise-2-step-3 img.bb-shot-light')).toHaveAttribute('src', /studio-workflow-tool\/t3-add-condition\.light\.webp$/);
  await expect(page.locator('#exercise-2-step-3 [data-caption]')).toContainText('Decide');
});

test('each Start Level N link points to its first lab, not a path page', async ({ page }) => {
  await page.goto(`${BASE}/`);
  // Trunk (#72): the Phase 16 header has no level bar; the ladder sits in the home's closed "More ways to learn".
  for (const [lv, slug] of Object.entries(LEVEL_START)) {
    await expect(page.locator('.bb-ladder').getByRole('link', { name: `Start Level ${lv}`, includeHidden: true })).toHaveAttribute('href', `${BASE}/labs/${slug}/`);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the steps, the traps and the quiz questions still read', async ({ page }) => {
    await page.goto(url('studio-knowledge-instructions'));
    await expect(page.locator('.bb-promise-text')).toContainText('answers three catalogue questions');
    await expect(page.getByText('Can I order a coffee machine?').first()).toBeVisible();
    await expect(page.locator('[data-mission-traps]')).toContainText('spending limit');
    await expect(page.locator('#quiz')).toContainText('Where should the spending limit live?');
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('no sideways scroll on any task path page', async ({ page }) => {
    for (const slug of [...TASK, ...FOUNDATION, ...FOUNDATION_STANDARD]) {
      await page.goto(url(slug));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, slug).toBeLessThanOrEqual(1);
    }
  });
});

for (const slug of ['studio-setup-mission', 'foundations-solution']) {
  test(`axe: ${slug} passes in light and dark`, async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.addInitScript((t) => localStorage.setItem('starlight-theme', t), scheme);
      await page.goto(url(slug));
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`), scheme).toEqual([]);
    }
  });
}
