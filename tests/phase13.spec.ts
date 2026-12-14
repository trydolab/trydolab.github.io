import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BASE } from '../playwright.config';

// Phase 13: the delight critic's "fix now" list. Each test fails on the old copy or the old behaviour.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const axeClean = async (page: Page) => expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
const ownKeys = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('copilot-skills-labs:')));

const finishTryOne = async (page: Page) => {
  await page.goto(`${BASE}/try-one/`);
  await page.locator('[data-choice="draft"] summary').click();
  await page.locator('[data-sentence="s2"] > summary').click();
  await page.locator('[data-t1-replace] > summary').click();
  await expect(page.locator('[data-t1-finish]')).toBeVisible();
};

test.describe('Try one: the ending is the thank-you, not a directory', () => {
  test('one primary next step, the rule to keep, and the other paths folded away', async ({ page }) => {
    await finishTryOne(page);
    const next = page.locator('[data-t1-next]');
    await expect(next.getByRole('heading', { level: 2 })).toHaveText('Want to catch one more?');
    await expect(next.getByRole('heading', { name: 'What next?' })).toHaveCount(0);
    const primary = next.locator('[data-t1-next-primary]');
    await expect(primary).toHaveCount(1);
    await expect(primary).toHaveAttribute('href', `${BASE}/practice/match-a-point/`);
    await expect(next.locator('details[data-t1-keep] > summary')).toHaveText('Keep my checking rule');
    // Leaving is a good ending too. The other paths wait inside a closed box.
    const more = next.locator('details[data-t1-more]');
    await expect(more).not.toHaveAttribute('open', '');
    const visibleLinks = await next.locator('a[href]:visible').count();
    expect(visibleLinks).toBeLessThanOrEqual(3);
    await expect(next.locator('[data-t1-stop]')).toBeVisible();
    await expect(next.locator('[data-t1-stop]')).toHaveText("Or stop here. One caught promise is a good morning's work.");
    expect(await ownKeys(page)).toEqual([]);
    await axeClean(page);
  });

  test('the red pencil shows the changed words, labelled in text, with no colour needed', async ({ page }) => {
    await finishTryOne(page);
    // Phase 14: the receipt already shows the whole change, so the word-by-word version is one optional click.
    const diff = page.locator('[data-t1-diff]');
    const toggle = diff.locator('summary');
    await expect(toggle).toHaveText('See the words you changed');
    await expect(diff).not.toHaveAttribute('open', '');
    await toggle.press('Enter');
    await expect(diff).toHaveAttribute('open', '');
    await expect(diff.locator('del').first()).toHaveText('Your bike is ready,');
    await expect(diff.locator('ins').first()).toHaveText('Your new tyre is fitted. We still need to check the brakes.');
    await expect(diff).toContainText('Only the tyre is done.');
    await expect(page.locator('[data-t1-print]')).toBeVisible();
  });

  test('without JavaScript the next step still shows, and the print button stays hidden', async ({ browser }, info) => {
    const context = await browser.newContext({ ...info.project.use, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${BASE}/try-one/`);
    await expect(page.locator('[data-t1-next-primary]')).toBeVisible();
    await expect(page.locator('[data-t1-print]')).toBeHidden();
    await context.close();
  });
});

// Phase 16 (site-ia E2): the story hero left the home page. The first action now carries its own reassurance,
// and Priya's made-up email is the first step it opens.
test.describe('Home: reassurance in the first action, Priya first in the first step', () => {
  test('the first action says no sign-in, the first card says it right above its button, and Priya leads the first step', async ({ page }) => {
    await page.goto(`${BASE}/`);
    // Critic fix 5 (#72): the first card says "No sign-in" twice, in its lines and right above its button; no extra link.
    await expect(page.locator('[data-journey-card="use-copilot"] .jr-card-lines')).toContainText('No sign-in');
    const card = page.locator('[data-journey-card="use-copilot"]');
    await expect(card.locator('[data-access-chip]')).toHaveText('No sign-in to start');
    // The reassurance sits directly above the card's button, not lower down the page.
    const gap = await card.evaluate((c) => {
      const chip = c.querySelector('[data-access-chip]')!.getBoundingClientRect();
      const button = c.querySelector('[data-journey-start]')!.getBoundingClientRect();
      return button.top - chip.bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(120);
    await expect(page.locator('main')).not.toContainText('shared mailboxes');
    await expect(page.locator('main')).not.toContainText('Your verdict', { ignoreCase: true });
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
    await card.locator('[data-journey-start]').click();
    await expect(page.locator('main')).toContainText('Priya has one question for the shop.');
    await expect(page.locator('main')).toContainText('[Bright Bikes]');
  });
});
test.describe('Level 200: the first win is a decision, not a download', () => {
  test('the approver practice sits beside the promise, and the lab still offers the starter pack', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-200-build-a-helper/`);
    const win = page.locator('[data-first-win]');
    const ask = win.locator('[data-first-win-practice]');
    await expect(ask).toContainText('Would you let this reply leave the shop?');
    await expect(ask).toContainText('No sign-in. It does not tick this lab.');
    await expect(ask.locator('a')).toHaveAttribute('href', `${BASE}/practice/approver-chair/`);
    // The question comes before the download. Level 200 is a v2 page since #81, so Lab details sits in a closed fold:
    // read the words in order without opening it.
    const text = (await win.textContent()) ?? '';
    expect(text.indexOf('Would you let')).toBeLessThan(text.indexOf('starter pack'));
  });
});

test.describe('Skills lab: the story and its cost, side by side', () => {
  test("Max's 12-minute morning shows the build and test cost and the rule that fixed the mail", async ({ page }) => {
    await page.goto(`${BASE}/labs/level-100-learn-create-use-skills/`);
    const story = page.locator('[data-skills-story]');
    await expect(story.locator('[data-skills-illustrative]')).toContainText('ILLUSTRATIVE');
    await expect(story.locator('[data-skills-win]')).toContainText('12');
    await expect(story.locator('[data-skills-cost]')).toContainText('40');
    await expect(story.locator('[data-skills-cost]')).toContainText('20');
    await expect(story.locator('[data-skills-fix]')).toContainText('[Bright Bikes] Still on for Friday?');
    await expect(story.locator('[data-skills-fix]')).toContainText('do not promise a date');
    await expect(story.locator('[data-skills-fix]')).toContainText('Check the next reply.');
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
    await axeClean(page);
  });
});

test.describe('Trophies: what you really did comes first', () => {
  test('the evidence list leads, and points and rank sit below it', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    const order = await page.evaluate(() => {
      const r = document.querySelector('#receipts-title')!;
      const p = document.querySelector('#points-title')!;
      return r.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING;
    });
    expect(order).toBeTruthy();
    await expect(page.locator('#receipts-title')).toHaveText('What you really did');
    await expect(page.locator('main')).not.toContainText('free rest');
  });
});

