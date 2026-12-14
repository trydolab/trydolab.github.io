import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hasRecord, isRealValue } from '../../lib/gate-values.mjs';
import { INTERNAL_ONLY } from '../../lib/public-export.mjs';

test('gate values: placeholders never count as a real answer', () => {
  for (const v of ['', 'TBD', '**TBD**', '`TBD`', 'tbc', 'TO CONFIRM', 'To be confirmed', 'TO VERIFY', 'TO DO', 'todo',
    'none', 'N/A', 'n/a', 'pending', 'Pending review', 'unknown', 'later', 'not yet', 'XXX', '?', '-', '...', '…', '"TBD"']) {
    assert.equal(isRealValue(v), false, `"${v}" must not count`);
  }
  for (const v of ['OSS-2026-0142', 'Allowed, with icons cropped', 'No analytics', 'Clear. No conflicts found.', 'NVDA and VoiceOver passed']) {
    assert.equal(isRealValue(v), true, `"${v}" should count`);
  }
});

test('gate values: markdown and layout tricks do not slip past', () => {
  assert.equal(hasRecord('**Approval reference:** TBD', 'Approval reference'), false);
  assert.equal(hasRecord('Approval reference: **pending**', 'Approval reference'), false);
  assert.equal(hasRecord('Write it like this. Approval reference: OSS-1', 'Approval reference'), false);
  assert.equal(hasRecord('<!--\nApproval reference: OSS-1\n-->', 'Approval reference'), false);
  assert.equal(hasRecord('```\nApproval reference: OSS-1\n```', 'Approval reference'), false);
  assert.equal(hasRecord('Trademark check (TBD): Clear', 'Trademark check', { dated: true }), false);
  assert.equal(hasRecord('Trademark check (2026-13-45): Clear', 'Trademark check', { dated: true }), false);
  assert.equal(hasRecord('Trademark check: Clear', 'Trademark check', { dated: true }), false);
});

test('gate values: a real record on its own line counts', () => {
  assert.equal(hasRecord('# Approval\n\n**Approval reference:** OSS-2026-0142', 'Approval reference'), true);
  assert.equal(hasRecord('- Screenshot decision: Allowed, icons cropped', 'Screenshot decision'), true);
  assert.equal(hasRecord('Trademark check (2026-01-31): Clear', 'Trademark check', { dated: true }), true);
  assert.equal(hasRecord('Release pass (2026-02-01): NVDA and VoiceOver passed', 'Release pass', { dated: true }), true);
});

test('gate values: the files in the repository are still open today', { skip: INTERNAL_ONLY }, () => {
  const read = (p) => readFileSync(p, 'utf8');
  assert.equal(hasRecord(read('docs/release-approval.md'), 'Approval reference'), false);
  for (const label of ['Screenshot decision', 'Analytics decision']) assert.equal(hasRecord(read('docs/legal-notes.md'), label), false);
  assert.equal(hasRecord(read('docs/legal-notes.md'), 'Trademark check', { dated: true }), false);
  assert.equal(hasRecord(read('docs/a11y-log.md'), 'Release pass', { dated: true }), false);
});
