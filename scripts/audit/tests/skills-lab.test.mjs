// Regression tests for the skills bonus lab (phase 10a). Run with: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { checkLog, parseCsv, LOG_COLUMNS } from '../../../src/lib/triage-log.mjs';

const DIR = 'pack/bright-bikes/skills';
const read = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const raw = read('src/content/labs/level-100-learn-create-use-skills.md');
const lab = parse(/^---\n([\s\S]*?)\n---/.exec(raw)[1]);
const svgText = (f) => [...read(f).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join('\n');
const testSet = read(`${DIR}/test-set.md`);
const emails = testSet.split('## Expected results')[0].split(/^## Test email /m).slice(1);

test('the lab teaches in order: learn, create, use, how useful, then your own job', () => {
  assert.deepEqual(lab.exercises.map((e) => e.verb), ['Learn', 'Create', 'Use', 'Measure', 'Apply']);
  for (const e of lab.exercises) assert.ok(e.steps.length >= 3 && e.steps.length <= 5, `${e.verb} has ${e.steps.length} steps`);
});

test('title, promise and quiz say learn, create and use skills', () => {
  assert.match(lab.title, /Learn, create and use skills/);
  assert.match(lab.promise, /^Learn, create and use skills\./);
  assert.ok(lab.quiz.questions.some((q) => /learn, create and use skills/i.test(q.question)));
  assert.ok(lab.quiz.questions.length >= 3 && lab.quiz.questions.length <= 4);
  for (const q of lab.quiz.questions) for (const o of q.options) assert.ok(o.why, `missing why in: ${q.question}`);
});

test('the test set has 5 fictional emails with safe addresses and subjects', () => {
  assert.equal(emails.length, 5);
  for (const e of emails) {
    assert.match(e, /^Subject: \[Bright Bikes\]/m);
    for (const [, addr] of e.matchAll(/<([^>]+@[^>]+)>/g)) assert.match(addr, /(example\.com|\.invalid)$/, addr);
  }
});

test('every address in the skills pack is fictional', () => {
  for (const f of readdirSync(DIR)) {
    for (const [addr] of read(`${DIR}/${f}`).matchAll(/[\w.+-]+@[\w.-]+\w/g)) {
      assert.match(addr, /(example\.com|\.invalid)$/, `${f}: ${addr}`);
    }
  }
});

test('the better skill keeps its planted gap, and the answer key fixes it', () => {
  const v1 = read(`${DIR}/better-skill.md`);
  assert.doesNotMatch(v1, /CP-7731|BB-1047/);
  assert.match(v1, /Put danger to a person first, then other High items/);
  assert.match(v1, /A person asks which bike or job it is/);
  assert.match(read(`${DIR}/answer-key.md`), /CP-7731 is two weeks late[\s\S]+BB-1047 waits for that part/);
  assert.match(read('pack/bright-bikes/job-list.csv'), /BB-1047,.*2026-12-11,.*CP-7731/);
  assert.match(read('pack/bright-bikes/emails/03-supplier-delay.eml'), /CP-7731 is delayed[\s\S]+two weeks later/);
  assert.match(emails[1], /BB-1047[\s\S]+11 December/);
  assert.match(testSet, /Email 2 also needs the late-part warning/);
});

test('every money figure is labelled ILLUSTRATIVE', () => {
  assert.match(svgText('public/screenshots/level-100-learn-create-use-skills/measure-light.svg'), /ILLUSTRATIVE/);
  const sheet = read(`${DIR}/break-even-worksheet.md`);
  assert.match(sheet, /## ILLUSTRATIVE example \(not a measured result\)/);
  const measure = JSON.stringify(lab.exercises.find((e) => e.verb === 'Measure'));
  assert.match(measure, /ILLUSTRATIVE/);
});

test('light and dark example cards carry the same words', () => {
  // Wave 8 (2026-12-14) replaced the learn and use cards with real Chat pictures, so only two cards are left.
  for (const n of ['create', 'measure']) {
    const light = svgText(`public/screenshots/level-100-learn-create-use-skills/${n}-light.svg`);
    assert.equal(svgText(`public/screenshots/level-100-learn-create-use-skills/${n}-dark.svg`), light, n);
    assert.match(light, /Example card\. This is not a real product screen\./, n);
  }
});

test('the Friday job sends nothing and keeps the skill private', () => {
  const steps = lab.exercises.find((e) => e.verb === 'Apply').steps;
  const sort = steps.find((s) => s.prompt);
  assert.match(sort.prompt, /Do not send anything/);
  assert.match(sort.prompt, /Do not write replies/);
  assert.ok(steps.some((s) => s.instruction.includes('{{ui:cowork-only-you}}')));
  assert.ok(steps.some((s) => /new conversation/i.test(s.instruction)));
});

test('the actual copyable stopwatch row passes as copied and once filled in', () => {
  const log = read('pack/bright-bikes/triage-log.csv');
  const line = /```csv\n(.+)\n```/.exec(read(`${DIR}/answer-key.md`))[1];
  const [row] = parseCsv(line);
  // Set B, email 1 of the fair timing sets. Both minute cells are filled in: none is left blank.
  assert.deepEqual(row.slice(1, 7), ['2026-12-10T08:05Z', 'Customer', '[Bright Bikes] Any news on my bike?', 'Status', 'Normal', 'None']);
  assert.deepEqual(row.slice(7), ['0', '0', 'N', 'skill:bright-bikes-triage set A by hand and set B with the skill']);
  const offline = checkLog(parseCsv(`${log.trimEnd()}\n${line}\n`));
  assert.equal(offline.ok, true, JSON.stringify(offline.problems));
  assert.equal(offline.rows, 1);
  row[7] = '12';
  row[8] = '5';
  row[9] = 'Y';
  const live = checkLog([LOG_COLUMNS, row], { strict: true });
  assert.equal(live.ok, true, JSON.stringify(live.problems));
});

test('the worksheet does not count checking twice or claim a real pilot', () => {
  const measure = lab.exercises.find((e) => e.verb === 'Measure');
  assert.ok(measure.steps.some((s) => /Note when Copilot finishes.*check and fix every row/.test(s.help)));
  const sheet = read(`${DIR}/break-even-worksheet.md`);
  assert.match(sheet, /\| New \|.*before you check or fix/);
  assert.match(sheet, /Stop before step 3 if the weekly saving is zero or less/);
  assert.match(sheet, /practice example[\s\S]+I have not measured real savings/);
  assert.match(sheet, /fresh set of emails on each real run/);
});

/* ---------- S8 fix round (critic-cowork): a fair before and after, the Friday job ---------- */

const timing = read(`${DIR}/timing-sets.md`);
const setOf = (letter) => timing.split(/^## /m).filter((s) => s.startsWith(`Set ${letter}, email`));
const answersOf = (letter) => [...timing.split(`## Set ${letter} answers`)[1].split('\n## ')[0].matchAll(/^\| [AB]\d \| [^|]+\| ([^|]+) \|/gm)].map((m) => m[1].trim());

test('the timing sets are fair: two fresh sets, same size, same mix of jobs', () => {
  for (const letter of ['A', 'B']) {
    const set = setOf(letter);
    assert.equal(set.length, 5, `set ${letter}`);
    for (const e of set) {
      assert.match(e, /^Subject: \[Bright Bikes\]/m);
      const subject = /^Subject: (.+)$/m.exec(e)[1];
      assert.ok(!testSet.includes(subject), `${subject} is already in the test set, so the skill has seen it`);
    }
  }
  assert.deepEqual(answersOf('A').sort(), answersOf('B').sort());
  assert.equal(answersOf('A').length, 5);
});

test('the measure exercise times set A by hand and set B with the skill, checks first, and never leaves a time blank', () => {
  const measure = lab.exercises.find((e) => e.verb === 'Measure');
  const text = JSON.stringify(measure);
  assert.doesNotMatch(text, /leave the skill time blank|leave it blank|leave the blank cell/i);
  assert.match(measure.steps[1].instruction, /set A[\s\S]*by hand[\s\S]*after you check every row/);
  assert.match(measure.steps[2].instruction, /skill on set B[\s\S]*after you check every row/);
  for (const s of measure.steps.slice(1, 3)) assert.match(s.help, /how many were right, then the minutes/i, 'quality before speed');
  const own = measure.steps.at(-1);
  assert.equal(own.see.link.href, '/skill-worth/');
  assert.match(own.help, /with or without Chat/);
  assert.match(own.help, /my guess, not measured/);
});

test('C1 makes the Skill Starter the main create path and ends with the Friday job', () => {
  const create = lab.exercises.find((e) => e.verb === 'Create');
  assert.ok(create.steps.some((s) => s.see?.link?.href === '/skill-starter/?example=morning-sort'));
  assert.doesNotMatch(create.steps.map((s) => s.instruction).join(' '), /Notepad|YAML|\.md\.txt/, 'text-app steps stay in the help fold');
  const apply = lab.exercises.at(-1);
  assert.equal(apply.title, 'Now do your Friday job');
  assert.equal(apply.steps[0].see.link.href, '/skill-starter/?example=weekly-supplier-summary');
  assert.match(apply.steps[1].instruction, /run it once/i);
});
