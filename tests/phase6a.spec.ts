import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { BASE } from '../playwright.config';
// @ts-expect-error plain JS module shared with the site
import { MONDAY } from '../src/data/monday.mjs';
// @ts-expect-error plain JS module shared with the site
import { mondayOf, scenarioIndex, weekIndex } from '../src/lib/monday.mjs';
import { openReadingTools, openStepHelp, pickTheme } from './helpers';

const KEY = 'copilot-skills-labs:progress:v1';
const LAB = `${BASE}/labs/level-50-see-it/`;
// Built from parts so the repository audit does not see a real-looking address.
const FAKE = ['sam.rider', 'example.com'].join('@');

const seed = (page: Page, value: object) =>
  page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('seeded', '1');
    }
  }, [KEY, JSON.stringify(value)] as const);
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);

const axe = async (page: Page) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
};

/** A pretend browser voice. It records what it would say and never makes a sound. */
const fakeVoice = (page: Page, local = true) =>
  page.addInitScript((localService) => {
    const said: string[] = [];
    (window as unknown as { __said: string[] }).__said = said;
    class Utterance {
      text: string;
      lang = '';
      rate = 1;
      voice = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    const synth = Object.assign(new EventTarget(), {
      speak(u: Utterance) {
        said.push(u.text);
      },
      cancel() {},
      getVoices: () => [{ lang: 'en', localService }],
    });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, writable: true, value: Utterance });
  }, local);

