import test from 'node:test';
import assert from 'node:assert/strict';
import { isoWeek, weekIndex, mondayOf, scenarioIndex, weeklyRun, runLine, checkScenario } from '../../../src/lib/monday.mjs';
import { MONDAY } from '../../../src/data/monday.mjs';
import { CATEGORIES } from '../../../src/lib/triage-log.mjs';

const at = (s) => new Date(`${s}T12:00:00`);

test('isoWeek matches the ISO 8601 calendar, including year edges', () => {
  assert.equal(isoWeek(at('2026-01-01')).key, '2026-W01');
  assert.equal(isoWeek(at('2027-01-01')).key, '2026-W53');
  assert.equal(isoWeek(at('2024-12-30')).key, '2025-W01');
  assert.equal(isoWeek(at('2026-06-15')).key, '2026-W25');
  assert.equal(isoWeek(at('2026-06-21')).key, '2026-W25');
});

test('weekIndex changes on Monday and stays the same all week', () => {
  const mon = weekIndex(at('2026-06-15'));
  assert.equal(weekIndex(at('2026-06-21')), mon);
  assert.equal(weekIndex(at('2026-06-22')), mon + 1);
  assert.equal(weekIndex(at('2026-06-14')), mon - 1);
  assert.equal(mondayOf(mon), '2026-06-15');
});

test('scenarioIndex is the same for everyone in a week and covers every scenario in turn', () => {
  const n = MONDAY.length;
  const seen = new Set();
  for (let w = 0; w < n; w++) {
    const d = at('2026-06-15');
    d.setDate(d.getDate() + 7 * w);
    const i = scenarioIndex(d, n);
    const later = new Date(d);
    later.setDate(later.getDate() + 5);
    assert.equal(scenarioIndex(later, n), i, 'same week, same scenario');
    seen.add(i);
  }
  assert.equal(seen.size, n);
  assert.throws(() => scenarioIndex(new Date(), 0));
});

test('weeklyRun: one quiet week is a free rest, two end the run', () => {
  const now = 3000;
  assert.deepEqual([weeklyRun([], now).weeks, weeklyRun([], now).thisWeek], [0, false]);
  const steady = weeklyRun([now, now - 1, now - 2], now);
  assert.equal(steady.weeks, 3);
  assert.equal(steady.thisWeek, true);
  const rested = weeklyRun([now, now - 2, now - 3], now);
  assert.equal(rested.weeks, 3, 'one rest week keeps the run');
  assert.equal(rested.marks.find((m) => m.index === now - 1).mark, 'rest');
  const broken = weeklyRun([now, now - 3, now - 4], now);
  assert.equal(broken.weeks, 1, 'two quiet weeks end the run');
  const open = weeklyRun([now - 1, now - 2], now);
  assert.equal(open.weeks, 2, 'a quiet this-week never counts against you');
  assert.equal(open.marks.at(-1).mark, 'now');
  const restNow = weeklyRun([now - 2], now);
  assert.equal(restNow.restNow, true);
  assert.match(runLine(restNow), /Come back for another set whenever it suits you\./);
  assert.doesNotMatch(runLine(restNow), /free rest/);
  assert.equal(weeklyRun([now + 4], now).weeks, 0, 'future weeks are ignored');
  assert.equal(steady.marks.length, 8);
});

test('runLine never uses guilt words', () => {
  for (const r of [weeklyRun([], 10), weeklyRun([10], 10), weeklyRun([9], 10), weeklyRun([8], 10)]) {
    assert.doesNotMatch(runLine(r), /lose|lost|broke|miss|fail|don.t forget|hurry/i);
  }
});

test('every Monday scenario is valid fictional Bright Bikes mail', () => {
  assert.ok(MONDAY.length >= 8, 'at least 8 scenarios');
  assert.equal(new Set(MONDAY.map((s) => s.id)).size, MONDAY.length, 'ids are unique');
  for (const s of MONDAY) assert.deepEqual(checkScenario(s, { categories: CATEGORIES }), []);
  const rights = MONDAY.flatMap((s) => s.emails.map((e) => e.right));
  for (const r of [0, 1, 2]) assert.ok(rights.filter((x) => x === r).length >= 6, `answer ${r} is used often enough`);
});

test('checkScenario catches bad data', () => {
  const bad = { id: 'Bad Id', title: '', intro: 'x', lesson: 'x', emails: [{ from: 'A <a' + '@shop.co>', subject: 'Hi', body: 'short', choices: [], right: 5, why: '' }] };
  const found = checkScenario(bad, { categories: CATEGORIES }).join('\n');
  for (const word of ['id must', 'title is missing', 'exactly 3', 'example.com', '[Bright Bikes]', 'too short', '3 choices', 'right must', 'needs a why', 'category']) {
    assert.ok(found.includes(word), `expected a problem about ${word}`);
  }
});
