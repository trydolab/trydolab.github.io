// Contract v2 (site-ia.md E6, E12): optional mission fields and the audit rules that guard them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { checkJourneyData, checkJourneyLinks, checkLab, checkMission, checkScenarios, findInfraInstructions } from '../checks.mjs';
import { labSchema, INFRA_ROWS, NO_INFRA_ROWS } from '../../../src/lib/lab-schema.mjs';
import { loadLabels } from '../../../src/lib/labels.mjs';
import { JOURNEYS_DRAFT, JOURNEYS_TS, completionSteps, journeyIndex, journeysFromDraft, journeysFromTsText, loadJourneyIndex } from '../../../src/lib/journey-index.mjs';
import { loadScenarios } from '../../../src/lib/scenarios.mjs';

const FILE = 'src/content/labs/sample-placeholder.md';
const sampleText = readFileSync(FILE, 'utf8');
const sample = () => parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(sampleText)[1]);
const labels = loadLabels();
const DRAFT_IDS = ['use-copilot', 'retrieval-agent', 'cowork-skills', 'task-agent', 'autonomous-agent', 'architect-tour'];
const journeys = journeyIndex({ draft: readFileSync(JOURNEYS_DRAFT, 'utf8') });
const scenarios = new Map([['help-desk-web', { id: 'help-desk-web' }]]);
const ctx = { slugs: ['sample-placeholder'], today: new Date('2026-12-13'), release: false, labels, journeys, scenarios };
const errors = (list) => list.filter((x) => x.level === 'error');
const rules = (list) => errors(list).map((x) => x.rule);
const notNeeded = Object.fromEntries(INFRA_ROWS.map((r) => [r, 'not-needed']));

/** A well-formed retrieval page: Agent Builder, no Power Platform foundations. */
function retrievalLab() {
  const d = sample();
  Object.assign(d, {
    journeys: ['retrieval-agent'],
    stage: 'retrieve',
    harness: 'none',
    access: 'Copilot Chat is enough',
    licence_name: 'Copilot Chat with a work or school account. No add-on licence.',
    // Its own story: Bright Bikes fits only inbox triage (fix 8).
    scenario: 'The help desk team picks three trusted pages.',
    infrastructure: { ...notNeeded, licence: 'needed', credits: 'optional' },
    why: 'A helper that answers from chosen sources saves the team time. You do not need to create a solution.',
    model: { plain: 'It reads what you gave it and answers.', architect: 'Read-only grounding over chosen sources. No actions.' },
    traps: [{ trap: 'Setting up an environment for a retrieval agent.', breaks: 'You build the wrong kind of agent in the wrong place.', fix: 'Build it in Agent Builder. It lives in Microsoft Copilot.' }],
    keep: 'Your access verdict.',
    scenario_id: 'help-desk-web',
  });
  // A wrong quiz option may name the mistake on purpose. It is not an instruction.
  d.quiz.questions[0].options[0].text = 'Create a solution first';
  // The sample's inbox words stay off a retrieval page: it never names Bright Bikes, in any field.
  return JSON.parse(JSON.stringify(d).replace(/Bright Bikes/g, 'the help desk'));
}
const mission = (d) => checkMission(labSchema.parse(d), FILE, ctx);

/* ---------- old labs and the schema ---------- */

test('v2: every lab written before v2 has no mission findings', () => {
  // level-50-see-it moved to contract v2 (pilot U1); pilot-u0-u1.test.mjs checks it against the real cards.
  // The skills lab moved onto v2 in S8 (the Cowork path), and Level 200 and Level 300 in S7 (A0b and A3 rewrites).
  // U2 and U3 (both Level 100 inbox labs) moved onto v2 too; pilot-u2-u3.test.mjs checks them.
  for (const name of ['sample-placeholder']) {
    const raw = readFileSync(`src/content/labs/${name}.md`, 'utf8');
    const d = labSchema.parse(parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)[1]));
    assert.deepEqual(checkMission(d, name, ctx), [], name);
  }
});

test('v2: a good retrieval page passes the whole contract', () => {
  assert.deepEqual(errors(checkLab(retrievalLab(), FILE, ctx)), []);
});

