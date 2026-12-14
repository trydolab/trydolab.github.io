import { test } from 'node:test';
import assert from 'node:assert/strict';
import { receipts } from '../../../src/scripts/progress.ts';

test('a Monday decision leads other earned evidence, and never appears for quiz-only work', () => {
  const p = { labs: { sample: { quiz: { passed: true } } }, sim: { compared: true } };
  assert.deepEqual(receipts(p, 10), ["Checked the helper's choices against mine", 'Passed a practice quiz']);
  const monday = { '2026-12-07': { score: 0, total: 3 } };
  assert.deepEqual(receipts({ ...p, monday }, 10), [
    'Checked a Monday Inbox before replying', "Checked the helper's choices against mine", 'Passed a practice quiz',
  ]);
});
