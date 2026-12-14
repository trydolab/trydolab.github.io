import { test, expect, type Page } from '@playwright/test';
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
  const items = readdirSync('src/content/labs')
    .filter((f) => f.endsWith('.md'))
    .flatMap((f) => {
      const l = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${f}`, 'utf8'))![1]);
      return l.exercises.flatMap((e: any) =>
        e.stuck.map((s: any) => `${s.problem} ${s.fix} ${l.title} ${e.verb}: ${e.title}`.toLowerCase()),
      );
    });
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
  // Contract v2: a drawing never stands in for a product step on a mission page, and Level 50 now has real
  // light and dark pairs for every step. Level 100 still shows drawings and light-only pictures, so those checks run there.
  const L100 = `${BASE}/labs/level-100-ask-and-delegate/`;

  test('a drawing is marked as a drawing and the lab says real screenshots are coming', async ({ page }) => {
    await page.goto(L100);
    const drawing = page.locator('figure[data-see="drawing"]').first();
    await expect(drawing.getByText('Drawing, not a real screenshot')).toBeVisible();
    await expect(drawing.locator('[data-coming]')).toHaveText('Real screenshot coming');
    await expect(drawing.locator('.bb-mock')).toHaveAttribute('aria-label', /Not a real screenshot\./);
    const n = await page.locator('figure[data-see="drawing"]').count();
    await expect(page.locator('[data-banner="drawings"]')).toContainText(`${n} ${n === 1 ? 'step shows' : 'steps show'} a drawing`);
  });

  test('a file card shows the real lines from the pack file', async ({ page }) => {
    await page.goto(L50);
    const real = readFileSync('pack/bright-bikes/emails/04-angry-customer.eml', 'utf8').split(/\r?\n/)[0];
    const card = page.locator('figure[data-see="file"]').filter({ hasText: real }).first();
    await expect(card).toContainText('04-angry-customer.eml');
    await expect(card.locator('pre')).toContainText(real);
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
  await opens('exercise-6-step-5', 'self-check');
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
  // Capture wave 6 and the trunk's picture reuse (#72) gave Level 300's Monitor steps real pictures, so this checks
  // A0's open slots instead.
  await page.goto(`${BASE}/labs/autonomous-setup-import/`);
  // Parity critic fix 3 (#72): a mission page shows a quiet "Picture coming" slot. Its note says what the picture will
  // show, never the words "Placeholder picture" (that line was garbled before).
  for (const step of ['exercise-4-step-2', 'exercise-5-step-4']) {
    const figure = page.locator(`#${step} figure[data-shot]`);
    await expect(figure.locator('.bb-shot-label')).toHaveText('Picture coming');
    await expect(figure.locator('.bb-shot-note')).toHaveText(/^It will show .+\. We add real screenshots after our next live run\.$/);
    await expect(figure).not.toContainText('Placeholder picture');
    for (const image of await figure.locator('img').all()) {
      await expect(image).toHaveAttribute('alt', /^Placeholder picture\. A real capture shows /);
    }
  }
});
