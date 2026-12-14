// Unit tests for the Phase 2 pure helpers. Run with: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkLog, parseCsv, toCsv, LOG_COLUMNS } from '../../../src/lib/triage-log.mjs';
import { weeklyIcs } from '../../../src/lib/ics.mjs';
import { rhythm, xp, parseProgress } from '../../../src/scripts/progress.ts';
import { PROMPTS, promptText } from '../../../src/data/prompts.ts';

const blank = () => ({ v: 1, labs: {}, days: [] });

test('the 200-row pack sample passes a strict check', () => {
  const r = checkLog(parseCsv(readFileSync('pack/bright-bikes/triage-log-sample-200.csv', 'utf8')), { strict: true });
  assert.equal(r.ok, true, JSON.stringify(r.problems.slice(0, 3)));
  assert.equal(r.rows, 200);
});

test('the empty pack log has the right header and no rows', () => {
  const r = checkLog(parseCsv(readFileSync('pack/bright-bikes/triage-log.csv', 'utf8')));
  assert.equal(r.ok, true);
  assert.equal(r.rows, 0);
});

test('a log with mistakes names the row and the column', () => {
  const good = ['T-0001', '2026-12-07T08:10Z', 'Customer', '[Bright Bikes] Is my bike ready?', 'Status', 'Normal', 'Draft', '4', '', 'Y', ''];
  const bad = [...good];
  bad[0] = 'T-0002';
  bad[5] = 'urgent';
  const r = checkLog(parseCsv(toCsv([LOG_COLUMNS, good, bad])));
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.row === 3 && p.column === 'urgency'), JSON.stringify(r.problems));
});

test('a draft sent before a check is flagged, not failed', () => {
  const row = ['T-0001', '2026-12-07T08:10Z', 'Customer', '[Bright Bikes] Is my bike ready?', 'Status', 'Normal', 'SentToSelf', '4', '', 'N', ''];
  const r = checkLog(parseCsv(toCsv([LOG_COLUMNS, row])));
  assert.equal(r.ok, true);
  assert.ok(r.flags.length >= 1);
});

test('the weekly reminder starts on the next chosen day, in floating time', () => {
  const monday = new Date(2026, 11, 7, 10, 0);
  const ics = weeklyIcs(3, '09:00', monday);
  assert.match(ics, /\r\nDTSTART:20261209T090000\r\n/);
  assert.match(ics, /\r\nRRULE:FREQ=WEEKLY\r\n/);
  assert.match(ics, /@copilot-skills-labs\.invalid/);
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  // Same weekday, but the time has passed: next week.
  assert.match(weeklyIcs(1, '09:00', monday), /DTSTART:20261214T090000/);
  // Same weekday, time still ahead: today.
  assert.match(weeklyIcs(1, '11:30', monday), /DTSTART:20261207T113000/);
  // A bad time falls back to 09:00.
  assert.match(weeklyIcs(5, 'soon', monday), /DTSTART:20261211T090000/);
});

test('one quiet week is a free rest; two end the run', () => {
  const now = new Date(2026, 11, 10, 12); // Thursday
  const p = blank();
  // Learned this week, 1 week ago, 3 weeks ago (rest at 2), 6 weeks ago (two quiet weeks before it).
  p.days = ['2026-12-08', '2026-12-01', '2026-11-17', '2026-10-27'];
  const r = rhythm(p, now);
  assert.equal(r.weeks, 3);
  assert.equal(r.thisWeek, true);
  assert.equal(r.marks.length, 8);
  assert.deepEqual(
    r.marks.slice(-4).map((m) => m.mark),
    ['learn', 'rest', 'learn', 'learn'],
  );
});

test('a quiet week right now never counts against you, and a break is skipped', () => {
  const now = new Date(2026, 11, 10, 12);
  const p = blank();
  p.days = ['2026-12-01', '2026-11-10'];
  p.pause = { from: '2026-11-16', to: '2026-11-29' };
  const r = rhythm(p, now);
  assert.equal(r.weeks, 2);
  assert.equal(r.thisWeek, false);
  assert.equal(r.marks.at(-1).mark, 'now');
  assert.ok(r.marks.some((m) => m.mark === 'pause'));
});

test('points are worked out from progress, with ranks and the next step', () => {
  const fresh = xp(blank(), 10, {});
  assert.deepEqual([fresh.total, fresh.rank], [0, 'New in the shop']);
  const p = blank();
  p.sim = { items: Object.fromEntries([...Array(10)].map((_, i) => [String(i + 1), { done: true }])), elapsedMs: 0, traps: { 0: 1, 1: 2 } };
  p.selfCheckAt = '2026-12-10T10:00:00Z';
  const x = xp(p, 10, {});
  assert.equal(x.total, 100 + 30 + 50);
  assert.equal(x.rank, 'Wheel truer');
  assert.equal(x.next.name, 'Inbox mechanic');
  assert.equal(x.next.need, 120);
  assert.ok(x.toNext > 0 && x.toNext < 1);
});

test('a progress file with the new Phase 2 fields still loads', () => {
  const p = { ...blank(), access: ['chat', 'studio'], settings: { quiet: true }, pause: { from: '2026-12-01', to: '2026-12-14' }, you: { name: 'Sam' } };
  assert.ok(parseProgress(JSON.stringify(p)));
  assert.equal(parseProgress('{"hello":1}'), null);
});

test('prompts fill your details and fall back to safe made-up ones', () => {
  const card = PROMPTS.find((p) => /\{email\}/.test(p.what + p.which + p.dont + p.show));
  assert.ok(card, 'at least one prompt uses {email}');
  const mine = promptText(card, { email: 'sam@example.com' });
  assert.match(mine, /sam@example\.com/);
  assert.doesNotMatch(mine, /\{\w+\}/);
  assert.match(promptText(card), /you@example\.com/);
  assert.match(mine, /^What: /);
  assert.match(mine, /\nShow me: /);
});
