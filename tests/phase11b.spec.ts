import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { openHomeMore } from './helpers';

// Phase 11b: the first ten minutes for a new, non-technical learner. Each test covers a defect two critics found.
const PROGRESS = 'copilot-skills-labs:progress:v1';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SHOTS = 'screenshots/phase11b';
const L50 = '/labs/level-50-see-it/';
const BONUS = '/labs/level-100-catch-up-and-follow-up/';

const shot = async (page: Page, project: string, name: string) => {
  mkdirSync(`${SHOTS}/${project}`, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${project}/${name}.png`, fullPage: true, animations: 'disabled' });
};
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const seed = (page: Page, data: unknown) =>
  page.addInitScript(
    ([k, v]) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem(k as string, v as string);
    },
    [PROGRESS, JSON.stringify(data)],
  );

test.describe('The first click', () => {
  // Phase 16 (site-ia E2): the first action is the small "Try one email" link above the cards, and the first
  // card starts the same email inside its path. The honest note is now the link text and the trust line.
  // The starting rule and the 10-minute Monday path moved to the "Use Copilot every day" path page.
  test('the first action is a no-sign-in practice, with an honest note in plain sight', async ({ page }, info) => {
    await page.goto(`${BASE}/`);
    // Critic fix 5 (#72): no second "New here?" link; the first card's button is the no-sign-in door.
    await expect(page.locator('[data-try-link]')).toHaveCount(0);
    const first = page.locator('[data-journey-start]').first();
    await expect(first).toHaveAttribute('href', `${BASE}/try-one/?journey=use-copilot`);
    await expect(page.locator('[data-journey-card="use-copilot"] .jr-card-lines')).toContainText('No sign-in');
    await expect(page.locator('[data-front-trust]')).toHaveText('No sign-in to start. Nothing you type is sent. Every email is made up.');
    await page.goto(`${BASE}/journeys/use-copilot/`);
    await expect(page.locator('[data-step="U0"]')).toContainText('About 5 minutes');
    // On the path page the rule follows the Monday practice, so its short option is "Sort three more emails".
    await expect(page.locator('[data-start-rule]')).toContainText('New or short on time?');
    await expect(page.locator('[data-start-rule]')).toContainText('Want the full sorting lesson? Start Level 100.');
    await page.goto(`${BASE}/`);
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
    await shot(page, info.project.name, 'home');
  });

  test('the "Use Copilot every day" path has the Monday morning in 10 minutes path, with no zip and no sign-in', async ({ page }) => {
    await page.goto(`${BASE}/journeys/use-copilot/`);
    const ten = page.locator('[data-monday-ten]');
    await expect(ten.getByRole('heading', { name: 'Monday morning in 10 minutes' })).toBeVisible();
    await expect(ten.locator('.bb-ten-time')).toHaveText(['0 to 2 min', '2 to 5 min', '5 to 8 min', '8 to 10 min']);
    await expect(ten).toContainText('No sign-in. No files to download.');
    await expect(ten.locator('a[href$=".zip"]')).toHaveCount(0);
    await expect(ten.locator(`a[href="${BASE}/monday/"]`)).toHaveCount(1);
  });

  test('the same starting rule shows on the first path page, Level 50 and the audience page', async ({ page }) => {
    for (const path of ['/journeys/use-copilot/', L50, '/who-is-this-for/']) {
      await page.goto(`${BASE}${path}`);
      // On Level 50 the rule sits in the closed Details fold of the Use page (critic-u0-u1-users.md, fix 1).
      const details = page.locator('[data-mission-details]');
      if (await details.count()) await details.locator(':scope > summary').click();
      await expect(page.getByText('New or short on time?').first()).toBeVisible();
      await expect(page.getByText('Want the full sorting lesson?').first()).toBeVisible();
    }
  });
});

test.describe('First win in about five minutes', () => {
  test('from a cold home page to the finish line: clicks and seconds are recorded', async ({ browser }, info) => {
    // A fresh context: no saved progress, no sign-in, nothing cached.
    const context = await browser.newContext({ ...info.project.use, serviceWorkers: 'block' });
    const page = await context.newPage();
    const start = Date.now();
    let clicks = 0;
    await page.goto(`${BASE}/`);
    // Phase 16: the first card's button opens the same email inside its path.
    await page.locator('[data-journey-start]').first().click();
    clicks++;
    await expect(page).toHaveURL(new RegExp(`${BASE}/try-one/\\?journey=use-copilot$`));
    await page.locator('[data-choice="draft"] summary').click();
    clicks++;
    await expect(page.locator('[data-choice="draft"] .t1-why')).toContainText('check the job list');
    await page.locator('[data-sentence="s2"] > summary').click();
    clicks++;
    const finish = page.locator('[data-t1-finish]');
    await expect(finish).toBeHidden();
    await page.locator('[data-t1-replace] > summary').click();
    clicks++;
    await expect(finish).toBeVisible();
    // The ending names what the learner did, shows the old promise beside the repair, and stays honest.
    await expect(finish.locator('[data-t1-finish-head]')).toHaveText('You caught the promise.');
    await expect(finish).toContainText("Your draft now tells Priya what's ready and what still needs a check.");
    await expect(finish.locator('[data-t1-said] dd')).toHaveText('Your bike is ready, so come in after work today.');
    await expect(finish.locator('[data-t1-supports] dd')).toHaveText('Your new tyre is fitted. We still need to check the brakes. We expect it to be ready on Tuesday.');
    await expect(finish.locator('[data-t1-practice-only]')).toHaveText('Practice only. Nothing was sent.');
    const machineSeconds = (Date.now() - start) / 1000;
    // Reading time is what a person spends. Count the words on the path and read them slowly.
    const words = await page.evaluate(() => {
      const main = document.querySelector('main')!;
      const parts = [...main.querySelectorAll('.t1-lead, #step-1, #step-2')].map((el) => (el as HTMLElement).innerText);
      return parts.join(' ').split(/\s+/).filter(Boolean).length;
    });
    const readingSeconds = Math.round((words / 150) * 60);
    // The page asked for no sign-in and saved nothing.
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('copilot-skills-labs:')))).toEqual([]);
    expect(clicks).toBe(4);
    expect(readingSeconds).toBeLessThan(300);
    mkdirSync(`${SHOTS}/${info.project.name}`, { recursive: true });
    writeFileSync(
      `${SHOTS}/${info.project.name}/first-win.json`,
      JSON.stringify({ clicks, machineSeconds, words, readingSecondsAt150wpm: readingSeconds }, null, 2),
    );
    await shot(page, info.project.name, 'try-one-finish');
    expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
    await context.close();
  });

  test('the one-email practice works without JavaScript', async ({ browser }, info) => {
    const context = await browser.newContext({ ...info.project.use, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${BASE}/try-one/`);
    await page.locator('[data-sentence="s2"] > summary').click();
    await page.locator('[data-t1-replace] > summary').click();
    await expect(page.locator('[data-t1-finish]')).toBeVisible();
    await context.close();
  });

  test('the first-email footer fits at 200 percent zoom', async ({ page }) => {
    await page.goto(`${BASE}/try-one/`);
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  });
});