test.describe('Oops: a friendly dead end with a way out', () => {
  test('no match explains itself, and clearing the search brings every fix back with focus in the box', async ({ page }) => {
    await page.goto(`${BASE}/oops/`);
    const input = page.locator('#oops-q');
    const all = await page.locator('[data-oops-item]').count();
    await input.fill('zzqx');
    await expect(page.locator('[data-oops-count]')).toHaveText('No match yet. Try one word like "copy", or clear the search to see every fix.');
    const clear = page.locator('[data-oops-clear]');
    await expect(clear).toBeVisible();
    await input.press('Tab');
    await expect(clear).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await expect(page.locator('[data-oops-item]:visible')).toHaveCount(all);
    await expect(clear).toBeHidden();
  });
});

test.describe('Quiz: the missed decision is one link away', () => {
  test('the review link jumps to the question that was missed', async ({ page }) => {
    await page.goto(`${BASE}/labs/level-50-see-it/`);
    const fields = page.locator('#quiz fieldset[data-q]');
    const n = await fields.count();
    for (let i = 0; i < n; i++) {
      const f = fields.nth(i);
      const correct = (await f.getAttribute('data-correct'))!.split(',').map(Number);
      const pickIdx = i === 1 ? [correct[0] === 0 ? 1 : 0] : correct;
      for (const j of pickIdx) await f.locator(`[data-option="${j}"] input`).check();
      await f.getByRole('button', { name: 'Check my answer' }).click();
    }
    const review = page.locator('[data-score-review] a');
    await expect(review).toHaveText(['Look at question 2 again']);
    await review.press('Enter');
    await expect(fields.nth(1)).toBeFocused();
    await expect(fields.nth(1)).toBeInViewport();
    await expect(page.locator('[data-score-exercises]')).toContainText('ticked');
  });
});

