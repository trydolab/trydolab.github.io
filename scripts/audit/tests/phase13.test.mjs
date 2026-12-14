// Regression tests for phase 13: the delight critic's "fix now" list. Run with: npm run test:unit
// The warm new copy must stay true to the pack, and the old insider copy must not come back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DRAFT, SAFE_FIX, REPAIR, RECEIPT, FINISH } from '../../../src/data/try-one.mjs';
import { MAX_NUMBERS, savedEachTime, savedEachWeek, weeksToPayBack, FIXED_MAIL, SHOP_NEWS } from '../../../src/data/skills-story.mjs';
import { runLine, weeklyRun } from '../../../src/lib/monday.mjs';
import { resultLines } from '../../../src/lib/skill-worth.mjs';

const PACK = 'pack/bright-bikes/skills';
const read = (p) => readFileSync(p, 'utf8');

test('try-one repair: the old parts rebuild the wrong sentence, the new parts rebuild the safe fix', () => {
  const wrong = DRAFT.find((s) => s.wrong);
  assert.equal(REPAIR.map((r) => r.out).join(' '), wrong.text);
  assert.equal(REPAIR.map((r) => r.in).join(' '), SAFE_FIX);
  assert.ok(REPAIR.every((r) => r.why), 'each change says why in words');
});

test('try-one ending names what the learner did and keeps the practice caveat', () => {
  assert.equal(FINISH.head, 'You caught the promise.');
  assert.equal(FINISH.practice, 'Practice only. Nothing was sent.');
  assert.equal(RECEIPT.saidLabel, 'What the draft said');
  assert.equal(RECEIPT.supportsLabel, 'What the job list supports');
});

test("skills story: Max's numbers are the worksheet's ILLUSTRATIVE numbers", () => {
  const sheet = read(`${PACK}/break-even-worksheet.md`);
  const n = MAX_NUMBERS;
  assert.ok(sheet.includes(`| ${n.build} | ${n.test} | ${n.old} | ${n.run} | ${n.check} | ${n.perWeek} | ${n.keepPerMonth} |`));
  assert.ok(sheet.includes(`Saved each time = ${n.old} − ${n.run} − ${n.check} = ${savedEachTime()} minutes.`));
  assert.ok(sheet.includes(`= ${savedEachWeek()} minutes.`));
  assert.equal(Math.round(weeksToPayBack()), 2);
  assert.ok(sheet.includes('about 2 weeks'));
});

test('skills story: the fixed mail and the new rule are word for word from the pack', () => {
  const set = read(`${PACK}/test-set.md`);
  assert.ok(set.includes(`From: ${FIXED_MAIL.from} <`));
  assert.ok(set.includes(`Subject: ${FIXED_MAIL.subject}`));
  assert.ok(set.includes(FIXED_MAIL.ask));
  const key = read(`${PACK}/answer-key.md`);
  const block = key.slice(key.indexOf('## Shop news'));
  for (const line of SHOP_NEWS) assert.ok(block.includes(`- ${line}`), `missing in answer key: ${line}`);
});

test('Monday rest line: an open invitation, not a rest-week rule', () => {
  const now = 2000;
  const line = runLine(weeklyRun([now - 2], now));
  assert.match(line, /Come back for another set whenever it suits you\./);
  assert.doesNotMatch(line, /free rest|streak|lose|lost/i);
});

test('Skill Worth: the missing-number hint names the three boxes, and zero is fine', () => {
  const lines = resultLines({ ok: false, missing: ['build', 'saved', 'uses'] });
  assert.equal(lines.payback, 'Add build time, minutes saved and uses per week. Zero is fine.');
});

test('old insider copy is gone from the pages that had it', () => {
  const pages = {
    'src/components/home/Hero.astro': ['shared mailboxes'],
    'src/pages/practice/approver-chair.astro': ['Pick one. Your first pick counts.'],
    'src/pages/skill-starter.astro': ['>Your score<'],
    'src/pages/monday.astro': ['free rest', 'Your Monday rhythm'],
    'src/pages/oops.astro': ['fixes found.'],
    'src/scripts/lab-client.ts': ['You scored'],
  };
  for (const [file, olds] of Object.entries(pages)) {
    const text = read(file);
    for (const old of olds) assert.ok(!text.includes(old), `${file} still says "${old}"`);
  }
});
