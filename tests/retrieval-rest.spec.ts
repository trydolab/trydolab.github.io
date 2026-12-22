// Session S4b: the rest of the retrieval path (R2, R3, R5, R6) and the studio handbook pack.
// Path context, the pack download, honest completion, no JavaScript, phone and accessibility.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { unzipSync } from 'fflate';
import { BASE } from '../playwright.config';
import { labSchema } from '../src/lib/lab-schema.mjs';
import { LEVEL_START } from '../src/data/level-starts.mjs';

const PROGRESS = 'copilot-skills-labs:progress:v1';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const R2 = 'agent-builder-ground-in-files';
const R3 = 'agent-builder-instructions';
const R4 = 'agent-builder-test-answers';
const R5 = 'agent-builder-share';
const R6 = 'do-i-need-copilot-studio';
const PAGES = [[R2, 3], [R3, 4], [R5, 6], [R6, 7]] as const;
const PRACTICE = 'spot-the-made-up-answer';
const lab = (slug: string) => labSchema.parse(parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${slug}.md`, 'utf8'))![1]));
const at = (slug: string, query = '') => `${BASE}/labs/${slug}/${query}`;
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), PROGRESS);
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.use({ reducedMotion: 'reduce' });

test.describe('The rest of the retrieval path', () => {
  for (const [slug, step] of PAGES) {
    test(`${slug}: path and step, need line, no foundations to build, no Bright Bikes`, async ({ page }) => {
      const l = lab(slug);
      await page.goto(at(slug));
      // Trunk (#72): on a path page the top bar names the path and the step, in place of the old kicker.
      const top = page.locator('[data-journey-bar="top"]');
      await expect(top.locator('[data-journey-name]')).toHaveText('Build a retrieval agent');
      await expect(top.locator('[data-path-n]')).toHaveText(`Step ${step} of 7`);
      // Released (capture wave 3; R6 has no product steps): the chips carry the walked date, not "Not walked yet".
      await expect(page.locator('[data-mission-chips] [data-not-walked]')).toHaveCount(0);
      await expect(page.locator('[data-mission-chips] [data-last-verified] time')).toHaveAttribute('datetime', l.last_verified.toISOString().slice(0, 10));
      const line = page.locator('[data-need-line]');
      await expect(line).toContainText(`You need: ${l.licence_name}`);
      if (slug === R3 || slug === R5) {
        // Integration critic (navigation round): these work on an agent you made earlier, so they say which, with links back.
        const prior = line.locator('[data-prior-agent]');
        await expect(prior).toHaveText(slug === R3
          ? 'The handbook agent you made in Ground it in your files. No Power Platform setup.'
          : 'An Agent Builder agent you made in Build a web research agent or Ground it in your files. No Power Platform setup.');
        await expect(prior.locator('a').last()).toHaveAttribute('href', `${BASE}/labs/${R2}/?journey=retrieval-agent`);
        await expect(line).not.toContainText('Nothing to build');
        await expect(page.locator('[data-need-summary] [data-prior-agent]')).toHaveText(await prior.innerText());
      } else {
        await expect(line).toContainText('Nothing to build or set up first.');
      }
      const rows = page.locator('[data-what-you-need] [data-need-rows]');
      await expect(rows).not.toHaveAttribute('open', '');
      for (const row of ['environment', 'solution', 'publisher', 'connection_reference', 'environment_variable']) {
        await expect(rows.locator(`tr[data-row="${row}"]`)).toContainText('Not needed');
      }
      await expect(page.locator('[data-scenario-card]')).toBeVisible();
      await expect(page.locator('[data-mission-traps]')).toBeVisible();
      await expect(page.locator('main')).not.toContainText('Bright Bikes');
      await expect(page.locator('[data-desk-callout]')).toHaveCount(0);
      await expect(page.locator('[data-path-practice] a')).toHaveAttribute('href', `${BASE}/practice/${PRACTICE}/`);
      // Every path step is built now, so nothing shows as Coming soon.
      await expect(page.locator('[data-coming-soon]')).toHaveCount(0);
    });

    test(`${slug}: the right quiz answers pass and earn the badge, but a quiz alone is not Done`, async ({ page }) => {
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
      expect((await stored(page)).labs[slug].quiz).toMatchObject({ passed: true });
      await page.goto(`${BASE}/trophies/`);
      const slot = page.locator(`[data-slot="${slug}"]`);
      await expect(slot).toHaveCount(1);
      await expect(slot).toContainText(`Exercises ticked: 0 of ${lab(slug).exercises.length}.`);
      await expect(slot).not.toContainText('Done.');
    });
  }

  test('R2 offers the studio handbook pack, the zip downloads, and the file cards show the two dates', async ({ page, request }) => {
    await page.goto(at(R2));
    const link = page.locator('[data-pack-download="studio-handbook"] a');
    await expect(link).toHaveAttribute('href', `${BASE}/downloads/studio-handbook-pack-v1.zip`);
    await expect(page.getByRole('link', { name: /download the Bright Bikes pack/ })).toHaveCount(0);
    const res = await request.get(`${BASE}/downloads/studio-handbook-pack-v1.zip`);
    expect(res.status()).toBe(200);
    const names = Object.keys(unzipSync(new Uint8Array(await res.body()))).sort();
    expect(names).toEqual(readdirSync('pack/studio-handbook').sort().map((f) => `studio-handbook/${f}`));
    const read = page.locator('#exercise-1');
    await expect(read).toContainText('Use carried-over days by 31 March.');
    await expect(read).toContainText('Use them by 30 June, or you lose them.');
    // The floor path is labelled, in the words learners paste.
    await expect(page.locator('#exercise-2')).toContainText('Handbook facts, copied by hand. This is not grounding.');
  });

  test('R6 is a decision: no product pictures, no copy button, and the path ends here', async ({ page }) => {
    await page.goto(at(R6, '?journey=retrieval-agent'));
    await expect(page.locator('[id^="exercise-"] img')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('Copy to Copilot Studio');
    await expect(page.locator('#exercise-2')).toContainText('Not listed on Learn: OneDrive files, skills.');
    // Parity fix 4 (#72): the end bar, not a front-matter card, carries Previous and Next; R6 ends the path.
    const nav = page.locator('[data-journey-place="end"]:not([hidden])');
    await expect(page.locator('.bb-prevnext')).toHaveCount(0);
    await expect(nav.locator('[data-journey-prev]')).toHaveAttribute('href', at(R5, '?journey=retrieval-agent'));
    await expect(nav.locator('[data-journey-next]')).toHaveCount(0);
  });

  test('previous and next on the new steps keep ?journey=', async ({ page }) => {
    await page.goto(at(R2, '?journey=retrieval-agent'));
    const nav = page.locator('[data-journey-place="end"]:not([hidden])');
    await nav.locator('[data-journey-next]').click();
    await expect(page).toHaveURL(at(R3, '?journey=retrieval-agent'));
    await expect(nav.locator('[data-journey-next]')).toHaveAttribute('href', at(R4, '?journey=retrieval-agent'));
    await page.goto(at(R5, '?journey=retrieval-agent'));
    await expect(nav.locator('[data-journey-prev]')).toHaveAttribute('href', at(R4, '?journey=retrieval-agent'));
    await nav.locator('[data-journey-next]').click();
    await expect(page).toHaveURL(at(R6, '?journey=retrieval-agent'));
  });
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const [slug] of PAGES) {
    test(`${slug} reads in full: card, chips, needs, steps, traps and quiz answers`, async ({ page }) => {
      const l = lab(slug);
      await page.goto(at(slug));
      // Trunk (#72): the top bar's "Step n of 7" stands in for the old kicker, and reads without JavaScript.
      for (const sel of ['[data-journey-bar="top"] [data-path-n]', '[data-scenario-card]', '[data-mission-chips]', '[data-what-you-need]', `#exercise-${l.exercises.length}`, '[data-mission-traps]']) {
        await expect(page.locator(sel)).toBeVisible();
      }
      const answers = page.locator('#quiz [data-nojs]').first();
      await answers.locator('summary').click();
      await expect(answers).toContainText(l.quiz.questions[0].options.find((o) => o.correct)!.text);
    });
  }
});

