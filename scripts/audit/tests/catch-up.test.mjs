// Regression tests for the catch-up bonus lab (tester report phase 8b). Run with: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { checkLog, parseCsv, LOG_COLUMNS } from '../../../src/lib/triage-log.mjs';

const DIR = 'pack/bright-bikes/catch-up';
const read = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const digest = read(`${DIR}/digest-3-days.md`);
const notes = read(`${DIR}/meeting-notes.md`);
const key = read(`${DIR}/answer-key.md`);
const raw = read('src/content/labs/level-100-catch-up-and-follow-up.md');
const lab = parse(/^---\n([\s\S]*?)\n---/.exec(raw)[1]);
const svgText = (f) => [...read(f).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join('\n');
const section = (md, heading) => md.split(/^## /m).find((s) => s.startsWith(heading)) ?? '';
const messages = Object.fromEntries(digest.split(/^## Message /m).slice(1).map((s) => [Number.parseInt(s, 10), s]));

test('the digest has 12 messages', () => {
  assert.equal(Object.keys(messages).length, 12);
});

test('the digest alone links the late part to Priya through job BB-1047', () => {
  assert.match(messages[4], /CP-7731 for job BB-1047/);
  assert.match(messages[4], /Friday 18 December/);
  assert.match(messages[7], /Priya/);
  assert.match(messages[7], /BB-1047/);
});

test('the digest alone gives the till training time and every who-needs-what date', () => {
  assert.match(messages[12], /Tuesday 8 December at 15:00/);
  assert.match(messages[3], /Tuesday 8 December/);
  assert.match(messages[9], /Wednesday 9 December/);
  assert.match(messages[10], /Thursday 10 December/);
  assert.match(messages[5], /by Friday 11 December/);
});

// Facts that only the meeting notes hold. Exercises 1 and 2 use the messages only.
const notesOnly = [/14 December/, /25 and 26 December/, /holiday hours/i, /calls? Priya/i];

test('the notes-only facts really are missing from the digest', () => {
  for (const re of notesOnly) assert.doesNotMatch(digest, re, `digest unexpectedly has ${re}`);
  for (const re of notesOnly) assert.match(notes, re);
});

test('the exercise 1 and 2 finish lines use the messages only', () => {
  const ex12 = [
    section(key, 'A good catch-up summary'),
    section(key, 'Who needs what from Max').split('After exercise 3')[0],
    svgText('public/screenshots/l100-catch-up/summary-light.svg'),
    svgText('public/screenshots/l100-catch-up/who-needs-what-light.svg'),
    lab.exercises[1].result_check,
    lab.exercises[1].steps[0].screenshot.alt,
  ].join('\n');
  for (const re of notesOnly) assert.doesNotMatch(ex12, re, `finish line uses notes-only fact ${re}`);
  assert.doesNotMatch(ex12, /Mon 7 Dec/);
});

test('light and dark example cards carry the same words', () => {
  for (const n of ['summary', 'who-needs-what', 'actions', 'follow-up', 'mistakes']) {
    const light = svgText(`public/screenshots/l100-catch-up/${n}-light.svg`);
    assert.equal(svgText(`public/screenshots/l100-catch-up/${n}-dark.svg`), light, n);
    assert.match(light, /Example card\. This is not a real product screen\./, n);
  }
});

test('the Cowork stretch drafts first and asks to send only in a later turn', () => {
  const steps = lab.exercises.find((e) => e.verb === 'Stretch').steps;
  const draftAt = steps.findIndex((s) => /^What: Draft/m.test(s.prompt ?? ''));
  const sendAt = steps.findIndex((s) => /^What: Email/m.test(s.prompt ?? ''));
  assert.ok(draftAt >= 0 && sendAt > draftAt, 'draft and send must be separate steps, draft first');
  assert.doesNotMatch(steps[draftAt].prompt, /\b(email|send) it\b/i);
  assert.match(steps[draftAt].prompt, /Do not send anything yet/);
  assert.match(steps[sendAt].prompt, /to me only/);
  assert.match(steps[sendAt].prompt, /\[Bright Bikes\]/);
});

test('the meeting recap licence line names both licences Microsoft Learn lists', () => {
  const line = raw.split('\n').find((l) => /Meeting recaps in Teams/.test(l));
  assert.ok(line, 'recap licence line not found');
  assert.match(line, /Teams Premium/);
  assert.match(line, /Copilot/);
  assert.ok(lab.sources.some((s) => s.url.endsWith('/intelligent-recap-calls-meetings')));
});

test('the stopwatch row from the lab passes the self-check', () => {
  const step = lab.exercises.flatMap((e) => e.steps).find((s) => /received: 2026-12-03T15:45Z/.test(s.help ?? ''));
  assert.ok(step, 'stopwatch help row not found');
  const row = ['T-0001', '2026-12-03T15:45Z', 'Customer', '[Bright Bikes] Any news on my bike?', 'Status', 'Normal', 'Draft', '9', '4', 'Y', 'catch-up lab practice'];
  for (const v of row.slice(1, 7)) assert.ok(step.help.includes(v), `lab help is missing ${v}`);
  const r = checkLog(parseCsv(`${LOG_COLUMNS.join(',')}\n${row.join(',')}\n`), { strict: true });
  assert.equal(r.ok, true, JSON.stringify(r.problems));
});