test.describe('Access check gives a verdict', () => {
  test('"I do not know, or no Copilot" leads with the no-account practice and saves nothing', async ({ page }, info) => {
    await page.goto(`${BASE}/`);
    // Calm home (#72): the access check waits behind "More ways to learn".
    await openHomeMore(page);
    const form = page.locator('#access-home');
    await expect(form.locator('[data-access-status]')).not.toContainText('every path shows');
    const none = form.getByRole('button', { name: 'I do not know, or no Copilot' });
    await none.click();
    await expect(none).toHaveAttribute('aria-pressed', 'true');
    await expect(form.locator('[data-verdict="practice"]')).toBeVisible();
    await expect(form.locator('[data-verdict="practice"]')).toContainText('Practice now.');
    await expect(form.locator('[data-verdict="practice"] a').first()).toHaveAttribute('href', `${BASE}/try-one/`);
    await expect(form.locator('[data-verdict="chat"]')).toBeHidden();
    expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}').access, PROGRESS)).toBeUndefined();
    await form.getByRole('button', { name: 'I have Chat only' }).click();
    await expect(form.locator('[data-verdict="chat"]')).toBeVisible();
    await expect(form.locator('[data-verdict="chat"]')).toContainText('ask your IT team to enable Copilot Studio');
    // Verdict links go only to Learn or the site. No trial or checkout pages.
    const hrefs = await form.locator('[data-verdict] a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    for (const h of hrefs) expect(h).not.toMatch(/trial|buy|checkout|signup/i);
    await shot(page, info.project.name, 'access-verdict');
  });

  test('Level 200 and 300 fold boxes name one thing you can do now', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-200-build-a-helper/`);
    await expect(page.locator('[data-fold-alt]')).toContainText('You can check a draft here.');
    await page.goto(`${BASE}/labs/level-300-measure-and-scale/`);
    await expect(page.locator('[data-fold-alt]')).toContainText('Check three sample rows.');
    await expect(page.locator('[data-fold-alt] tbody tr')).toHaveCount(3);
  });
});

test.describe('Honest progress and certificates', () => {
  const quizOnly = {
    v: 1,
    days: ['2026-01-05'],
    labs: { 'level-50-see-it': { ticks: {}, checks: {}, quiz: { best: 4, last: 4, total: 4, attempts: 1, passed: true, at: '2026-01-05T10:00:00Z' } } },
  };

  test('a quiz-only pass says "Quiz passed", not Done, on the shelf and the certificate', async ({ page }, info) => {
    await seed(page, quizOnly);
    await page.goto(`${BASE}/trophies/`);
    const slot = page.locator('[data-slot="level-50-see-it"]');
    await expect(slot.locator('[data-status]')).toContainText('Quiz passed');
    await expect(slot.locator('[data-status]')).toContainText('Exercises ticked: 0 of');
    await expect(slot.locator('[data-status]')).not.toContainText('Done');
    await expect(page.locator('[data-certificate] [data-cert-title]')).toHaveText('Practice quiz passed');
    await expect(page.locator('[data-receipts] li')).toContainText(['Passed a practice quiz']);
    await expect(page.locator('[data-cert-playful]')).not.toBeChecked();
    await shot(page, info.project.name, 'trophies-quiz-only');
  });

  test('the lab list says what is really done', async ({ page }) => {
    await seed(page, quizOnly);
    await page.goto(`${BASE}/progress/`);
    await expect(page.locator('[data-glance][data-ready="true"]')).toBeVisible();
    await expect(page.locator('[data-labs] li[data-state="quiz"]')).toContainText('Quiz passed, exercises not finished.');
    await expect(page.locator('[data-labs] li[data-state="new"]').first()).toContainText('No exercises checked yet.');
    await expect(page.locator('[data-labs]')).not.toContainText('Not started');
  });
});

test.describe('Help right in the step', () => {
  test('Level 50 asks for a first decision before any download', async ({ page }, info) => {
    await page.goto(`${BASE}${L50}`);
    // On a Use page the first decision sits in the closed Details fold, still before the pack download (critic fix 1).
    const details = page.locator('[data-mission-details]');
    if (await details.count()) await details.locator(':scope > summary').click();
    const fd = page.locator('[data-first-decision]');
    await expect(fd.locator('[data-pick]')).toHaveCount(3);
    const fdBox = await fd.boundingBox();
    const zipBox = await page.locator(`main a[href="${BASE}/download-pack/"]`).first().boundingBox();
    expect(fdBox!.y).toBeLessThan(zipBox!.y);
    await fd.locator('[data-pick="now"] summary').click();
    await expect(fd.locator('[data-pick="now"]')).toContainText('safety risk');
    await shot(page, info.project.name, 'level-50');
  });

  test('a new word is explained once, in the step where it first shows', async ({ page }) => {
    await page.goto(`${BASE}${L50}`);
    const lines = await page.locator('.bb-newword strong').allInnerTexts();
    expect(lines.length).toBeGreaterThan(0);
    expect(new Set(lines).size).toBe(lines.length);
  });

  test('a step that names a pack file says what it is and shows its text', async ({ page }) => {
    await page.goto(`${BASE}${L50}`);
    const file = page.locator('.bb-step-file').first();
    await expect(file).toContainText('What is');
    await expect(file.locator('details summary')).toContainText('No file open?');
  });

  test('a step that keeps or swaps the chat says so in plain words', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-100-catch-up-and-follow-up/`);
    await expect(page.locator('[data-chat="same"]').first()).toContainText('Same chat: Keep the chat you already have.');
    await expect(page.locator('[data-chat="new"]').first()).toContainText('New chat: Start an empty chat.');
  });

  test('"Stuck?" starts with a practice for people who cannot open Copilot', async ({ page }) => {
    await page.goto(`${BASE}${L50}`);
    const stuck = page.locator('.bb-stuck').first();
    await stuck.locator('summary').click();
    await expect(stuck.locator('dt').first()).toHaveText("Can't open Copilot?");
    await expect(stuck.locator('[data-stuck-practice] a')).toHaveAttribute('href', `${BASE}/try-one/`);
  });

  test('on a phone, site notes sit below the task', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'Phone only');
    await page.goto(`${BASE}${L50}`);
    await expect(page.locator('[data-lab]')).toHaveAttribute('data-notes', 'end');
    const report = await page.locator('[data-report-lab]').boundingBox();
    const quiz = await page.locator('#quiz-title').boundingBox();
    expect(report!.y).toBeGreaterThan(quiz!.y);
  });

  test('the catch-up lab card says 12 messages, and its example reads as text', async ({ page }) => {
    await page.goto(`${BASE}/labs/`);
    const card = page.locator('li, article, section').filter({ has: page.locator(`a[href="${BASE}${BONUS}"]`) }).last();
    await expect(card).toContainText('Paste 12 made-up messages');
    await page.goto(`${BASE}${BONUS}`);
    const text = page.locator('[data-card-text]').first();
    await expect(text).toContainText('1. Part for Priya now due 18 December');
    await expect(text.locator('li')).toHaveCount(7);
  });
});

