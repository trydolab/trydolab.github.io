// Phase 11a: regression tests for the executive critic and new-learner critic fixes.
// Each test fails on the old text or logic.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { callAllowed, capacityEstimate, pilotFromSaved, pilotNumbers } from '../../../src/lib/pilot.mjs';
import { checkLog, parseCsv, LOG_COLUMNS } from '../../../src/lib/triage-log.mjs';
import {
  guides,
  pilot,
  manager15Deck,
  finishLine,
  finishWarning,
  runSheetMarkdown,
  testerScriptMarkdown,
  measuresMarkdown,
  resultsTemplateMarkdown,
  kitText,
} from '../../../src/lib/facilitators.mjs';

const read = (p) => readFileSync(p, 'utf8');
const L50 = read('src/content/labs/level-50-see-it.md');
const L100 = read('src/content/labs/level-100-ask-and-delegate.md');
const L200 = read('src/content/labs/level-200-build-a-helper.md');
const L300 = read('src/content/labs/level-300-measure-and-scale.md');
const block = (lab, verb) => {
  const start = lab.indexOf(`  - verb: ${verb}`);
  assert.ok(start > 0, `no ${verb} exercise`);
  const next = lab.indexOf('\n  - verb: ', start + 5);
  return lab.slice(start, next > 0 ? next : undefined);
};

/* Problem 4: Go needs tested safety rules. */
test('pilot card cannot say Go before both safety rules are tested', () => {
  const good = { hand: 60, helper: 20, right: 10, week: 30 };
  assert.equal(pilotNumbers(good).suggest, 'safety');
  assert.equal(pilotNumbers({ ...good, person: true }).suggest, 'safety');
  assert.equal(pilotNumbers({ ...good, person: true, traps: true }).suggest, 'go');
  assert.equal(pilotNumbers({ ...good, right: 8, person: true, traps: true }).suggest, 'later');
  assert.equal(callAllowed('go', pilotNumbers(good)), false);
  assert.equal(callAllowed('later', pilotNumbers(good)), true);
  assert.equal(callAllowed('go', pilotNumbers({ ...good, person: true, traps: true })), true);
  const saved = pilotFromSaved({ hand: '60', helper: '20', right: '10', week: '30', person: 'on' });
  assert.equal(saved.person, true);
  assert.equal(saved.traps, false);
});

test('invalid answers cannot unlock Go after both safety checks', () => {
  const good = { hand: '60', helper: '20', right: '9', week: '30', person: 'on', traps: 'on' };
  const decision = (v) => pilotNumbers(pilotFromSaved(v));
  assert.equal(decision(good).suggest, 'go');
  for (const invalid of [{ right: '8.9' }, { right: '11' }, { hand: '3601' }, { helper: '0' }, { helper: '0.5' }]) {
    assert.equal(callAllowed('go', decision({ ...good, ...invalid })), false, JSON.stringify(invalid));
  }
  for (const week of ['0', '100001', '1.5']) {
    assert.equal(decision({ ...good, week }).saved, 'Not measured yet', week);
  }
});

/* Problem 3: failed attempts stay in the maths. */
test('capacity estimate keeps every row, so wrong tries can make it cost time', () => {
  const e = capacityEstimate([
    { hand: 10, helper: 1, right: true },
    { hand: 10, helper: 30, right: false },
    { hand: 10, helper: 1, right: true },
  ]);
  assert.equal(e.n, 3);
  assert.equal(e.wrong, 1);
  assert.ok(Math.abs(e.perTask - -2 / 3) < 1e-9);
  assert.equal(e.costsTime, true);
});

test('the sample log gives 690 checked minutes and 642 with the losses kept', () => {
  const rows = parseCsv(read('pack/bright-bikes/triage-log-sample-200.csv'));
  const at = (c) => LOG_COLUMNS.indexOf(c);
  const body = rows.slice(1).filter((r) => r.length === LOG_COLUMNS.length);
  const n = (r, c) => Number(r[at(c)]);
  const ok = body.filter((r) => r[at('checked')] === 'Y' && r[at('draft_status')] !== 'Rejected');
  const saved = ok.reduce((s, r) => s + n(r, 'minutes_old_way') - n(r, 'minutes_new_way'), 0);
  const lost = body.filter((r) => r[at('draft_status')] === 'Rejected').reduce((s, r) => s + n(r, 'minutes_new_way'), 0);
  assert.equal(saved, 690);
  assert.equal(saved - lost, 642);
  const key = read('pack/bright-bikes/l300-answer-key.md');
  assert.match(key, /losses kept: 642/);
  assert.doesNotMatch(key, /8,280/);
});

/* Problem 2: the ROI artifact is a limited capacity estimate. */
test('Level 300 and the stopwatch call it a limited estimate and drop no rows', () => {
  assert.doesNotMatch(L300, /Leave the \d+ rows out/);
  for (const old of ['Nowhere. It reads it', 'No connections means the app reaches no other data', 'Honest minutes']) {
    assert.ok(!L300.includes(old), `Level 300 still says: ${old}`);
  }
  assert.match(L300, /limited/i);
  const sheet = read('pack/bright-bikes/l300-stopwatch-sheet.md');
  assert.match(sheet, /limited capacity estimate/i);
  assert.doesNotMatch(sheet, /Leave (the|those) .*rows out/i);
  assert.match(L300, /tiles count activity/i);
});

