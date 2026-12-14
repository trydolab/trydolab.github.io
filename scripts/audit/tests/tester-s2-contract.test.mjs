// Separate tester (S2 contract): holes found by mutation tests on #64 that the critic did not list.
// Each test fails on the bad case before the fix.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { checkJourneyData, checkLabManifest, checkMission, findRetired, tryCheck } from '../checks.mjs';
import { labSchema } from '../../../src/lib/lab-schema.mjs';
import { JOURNEYS_DRAFT, completionSteps, journeyIndex } from '../../../src/lib/journey-index.mjs';
import { loadLabels } from '../../../src/lib/labels.mjs';
import { loadScenarios } from '../../../src/lib/scenarios.mjs';
import { buildScreenshotManifest } from '../../lib/manifest.mjs';
import { loadLabs } from '../../../src/lib/facilitators.mjs';

const terms = JSON.parse(readFileSync('scripts/audit/terms.json', 'utf8'));
const errors = (list) => list.filter((x) => x.level === 'error');
const sampleText = readFileSync('src/content/labs/sample-mission-v2.md', 'utf8');
const sample = () => parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(sampleText)[1]);

test('retired names: a name folded over two YAML lines is still caught', () => {
  const folded = 'why: >-\n  It is not Power Virtual\n  Agents. A quick check saves time.\n';
  assert.ok(findRetired(folded, 'src/content/labs/x.md', terms).some((x) => /power-virtual-agents/.test(x.message)));
  assert.ok(findRetired('Open Microsoft 365\n    Copilot Chat.', 'src/content/labs/x.md', terms).some((x) => /m365-copilot-chat/.test(x.message)));
  assert.deepEqual(findRetired('Open Copilot Chat. Build in Copilot Studio.', 'src/content/labs/x.md', terms), []);
});

test('retired names: a label text never shows one, even though its note may', () => {
  const label = (text, note) => new Map([['h', { id: 'h', text, surface: 'Copilot Studio', verified: true, seen_in: 'r1/new-agent', source: 'https://learn.microsoft.com/x', note }]]);
  assert.ok(errors(checkLabManifest(label('GitHub Copilot harness', 'Old name.'), new Set(), terms)).some((x) => x.rule === 'retired-name' && /label "h"/.test(x.message)));
  assert.deepEqual(errors(checkLabManifest(label('Microsoft Copilot harness', 'Formerly the GitHub Copilot harness.'), new Set(), terms)), []);
});

test('path data: a use, retrieval or Cowork path never needs the foundations in its own needs rows', () => {
  const needs = (solution) => ({ licence: 'needed', environment: 'not-needed', solution, publisher: 'not-needed', connection_reference: 'not-needed', environment_variable: 'not-needed', credits: 'optional' });
  const bad = journeyIndex({ tsModule: { JOURNEYS: [
    { id: 'retrieval-agent', stage: 'retrieve', needs: needs('needed'), steps: [] },
    { id: 'cowork-skills', stage: 'extension', needs: needs('optional'), steps: [] },
    { id: 'task-agent', stage: 'task', needs: needs('needed'), steps: [] },
  ] } });
  const found = errors(checkJourneyData(bad));
  assert.ok(found.some((x) => /retrieval-agent: a retrieve path must mark solution as not-needed/.test(x.message)));
  assert.ok(found.some((x) => /cowork-skills: a extension path must mark solution/.test(x.message)));
  assert.ok(!found.some((x) => x.message.startsWith('task-agent')));
});

test('dates: a blank capture date or last_verified is an error, not 1 January 1970', () => {
  const shot = sample();
  shot.exercises[0].steps[0].screenshot.captured = null;
  const r = labSchema.safeParse(shot);
  assert.ok(!r.success);
  assert.ok(r.error.issues.some((i) => i.path.join('.') === 'exercises.0.steps.0.screenshot.captured' && /real date/.test(i.message)));
  const lab = sample();
  lab.last_verified = null;
  assert.ok(!labSchema.safeParse(lab).success);
  assert.ok(labSchema.safeParse(sample()).success);
});

test('completion: a coming-soon step (status new) never counts, even when a lab file exists', () => {
  const labs = new Map([['built', { quiz: { questions: [{}, {}, {}] } }]]);
  const journey = { id: 'p', steps: [{ id: 'R0', slug: 'built', kind: 'setup', status: 'new' }, { id: 'R1', slug: 'built', kind: 'lab', status: 'existing' }] };
  assert.deepEqual(completionSteps(journey, labs).map((s) => s.id), ['R1']);
});