test.describe('Search', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Search ranking is the same on every screen.'));
  const top = (page: Page, q: string) => page.evaluate(async ([base, q]) => {
    const pf = await import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`);
    return Promise.all((await pf.search(q)).results.slice(0, 3).map(async (r: { data(): Promise<{ url: string }> }) => (await r.data()).url));
  }, [BASE, q] as const);

  // The decision page ranks below beginner pages, and its host guide never shares its title, so R6 still owns its own words.
  test('"what is copilot" opens the home page; R6\'s own questions open R6', async ({ page }) => {
    await page.goto(`${BASE}/`);
    expect((await top(page, 'what is copilot'))[0]).toBe(`${BASE}/`);
    for (const q of ['do i need copilot studio', 'move to copilot studio', 'copy to copilot studio', 'stay or move']) {
      expect((await top(page, q))[0], q).toBe(`${BASE}/labs/${R6}/`);
    }
  });
});

test.describe('Level starts', () => {
  // Path pages sort before the level labs, so "Start Level N" must name its lab, not the first one found.
  // Trunk (#72): the Phase 16 header has no level bar, and the home ladder sits in the closed "More ways to learn".
  test('each Start Level link, on the home ladder, opens its level lab', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${BASE}/`);
    for (const [level, slug] of Object.entries(LEVEL_START)) {
      const hrefs = await page.getByRole('link', { name: `Start Level ${level}`, exact: true, includeHidden: true }).evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      expect(hrefs.length, `Start Level ${level}`).toBeGreaterThan(0);
      expect(new Set(hrefs), `Start Level ${level}`).toEqual(new Set([`${BASE}/labs/${slug}/`]));
    }
  });
});

test.describe('Phone and accessibility', () => {
  test('390 x 844: path and step above the fold, no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [slug] of PAGES) {
      await page.goto(at(slug));
      // Trunk (#72): the top bar's "Step n of 7" stands in for the old kicker.
      const box = await page.locator('[data-journey-bar="top"] [data-path-n]').boundingBox();
      expect(box!.y + box!.height, slug).toBeLessThan(844);
      expect(await sideways(page), slug).toBeLessThanOrEqual(0);
    }
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`axe finds no violations on the four pages (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
      for (const [slug] of PAGES) {
        await page.goto(at(slug));
        const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(r.violations.map((v) => `${slug} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      }
    });
  }
});