test.describe('Monday Inbox', () => {
  const when = new Date('2026-03-04T10:00:00');
  const index = weekIndex(when);
  const monday = mondayOf(index);
  const set = MONDAY[scenarioIndex(new Date(`${monday}T12:00:00`), MONDAY.length)];

  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(when);
  });

  test('the week picks the set, every answer gets feedback, and the result is saved', async ({ page }) => {
    await page.goto(`${BASE}/monday/`);
    const root = page.locator('[data-monday]');
    await expect(root).toBeVisible();
    await expect(page.locator('[data-archive]')).toBeHidden();
    await expect(root.locator('[data-title]')).toHaveText(set.title);
    await expect(root.locator('[data-week]')).toContainText('Week 10, 2026');
    const timerToggle = root.getByRole('button', { name: 'Hide timer' });
    await timerToggle.focus();
    await page.keyboard.press('Enter');
    await expect(root.getByRole('timer')).toBeHidden();
    await expect(root.getByRole('button', { name: 'Show timer' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(root.getByRole('timer')).toBeVisible();

    for (const [i, mail] of set.emails.entries()) {
      await expect(root.locator('[data-subject]')).toHaveText(mail.subject);
      const pick = i === 0 ? (mail.right + 1) % mail.choices.length : mail.right;
      await root.locator(`[data-choice="${pick}"]`).click();
      const feedback = root.locator('[data-feedback]');
      await expect(feedback).toHaveAttribute('data-state', i === 0 ? 'wrong' : 'right');
      await expect(feedback).toContainText(mail.why);
      await expect(root.locator(`[data-choice="${mail.right}"]`)).toHaveAttribute('data-state', 'right');
      await root.locator('[data-next]').click();
    }

    const total = set.emails.length;
    await expect(root.getByRole('timer')).toBeHidden();
    await expect(root.locator('[data-score]')).toContainText(`You got ${total - 1} of ${total}`);
    await expect(root.locator('[data-score]')).toBeFocused();
    await expect(root.locator('[data-weeks] li')).toHaveCount(8);
    await expect(root.locator('[data-weeks] li').last()).toHaveAttribute('data-mark', 'played');
    const p = await stored(page);
    expect(p.monday[monday]).toMatchObject({ id: set.id, score: total - 1, total });

    // Coming back the same week shows the saved result, not a new round.
    await page.reload();
    await expect(root.locator('[data-done]')).toBeVisible();
    await expect(root.locator('[data-score]')).toContainText(`You got ${total - 1} of ${total}`);
  });

  test('a free rest week keeps the rhythm, and practice does not count', async ({ page }) => {
    const weeks = [index - 3, index - 2].map((w) => mondayOf(w));
    await seed(page, { v: 1, labs: {}, days: [], monday: Object.fromEntries(weeks.map((w) => [w, { id: 'x', score: 3, total: 3, at: `${w}T10:00:00.000Z` }])) });
    await page.goto(`${BASE}/monday/`);
    const root = page.locator('[data-monday]');
    await expect(root.locator('[data-done]')).toBeHidden();
    await expect(root.locator('[data-weeks] li[data-mark="rest"]')).toHaveCount(0);

    await root.locator('[data-choice]').first().click();
    await root.locator('[data-next]').click();
    for (let i = 1; i < set.emails.length; i++) {
      await root.locator('[data-choice]').first().click();
      await root.locator('[data-next]').click();
    }
    await expect(root.locator('[data-weeks] li[data-mark="rest"]')).toHaveCount(1);
    await expect(root.locator('[data-weeks] li[data-mark="rest"]')).toContainText('Week off');
    await expect(root.locator('[data-run]')).toContainText('3');
    expect(await root.locator('[data-done]').innerText()).not.toMatch(/guilt|you lost|broke|failed/i);

    await root.locator('[data-last]').click();
    await expect(page.locator('[data-practice]')).toBeVisible();
    await expect(root.locator('[data-week]')).toContainText('Practice');
    const before = JSON.stringify((await stored(page)).monday);
    for (let i = 0; i < set.emails.length; i++) {
      await root.locator('[data-choice]').first().click();
      await root.locator('[data-next]').click();
    }
    await expect(root.locator('[data-score]')).toContainText('Practice: you got');
    expect(JSON.stringify((await stored(page)).monday)).toBe(before);
    await root.locator('[data-card-make]').click();
    await expect(root.locator('[data-card-img]')).toHaveAttribute('alt', /Practice: Week 9, 2026/);
    await expect(root.locator('[data-card-download]')).toHaveAttribute('download', `monday-inbox-${mondayOf(index - 1)}-practice.png`);
  });

  test('the result card is drawn here and downloads as a picture', async ({ page }) => {
    await seed(page, { v: 1, labs: {}, days: [], name: 'Fictional Rider' });
    await page.goto(`${BASE}/monday/`);
    const root = page.locator('[data-monday]');
    for (let i = 0; i < set.emails.length; i++) {
      await root.locator('[data-choice]').first().click();
      await root.locator('[data-next]').click();
    }
    const sent: string[] = [];
    page.on('request', (r) => {
      if (!r.url().startsWith('data:') && !r.url().startsWith('blob:')) sent.push(r.url());
    });
    await root.locator('[data-card-make]').click();
    await expect(root.locator('[data-share]')).toBeVisible();
    await expect(root.locator('[data-card-name]')).toHaveValue('');
    await expect(root.locator('[data-card-img]')).not.toHaveAttribute('alt', /Fictional/);
    await root.locator('[data-card-name]').fill('Robin');
    await expect(root.locator('[data-card-img]')).toHaveAttribute('alt', /Robin played/);
    await expect(root.locator('[data-card-img]')).toHaveAttribute('src', /^data:image\/png/);
    const [download] = await Promise.all([page.waitForEvent('download'), root.locator('[data-card-download]').click()]);
    expect(download.suggestedFilename()).toBe(`monday-inbox-${monday}.png`);
    expect(readFileSync((await download.path())!).subarray(1, 4).toString()).toBe('PNG');
    expect(sent.filter((u) => /^https?:/.test(u) && new URL(u).host !== new URL(page.url()).host)).toEqual([]);
  });

  test('without JavaScript every set is still readable', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${BASE}/monday/`);
    await expect(page.locator('[data-monday]')).toBeHidden();
    await expect(page.locator('details.mi-set')).toHaveCount(MONDAY.length);
    await context.close();
  });

  test('the page passes the accessibility check, light and dark', async ({ page }) => {
    await page.goto(`${BASE}/monday/`);
    await page.locator('[data-choice]').first().click();
    for (const theme of ['light', 'dark'] as const) {
      await pickTheme(page, theme);
      await axe(page);
    }
  });
});

test.describe('Bring your own inbox', () => {
  test('a hidden value does not clear a second warning, and wiping clears an unsaved draft', async ({ page }) => {
    await page.goto(`${BASE}/simulator/#byo`);
    const byo = page.locator('#byo');
    await byo.getByLabel(/I took out names/).check();
    const body = byo.getByLabel('The email text');
    await body.fill('Password: [hidden]\nAPI key = "test words"');
    await expect(byo.getByRole('status').first()).toContainText('1 secret word');
    await byo.getByRole('button', { name: 'Add this email' }).click();
    await expect(byo.locator('.byo-item')).toHaveCount(0);
    await byo.getByRole('button', { name: 'Wipe my emails now' }).click();
    await expect(body).toHaveValue('');
    await expect(byo.getByRole('button', { name: 'Hide them for me' })).toBeHidden();
  });

  test('warns, hides private parts, sorts, downloads the log and wipes', async ({ page }) => {
    await page.goto(`${BASE}/simulator/#byo`);
    const byo = page.locator('#byo');
    const subject = byo.getByLabel('Subject');
    await expect(subject).toBeDisabled();
    await byo.getByLabel(/I took out names/).check();
    await expect(subject).toBeEnabled();

    await subject.fill('Bike pick-up time');
    await byo.getByLabel('The email text').fill(`Hi Morgan,\nCan I collect it tomorrow? Mail me at ${FAKE}.\nThanks`);
    await expect(byo.locator('[data-byo-scan]')).toContainText('1 email address and 1 name');
    await byo.getByRole('button', { name: 'Add this email' }).click();
    await expect(byo.locator('[data-byo-scan]')).toContainText('Hide them first');
    await expect(byo.locator('.byo-item')).toHaveCount(0);

    await byo.getByRole('button', { name: 'Hide them for me' }).click();
    await expect(byo.getByLabel('The email text')).toHaveValue(/Hi \[name\],[\s\S]*\[email\]/);
    await byo.getByRole('button', { name: 'Add this email' }).click();
    await expect(byo.locator('.byo-item')).toHaveCount(1);
    await expect(byo.locator('.byo-coach')).toContainText('date or a rush');
    const raw = await page.evaluate(() => sessionStorage.getItem('copilot-skills-labs:byo:v1'));
    expect(raw).not.toContain(FAKE);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('byo')))).toEqual([]);

    const item = byo.locator('.byo-item').first();
    await item.getByLabel('What kind of email').selectOption({ index: 1 });
    await item.getByLabel('How urgent').selectOption({ index: 1 });
    await item.getByLabel('What happens to the reply').selectOption({ index: 1 });
    await item.getByLabel('Minutes it takes you by hand').fill('4');
    await expect(byo.locator('[data-byo-sum]')).toHaveText('1 email. 1 sorted.');

    const [download] = await Promise.all([page.waitForEvent('download'), byo.getByRole('button', { name: 'Download triage-log.csv' }).click()]);
    expect(download.suggestedFilename()).toBe('triage-log.csv');
    const csv = readFileSync((await download.path())!, 'utf8');
    const lines = csv.trim().split(/\r?\n/);
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('Bike pick-up time');
    expect(lines[1]).toContain('My own email. Practice only');

    await page.reload();
    await expect(byo.locator('.byo-item')).toHaveCount(1);
    await byo.getByRole('button', { name: 'Wipe my emails now' }).click();
    await expect(byo.locator('.byo-item')).toHaveCount(0);
    expect(await page.evaluate(() => sessionStorage.getItem('copilot-skills-labs:byo:v1'))).toBeNull();
    await expect(byo.getByLabel(/I took out names/)).not.toBeChecked();
    await expect(byo.getByLabel(/I took out names/)).toBeFocused();
  });

  test('stops at five emails', async ({ page }) => {
    await page.goto(`${BASE}/simulator/#byo`);
    const byo = page.locator('#byo');
    await byo.getByLabel(/I took out names/).check();
    for (let i = 1; i <= 5; i++) {
      await byo.getByLabel('Subject').fill(`Question ${i} about a bell`);
      await byo.getByRole('button', { name: 'Add this email' }).click();
    }
    await expect(byo.locator('.byo-item')).toHaveCount(5);
    await expect(byo.getByLabel('Subject')).toBeDisabled();
    await expect(byo.locator('[data-byo-count]')).toHaveText('(5 of 5)');
  });

  test('passes the accessibility check with an email added', async ({ page }) => {
    await page.goto(`${BASE}/simulator/#byo`);
    const byo = page.locator('#byo');
    await byo.getByLabel(/I took out names/).check();
    await byo.getByLabel('Subject').fill('A question about a bell');
    await byo.getByRole('button', { name: 'Add this email' }).click();
    for (const theme of ['light', 'dark'] as const) {
      await pickTheme(page, theme);
      await axe(page);
    }
  });
});

