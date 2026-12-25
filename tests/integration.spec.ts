import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { parse } from 'yaml';
import { BASE } from '../playwright.config';
import { isDraft, labSchema } from '../src/lib/lab-schema.mjs';
import { JOURNEYS } from '../src/data/journeys.ts';

const labsDir = 'src/content/labs';
const brightBikes = readdirSync(labsDir).filter((file) => file.endsWith('.md')).map((file) => {
  const contents = readFileSync(join(labsDir, file), 'utf8');
  return labSchema.parse(parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(contents)![1]));
}).filter((lab) => (lab.track === 'bright-bikes' || lab.scenario_id?.startsWith('bright-bikes')) && !lab.sample && lab.status !== 'retired')
  .sort((a, b) => a.level - b.level);
// S7: contract v2 drafts (the Level 200 and 300 rewrites) earn no badge yet, so the ladder walks the labs that can.
// Trunk (#72): the walk follows the Use Copilot path's step bar, so it takes that path's lab steps only. The skills lab
// (C1, Cowork path) and A3 (Autonomous path) left draft in capture waves 8b and 13b, but they are not on this path.
const useCopilot = new Set(JOURNEYS.find((j) => j.id === 'use-copilot')!.steps.flatMap((s) => (s.lab && !s.soon ? [s.lab] : [])));
const labs = brightBikes.filter((lab) => !isDraft(lab) && useCopilot.has(lab.slug));

test.use({ reducedMotion: 'reduce' });

test('a learner can follow the lab ladder and make a certificate for every earned badge', async ({ page, request }, info) => {
  test.setTimeout(120_000);
  const path = (slug: string) => `${BASE}/labs/${slug}/`;
  const capture = (name: string) => page.screenshot({ path: info.outputPath(`${name}.png`), animations: 'disabled' });
  const sitemap = await (await request.get(`${BASE}/sitemap-0.xml`)).text();
  await page.addInitScript(() => { window.print = () => {}; });

  await page.goto(`${BASE}/`);
  // Phase 16: the home opens with its title, not a story hero. It still starts below the header,
  // and the first no-sign-in email is still one link away.
  const hero = await page.locator('.bb-front h1').boundingBox();
  const header = await page.getByRole('banner').boundingBox();
  expect(hero!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
  await capture('home');
  // Calm home (#72, critic fix 5): the first card's button is the one no-sign-in door to the first email.
  await expect(page.locator('[data-journey-card="use-copilot"] [data-journey-start]')).toHaveAttribute('href', `${BASE}/try-one/?journey=use-copilot`);
  await page.goto(path(labs[0].slug));
  for (const [index, lab] of labs.entries()) {
    // The walk follows the end bar's Next, which keeps the path in the address (parity fix 4).
    await expect(page).toHaveURL(new RegExp(`${path(lab.slug)}(\\?journey=use-copilot)?$`));
    expect(sitemap).toContain(`${path(lab.slug)}</loc>`);
    const ids = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), lab.slug).toEqual([]);
    await capture(`level-${lab.level}`);

    await page.getByRole('link', { name: 'Try the practice inbox' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inbox simulator');
    if (index === 0) {
      await page.locator('[data-go]').click();
      await page.locator('[data-pick="1"]').click();
      await expect(page.locator('form[data-form]')).toBeVisible();
      await capture('simulator');
    }
    await page.goBack();

    const fields = page.locator('#quiz fieldset[data-q]');
    for (const [i, question] of lab.quiz.questions.entries()) {
      const field = fields.nth(i);
      for (const option of question.options.filter((option) => option.correct)) {
        await field.getByLabel(option.text, { exact: true }).check();
      }
      await field.getByRole('button', { name: 'Check my answer' }).click();
    }
    await expect(page.locator('[data-summary]')).toContainText(`quiz best ${lab.quiz.questions.length} of ${lab.quiz.questions.length}`);
    // Parity critic fix 4 (#72): a path step has no front-matter "Previous lab / Next lab" card any more. The step
    // bar at the end of the page moves along the path (Use Copilot every day) and keeps ?journey=.
    const end = page.locator('[data-journey-place="end"]:not([hidden])');
    await expect(page.locator('.bb-prevnext')).toHaveCount(0);
    if (index > 0) {
      await expect(end.locator('[data-journey-prev]')).toHaveAttribute('href', `${path(labs[index - 1].slug)}?journey=use-copilot`);
    }
    if (index + 1 < labs.length) {
      await expect(end.locator('[data-journey-next]')).toHaveAttribute('href', `${path(labs[index + 1].slug)}?journey=use-copilot`);
      await end.locator('[data-journey-next]').click();
    }
    // The last earnable lab ends the path: the bar points to where the path leads, never on into a draft.
    else await expect(end.locator('[data-journey-next]')).toHaveCount(0);
  }

  await page.goto(`${BASE}/trophies/`);
  await page.getByRole('heading', { name: 'Lab badges' }).scrollIntoViewIfNeeded();
  await capture('trophy-shelf');
  await page.getByLabel(/Type your name for the certificate/).fill('Bright Bikes Learner');
  for (const lab of labs) {
    const slot = page.locator(`[data-slot="${lab.slug}"]`);
    await expect(slot.locator('[data-coin]')).toHaveAttribute('data-state', 'earned');
    await slot.getByRole('button', { name: 'Make a quiz certificate' }).click();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('[data-certificate]')).toBeVisible();
    await expect(page.locator('[data-cert-lab]')).toHaveText(lab.title);
    await expect(page.locator('[data-cert-name]')).toHaveText('Bright Bikes Learner');
    await page.locator('[data-certificate]').screenshot({ path: info.outputPath(`certificate-${lab.level}.png`) });
    await page.emulateMedia({ media: 'screen' });
  }
  await page.getByRole('button', { name: 'Make my share card' }).click();
  const card = page.locator('[data-share-img]');
  await expect(card).toBeVisible();
  for (const lab of labs) expect(await card.getAttribute('alt')).toContain(lab.title);
  await capture('share-card');
});

