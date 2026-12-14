import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readProgressFile } from '../../../src/scripts/progress.ts';
import { MONDAY } from '../../../src/data/monday.mjs';
import { pickCall } from '../../../src/lib/monday.mjs';
import { readFileSync } from 'node:fs';

const blank = { v: 1, labs: {}, days: [] };
const read = (obj) => readProgressFile(JSON.stringify(obj));

test('recover optional notes without accepting other invalid progress', () => {
  const practice = { 'broken-total:corrected': '2020-03-10', 'approver-chair': '2020-03-12' };
  const mixed = { ...practice, 'sample-table:corrected': '2099-12-01', 'not-an-id:corrected': true, '__proto__:corrected': '2020-03-11', 'match-a-point:corrected': '2026-02-30' };
  assert.deepEqual(read({ ...blank, practice: mixed }), { progress: { ...blank, practice }, skipped: 4 });
  assert.equal(read({ ...blank, practice: { ...mixed, 'not-an-id': true } }), null);
  assert.equal(read({ ...blank, labs: [], practice: mixed }), null);
  assert.deepEqual(read(blank), { progress: blank, skipped: 0 });
});

test('every subset of right choices features a real decision and its own reason', () => {
  for (const set of MONDAY) {
    for (let mask = 0; mask < 2 ** set.emails.length; mask++) {
      const rights = set.emails.map((_, i) => i).filter(i => mask & (1 << i));
      const mails = rights.map(i => set.emails[i]);
      const mail = mails.find(m => ['Escalate', 'Safety', 'Finance check'].includes(m.category)) ?? mails[0];
      assert.deepEqual(pickCall(set, rights), mail
        ? { label: 'One call I made', decision: mail.choices[mail.right], why: mail.why }
        : { label: 'One rule I practised', decision: set.lesson, why: '' }, `${set.id}: ${mask}`);
    }
  }
});

test('shareable shop advice checks unlisted prices and keeps credentials private', () => {
  const prices = readFileSync(new URL('../../../pack/bright-bikes/price-list.md', import.meta.url), 'utf8');
  const quiet = MONDAY.find(s => s.id === 'the-quiet-monday').emails;
  assert.doesNotMatch(prices, /bell/i);
  assert.match(pickCall({ emails: quiet }, [0]).decision, /check whether/i);
  assert.match(prices, /\| Gear tune \| \$25 \|/);
  assert.match(prices, /\| Chain \| \$14.00 \|/);
  assert.match(MONDAY.find(s => s.id === 'the-odd-invoice').emails[0].question, /14 per chain/);
  assert.match(quiet[2].body, /gear tune costs 10.*25 for labour/);
  const secret = MONDAY.find(s => s.id === 'the-secret-in-the-mail');
  assert.match(pickCall(secret, [2]).why, /Do not share a password/);
});
