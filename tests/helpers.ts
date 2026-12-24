import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const f = join(dir, n);
    return statSync(f).isDirectory() ? walk(f) : [f];
  });
}

/** Every built HTML page (from dist/), as { path: '/labs/', name: 'labs' }. 404 is skipped.
 *  So are the short /paths/ redirect pages: they hold no content. tests/phase16.spec.ts checks them on their own. */
export function sitePages(): { path: string; name: string }[] {
  return walk(DIST)
    .filter((f) => f.endsWith('index.html') && !readFileSync(f, 'utf8').includes('data-redirect-alias'))
    .map((f) => {
      const rel = relative(DIST, f).split(sep).join('/').replace(/index\.html$/, '');
      return { path: `/${rel}`, name: rel === '' ? 'home' : rel.replace(/\/$/, '').replaceAll('/', '--') };
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

/** Change the theme through Starlight's own picker, even when it sits in the mobile menu. */
export async function pickTheme(page: import('@playwright/test').Page, theme: 'light' | 'dark' | 'auto') {
  await page.locator('starlight-theme-select select').first().evaluate((el, t) => {
    (el as HTMLSelectElement).value = t;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, theme);
}

type Page = import('@playwright/test').Page;

/** Starlight imports its search script once the page goes idle. Wait for it before counting requests or moving on. */
export async function searchReady(page: Page) {
  await page.waitForFunction(() => !document.querySelector('site-search') || !!document.querySelector('#starlight__search .pagefind-ui'));
}

/** Calm layout (#72, critic-front-door.md fix 2): Read aloud, Speed and Easy reading wait behind one "Reading tools" button. */
export async function openReadingTools(page: Page) {
  const fold = page.locator('[data-reading-fold]');
  await fold.locator('> summary').waitFor();
  if (!(await fold.evaluate((d) => (d as HTMLDetailsElement).open))) await fold.locator('> summary').click();
}

/** Calm layout (#72): each step's click-by-click help, "Stuck?", feedback and suggest links wait behind one "Help" button. */
export async function openStepHelp(page: Page) {
  await page.evaluate(() => document.querySelectorAll<HTMLDetailsElement>('[data-step-fold]').forEach((d) => (d.open = true)));
}

/** Calm home (#72, critic fix 10): practices, tools, levels and the rest wait behind one "More ways to learn" button. */
export async function openHomeMore(page: Page) {
  const fold = page.locator('[data-home-more]');
  if (!(await fold.evaluate((d) => (d as HTMLDetailsElement).open))) await fold.locator('> summary').click();
}

/**
 * On a phone, a v2 mission page that is not a Use page folds everything between its story and step 1 (chips, why and
 * plain words, Lab details, What you need, Before you start) into one closed Details box (PhoneFold, trunk #72, parity
 * fix 1). Setup steps fold too. Open it before reading those parts. Elsewhere, a no-op.
 */
export async function openPhoneFold(page: Page) {
  const fold = page.locator('[data-phone-fold]');
  if (!(await fold.count())) return;
  if (await fold.evaluate((d) => (d as HTMLDetailsElement).open)) return;
  await fold.locator(':scope > summary').click();
}