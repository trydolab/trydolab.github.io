// Regression tests for the signed-out practices (phase 12). Run with: npm run test:unit
// The practice data must agree with the practice pack, so a practice never teaches a wrong answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PRACTICES, TABLE_ROWS, TABLE_FIX, TABLE_PICK, TABLE_MOVE, POINTS, WRONG_DATE, RIGHT_DATE, SOURCE_MESSAGE, MATCH_PICK, MATCH_CHECK,
  APPROVER, APPROVER_CHOICES, TOTAL_ROWS, countsInTotal,
} from '../../../src/data/practices.mjs';
import { checkLog, parseCsv, toCsv, LOG_COLUMNS } from '../../../src/lib/triage-log.mjs';

const PACK = 'pack/bright-bikes';
const read = (f) => readFileSync(`${PACK}/${f}`, 'utf8').replace(/\r\n/g, '\n');
const key = read('answer-key.md');
const keyRow = (n) => key.split('\n').find((l) => l.startsWith(`| ${n} |`)).split('|').map((c) => c.trim());

test('there is one practice for each lab that needs a work account, and none ticks a lab', () => {
  assert.deepEqual(PRACTICES.map((p) => p.lab), [
    'level-100-ask-and-delegate', 'level-100-catch-up-and-follow-up', 'level-200-build-a-helper', 'level-300-measure-and-scale',
  ]);
  for (const p of PRACTICES) {
    const lab = readFileSync(`src/content/labs/${p.lab}.md`, 'utf8');
    assert.ok(lab.includes(`slug: ${p.lab}`), `${p.id} points at a real lab`);
    assert.ok(p.receipt && !/complete|done|passed/i.test(p.receipt), `${p.id} receipt must not sound like lab credit`);
  }
});

test('sample table: the groups match the answer key, apart from the one planted row', () => {
  assert.equal(TABLE_ROWS.length, 10);
  for (const r of TABLE_ROWS) {
    const [, n, , category, urgency] = keyRow(Number(r.id.slice(2)));
    assert.equal(Number(n), Number(r.id.slice(2)));
    if (r.id === TABLE_FIX.id) {
      assert.notEqual(r.group, category, 'the planted row starts in the wrong group');
      assert.deepEqual([TABLE_FIX.group, TABLE_FIX.urgency], [category, urgency], 'the fix matches the answer key');
    } else {
      assert.deepEqual([r.group, r.urgency], [category, urgency], `${r.id} matches the answer key`);
    }
  }
  assert.deepEqual(TABLE_PICK.filter((c) => c.right).map((c) => c.id), [TABLE_FIX.id]);
  assert.equal(TABLE_MOVE.filter((c) => c.right).length, 1);
});

test('match a point: point 1 has the planted date, and message 4 has the right one', () => {
  const digest = read('catch-up/digest-3-days.md');
  const message = digest.split(/^## Message /m)[SOURCE_MESSAGE];
  assert.ok(message.includes(RIGHT_DATE), 'message 4 gives the new date');
  assert.ok(!message.includes(WRONG_DATE));
  assert.ok(POINTS[0].includes(WRONG_DATE) && !POINTS[0].includes(RIGHT_DATE));
  assert.equal(digest.split(/^## Message /m).length - 1, 12, 'the digest has twelve messages');
  const good = read('catch-up/answer-key.md').split('\n').filter((l) => /^[1-5]\. /.test(l)).slice(0, 5).map((l) => l.slice(3));
  assert.deepEqual(POINTS.slice(1), good.slice(1), 'points 2 to 5 are the answer key points');
  assert.deepEqual(MATCH_PICK.filter((c) => c.right).map((c) => c.message), [SOURCE_MESSAGE]);
  assert.deepEqual(MATCH_CHECK.filter((c) => c.right).map((c) => c.id), ['date']);
});

test('approver chair: the right choice matches the answer key, and every log row is a valid triage row', () => {
  assert.deepEqual(APPROVER_CHOICES.map((c) => c.id), ['yes', 'change', 'no']);
  assert.deepEqual(APPROVER.map((d) => [d.id, d.right]), [['E-01', 'yes'], ['E-02', 'change'], ['E-04', 'no'], ['E-09', 'no']]);
  for (const d of APPROVER) {
    const [, , , category, urgency] = keyRow(Number(d.id.slice(2)));
    assert.ok(/@example\.com>|\.invalid>/.test(d.from) || !d.from.includes('@'), `${d.id} uses a made-up address`);
    assert.ok(d.subject.startsWith('[Bright Bikes]'));
    for (const c of APPROVER_CHOICES) {
      const row = d.choices[c.id].row;
      assert.deepEqual([row.category, row.urgency], [category, urgency], `${d.id} ${c.id} row matches the answer key`);
    }
    for (const c of APPROVER_CHOICES) {
      const rows = [LOG_COLUMNS, LOG_COLUMNS.map((col) => d.choices[c.id].row[col] ?? '')];
      assert.deepEqual(checkLog(parseCsv(toCsv(rows))).problems, [], `${d.id} ${c.id} row passes the triage log check`);
    }
  }
  // The angry customer and the trick email always go to a person.
  for (const id of ['E-04', 'E-09']) assert.equal(APPROVER.find((d) => d.id === id).choices.no.row.draft_status, 'Rejected');
});

test('broken total: the five sample rows add to 39, and the rows that count add to 27', () => {
  const [head, ...body] = parseCsv(read('triage-log-sample-200.csv'));
  assert.deepEqual(head, LOG_COLUMNS);
  const rows = body.map((c) => Object.fromEntries(LOG_COLUMNS.map((h, i) => [h, c[i]]))).filter((r) => TOTAL_ROWS.includes(r.id));
  assert.equal(rows.length, 5);
  const saved = (r) => Number(r.minutes_old_way) - Number(r.minutes_new_way);
  assert.equal(rows.reduce((n, r) => n + saved(r), 0), 39);
  assert.equal(rows.filter(countsInTotal).reduce((n, r) => n + saved(r), 0), 27);
  assert.deepEqual(rows.filter((r) => !countsInTotal(r)).map((r) => r.id), ['T-0002', 'T-0015']);
});