test('v2 schema: track may go only when a scenario_id replaces it', () => {
  const d = sample();
  delete d.track;
  assert.ok(errors(checkLab(d, FILE, ctx)).some((x) => x.rule === 'front-matter' && /scenario_id/.test(x.message)));
  d.scenario_id = 'help-desk-web';
  assert.deepEqual(errors(checkLab(d, FILE, ctx)), []);
});

test('v2 schema: infrastructure needs all seven rows and only the three values', () => {
  const d = retrievalLab();
  delete d.infrastructure.credits;
  assert.ok(rules(checkLab(d, FILE, ctx)).includes('front-matter'));
  const e = retrievalLab();
  e.infrastructure.licence = 'maybe';
  assert.ok(rules(checkLab(e, FILE, ctx)).includes('front-matter'));
});

test('v2 schema: a highlight needs a selector or a box, and stage and harness are closed lists', () => {
  const d = retrievalLab();
  d.exercises[0].steps[0].screenshot.highlight = [{ n: 1 }];
  assert.ok(errors(checkLab(d, FILE, ctx)).some((x) => /selector.*box/.test(x.message)));
  assert.ok(rules(checkLab({ ...retrievalLab(), stage: 'retrieval' }, FILE, ctx)).includes('front-matter'));
  assert.ok(rules(checkLab({ ...retrievalLab(), harness: 'github-copilot' }, FILE, ctx)).includes('front-matter'));
});

/* ---------- the infrastructure rule (the owner's architecture rule) ---------- */

test('infrastructure: a deliberately bad retrieval lab fails on every count', () => {
  const bad = retrievalLab();
  bad.infrastructure = { ...bad.infrastructure, environment: 'needed', solution: 'optional', publisher: 'needed', connection_reference: 'needed', environment_variable: 'optional' };
  bad.exercises[0].steps[0].instruction = 'Create a solution in Power Apps. Then add a connection reference.';
  bad.exercises[0].steps[1].instruction = 'Select {{ui:pp-new-solution}}.';
  bad.ui_labels = ['copilot-chat', 'pp-new-solution'];
  const found = errors(mission(bad)).filter((x) => x.rule === 'infrastructure');
  for (const row of NO_INFRA_ROWS) assert.ok(found.some((x) => x.message.includes(`mark ${row.replace(/_/g, ' ')} as not-needed`)), row);
  assert.ok(found.some((x) => /Create a solution in Power Apps/.test(x.message)));
  assert.ok(found.some((x) => /New solution/.test(x.message) && /must not tell/.test(x.message)));
  assert.ok(found.some((x) => /uses the label "pp-new-solution"/.test(x.message)));
});

test('infrastructure: retrieval and extension pages must list the rows', () => {
  for (const stage of ['retrieve', 'extension']) {
    const d = retrievalLab();
    d.stage = stage;
    delete d.infrastructure;
    assert.ok(errors(mission(d)).some((x) => x.rule === 'infrastructure' && /seven infrastructure rows/.test(x.message)), stage);
  }
});

test('infrastructure: an extension (Cowork) page that tells you to set up an environment fails', () => {
  const d = retrievalLab();
  Object.assign(d, { stage: 'extension', journeys: ['cowork-skills'] });
  d.finish.takeaways = ['Next, set up a sandbox environment for your skill.'];
  assert.ok(errors(mission(d)).some((x) => x.rule === 'infrastructure' && /sandbox environment/.test(x.message)));
});

test('infrastructure: task, autonomous and foundations pages may need the foundations', () => {
  for (const stage of ['task', 'autonomous', 'foundations']) {
    const d = retrievalLab();
    Object.assign(d, { stage, harness: 'microsoft-copilot', journeys: ['task-agent'], infrastructure: Object.fromEntries(INFRA_ROWS.map((r) => [r, 'needed'])) });
    d.exercises[0].steps[0].instruction = 'Create a solution with your own publisher.';
    assert.deepEqual(rules(mission(d)).filter((r) => r === 'infrastructure'), [], stage);
  }
});