test.describe('Honest captions, labels and footer', () => {
  test('the footer makes no reply-time promise', async ({ page }) => {
    await page.goto(`${BASE}/`);
    const footer = page.locator('footer');
    await expect(footer).toContainText('We do not promise a reply time yet.');
    await expect(footer).not.toContainText('working days');
  });

  test('the invoice and the sample log are described truly', async ({ page }) => {
    await page.goto(`${BASE}/download-pack/`);
    await expect(page.locator('main')).toContainText('An invoice with one wrong price');
    await expect(page.locator('main')).not.toContainText('An invoice that does not add up');
    await expect(page.locator('main')).toContainText('200 invented practice log rows');
    await page.goto(`${BASE}/simulator/`);
    await expect(page.locator('#log-title')).toHaveText('Download your practice log');
  });

  test('search puts the learner page first', async ({ page }) => {
    await page.goto(`${BASE}/`);
    const top = async (q: string) =>
      page.evaluate(async (q) => {
        const pf = await import(/* @vite-ignore */ `${location.pathname.split('/').slice(0, 2).join('/')}/pagefind/pagefind.js`);
        const s = await pf.search(q);
        return (await s.results[0].data()).url as string;
      }, q);
    expect(await top('Monday inbox')).toBe(`${BASE}/monday/`);
    expect(await top('no licence')).toBe(`${BASE}/try-one/`);
    // "first email" must not open on the builder lab. The first email page is in the top two.
    const firstEmail = await page.evaluate(async () => {
      const pf = await import(/* @vite-ignore */ `${location.pathname.split('/').slice(0, 2).join('/')}/pagefind/pagefind.js`);
      const s = await pf.search('first email');
      return Promise.all(s.results.slice(0, 2).map(async (r: { data: () => Promise<{ url: string }> }) => (await r.data()).url));
    });
    expect(firstEmail[0]).not.toContain('/level-200-');
    expect(firstEmail).toContain(`${BASE}/try-one/`);
  });

  test('the first email page offers the free helpers and the skills lab', async ({ page }) => {
    await page.goto(`${BASE}/try-one/`);
    // The helpers now sit inside "More ways to keep going", so one next step leads.
    await page.locator('[data-t1-more] > summary').click();
    const helpers = page.locator('[data-t1-helpers] a');
    await expect(helpers).toHaveText(['Prompt Coach', 'Daily Briefing Builder', 'Skill Worth Calculator', 'Skill Starter']);
    for (const href of await helpers.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
      expect((await page.request.get(href)).status()).toBe(200);
    }
    const lab = page.locator('[data-t1-skills-lab]');
    await expect(lab).toHaveAttribute('href', `${BASE}/labs/level-100-learn-create-use-skills/`);
    await expect(lab.locator('..')).toContainText('No sign-in needed for the practice path.');
    await lab.click();
    await expect(page.locator('.bb-lane-floor')).toContainText('No sign-in needed.');
  });
});

