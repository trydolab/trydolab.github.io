import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';
import { BASE } from '../playwright.config';
import { openPhoneFold } from './helpers';

const SLUG = 'level-100-learn-create-use-skills';

test('a learner with no account can download the skills files and check a practice log', async ({ page }, testInfo) => {
  await page.goto(`${BASE}/labs/${SLUG}/`);
  // The skills lab is a v2 Cowork page (#85): on a phone, Before you start sits in the closed Details box (trunk #72).
  await openPhoneFold(page);
  await expect(page.getByText(/No sign-in needed/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Create: Write your first skill' })).toBeVisible();
  await page.getByRole('link', { name: 'download the Bright Bikes pack', exact: true }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download the pack (zip)', exact: true }).click(),
  ]);
  const files = unzipSync(readFileSync((await download.path())!));
  const pack = (path: string) => strFromU8(files[Object.keys(files).find((f) => f.endsWith(`/${path}`))!]);
  expect(pack('skills/better-skill.md')).toContain('name: bright-bikes-triage');
  expect(pack('skills/break-even-worksheet.md')).toContain('I have not measured real savings.');
  const row = /```csv\r?\n(.+)\r?\n```/.exec(pack('skills/answer-key.md'))![1].trim();
  const log = testInfo.outputPath('my-triage-log.csv');
  writeFileSync(log, `${pack('triage-log.csv').trimEnd()}\n${row}\n`);

  await page.goBack();
  await page.getByRole('link', { name: 'Check your triage log', exact: true }).click();
  await expect(page.getByText('Drop your CSV here', { exact: true })).toBeVisible();
  await page.locator('[data-sc-file]').setInputFiles(log);
  await expect(page.locator('[data-sc-out]')).toHaveAttribute('data-state', 'pass');
  await expect(page.locator('[data-sc-summary]')).toContainText(/1 row/);
});