test('infrastructure: instruction finder keeps negations, mistakes and other nouns out', () => {
  assert.deepEqual(findInfraInstructions('Create a solution first.'), ['Create a solution first.']);
  assert.equal(findInfraInstructions('First, make your own publisher and prefix.').length, 1);
  assert.equal(findInfraInstructions('In this step you build a Dataverse environment.').length, 1);
  assert.equal(findInfraInstructions('Select New environment variable.').length, 1);
  assert.equal(findInfraInstructions('Add a connection reference for Outlook.').length, 1);
  assert.equal(findInfraInstructions('Create a solution, do not skip it.').length, 1);
  assert.deepEqual(findInfraInstructions('You do not need to create a solution.'), []);
  assert.deepEqual(findInfraInstructions('Never set up an environment for a retrieval agent.'), []);
  assert.deepEqual(findInfraInstructions('Create a new agent. Add a website as knowledge.'), []);
  assert.deepEqual(findInfraInstructions('An Agent Builder agent lives in Microsoft Copilot, not in a solution.'), []);
});

/* ---------- journeys ---------- */

test('journeys: ids must be real path ids', () => {
  const d = retrievalLab();
  d.journeys = ['retrieval-agent', 'retrieval-path'];
  const found = errors(mission(d)).filter((x) => x.rule === 'journeys');
  assert.equal(found.length, 1);
  assert.match(found[0].message, /"retrieval-path" is not a path id in docs\/design\/journeys-draft\.md/);
  d.journeys = ['retrieval-agent', 'retrieval-agent'];
  assert.ok(errors(mission(d)).some((x) => x.rule === 'journeys' && /twice/.test(x.message)));
});

test('journeys: with no journeys source, a page that lists paths fails', () => {
  const d = labSchema.parse(retrievalLab());
  assert.ok(errors(checkMission(d, FILE, { ...ctx, journeys: journeyIndex({}) })).some((x) => x.rule === 'journeys'));
});

test('journeys: the draft gives the six stable ids, and group ids are not paths', () => {
  const ids = journeysFromDraft(readFileSync(JOURNEYS_DRAFT, 'utf8')).map((j) => j.id);
  assert.deepEqual(ids, DRAFT_IDS);
  assert.ok(!journeys.journeys.has('microsoft-365'));
});

test('journeys: src/data/journeys.ts wins over the draft, imported or read as text', async () => {
  const tsText = `import type { Journey } from './types';
export const GROUPS = [{ id: 'microsoft-365', heading: 'In Microsoft Copilot' }];
export const JOURNEYS: Journey[] = [
  { id: 'use-copilot', title: 'Use Copilot every day', stage: 'use', needs: { licence: 'optional' }, steps: [{ id: 'U0', page: '/try-one/' }] },
  { id: 'task-agent', title: 'Build a task agent', steps: [] },
];`;
  const fromText = journeyIndex({ tsText, draft: 'ignored' });
  assert.equal(fromText.source, JOURNEYS_TS);
  assert.deepEqual([...fromText.journeys.keys()], ['use-copilot', 'task-agent']);
  assert.deepEqual(journeysFromTsText(tsText).map((j) => j.title), ['Use Copilot every day', 'Build a task agent']);

  const fromModule = journeyIndex({ tsModule: { default: { journeys: [{ id: 'cowork-skills', title: 'Extend Cowork', steps: [] }] } } });
  assert.deepEqual([...fromModule.journeys.keys()], ['cowork-skills']);

  // A real file on disk: Node strips the types and imports it.
  const root = mkdtempSync(join(tmpdir(), 'journeys-'));
  mkdirSync(join(root, 'src', 'data'), { recursive: true });
  writeFileSync(join(root, JOURNEYS_TS), tsText);
  const loaded = await loadJourneyIndex(root);
  assert.equal(loaded.source, JOURNEYS_TS);
  assert.deepEqual([...loaded.journeys.keys()], ['use-copilot', 'task-agent']);
});

test('journeys: the repository source today is journeys.ts if present, else the draft', async () => {
  const idx = await loadJourneyIndex();
  if (existsSync(JOURNEYS_TS)) assert.equal(idx.source, JOURNEYS_TS);
  else {
    assert.equal(idx.source, JOURNEYS_DRAFT);
    assert.deepEqual([...idx.journeys.keys()], DRAFT_IDS);
  }
  assert.ok(idx.journeys.size > 0);
});

/* ---------- harness ---------- */