/* Problem 5: Level 200 writes valid rows that Level 300 can read. */
test('Level 200 log step uses exact log words', () => {
  for (const old of ['Type yes in checked', 'Put approve in draft_status', 'It never sends a thing', 'Count only right answers']) {
    assert.ok(!L200.includes(old), `Level 200 still says: ${old}`);
  }
  const guard = block(L200, 'Guard');
  assert.match(guard, /Fill all 11 columns/);
  assert.match(guard, /Type Draft in draft_status and N in checked/);
  assert.match(block(L200, 'Publish'), /Change draft_status to Approved only if you said yes/);
  assert.match(block(L200, 'Connect'), /Set checked to Y only if you looked/);
});

test('a Level 200 row with blank minutes passes the self-check but not the strict check', () => {
  const csv = `${LOG_COLUMNS.join(',')}\nT-0001,2026-12-07,Customer,[Bright Bikes] Quote,Quote,Normal,Approved,,,Y,Send the price\n`;
  const loose = checkLog(parseCsv(csv));
  assert.equal(loose.ok, true, JSON.stringify(loose.problems));
  assert.ok(loose.notes.some((x) => x.column === 'minutes_old_way'));
  assert.equal(checkLog(parseCsv(csv), { strict: true }).ok, false);
});

test('both Level 300 prompts tell the dashboard not to count missing timings as zero', () => {
  for (const prompt of [L300, read('pack/bright-bikes/l300-dashboard-prompt.md')]) {
    assert.match(prompt, /both minute fields have numbers.*no timed rows for this tile, show Not timed/);
    assert.match(prompt, /Never read an empty field as zero/);
  }
});

/* Problem 6: a cost box with only checked facts. */
test('Levels 200 and 300 carry a cost box', () => {
  for (const lab of [L200, L300]) {
    assert.match(lab, /\n {2}cost:\n {4}could_cost:\n/);
    assert.match(lab, /\n {4}limit:\n/);
  }
});

/* Problem 1 and new-learner problem 1: access promises and durations. */
test('the home page no longer promises no special access, and Level 50 is 40 minutes everywhere', () => {
  assert.doesNotMatch(read('src/components/home/Hero.astro'), /No special access needed/);
  const minutes = Number(L50.match(/\nduration: (\d+)/)?.[1]);
  assert.equal(minutes, 40);
  assert.match(read('src/content/docs/who-is-this-for.md'), /Level 50: See it \| About 40 minutes/);
  assert.match(read('src/data/levels.ts'), /About 40 minutes/);
  assert.match(read('README.md'), /About 40 min/);
  for (const p of ['src/content/docs/index.mdx', 'src/data/levels.ts', 'README.md', 'src/content/docs/who-is-this-for.md']) {
    assert.doesNotMatch(read(p), /Level 50[^\n]{0,40}\b30 min/, p);
  }
});

/* Problem 9 (storage, connection and sharing). */
test('safety rails state checked boundaries, not guarantees', () => {
  const safety = read('src/content/docs/safety.md');
  assert.doesNotMatch(safety, /Anyone with the link can open the app and its data/);
  assert.match(safety, /What we checked, and what we did not/);
});

/* Problem 8 fix list: the usability pilot is not a business pilot. */
test('the pilot kit is labelled a learner usability pilot', () => {
  assert.match(pilot.kind, /not a business pilot/);
  for (const md of [testerScriptMarkdown(), measuresMarkdown(), resultsTemplateMarkdown(), kitText().join('\n')]) {
    assert.match(md, /not a business pilot/);
  }
  assert.doesNotMatch(JSON.stringify(pilot), /The after score is higher/);
});

/* Problem 10 fix list: limitations stay on the manager slide. */
test('the manager why slide keeps its study caveat', () => {
  const why = manager15Deck().slides.find((s) => s.title === 'Why we are here');
  assert.match(why.body, /data-slide-caveat/);
  assert.match(why.body, /not a prediction/);
});

/* Problem 7 fix list: the picker shows the finish line for the length. */
test('a 60-minute Level 200 session warns that the finish line changes', () => {
  const g = guides.find((x) => x.level === 200);
  const f = finishLine(g, 60);
  assert.equal(f.changed, true);
  assert.deepEqual(f.missed, ['Guard', 'Publish', 'Connect']);
  assert.match(f.text, /not ready to use/);
  assert.match(finishWarning(g, 60), /^Heads up: 60 minutes changes the finish line/);
  assert.equal(finishWarning(g, 90), '');
  const md = runSheetMarkdown(g, 60);
  assert.match(md, /\*\*Finish line at 60 minutes:\*\*/);
  assert.match(md, /Heads up/);
  for (const x of guides) assert.ok(finishLine(x, 90).text, `Level ${x.level} has no full finish line`);
});

/* Problem 9 fix list and new-learner problem 3: Level 100 supplies the facts it asks for. */
test('Level 100 reply exercise gives the price list and lets honest uncertainty pass', () => {
  const draft = block(L100, 'Draft');
  assert.match(draft, /price list/i);
  assert.match(draft, /I do not know from this email/);
  assert.match(draft, /do not confirm/i);
  const style = read('pack/bright-bikes/house-style.md');
  assert.doesNotMatch(style, /Bring the bike on Saturday/);
  const catchUp = block(L100, 'Catch');
  assert.doesNotMatch(catchUp, /You made a mistake on email 07/);
  assert.match(catchUp, /Do not invent one/);
});