test('the template labs are built but not offered to search engines', async ({ page, request }) => {
  const sitemap = await (await request.get(`${BASE}/sitemap-0.xml`)).text();
  expect(sitemap).toContain(`${BASE}/labs/level-50-see-it/</loc>`);
  for (const slug of ['sample-placeholder', 'sample-mission-v2']) {
    expect(sitemap).not.toContain(`/labs/${slug}/`);
    await page.goto(`${BASE}/labs/${slug}/`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  }
});

test('lab index and exact lab prompts follow the access choice', async ({ page }) => {
  await page.goto(`${BASE}/labs/`);
  // Navigation round: the level list and its access check are folds; a learner opens both.
  await page.locator('#by-level > summary').click();
  await page.locator('[data-cat-access] > summary').click();
  const studio = page.locator('input[name="tier"][value="studio"]');
  const makerLabs = brightBikes.filter(({ level }) => level === 200 || level === 300);
  expect(makerLabs.map(({ level }) => level)).toEqual([200, 300]);
  await studio.check();
  for (const lab of makerLabs) await expect(page.getByRole('link', { name: lab.title, exact: true })).toBeVisible();
  await studio.uncheck();
  for (const lab of makerLabs) await expect(page.getByRole('link', { name: lab.title, exact: true })).toBeHidden();

  await page.goto(`${BASE}/prompts/`);
  const section = (slug: string) => page.locator(`[data-lab-prompts="${slug}"]`);
  for (const lab of makerLabs) await expect(section(lab.slug)).toBeHidden();
  await page.getByLabel('Only what I can use today').uncheck();
  for (const lab of brightBikes) {
    const group = section(lab.slug);
    await group.locator('summary').click();
    const expected = lab.exercises.flatMap((exercise) => exercise.steps.flatMap((step) => step.prompt ? [step.prompt] : []));
    expect(await group.locator('pre code').allTextContents()).toEqual(expected);
  }
});

test('the download contains every file named in the pack inventory', async ({ request }) => {
  const response = await request.get(`${BASE}/downloads/bright-bikes-pack-v1.zip`);
  expect(response.ok()).toBe(true);
  const archive = unzipSync(new Uint8Array(await response.body()));
  for (const [name, bytes] of Object.entries(archive)) {
    if (name.endsWith('.md')) expect(new TextDecoder().decode(bytes), name).not.toContain('TO VERIFY');
  }
  const inventory = readFileSync('src/content/docs/download-pack.mdx', 'utf8');
  const declared = [...inventory.matchAll(/^\| `([^`]+)`(?: to `([^`]+)`)? \|/gm)]
    .flatMap(([, first, last]) => last ? [first, last] : [first]);
  expect(declared.length).toBeGreaterThan(10);
  for (const name of declared) {
    const packed = archive[`bright-bikes/${name}`];
    expect(packed, name).toBeDefined();
    expect(Buffer.from(packed).equals(readFileSync(join('pack', 'bright-bikes', name))), `${name} matches the source file`).toBe(true);
  }
  expect(Object.keys(archive).filter((name) => name.endsWith('.eml'))).toHaveLength(10);
});
