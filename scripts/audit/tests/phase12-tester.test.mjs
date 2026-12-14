import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseProgress, receipts, xp } from '../../../src/scripts/progress.ts';
import { APPROVER, MATCH_KEEP, TABLE_MOVE } from '../../../src/data/practices.mjs';
import { localDay } from '../../../src/lib/dates.ts';

const blank = { v: 1, labs: {}, days: [] };
const read = (practice) => parseProgress(JSON.stringify({ ...blank, practice }));
const id = 'sample-table';
const at = '2024-02-29';

test('old backups with or without a practice timestamp keep calendar days only', () => {
  assert.deepEqual(read(undefined), blank);
  const old = '2024-02-29T23:59:58.172Z';
  assert.equal(read({ [id]: old }).practice[id], localDay(new Date(old)));
  assert.deepEqual(read({ [id]: at }).practice, { [id]: at });
});

test('practice backups reject unknown names, impossible dates, and non-date answers', () => {
  for (const key of ['__proto__', 'constructor', 'level-300-measure-and-scale']) assert.equal(read({ [key]: at }), null);
  for (const bad of [false, null, [], {}, '', 'yes', '2023-02-29', '2026-02-30T00:00:00.000Z']) {
    assert.equal(read({ [id]: bad }), null);
  }
});

test('practice points buy one labelled receipt, not lab credit', () => {
  const p = read({ [id]: at });
  assert.deepEqual(receipts(p, 10), ['Caught a row in the wrong place (practice, no sign-in)']);
  assert.deepEqual(xp(p, 10, { 'level-100-ask-and-delegate': 4 }).parts,
    [{ what: 'Signed-out practices finished', points: 20 }]);
});

test('a sorted trick goes to a person; a kept date names the actual source', () => {
  assert.deepEqual(TABLE_MOVE.filter(c => c.right).map(c => c.id), ['top']);
  assert.match(MATCH_KEEP, /Friday 18 December\. Source: message 4/);
});

test('the accepted quote is an estimate and mentions when the final price is checked', () => {
  const quote = APPROVER.find(d => d.id === 'E-01').draft;
  assert.match(quote, /\$60 \(\$15 \+ \$20 \+ \$25\)/);
  assert.match(quote, /extra only if needed/i);
  assert.match(quote, /check the final price in the shop/i);
});
