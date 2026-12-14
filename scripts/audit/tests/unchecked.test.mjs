import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calmText, calmUnchecked } from '../../../src/lib/unchecked.mjs';

// Parity critic top-10 item 7: learners never see "TO VERIFY". The marker stays in source for the audit.

test('unchecked: every marker reads as calm words, with a capital only at the start of a sentence', () => {
  assert.equal(calmText('Its exact name is TO VERIFY.'), 'Its exact name is not yet checked in our demo.');
  assert.equal(calmText('Both are TO VERIFY.'), 'Both are not yet checked in our demo.');
  assert.equal(calmText('Pick your own account. TO VERIFY on screen.'), 'Pick your own account. Not yet checked on screen in our demo.');
  assert.equal(calmText('The right to make an agent. TO VERIFY with your admin.'), 'The right to make an agent. Check this with your admin.');
  assert.equal(calmText('Allow Approvals. TO VERIFY on your tenant.'), 'Allow Approvals. Check this on your tenant.');
  assert.equal(calmText('Removing it removes its parts. TO VERIFY what else goes.'), 'Removing it removes its parts. Check what else goes.');
  assert.equal(calmText('No prefix shown here (TO VERIFY)'), 'No prefix shown here (not yet checked in our demo)');
  assert.equal(calmText('TO VERIFY:'), 'Not yet checked in our demo:');
});

test('unchecked: a page gets the badge in its text, plain words in attributes, and scripts are left alone', () => {
  const html = '<p title="Where is TO VERIFY">Where is TO VERIFY. <strong>TO VERIFY:</strong> the route.</p><script>const s = "TO VERIFY";</script>';
  const out = calmUnchecked(html);
  assert.equal(out, '<p title="Where is not yet checked in our demo">Where is <span class="bb-unchecked" data-unchecked>not yet checked in our demo</span>. <strong><span class="bb-unchecked" data-unchecked>Not yet checked in our demo:</span></strong> the route.</p><script>const s = "TO VERIFY";</script>');
  assert.equal(calmUnchecked('<p>Nothing to change.</p>'), '<p>Nothing to change.</p>');
});