test('harness: named on task and autonomous pages, and "none" where no harness exists', () => {
  const task = retrievalLab();
  Object.assign(task, { stage: 'task', journeys: ['task-agent'], infrastructure: Object.fromEntries(INFRA_ROWS.map((r) => [r, 'needed'])) });
  delete task.harness;
  assert.ok(errors(mission(task)).some((x) => x.rule === 'harness' && /needs a harness/.test(x.message)));
  task.harness = 'none';
  assert.ok(errors(mission(task)).some((x) => x.rule === 'harness' && /cannot be "none"/.test(x.message)));
  task.harness = 'standard';
  assert.deepEqual(rules(mission(task)).filter((r) => r === 'harness'), []);
  const auto = { ...task, stage: 'autonomous' };
  delete auto.harness;
  assert.ok(rules(mission(auto)).includes('harness'));
  const retrieve = retrievalLab();
  retrieve.harness = 'microsoft-copilot';
  assert.ok(errors(mission(retrieve)).some((x) => x.rule === 'harness' && /harness: none/.test(x.message)));
});

test('harness: "any" is only for a foundation step; a task or autonomous page names its harness', () => {
  const task = retrievalLab();
  Object.assign(task, { stage: 'task', journeys: ['task-agent'], harness: 'any', infrastructure: Object.fromEntries(INFRA_ROWS.map((r) => [r, 'needed'])) });
  assert.ok(errors(mission(task)).some((x) => x.rule === 'harness' && /only for a foundation step/.test(x.message)));
  const foundation = { ...task, stage: 'foundations', journeys: ['architect-tour'] };
  assert.deepEqual(errors(mission(foundation)).filter((x) => x.rule === 'harness'), []);
});

/* ---------- screenshots: highlight markers and captions ---------- */

test('highlight: numbered boxes match "(n)" in the step text', () => {
  const ok = retrievalLab();
  ok.exercises[0].steps[0].instruction = 'Open the file (1). Then pick the text (2).';
  ok.exercises[0].steps[0].screenshot.highlight = [{ n: 1, selector: '#file' }, { n: 2, box: { x: 10, y: 20, width: 100, height: 30 } }];
  assert.deepEqual(rules(mission(ok)).filter((r) => r === 'highlight'), []);

  const noText = retrievalLab();
  noText.exercises[0].steps[0].screenshot.highlight = [{ n: 1, selector: '#file' }];
  assert.ok(errors(mission(noText)).some((x) => x.rule === 'highlight' && /no "\(1\)"/.test(x.message)));

  const noBox = retrievalLab();
  noBox.exercises[0].steps[0].instruction = 'Open the file (1) and the folder (2).';
  noBox.exercises[0].steps[0].screenshot.highlight = [{ n: 1, selector: '#file' }];
  assert.ok(errors(mission(noBox)).some((x) => x.rule === 'highlight' && /no marker 2/.test(x.message)));

  const markersNoPicture = retrievalLab();
  markersNoPicture.exercises[0].steps[1].instruction = 'Copy the text (1).';
  assert.ok(errors(mission(markersNoPicture)).some((x) => x.rule === 'highlight' && /no marker 1/.test(x.message)));

  const gap = retrievalLab();
  gap.exercises[0].steps[0].instruction = 'Open (1) and (3).';
  gap.exercises[0].steps[0].screenshot.highlight = [{ n: 1, selector: '#a' }, { n: 3, selector: '#c' }];
  assert.ok(errors(mission(gap)).some((x) => /no gaps/.test(x.message)));

  const twice = retrievalLab();
  twice.exercises[0].steps[0].instruction = 'Open (1).';
  twice.exercises[0].steps[0].screenshot.highlight = [{ n: 1, selector: '#a' }, { n: 1, selector: '#b' }];
  assert.ok(errors(mission(twice)).some((x) => /used twice/.test(x.message)));
});

test('caption: 12 words or fewer', () => {
  const d = retrievalLab();
  d.exercises[0].steps[0].screenshot.caption = 'The New agent button sits at the top of the left pane.';
  assert.deepEqual(rules(mission(d)).filter((r) => r === 'caption'), []);
  d.exercises[0].steps[0].screenshot.caption = 'The New agent button sits at the very top of the left pane today.';
  assert.ok(errors(mission(d)).some((x) => x.rule === 'caption' && /14 words/.test(x.message)));
});

/* ---------- other mission parts ---------- */