test('S7: naming the "Do I need a solution?" card is allowed; building around it is not', () => {
  const labels = loadLabels();
  const scenarios = new Map([...loadScenarios()].map(([id, s]) => [id, s.raw]));
  const ctx = { labels, scenarios, journeys: journeyIndex({ draft: readFileSync(JOURNEYS_DRAFT, 'utf8') }), slugs: ['sample-mission-v2'], today: new Date('2026-12-13') };
  const infra = (instruction) => {
    const d = sample();
    d.exercises[0].steps[1].instruction = instruction;
    return checkMission(labSchema.parse(d), 'src/content/labs/sample-mission-v2.md', ctx).filter((x) => x.rule === 'infrastructure');
  };
  assert.deepEqual(infra('Placeholder step. Write down three pages your team trusts.'), []);
  assert.deepEqual(infra('Read the "Do I need a solution?" card above this step.'), []);
  assert.deepEqual(infra('Find the card called Do I need a solution?'), []);
  assert.ok(infra('Read the "Do I need a solution?" card, then create a solution.').some((x) => /must not tell/.test(x.message)));
  assert.ok(infra('An Agent Builder agent lives in Microsoft Copilot, not in a solution.').some((x) => /must not mention/.test(x.message)));
});

test('sidecar: a file that is not valid JSON says so, not "Unrecognized key"', () => {
  const labels = loadLabels();
  const scenarios = new Map([...loadScenarios()].map(([id, s]) => [id, s.raw]));
  const ctx = { labels, scenarios, journeys: journeyIndex({ draft: readFileSync(JOURNEYS_DRAFT, 'utf8') }), slugs: ['sample-mission-v2'], today: new Date('2026-12-13') };
  const d = sample();
  Object.assign(d, { placeholder: false, sample: false });
  for (const e of d.exercises) for (const s of e.steps) {
    s.instruction = `${s.instruction} Look at (1).`;
    s.screenshot = { light: '/screenshots/sample-mission-v2/chat.light.webp', dark: '/screenshots/sample-mission-v2/chat.dark.webp', alt: 'Copilot Chat home. The chat box is outlined.', captured: '2026-12-10', caption: 'Look for the chat box.', highlight: [{ n: 1, box: { x: 10, y: 10, width: 80, height: 30 } }] };
  }
  const found = checkMission(labSchema.parse(d), 'src/content/labs/sample-mission-v2.md', { ...ctx, readSidecar: () => ({ invalid: true }) }).filter((x) => x.rule === 'capture');
  assert.ok(found.some((x) => /sidecar public\/screenshots\/sample-mission-v2\/chat\.json is not valid JSON/.test(x.message)));
  assert.ok(!found.some((x) => /Unrecognized key/.test(x.message)));
});

test('crash guard: a lab with no capture date or an unknown label gives a finding, not a stack trace', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tester-s2-'));
  const noDate = sample();
  delete noDate.exercises[0].steps[0].screenshot.captured;
  writeFileSync(join(dir, 'no-date.md'), `---\n${JSON.stringify({ ...noDate, sample: false })}\n---\n`);
  assert.throws(() => buildScreenshotManifest(dir));
  const manifest = tryCheck('screenshot-manifest', 'docs/screenshots.yml', () => buildScreenshotManifest(dir));
  assert.equal(manifest.value, undefined);
  assert.equal(manifest.findings.length, 1);
  assert.match(manifest.findings[0].message, /could not run \(Invalid time value\)\. Fix the lab errors above first\./);

  const dir2 = mkdtempSync(join(tmpdir(), 'tester-s2-'));
  const typo = sample();
  typo.exercises[0].steps[0].instruction = 'Open {{ui:copilot-chta}}.';
  writeFileSync(join(dir2, 'typo.md'), `---\n${JSON.stringify({ ...typo, sample: false })}\n---\n`);
  const kit = tryCheck('facilitator-kit', 'src/data/facilitators', () => loadLabs(dir2));
  assert.equal(kit.findings.length, 1);
  assert.match(kit.findings[0].message, /Unknown UI label id "copilot-chta"/);
  assert.deepEqual(tryCheck('x', 'y', () => 42), { value: 42, findings: [] });
});