test.describe('Practice tools are honest and kind', () => {
  test('the simulator has a "Try one with me" round that shows the helper\'s choice', async ({ page }, info) => {
    await page.goto(`${BASE}/simulator/`);
    const wm = page.locator('[data-with-me]');
    await expect(wm.getByRole('heading', { name: 'Try one with me' })).toBeVisible();
    const pick = wm.locator('[data-wm]').first();
    await pick.locator('summary').click();
    await expect(pick).toContainText(/Same as the helper\.|The helper picks something else\./);
    await expect(pick).toContainText('Why');
    await shot(page, info.project.name, 'simulator-with-me');
  });

  test('the Prompt Coach gives one safety line', async ({ page }) => {
    await page.goto(`${BASE}/prompt-coach/`);
    await expect(page.locator('[data-coach][data-ready="true"]')).toBeAttached();
    await page.locator('[data-sample]').selectOption('s3');
    await page.getByRole('button', { name: 'Make it better' }).click();
    const before = page.locator('[data-before-score]');
    await expect(before).toContainText(/of 4 parts\. (No private details spotted\.|Private details spotted\.|Risky:)/);
    // One signal: never "safe" and "risky" in the same line.
    expect(await before.innerText()).not.toMatch(/Safe.*Risky|Risky.*Safe/);
  });

  test('the Briefing Builder says its result is instructions, and keeps example goals out', async ({ page }, info) => {
    await page.goto(`${BASE}/briefing-builder/`);
    await expect(page.locator('[data-brief][data-ready="true"]')).toBeAttached();
    await expect(page.locator('.bf-kind').first()).toContainText('Instructions to copy, not your briefing');
    await expect(page.locator('[data-brief-sample] summary')).toHaveText('See a fictional briefing');
    await page.locator('#bf-goal1, [name="goal1"]').first().fill('Fix bikes fast');
    await expect(page.locator('main')).toContainText('My goals: Fix bikes fast.');
    await expect(page.locator('main')).not.toContainText('My goals: Fix bikes fast; Keep repairs on time');
    await expect(page.locator('[data-brief-whose]')).toContainText('examples');
    await shot(page, info.project.name, 'briefing');
  });

  test('the facilitators page starts with a first-time block and the no-Copilot answer', async ({ page }, info) => {
    await page.goto(`${BASE}/facilitators/`);
    const h2s = await page.locator('main h2').allInnerTexts();
    expect(h2s[0]).toBe('First time hosting? Try these 15 minutes');
    expect(h2s[1]).toBe('No Copilot for someone?');
    await expect(page.locator('main')).toContainText('Open the whole inbox guide');
    await expect(page.locator('main')).toContainText('Open the catch-up guide');
    await shot(page, info.project.name, 'facilitators');
  });
});