test('mission: why is three sentences at most; the scenario card and diagram must exist', () => {
  const d = retrievalLab();
  d.why = 'One. Two. Three. Four.';
  assert.ok(errors(mission(d)).some((x) => x.rule === 'mission' && /4 sentences/.test(x.message)));
  const s = retrievalLab();
  s.scenario_id = 'nobody-wrote-this';
  assert.ok(errors(mission(s)).some((x) => x.rule === 'mission' && /src\/data\/scenarios\/nobody-wrote-this\.yml/.test(x.message)));
  const g = retrievalLab();
  g.model.diagram = { src: '/diagrams/missing.svg', alt: 'A short diagram of the model.', text: 'Sources go in. Answers come out.' };
  assert.ok(errors(checkMission(labSchema.parse(g), FILE, { ...ctx, exists: () => false })).some((x) => /model diagram not found/.test(x.message)));
  g.model.diagram.alt = 'Model';
  assert.ok(errors(checkMission(labSchema.parse(g), FILE, { ...ctx, exists: () => true })).some((x) => /real alt text/.test(x.message)));
});

test('scenario cards: shape, file name and plain words', () => {
  const cards = new Map([
    ['good-card', { file: 'src/data/scenarios/good-card.yml', raw: { id: 'good-card', title: 'Help desk', who: 'A small help desk team.', today: 'The same questions come in every day.', build: 'A helper that answers from the team pages.' } }],
    ['wrong-name', { file: 'src/data/scenarios/wrong-name.yml', raw: { id: 'other', title: 'T', who: 'W.', today: 'T.', build: 'B.' } }],
    ['no-build', { file: 'src/data/scenarios/no-build.yml', raw: { id: 'no-build', title: 'T', who: 'W.', today: 'T.' } }],
  ]);
  const found = errors(checkScenarios(cards));
  assert.ok(!found.some((x) => x.file.endsWith('good-card.yml')));
  assert.ok(found.some((x) => x.file.endsWith('wrong-name.yml') && /match the file name/.test(x.message)));
  assert.ok(found.some((x) => x.file.endsWith('no-build.yml') && /build/.test(x.message)));
  assert.deepEqual(errors(checkScenarios(loadScenarios())), []);
});

/* ---------- architect review (#63): capture gate, R6, use stage, paths and completion ---------- */

/** A v2 page that has left placeholder status, with one real, paired, highlighted capture. */
function releasedLab() {
  const d = retrievalLab();
  d.placeholder = false;
  d.sample = false;
  for (const e of d.exercises) for (const s of e.steps) {
    s.screenshot = { light: `/screenshots/${d.slug}/new-agent.light.webp`, dark: `/screenshots/${d.slug}/new-agent.dark.webp`, alt: 'Agent Builder home. The New agent button, top left, is outlined.', caption: 'Look for the New agent button, top left.', captured: '2026-12-12', dark_status: 'real', highlight: [{ n: 1, box: { x: 10, y: 10, width: 80, height: 30 } }] };
    s.instruction = `${s.instruction} Look at (1).`;
  }
  return d;
}
// A burned capture's sidecar, as the capture tool will write it next to the pictures.
const SIDECAR = { captured_at: '2026-12-12', themes: { light: { redactions: 1, boxes: [{ n: 1, x: 1, y: 1, w: 7, h: 4 }] }, dark: { redactions: 1, boxes: [{ n: 1, x: 1, y: 1, w: 7, h: 4 }] } } };
const capture = (d, extra = {}) => errors(checkMission(labSchema.parse(d), FILE, { ...ctx, readSidecar: () => SIDECAR, ...extra })).filter((x) => x.rule === 'capture' || x.rule === 'highlight');

test('capture gate: a released v2 page with real, paired, highlighted captures passes', () => {
  assert.deepEqual(capture(releasedLab(), { imageSize: () => ({ width: 1280, height: 720 }) }), []);
});

