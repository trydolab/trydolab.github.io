import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { checkFacilitatorKit } from '../facilitators.mjs';
import { PACK_DIR } from '../../lib/pack.mjs';
import {
  LENGTHS, PACK_COPIES, allGuides, kitFiles, kitText, loadLabs, manager15, pilot, runSheet, renderDeck, guideDeck,
} from '../../../src/lib/facilitators.mjs';

const labs = loadLabs();
const realKit = () => ({
  guides: allGuides(labs), labs, manager15, pilot, lengths: LENGTHS,
  text: kitText(), files: kitFiles(labs), packCopies: PACK_COPIES,
  packExists: (n) => existsSync(join(PACK_DIR, n)),
});
const errors = (kit) => checkFacilitatorKit(kit).filter((f) => f.level === 'error');

test('the real facilitator kit passes the audit', () => {
  assert.deepEqual(errors(realKit()), []);
});

const AUTONOMOUS_GUIDE_IDS = ['autonomous-setup-import', 'autonomous-guardrails', 'autonomous-trigger', 'autonomous-stop-and-rollback', 'foundations-pipelines', 'foundations-solution-health', 'foundations-managed-unmanaged'];

test('every lab has a guide and no sample lab gets one', () => {
  const guides = allGuides(labs);
  assert.deepEqual(guides.map((g) => g.slug).sort(), labs.map((l) => l.slug).sort());
  // The autonomous path adds one guide per page (S7), after the Cowork guides and before the task guides.
  assert.deepEqual(guides.map((g) => g.id), ['level-50', 'level-100', 'level-100-catch-up', 'level-100-skills', 'level-200', 'level-300', 'retrieval-check', 'retrieval-build', 'retrieval-test', 'retrieval-files', 'retrieval-instructions', 'retrieval-share', 'retrieval-decide', 'foundations-map', 'foundations-environments', 'foundations-export-import', 'cowork-check', 'cowork-plugins-share', 'cowork-projects', 'cowork-safe-delegation', ...AUTONOMOUS_GUIDE_IDS, 'task-setup', 'task-publisher', 'task-solution', 'task-agent', 'task-knowledge', 'task-tool', 'task-references', 'task-variables', 'task-approval', 'task-credits', 'task-share', 'task-policies', 'task-skill', 'task-connect']);
});

test('a lab with no guide and a shared guide id are caught', () => {
  const kit = realKit();
  kit.guides = kit.guides.map((g) => (g.slug === 'level-100-catch-up-and-follow-up' ? { ...g, id: 'level-100', slug: 'other' } : g));
  const messages = errors(kit).map((e) => e.message);
  assert.ok(messages.includes('level-100-catch-up-and-follow-up has no facilitator guide'));
  assert.ok(messages.includes('two guides share the id level-100'));
});

test('a run sheet that does not add up is caught', () => {
  const kit = realKit();
  const g = structuredClone(kit.guides[0]);
  g.runSheet[0].minutes[60] += 5;
  kit.guides = [g, ...kit.guides.slice(1)];
  assert.ok(errors(kit).some((e) => /60-minute run sheet adds up to 65/.test(e.message)));
});

test('a real-looking invitation address is caught', () => {
  const kit = realKit();
  kit.pilot = { ...pilot, invitation: { ...pilot.invitation, to: 'someone@contoso.com' } };
  assert.ok(errors(kit).some((e) => e.rule === 'banned-content'));
});

test('a Manager 15 agenda that runs long is caught', () => {
  const kit = realKit();
  const agenda = manager15.agenda.map((a) => ({ ...a }));
  agenda.at(-1).minutes += 3;
  kit.manager15 = { ...manager15, agenda };
  assert.ok(errors(kit).some((e) => /adds up to 18 minutes/.test(e.message)));
});

test('a missing pack file is caught', () => {
  const kit = realKit();
  kit.packExists = (n) => n !== 'answer-key.md';
  assert.ok(errors(kit).some((e) => /answer-key\.md is missing/.test(e.message)));
});

test('run sheets start each block where the last one ended', () => {
  for (const g of allGuides(labs)) {
    for (const len of LENGTHS) {
      const rs = runSheet(g, len);
      assert.equal(rs.total, len);
      let t = 0;
      for (const b of rs.blocks) {
        assert.equal(b.start, t);
        t += b.length;
      }
    }
  }
});

test('kit file names are unique', () => {
  const names = kitFiles(labs).map((f) => f.file);
  assert.equal(new Set(names).size, names.length);
});

test('deck HTML escapes text and keeps speaker notes', () => {
  const html = renderDeck(guideDeck(allGuides(labs)[0]));
  assert.match(html, /slide-notes/);
  assert.doesNotMatch(html, /<script/i);
});