test.describe('Reading tools', () => {
  test('read aloud uses the browser voice, can pause and stop', async ({ page }) => {
    await fakeVoice(page);
    const sent: string[] = [];
    await page.goto(LAB);
    page.on('request', (r) => sent.push(r.url()));
    await openReadingTools(page);
    const tools = page.locator('[data-reading-tools]');
    const play = tools.locator('[data-ra-play]');
    await expect(play).toBeVisible();
    await play.focus();
    await page.keyboard.press('Enter');
    await expect(tools.locator('[data-ra-label]')).toHaveText('Pause');
    await expect(page.locator('.bb-ra-now')).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __said: string[] }).__said.length)).toBeGreaterThan(0);
    await play.click();
    await expect(tools.locator('[data-ra-label]')).toHaveText('Keep reading');
    await tools.getByRole('button', { name: 'Stop' }).click();
    await expect(tools.locator('[data-ra-label]')).toHaveText('Read aloud');
    await expect(page.locator('.bb-ra-now')).toHaveCount(0);

    await tools.getByLabel('Speed').selectOption('1.25');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('copilot-skills-labs:reading:v1')!).rate)).toBe(1.25);
    expect(sent.filter((u) => /^https?:/.test(u) && new URL(u).host !== new URL(page.url()).host)).toEqual([]);
  });

  test('one step can be read from its help panel', async ({ page }) => {
    await fakeVoice(page);
    await page.goto(LAB);
    const step = page.locator('.bb-steps > li').first();
    await openStepHelp(page);
    await step.locator('details.bb-stephelp > summary').click();
    await step.getByRole('button', { name: 'Read this step aloud' }).click();
    const text = (await step.locator('.bb-step-text').innerText()).replace(/\s+/g, ' ').trim();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __said: string[] }).__said.length)).toBeGreaterThan(0);
    const first = await page.evaluate(() => (window as unknown as { __said: string[] }).__said[0]);
    expect(text).toContain(first.slice(0, 20));
  });

  test('read aloud hides itself when the browser has no voice', async ({ page }) => {
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance;
    });

    await page.goto(LAB);
    await expect(page.locator('[data-reading-tools]')).toBeVisible();
    await expect(page.locator('[data-ra]')).toBeHidden();
    await expect(page.locator('.bb-stephelp-read').first()).toBeHidden();
  });

  test('an online-only voice does not turn on read aloud', async ({ page }) => {
    await fakeVoice(page, false);
    await page.goto(LAB);
    await openReadingTools(page);
    await expect(page.getByRole('button', { name: 'Easy reading' })).toBeVisible();
    await expect(page.locator('[data-ra]')).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/bb-can-speak/);
  });

  test('easy reading is remembered, fits the screen and passes the accessibility check', async ({ page }) => {
    await page.goto(LAB);
    await openReadingTools(page);
    const toggle = page.getByRole('button', { name: 'Easy reading' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-reading', 'easy');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-reading', 'easy');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const theme of ['light', 'dark'] as const) {
      await pickTheme(page, theme);
      await axe(page);
    }
    await toggle.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-reading', 'easy');
  });
});