test('capture gate: a before-and-after box needs a real "after" picture on a released page', () => {
  const box = (screenshot) => ({ title: 'Why the description matters', lines: ['Cowork reads the description first.'], before: { label: 'Before.', says: 'The picture above.' }, after: { label: 'After.', says: 'The new skill passes (1).', screenshot } });
  const coming = releasedLab();
  coming.exercises[0].steps[0].compare = box({ light: '/screenshots/sample/placeholder-light.svg', dark: '/screenshots/sample/placeholder-dark.svg', alt: 'Placeholder picture. A real capture shows the score.', captured: '2026-12-12', placeholder: true });
  assert.ok(capture(coming).some((x) => /the "after" picture: alt text must name the screen and the outlined control/.test(x.message)));
  assert.ok(capture(coming).some((x) => /the "after" picture: the light picture must be WebP/.test(x.message)));
  assert.ok(errors(checkLab(labSchema.parse(coming), FILE, ctx)).some((x) => /the "after" picture: placeholder pictures are only allowed in placeholder labs/.test(x.message)));
  const real = releasedLab();
  real.exercises[0].steps[0].compare = box({ ...real.exercises[0].steps[0].screenshot });
  assert.deepEqual(capture(real, { imageSize: () => ({ width: 1280, height: 720 }) }), []);
  const unmarked = releasedLab();
  unmarked.exercises[0].steps[0].compare = box({ ...unmarked.exercises[0].steps[0].screenshot });
  unmarked.exercises[0].steps[0].compare.after.says = 'The new skill passes.';
  assert.ok(capture(unmarked).some((x) => /the "after" picture: marker 1 is on the picture/.test(x.message)));
});

test('capture gate: no drawing, no light-only or dimmed pair, a highlight and real alt text', () => {
  const drawing = releasedLab();
  delete drawing.exercises[0].steps[0].screenshot;
  drawing.exercises[0].steps[0].instruction = 'Open the pack.';
  drawing.exercises[0].steps[0].see = { kind: 'drawing', says: 'The pack folder.', screen: 'Files', labels: ['{{ui:copilot-chat}}'] };
  assert.ok(capture(drawing).some((x) => /drawing cannot stand in/.test(x.message)));
  for (const status of ['light-only', 'dimmed']) {
    const d = releasedLab();
    d.exercises[0].steps[0].screenshot.dark_status = status;
    assert.ok(capture(d).some((x) => new RegExp(`dark_status is ${status}`).test(x.message)), status);
  }
  const bare = releasedLab();
  delete bare.exercises[0].steps[0].screenshot.highlight;
  bare.exercises[0].steps[0].instruction = 'Open the pack.';
  assert.ok(capture(bare).some((x) => /needs a highlight/.test(x.message)));
  for (const alt of ['alt text', 'Screenshot 3', 'The home page.']) {
    const d = releasedLab();
    d.exercises[0].steps[0].screenshot.alt = alt;
    assert.ok(capture(d).some((x) => /alt text must name/.test(x.message)), alt);
  }
});

test('capture gate: a placeholder v2 lab and every lab written before v2 are not gated yet', () => {
  const d = releasedLab();
  d.placeholder = true;
  d.exercises[0].steps[0].screenshot.dark_status = 'light-only';
  delete d.exercises[0].steps[0].screenshot.highlight;
  d.exercises[0].steps[0].instruction = 'Open the pack.';
  assert.deepEqual(capture(d), []);
});

test('capture gate: boxes fit the final crop in both themes; unredacted sources never ship', () => {
  const d = releasedLab();
  const sizes = { [d.exercises[0].steps[0].screenshot.light]: { width: 1280, height: 720 }, [d.exercises[0].steps[0].screenshot.dark]: { width: 60, height: 720 } };
  assert.ok(capture(d, { imageSize: (src) => sizes[src] }).some((x) => /falls outside the dark picture \(60 x 720\)/.test(x.message)));
  const raw = releasedLab();
  raw.exercises[0].steps[0].screenshot.light = '/screenshots/sample-placeholder/new-agent.unredacted.light.webp';
  assert.ok(capture(raw).some((x) => /clean, redacted picture/.test(x.message)));
});

