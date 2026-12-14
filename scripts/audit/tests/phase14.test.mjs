import { test } from 'node:test';
import assert from 'node:assert/strict';
import { correctedKey, parseProgress, receipts, xp } from '../../../src/scripts/progress.ts';
import { PRACTICES } from '../../../src/data/practices.mjs';
import { MONDAY } from '../../../src/data/monday.mjs';
import { pickCall } from '../../../src/lib/monday.mjs';
import { localDay } from '../../../src/lib/dates.ts';

// Phase 14: a careful correction is its own note, never first-pass credit. The Monday card leads with a reason.
const blank = { v: 1, labs: {}, days: [] };
const read = (practice) => parseProgress(JSON.stringify({ ...blank, practice }));
const at = '2026-12-07';

test('a corrected note earns no points and no first-pass receipt', () => {
  for (const p of PRACTICES) {
    const progress = read({ [correctedKey(p.id)]: at });
    assert.ok(progress, p.id);
    assert.deepEqual(receipts(progress, 10), [`Corrected on review: ${p.corrected} (practice, no points)`]);
    assert.deepEqual(xp(progress, 10, {}).parts, []);
    assert.equal(xp(progress, 10, {}).total, 0);
    assert.deepEqual(progress.labs, {});
  }
});

test('a first pass and a correction for the same practice stay two separate lines', () => {
  const id = 'match-a-point';
  const progress = read({ [id]: at, [correctedKey(id)]: at });
  const lines = receipts(progress, 10);
  assert.equal(lines.filter((l) => l.startsWith('Corrected on review:')).length, 1);
  assert.equal(lines.filter((l) => l.endsWith('(practice, no sign-in)')).length, 1);
  // Points come from the first pass only. The correction adds nothing.
  assert.deepEqual(xp(progress, 10, {}).parts, [{ what: 'Signed-out practices finished', points: 20 }]);
});

test('corrected notes keep only a date, and bad backups are refused', () => {
  for (const key of ['foo:corrected', ':corrected', 'match-a-point:corrected:corrected', '__proto__:corrected', 'match-a-point:Corrected', 'match-a-point:fixed']) {
    assert.equal(read({ [key]: at }), null, key);
  }
  for (const bad of [true, 'yes', 'I read message 4', '2026-02-30', '', null, {}, []]) {
    assert.equal(read({ [correctedKey('match-a-point')]: bad }), null, String(bad));
  }
});

test('old backups still load, and an old timestamp on a corrected note becomes a day', () => {
  assert.deepEqual(read(undefined), blank);
  assert.deepEqual(read({ 'broken-total': at }).practice, { 'broken-total': at });
  const old = '2026-12-07T09:30:00.000Z';
  assert.equal(read({ [correctedKey('broken-total')]: old }).practice[correctedKey('broken-total')], localDay(new Date(old)));
});

test('every practice names what a correction looks like, in plain words', () => {
  for (const p of PRACTICES) {
    assert.equal(typeof p.corrected, 'string', p.id);
    assert.ok(p.corrected.length > 10 && p.corrected.split(' ').length <= 14, p.id);
    assert.doesNotMatch(p.corrected, /point|score|receipt/i, p.id);
  }
});

test('the Monday card leads with a call the learner really got right', () => {
  for (const set of MONDAY) {
    // Nothing right: the card names the rule instead, and never claims a call.
    assert.deepEqual(pickCall(set, []), { label: 'One rule I practised', decision: set.lesson, why: '' });
    for (let i = 0; i < set.emails.length; i++) {
      const call = pickCall(set, [i]);
      const mail = set.emails[i];
      assert.deepEqual(call, { label: 'One call I made', decision: mail.choices[mail.right], why: mail.why });
    }
    // With several right, a safety, money or escalation call leads.
    const all = set.emails.map((_, i) => i);
    const weighty = set.emails.find((m) => ['Safety', 'Finance check', 'Escalate'].includes(m.category));
    if (weighty) assert.equal(pickCall(set, all).decision, weighty.choices[weighty.right]);
  }
  // An index that is not in the set is ignored, not invented.
  assert.equal(pickCall(MONDAY[0], [99]).label, 'One rule I practised');
});