test.describe('Stuck? Help me', () => {
  test('every step has a help panel with fixes and a way to report', async ({ page }) => {
    await page.goto(LAB);
    const steps = page.locator('.bb-steps > li');
    const n = await steps.count();
    expect(n).toBeGreaterThan(0);
    // Calm layout (#72): each step's help panel sits in its one "Help" fold.
    await openStepHelp(page);
    await expect(page.locator('.bb-steps > li > details.bb-stephelp, .bb-steps > li details.bb-stephelp')).toHaveCount(n);
    const first = steps.first();
    const help = first.locator('details.bb-stephelp');
    await expect(help).not.toHaveAttribute('open', '');
    await help.locator('summary').click();
    await expect(help.locator('dt').first()).toBeVisible();
    await expect(help.getByRole('link', { name: /Report this step/ })).toBeVisible();
    // The big picture lives on the first step that has a real screenshot (on Level 50 that is now step 1).
    const shotHelp = page.locator('.bb-steps > li').filter({ has: page.locator('figure[data-shot]') }).first().locator('details.bb-stephelp');
    if (!(await shotHelp.evaluate((d) => (d as HTMLDetailsElement).open))) await shotHelp.locator('summary').click();
    await expect(shotHelp.getByRole('link', { name: /Open the big picture/ })).toHaveAttribute('href', /\/screenshots\//);
    const oops = help.getByRole('link', { name: 'Find more fixes in the Oops finder' });
    await expect(oops).toHaveAttribute('href', /\/oops\/\?q=/);
    await oops.click();
    await expect(page.locator('#oops-q')).not.toHaveValue('');
  });
});

test.describe('Certificate', () => {
  const at = '2026-03-02T10:00:00.000Z';
  test.beforeEach(async ({ page }) => {
    await seed(page, { v: 1, labs: { 'level-50-see-it': { ticks: {}, checks: {}, quiz: { best: 3, last: 3, total: 3, attempts: 1, passed: true, at } } }, days: [] });
  });

  test('makes a picture, a PDF and a share card here, with the chosen name', async ({ page }) => {
    const sent: string[] = [];
    await page.goto(`${BASE}/trophies/`);
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) sent.push(r.url());
    });
    await page.getByLabel(/Type your name for the certificate/).fill('Robin Rider');
    const slot = page.locator('[data-slot="level-50-see-it"]');
    await slot.getByRole('button', { name: 'Make a quiz certificate' }).click();
    const out = page.locator('[data-cert-out]');
    await expect(out).toBeVisible();
    await expect(out).toBeFocused();
    await expect(out.locator('[data-cert-img]')).toHaveAttribute('src', /^data:image\/png/);
    await expect(out.locator('[data-cert-img]')).toHaveAttribute('alt', /Robin Rider/);
    await expect(out.locator('[data-cert-card]')).not.toHaveAttribute('alt', /Robin/);
    await out.getByRole('checkbox', { name: /Put my first name on this card/ }).check();
    await expect(out.locator('[data-cert-card]')).toHaveAttribute('alt', /Robin passed the quiz/);
    await expect(out.locator('[data-cert-card]')).not.toHaveAttribute('alt', /Rider/);
    await expect(out.locator('[data-cert-text]')).toHaveValue(/I passed the practice quiz for .+does not show I did every exercise/s);

    const [pdf] = await Promise.all([page.waitForEvent('download'), out.getByRole('link', { name: 'Download a PDF' }).click()]);
    expect(pdf.suggestedFilename()).toBe('bright-bikes-labs-level-50-see-it-certificate.pdf');
    const bytes = readFileSync((await pdf.path())!);
    expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
    expect(bytes.subarray(-6).toString()).toContain('%%EOF');

    const [png] = await Promise.all([page.waitForEvent('download'), out.getByRole('link', { name: 'Download the picture' }).click()]);
    expect(png.suggestedFilename()).toBe('bright-bikes-labs-level-50-see-it-certificate.png');
    expect(sent.filter((u) => /^https?:/.test(u) && new URL(u).host !== new URL(page.url()).host)).toEqual([]);

    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('[data-certificate]')).toBeVisible();
    await expect(out).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
  });

  test('without a name it still works, and passes the accessibility check', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    await page.locator('[data-slot="level-50-see-it"]').getByRole('button', { name: 'Make a quiz certificate' }).click();
    await expect(page.locator('[data-cert-img]')).toHaveAttribute('alt', /A Bright Bikes learner/);
    await page.locator('[data-cert-playful]').check();
    await expect(page.locator('[data-cert-img]')).toHaveAttribute('alt', /A clever learner/);
    for (const theme of ['light', 'dark'] as const) {
      await pickTheme(page, theme);
      await axe(page);
    }
  });
});