test('R6 is a decision: a retrieval page may describe the copy but never do it', () => {
  assert.equal(findInfraInstructions('Select More options, then Copy to Copilot Studio.').length, 1);
  assert.equal(findInfraInstructions('Copy your agent to Copilot Studio.').length, 1);
  assert.equal(findInfraInstructions('Now you will move it to Copilot Studio.').length, 1);
  assert.equal(findInfraInstructions('Export the solution and import it into test.').length, 1);
  assert.deepEqual(findInfraInstructions('Copy to Copilot Studio makes a one-time copy.'), []);
  assert.deepEqual(findInfraInstructions('Do not copy it to Copilot Studio yet.'), []);
  assert.deepEqual(findInfraInstructions('If the helper must act, plan the move with the task path.'), []);

  const r6 = retrievalLab();
  r6.exercises[0].steps[1].instruction = 'Select {{ui:ab-more-options}}, then {{ui:ab-copy-to-copilot-studio}}.';
  const found = errors(mission(r6)).filter((x) => x.rule === 'infrastructure');
  assert.ok(found.some((x) => /uses the label "ab-copy-to-copilot-studio"/.test(x.message)));
  assert.ok(found.some((x) => /Copy to Copilot Studio/.test(x.message) && /must not tell/.test(x.message)));
});

test('use stage: like retrieval and Cowork, it lists the rows and builds no foundations', () => {
  const d = retrievalLab();
  Object.assign(d, { stage: 'use', journeys: ['use-copilot'] });
  delete d.infrastructure;
  assert.ok(errors(mission(d)).some((x) => x.rule === 'infrastructure' && /stage "use" must list/.test(x.message)));
});

test('path data: use, retrieval and Cowork steps never assume Task-stage infrastructure', () => {
  assert.deepEqual(errors(checkJourneyData(journeys)), []);
  assert.deepEqual(checkJourneyData(journeys).filter((x) => x.level === 'warn'), []);
  const bad = journeyIndex({ tsModule: { JOURNEYS: [
    { id: 'retrieval-agent', stage: 'retrieve', steps: [{ id: 'R1', slug: 'agent-builder-web-research', infra: ['agent-builder', 'environment', 'studio-access'] }] },
    { id: 'cowork-skills', stage: 'extension', steps: [{ id: 'C3', infra: ['cowork', 'solution'] }] },
    { id: 'task-agent', stage: 'task', steps: [{ id: 'T0', infra: ['m365-account', 'mystery-tag'] }] },
  ] } });
  const found = checkJourneyData(bad);
  for (const t of ['"environment"', '"studio-access"', '"solution"']) assert.ok(errors(found).some((x) => x.message.includes(t)), t);
  assert.ok(found.some((x) => x.level === 'warn' && /unknown infra tag "mystery-tag"/.test(x.message)));
  assert.ok(!errors(found).some((x) => x.message.includes('T0')));
});

test('path links: a v2 lab and its paths list each other; samples are exempt', () => {
  const idx = journeyIndex({ tsModule: { JOURNEYS: [
    { id: 'retrieval-agent', stage: 'retrieve', steps: [{ id: 'R1', slug: 'agent-builder-web-research' }] },
    { id: 'architect-tour', stage: 'foundations', steps: [{ id: 'R1x', slug: 'agent-builder-web-research' }] },
  ] } });
  const lab = (over) => ({ file: 'x.md', data: { slug: 'agent-builder-web-research', journeys: ['retrieval-agent'], ...over } });
  const missingBack = checkJourneyLinks([lab()], idx);
  assert.ok(missingBack.some((x) => /"architect-tour" .* lists this lab/.test(x.message)));
  assert.deepEqual(checkJourneyLinks([lab({ journeys: ['retrieval-agent', 'architect-tour'] })], idx), []);
  assert.ok(checkJourneyLinks([lab({ slug: 'not-a-step', journeys: ['retrieval-agent'] })], idx).some((x) => /no step with slug "not-a-step"/.test(x.message)));
  assert.deepEqual(checkJourneyLinks([lab({ slug: 'sample-mission-v2', sample: true })], idx), []);
  assert.deepEqual(checkJourneyLinks([{ file: 'old.md', data: { slug: 'agent-builder-web-research' } }], idx), []);
});