test.describe('Skill Starter: what the checker noticed comes before the number', () => {
  test('the limit is shown above the score, using the hidden-order example', async ({ page }) => {
    await page.goto(`${BASE}/skill-starter/`);
    const head = page.locator('#ss-score-title');
    await expect(head).toHaveText('What the checker noticed');
    const limit = page.locator('[data-checker-limit]');
    await expect(limit).toContainText('A high number is not a safety check. Pick the "Hidden order" example.');
    const before = await page.evaluate(() => {
      const l = document.querySelector('[data-checker-limit]')!;
      const s = document.querySelector('.ss-score-line')!;
      return !!(l.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(before).toBe(true);
  });
});

test.describe('Practices: plain questions and a desk card', () => {
  test('the approver asks the real question, with the scoring rule second', async ({ page }) => {
    await page.goto(`${BASE}/practice/approver-chair/`);
    await expect(page.locator('[data-approver-ask]').first()).toHaveText('Would you let this reply leave the shop?');
    await expect(page.locator('main')).not.toContainText('Pick one. Your first pick counts.');
    await expect(page.locator('main')).toContainText('Your first choice counts toward the practice receipt.');
  });

  test('the wrong-date practice gives a blank desk card once the source is checked', async ({ page }) => {
    await page.goto(`${BASE}/practice/match-a-point/`);
    const desk = page.locator('[data-desk]');
    await expect(desk).toBeHidden();
    await page.locator('[data-pq="pick"] details[data-pick="m4"] > summary').click();
    await page.locator('[data-pq="check"] details[data-pick="date"] > summary').click();
    await expect(desk).toBeVisible();
    await expect(desk.locator('.mp-desk-label')).toHaveText(['Date', 'Source', 'Promise']);
    await expect(desk.locator('[data-desk-print]')).toBeVisible();
    await expect(page.locator('[data-practice-receipt]')).toContainText('separate from the full lab');
    await expect(page.locator('[data-practice-receipt]')).toContainText('The lab is not ticked.');
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
    await axeClean(page);
  });

  test('a wrong first pick offers the source check again, by name', async ({ page }) => {
    await page.goto(`${BASE}/practice/match-a-point/`);
    const wrong = await page.locator('[data-pq="pick"] details[data-pick][data-right="no"] > summary').first();
    await wrong.click();
    await page.locator('[data-pq="pick"] details[data-pick="m4"] > summary').click();
    await page.locator('[data-pq="check"] details[data-pick="date"] > summary').click();
    await expect(page.locator('[data-practice-reset]')).toHaveText('Try the source check again');
  });

  test('without JavaScript the desk card is still there to read', async ({ browser }, info) => {
    const context = await browser.newContext({ ...info.project.use, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${BASE}/practice/match-a-point/`);
    await expect(page.locator('[data-desk-card]')).toBeVisible();
    await expect(page.locator('[data-desk-print]')).toBeHidden();
    await context.close();
  });
});

test.describe('Monday and Skill Worth: open invitations, not rules', () => {
  test('Monday invites you back without a rest-week rule', async ({ page }) => {
    await page.goto(`${BASE}/monday/`);
    await expect(page.locator('main')).toContainText('Come back for another set whenever it suits you.');
    await expect(page.locator('main')).not.toContainText('free rest');
  });

  test('the empty Skill Worth answer says where the answer will appear', async ({ page }) => {
    await page.goto(`${BASE}/skill-worth/`);
    await expect(page.locator('[data-out-verdict]')).toHaveText('Your answer will appear here.');
  });
});
