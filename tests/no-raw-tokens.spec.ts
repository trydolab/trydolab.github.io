// Site-wide: no built page shows a raw {{ui:id}} label token (Task tester, draft PR #95). Lab text writes product
// labels as tokens and the renderer expands them; a field the renderer missed showed "{{ui:" to learners on T1, F5,
// F9, the Level 100 skills lab and /oops/.
import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BASE } from '../playwright.config';

const TOKEN = '{{ui:';

test('no built page, download or script contains a literal "{{ui:"', ({}, info) => {
  test.skip(info.project.name !== 'desktop', 'one scan of the built files is enough');
  // Pagefind's index holds the same page text, already covered by the pages themselves.
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'pagefind' ? [] : walk(join(dir, e.name))) : [join(dir, e.name)]));
  const files = walk('dist').filter((f) => /\.(html|js|mjs|json|md|csv|txt|xml)$/.test(f));
  expect(files.filter((f) => f.endsWith('.html')).length, 'the site is built').toBeGreaterThan(100);
  expect(files.filter((f) => readFileSync(f, 'utf8').includes(TOKEN))).toEqual([]);
});

test('the pages that showed raw tokens read plainly with every fold open', async ({ page }) => {
  for (const path of ['/labs/studio-create-agent/', '/labs/foundations-environment-variables/', '/labs/foundations-publish-share-secure/', '/labs/level-100-learn-create-use-skills/', '/oops/']) {
    await page.goto(`${BASE}${path}`);
    const text = await page.evaluate(() => {
      for (const d of document.querySelectorAll('details')) d.open = true;
      return document.body.innerText;
    });
    expect(text.includes('{{ui:'), path).toBe(false);
  }
});