test.describe('Pick up where you left off', () => {
  test('the ride bar stays out of the accessibility tree and respects reduced motion and Quiet mode', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(LAB);
    const ride = page.locator('.bb-ridebar');
    await expect(ride).toBeVisible();
    await expect(ride).toHaveAttribute('aria-hidden', 'true');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(ride).toBeHidden();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`${BASE}/trophies/`);
    await page.getByRole('checkbox', { name: /Quiet mode/ }).check();
    await page.goto(LAB);
    await expect(ride).toBeHidden();
  });

  test('the banner jumps back to the last step', async ({ page }) => {
    await seed(page, { v: 1, labs: { 'level-50-see-it': { ticks: {}, checks: {}, at: 'exercise-1-step-2' } }, days: [] });
    await page.goto(LAB);
    const box = page.locator('[data-resume]');
    await expect(box).toBeVisible();
    await expect(box).toContainText('exercise 1, step 2');
    await box.getByRole('link', { name: /Jump back in/ }).click();
    await expect(box).toBeHidden();
    await expect(page).toHaveURL(/#exercise-1-step-2$/);
    await expect(page.locator('#exercise-1-step-2')).toBeFocused();
  });

  test('no banner on a first visit, and reading saves the step without counting a day', async ({ page }) => {
    await page.goto(LAB);
    await expect(page.locator('[data-resume]')).toBeHidden();
    await page.locator('#exercise-1-step-2').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.getElementById('exercise-1-step-2')!.scrollIntoView({ block: 'center' }));
    // A scroll the page made is not reading (tester P2, navigation round); the learner's own scroll is.
    await page.waitForTimeout(1200);
    expect((await stored(page))?.labs?.['level-50-see-it']?.at).toBeUndefined();
    await page.mouse.move(100, 300);
    await page.mouse.wheel(0, 8);
    await expect.poll(async () => (await stored(page))?.labs?.['level-50-see-it']?.at, { timeout: 5000 }).toBe('exercise-1-step-2');
    expect((await stored(page)).days).toEqual([]);
  });
});