test('completion: practice, coming-soon, optional, placeholder and sample steps never count', () => {
  const journey = { id: 'p', steps: [
    { id: 'U0', page: '/try-one/', kind: 'practice' },
    { id: 'U1', slug: 'built', kind: 'lab' },
    { id: 'R0', slug: 'coming-soon', kind: 'setup' },
    { id: 'A0b', slug: 'optional-one', kind: 'lab', optional: true },
    { id: 'R1', slug: 'placeholder-one', kind: 'lab' },
    { id: 'S', slug: 'sample-one', kind: 'lab' },
    { id: 'X', slug: 'retired-one', kind: 'lab' },
  ] };
  const quiz = { questions: [{}, {}, {}] };
  const labs = new Map([
    ['built', { quiz }], ['optional-one', { quiz }], ['placeholder-one', { quiz, placeholder: true, stage: 'retrieve' }],
    ['sample-one', { quiz, sample: true, placeholder: true, stage: 'retrieve' }], ['retired-one', { quiz, status: 'retired' }],
  ]);
  assert.deepEqual(completionSteps(journey, labs).map((s) => s.id), ['U1']);
  // A pre-v2 placeholder lab (real lesson, draft pictures) still counts, as it does on the trophy shelf today.
  labs.set('placeholder-one', { quiz, placeholder: true });
  assert.deepEqual(completionSteps(journey, labs).map((s) => s.id), ['U1', 'R1']);
});

/* ---------- the label seed ---------- */

test('labels: the K3 to K6 seed is unverified, sourced, dated and marked TO VERIFY', () => {
  const seeded = [...labels.values()].filter((l) => /^(ab|cw|cs|pp)-/.test(l.id));
  // Fix 10: one-word labels rot quietly. Unseen, only the three R0, R1 and R4 name stay. Any other
  // one-word label must have been seen on screen (verified, with seen_in naming the capture run).
  const oneWord = (l) => l.text !== 'TO VERIFY' && !/\s/.test(l.text.trim());
  assert.deepEqual(seeded.filter((l) => oneWord(l) && !l.verified).map((l) => l.id).filter((id) => !['ab-configure', 'ab-create', 'ab-describe'].includes(id)), []);
  assert.ok(seeded.length >= 115, `seeded ${seeded.length}`);
  // Labels seen in an authorised capture session (real-tenant runs, or the capture pass): dated, and they name the run.
  for (const l of seeded.filter((x) => x.verified)) {
    assert.match(String(l.verified_on), /^\d{4}-\d{2}-\d{2}$/, l.id);
    assert.match(String(l.seen_in), /real-tenant-run-\d|capture-pass wave \d|docs\/findings\/capture-pass\//, l.id);
    assert.match(l.source, /^https:\/\/learn\.microsoft\.com\//, l.id);
    assert.equal(l.learn_checked_on, undefined, l.id);
  }
  for (const l of seeded.filter((x) => !x.verified)) {
    assert.equal(l.verified, false, l.id);
    assert.match(l.source, /^https:\/\/learn\.microsoft\.com\//, l.id);
    assert.match(String(l.learn_date), /^\d{4}-\d{2}-\d{2}$/, l.id);
    // Fix 7: a read of Learn is not a verification date.
    assert.equal(l.verified_on, undefined, l.id);
    assert.ok(l.learn_checked_on, l.id);
    assert.match(l.note, /TO VERIFY/, l.id);
  }
  // Every Power Platform foundation label, and the copy action, is gated to Task and later.
  assert.ok(seeded.filter((l) => l.id.startsWith('pp-')).every((l) => l.stage_gate === 'task'));
  assert.equal(labels.get('ab-copy-to-copilot-studio').stage_gate, 'task');
  assert.ok(seeded.filter((l) => !l.id.startsWith('pp-') && l.id !== 'ab-copy-to-copilot-studio').every((l) => !l.stage_gate));
});

/* ---------- Row 8 (#72): a Microsoft Copilot harness note cites Learn and its date ---------- */

test('harness note: a step may say how it differs on the Microsoft Copilot harness, only with a Learn page and its date', () => {
  const ok = { text: 'Deterministic steps live in workflows here.', source: 'https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness', learn_date: '2026-11-24' };
  const withNote = (note) => {
    const lab = retrievalLab();
    lab.exercises[0].steps[0].harness_note = note;
    return labSchema.safeParse(lab).success;
  };
  assert.ok(withNote(ok));
  assert.ok(!withNote({ ...ok, source: 'https://example.com/harness' }), 'only a Microsoft Learn page');
  assert.ok(!withNote({ text: ok.text, source: ok.source }), 'the Learn page date is required');
  assert.ok(!withNote({ text: ok.text, learn_date: ok.learn_date }), 'the Learn page is required');
});
