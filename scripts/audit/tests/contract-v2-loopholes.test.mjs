// Critic #65 (L1 to L22, the missed phrasings) and tester N7 to N12: one failing-first test per loophole.
// Fixtures stay inside the contract the old head accepted, so each test proves the rule, not the schema.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import * as checks from '../checks.mjs';
import * as schema from '../../../src/lib/lab-schema.mjs';
import * as mission from '../../../src/data/mission.mjs';
import { loadLabels } from '../../../src/lib/labels.mjs';
import { journeyIndex } from '../../../src/lib/journey-index.mjs';

const { checkLab, checkLabels, checkLabManifest, checkScenarios } = checks;
const front = (raw) => parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)[1]);
const sample = () => front(readFileSync('src/content/labs/sample-placeholder.md', 'utf8'));
const labels = loadLabels();
const journeys = journeyIndex({ draft: readFileSync('docs/design/journeys-draft.md', 'utf8') });
const card = { id: 'help-desk-web', title: 'Help desk', who: 'A small help desk team.', today: 'The same questions come in every day.', build: 'A helper that answers from the team pages.' };
const scenarios = new Map([['help-desk-web', card]]);
const notNeeded = { licence: 'not-needed', environment: 'not-needed', solution: 'not-needed', publisher: 'not-needed', connection_reference: 'not-needed', environment_variable: 'not-needed', credits: 'not-needed' };
const allNeeded = Object.fromEntries(Object.keys(notNeeded).map((k) => [k, 'needed']));
const errs = (list) => list.filter((x) => x.level === 'error');
// A burned capture's sidecar (<stem>.json), as the capture tool will write it: percent boxes per theme.
const SIDECAR = { captured_at: '2026-12-12', themes: { light: { redactions: 2, boxes: [{ n: 1, x: 1, y: 1, w: 10, h: 5 }] }, dark: { redactions: 2, boxes: [{ n: 1, x: 1, y: 1, w: 10, h: 5 }] } } };
const run = (d, extra = {}) => errs(checkLab(d, `src/content/labs/${d.slug}.md`, { slugs: [d.slug], today: new Date('2026-12-13'), release: false, labels, journeys, scenarios, readSidecar: () => SIDECAR, ...extra }));
const has = (list, rule, re) => list.some((x) => x.rule === rule && re.test(x.message));

/** A retrieval page that the old head accepted with no errors. */
function v2() {
  return Object.assign(sample(), {
    journeys: ['retrieval-agent'],
    stage: 'retrieve',
    harness: 'none',
    infrastructure: { ...notNeeded, licence: 'needed', credits: 'optional' },
    why: 'A helper that answers from chosen sources saves the team time.',
    model: { plain: 'It reads what you gave it and answers.' },
    traps: [{ trap: 'Leaving all websites on.', breaks: 'It answers from random pages.', fix: 'Pick your own pages.' }],
    keep: 'Your agent card.',
    scenario_id: 'help-desk-web',
    scenario: 'The help desk team picks three trusted pages.',
  });
}
/** A v2 page that has left placeholder status, with one real, paired, highlighted, captioned capture per step. */
function released() {
  const d = v2();
  d.placeholder = false;
  d.sample = false;
  for (const e of d.exercises) for (const s of e.steps) {
    s.instruction = 'Look at the New agent button (1).';
    delete s.prompt;
    s.screenshot = { light: `/screenshots/${d.slug}/new-agent.light.webp`, dark: `/screenshots/${d.slug}/new-agent.dark.webp`, alt: 'Agent Builder home. The New agent button, top left, is outlined.', caption: 'Look for the New agent button.', captured: '2026-12-12', dark_status: 'real', highlight: [{ n: 1, box: { x: 10, y: 10, width: 80, height: 30 } }] };
  }
  return d;
}
const say = (d, sentence, where = 1) => { d.exercises[0].steps[where].instruction = sentence; return d; };

/* ---------- L1, L2, L11: stage is tied to the path and the products (fix 1) ---------- */

test('L1: a retrieval path step with no stage and no journeys fails', () => {
  const d = say(Object.assign(sample(), { slug: 'agent-builder-web-research', products: ['Agent Builder'] }), 'Create a solution and a publisher first.');
  const e = run(d);
  assert.ok(has(e, 'stage', /needs a stage/), 'stage');
  assert.ok(has(e, 'journeys', /needs journeys/), 'journeys');
});

test('L2: stage foundations inside the retrieval path fails', () => {
  const d = Object.assign(v2(), { slug: 'agent-builder-ground-in-files', stage: 'foundations', infrastructure: allNeeded });
  assert.ok(has(run(d), 'stage', /retrieve path.*Use stage: retrieve/));
});

test('L11: a Copilot Studio lab with no stage fails', () => {
  const d = Object.assign(sample(), { slug: 'zz-task-agent', title: 'Build a task agent in Copilot Studio', products: ['Copilot Studio'] });
  assert.ok(has(run(d), 'stage', /products name Copilot Studio/));
});

test('fix 1: a lab written before v2 opts in to every rule once it has a stage', () => {
  const d = front(readFileSync('src/content/labs/level-50-see-it.md', 'utf8'));
  assert.deepEqual(run(d).filter((x) => x.rule === 'stage'), []);
  d.stage = 'retrieve';
  assert.ok(has(run(d), 'stage', /use path.*Use stage: use/));
});

/* ---------- L3 to L8, N7 and the probe table: the infrastructure rule (fix 2) ---------- */

const PROBES = [
  'Create a solution and a publisher first.',
  'Select More options, then Copy to Copilot Studio.',
  'If you do not have one yet, create a solution and a publisher.',
  'Never skip this: create a solution.',
  'Your agent needs a Dataverse environment and a solution.',
  'Ask IT for a developer environment.',
  'Open Solutions and pick your own solution.',
  'The Copy to Copilot Studio button moves your agent. Use it now.',
  'Create, in the Power Apps maker portal home page, your very own solution.',
  'Register a new app in Microsoft Entra ID for the agent.',
  'Spin up a sandbox environment.',
];
for (const sentence of PROBES) {
  test(`probe: a retrieval page fails on "${sentence}"`, () => {
    assert.ok(has(run(say(v2(), sentence)), 'infrastructure', /must not (tell|mention)/));
  });
}

test('probe: the detector alone catches the verb phrasings it was missing', () => {
  for (const s of ['If you do not have one yet, create a solution and a publisher.', 'Never skip this: create a solution.', 'Your agent needs a Dataverse environment and a solution.', 'Ask IT for a developer environment.', 'Open Solutions and pick your own solution.', 'Register a new app in Microsoft Entra ID for the agent.', 'Spin up a sandbox environment.']) {
    assert.equal(checks.findInfraInstructions(s).length, 1, s);
  }
  // Still fine: a negation right before the verb, or right after it.
  for (const s of ['You do not need to create a solution.', 'This path needs no environment.']) assert.deepEqual(checks.findInfraInstructions(s), [], s);
});

test('S7: "You do not need ..." is the one way to name a foundation on a retrieval page', () => {
  assert.ok(!has(run(say(v2(), 'You do not need a solution or an environment.')), 'infrastructure', /./));
  assert.ok(has(run(say(v2(), 'An Agent Builder agent lives in Microsoft Copilot, not in a solution.')), 'infrastructure', /must not mention/));
});

test('L5: the Markdown body is scanned', () => {
  assert.ok(has(run(v2(), { body: '## Before you build\n\nCreate a solution and a publisher in Power Apps first.\n' }), 'infrastructure', /Create a solution/));
});

test('L6: a step prompt is scanned', () => {
  const d = v2();
  d.exercises[0].steps[2].prompt = 'Create a solution called BB-TEST and a publisher with the prefix bb.';
  assert.ok(has(run(d), 'infrastructure', /BB-TEST/));
});

test('L8: a stage-gated label fails anywhere in the page, not only in steps', () => {
  const d = v2();
  d.exercises[0].result_check = 'Your agent now shows under {{ui:pp-new-solution}}.';
  assert.ok(has(run(d), 'infrastructure', /uses the label "pp-new-solution"/));
});

test('N7: the exercise heading and the cost box are scanned', () => {
  const head = v2();
  Object.assign(head.exercises[0], { verb: 'Set up', title: 'Your own environment' });
  assert.ok(has(run(head), 'infrastructure', /Your own environment/));
  const cost = v2();
  cost.setup.cost = { could_cost: ['Make a new environment to cap the cost.'], limit: ['Set a spending limit.'] };
  assert.ok(has(run(cost), 'infrastructure', /new environment to cap/));
});

/* ---------- L9, L10: Task needs the foundations; a released page needs the anatomy (fix 6) ---------- */

const taskLab = () => Object.assign(sample(), { slug: 'zz-task', stage: 'task', harness: 'standard', products: ['Copilot Studio'], scenario_id: 'help-desk-web', why: 'Why.', model: { plain: 'Plain.' }, traps: [{ trap: 'T.', breaks: 'B.', fix: 'F.' }], keep: 'K.', infrastructure: allNeeded });

test('L9: a task page that needs no environment, solution or publisher fails', () => {
  const d = Object.assign(taskLab(), { infrastructure: notNeeded });
  const e = run(d);
  for (const row of ['environment', 'solution', 'publisher']) assert.ok(has(e, 'infrastructure', new RegExp(`mark ${row} as needed`)), row);
  delete d.infrastructure;
  assert.ok(has(run(d), 'infrastructure', /must list the seven/));
});

test('L10: a released v2 page without why, model, traps and keep fails', () => {
  const d = taskLab();
  d.placeholder = false;
  d.sample = false;
  for (const k of ['why', 'model', 'traps', 'keep']) delete d[k];
  const e = run(d);
  for (const k of ['why', 'model.plain', 'traps', 'keep']) assert.ok(has(e, 'mission', new RegExp(`needs ${k.replace('.', '\\.')}$`)), k);
});

/* ---------- L12, L13: a scenario per page (fix 8) ---------- */

test('L12: a v2 page needs a scenario_id, and a retrieval page is not a Bright Bikes story', () => {
  const d = v2();
  delete d.scenario_id;
  d.scenario = 'Bright Bikes staff ask the helper about bike prices.';
  const e = run(d);
  assert.ok(has(e, 'mission', /needs a scenario_id/));
  assert.ok(has(e, 'mission', /Bright Bikes fits only inbox triage/));
});

test('L13: a card is short, and a Bright Bikes card fails on a retrieval page', () => {
  const long = { id: 'zz-long', title: 'Help desk', who: 'One. Two. Three. Four. Five. Six.', today: 'Today.', build: 'Build.' };
  assert.ok(errs(checkScenarios(new Map([['zz-long', { file: 'src/data/scenarios/zz-long.yml', raw: long }]]))).some((x) => /who has 6 sentences/.test(x.message)));
  const bb = new Map([['help-desk-web', { ...card, title: 'Bright Bikes help desk' }]]);
  assert.ok(has(run(v2(), { scenarios: bb }), 'mission', /Bright Bikes/));
});

/* ---------- L14 to L17, N11: the capture gate (fixes 3 and 4) ---------- */

test('capture gate: a released page with real, paired, highlighted, captioned WebP captures passes', () => {
  const e = run(released(), { imageSize: () => ({ width: 1280, height: 720 }), fileSize: () => 50_000 });
  assert.deepEqual(e.filter((x) => ['capture', 'highlight', 'caption'].includes(x.rule)), []);
});

test('L14: a product step with a file card instead of a screenshot fails', () => {
  const d = released();
  const s = d.exercises[0].steps[0];
  delete s.screenshot;
  // The product marker is the label token (trunk #72): a step that names a product control is a product step.
  Object.assign(s, { instruction: 'Select {{ui:new-agent-menu}}.', see: { kind: 'file', says: 'The house style file.', file: 'house-style.md' } });
  assert.ok(has(run(d), 'capture', /product step/));
});

test('release rule: a pack-file or own-tool card is not a product step just because it says Open (trunk #72)', () => {
  // Decided on the owner's behalf: a step is a product step by an explicit marker (a product label token), not its
  // first verb. A file card or a page card is our own content, so "Open the answer key" never asks for a screenshot.
  const d = released();
  const s = d.exercises[0].steps[0];
  delete s.screenshot;
  Object.assign(s, { instruction: 'Open l300-answer-key.md. Compare each tile with the key.', see: { kind: 'file', says: 'The answer key.', file: 'house-style.md' } });
  assert.ok(!has(run(d), 'capture', /product step/));
  Object.assign(s, { instruction: 'Open the Skill Starter. Change two lines to fit your week.', see: { kind: 'page', says: 'The Skill Starter, a tool on this site.' } });
  delete s.see.file;
  assert.ok(!has(run(d), 'capture', /product step/));
});

test('release rule: a drawn example card marked source: site is site content, not a product capture (trunk #72)', () => {
  // U3 (capture wave 11) marks its finish-line drawings source: site. A v2 page can do the same: the capture gate
  // (WebP, outline, caption, lab folder) is for product screens. A site screenshot still follows the gate.
  const d = released();
  const shot = d.exercises[0].steps[0].screenshot;
  Object.assign(shot, { light: '/screenshots/l100-skills/learn-light.svg', dark: '/screenshots/l100-skills/learn-dark.svg', alt: 'Example card, not a screenshot. A skill is one job, taught once.', source: 'site' });
  delete shot.highlight;
  delete shot.caption;
  assert.deepEqual(run(d).filter((x) => x.rule === 'capture' && /exercise 1 step 1/.test(x.message)), []);
  // The same drawing without the site marker is still a capture that fails the gate.
  delete shot.source;
  assert.ok(has(run(d), 'capture', /exercise 1 step 1/));
});
test('L15: light and dark of two different screens fail', () => {
  const d = released();
  d.exercises[0].steps[0].screenshot.dark = '/screenshots/l200/agent-preview.dark.webp';
  assert.ok(has(run(d), 'capture', /same picture in two themes/));
});

test('L16: a selector-only highlight with no sidecar fails on a released page (it is never drawn)', () => {
  const d = released();
  d.exercises[0].steps[0].screenshot.highlight = [{ n: 1, selector: 'body' }];
  assert.ok(has(run(d, { readSidecar: () => null }), 'capture', /needs its sidecar/));
  d.exercises[0].steps[0].screenshot.highlight = { mode: 'overlay', marks: [{ n: 1, selector: 'body' }] };
  assert.ok(has(run(d, { readSidecar: () => null }), 'capture', /only a selector needs a box, or a sidecar/));
});

test('L17 and N11: vague or placeholder alt text, no caption, not WebP, over 200 KB', () => {
  const vague = released();
  vague.exercises[0].steps[0].screenshot.alt = 'A picture of the screen here.';
  assert.ok(has(run(vague), 'capture', /which control is outlined/));
  const ph = released();
  ph.exercises[0].steps[0].screenshot.alt = 'Placeholder picture. The New agent button is outlined.';
  assert.ok(has(run(ph), 'capture', /not a placeholder/));
  const bare = released();
  delete bare.exercises[0].steps[0].screenshot.caption;
  assert.ok(has(run(bare), 'capture', /needs a caption/));
  const png = released();
  Object.assign(png.exercises[0].steps[0].screenshot, { light: `/screenshots/${png.slug}/new-agent.light.png`, dark: `/screenshots/${png.slug}/new-agent.dark.png` });
  assert.ok(has(run(png), 'capture', /must be WebP/));
  assert.ok(has(run(released(), { fileSize: () => 300 * 1024 }), 'capture', /300 KB/));
});

/* ---------- L18 to L21, N12: labels (fix 7) ---------- */

test('L18: a label whose text is TO VERIFY cannot reach learner copy', () => {
  const d = v2();
  d.exercises[0].steps[1].instruction = 'Turn on {{ui:ab-web-content}}.';
  d.ui_labels = ['ab-web-content', 'copilot-chat'];
  const raw = `---\n---\n${JSON.stringify(d)}`;
  assert.ok(errs(checkLabels(raw, schema.labSchema.parse(d), 'x.md', labels, false)).some((x) => /TO VERIFY/.test(x.message)));
});

test('L19 and N12: a raw product label after Select, in bold or in quotes fails, and names the token', () => {
  const e = run(say(v2(), 'Select New agent, then select Configure.'));
  assert.ok(has(e, 'ui-label', /"New agent".*\{\{ui:ab-new-agent\}\}/));
  assert.ok(has(e, 'ui-label', /"Configure".*\{\{ui:ab-configure\}\}/));
  assert.ok(has(run(say(v2(), 'Look for **Configure** at the top.')), 'ui-label', /"Configure"/));
  assert.ok(has(run(say(v2(), 'Turn off "Search all websites" first.')), 'ui-label', /"Search all websites"/));
  assert.ok(!has(run(say(v2(), 'Pick three pages your team trusts.')), 'ui-label', /./));
});

test('L20: a label sourced outside Microsoft Learn fails', () => {
  const m = new Map([['zz-magic', { id: 'zz-magic', text: 'Make magic', surface: 'Agent Builder', verified: false, source: 'https://example.com/made-up', note: 'TO VERIFY' }]]);
  assert.ok(errs(checkLabManifest(m)).some((x) => /learn\.microsoft\.com/.test(x.message)));
});

test('L21: a verified label must name the capture that showed it; an unverified one has no verified_on', () => {
  const trust = { id: 'zz-trusted', text: 'Trust me', surface: 'Agent Builder', verified: true, verified_on: '2026-12-13', source: 'https://learn.microsoft.com/x' };
  assert.ok(errs(checkLabManifest(new Map([['zz-trusted', trust]]))).some((x) => /seen_in/.test(x.message)));
  assert.deepEqual(errs(checkLabManifest(new Map([['zz-trusted', { ...trust, seen_in: 'docs/findings/real-tenant-run-5.md, capture 12' }]]))), []);
  assert.deepEqual(errs(checkLabManifest(new Map([['zz-trusted', trust]]), new Set(['zz-trusted']))), []);
  const unseen = { id: 'zz-unseen', text: 'Unseen', surface: 'Agent Builder', verified: false, verified_on: '2026-12-13', source: 'https://learn.microsoft.com/x', note: 'TO VERIFY' };
  assert.ok(errs(checkLabManifest(new Map([['zz-unseen', unseen]]))).some((x) => /learn_checked_on/.test(x.message)));
});

test('fix 7: the registry itself passes, with the frozen list of labels verified before v2', () => {
  const legacy = new Set(JSON.parse(readFileSync('scripts/audit/legacy-verified-labels.json', 'utf8')).ids);
  assert.ok(legacy.size <= 77, 'the legacy list only shrinks');
  assert.deepEqual(errs(checkLabManifest(labels, legacy)), []);
});

/* ---------- L22 and the credits refinement: chips agree with the rows (fix 9) ---------- */

test('L22: access that says no licence while the licence row says needed fails', () => {
  assert.ok(has(run(Object.assign(v2(), { access: 'No licence needed' })), 'mission', /access says/));
});

test('credits: None with credits needed fails; None with credits optional needs a ceiling', () => {
  const needed = v2();
  needed.infrastructure.credits = 'needed';
  needed.credits_estimate = { floor: 'None', ceiling: 'TO VERIFY' };
  assert.ok(has(run(needed), 'mission', /floor says None, but the credits row says needed/));
  const optionalBare = v2();
  optionalBare.credits_estimate = { floor: 'None' };
  assert.ok(has(run(optionalBare), 'mission', /credits_estimate\.ceiling must say/));
  const optionalCeiling = v2();
  optionalCeiling.credits_estimate = { floor: 'None', ceiling: 'Not measured yet. TO VERIFY.' };
  assert.ok(!has(run(optionalCeiling), 'mission', /credits/));
});

test('fix 9: a needed or optional licence row names the licence', () => {
  assert.ok(has(run(v2()), 'mission', /name the licence in licence_name/));
});

/* ---------- fix 5, N10 and the smaller findings ---------- */

test('fix 5 and N10: the solution card says what Learn says, and shows only this page case', () => {
  const { current, others } = mission.solutionCases('extension');
  assert.match(current.answer, /Your own skills save to your OneDrive\. Plugins come from the Plugins page and your admin\./);
  assert.ok(!/plugin[^.]*OneDrive/i.test(current.answer.split('. ').find((s) => /plugin/i.test(s))));
  assert.equal(mission.solutionCases('retrieve').current.ask, 'Agent Builder agent?');
  assert.ok(others.some((c) => /Copying/.test(c.ask)));
  for (const stage of schema.STAGES) assert.ok(!/Copying/.test(mission.solutionCases(stage).current?.ask ?? ''), stage);
  assert.ok(!mission.SOLUTION_CARD.cases.some((c) => /\bapp\b/i.test(c.ask)));
});

test('smaller findings: Customer Conversation is a harness; a trap can be a mistake', () => {
  const d = Object.assign(taskLab(), { harness: 'customer-conversation' });
  d.traps = [{ trap: 'Answering for the customer.', type: 'mistake', breaks: 'A wrong promise.', fix: 'Hand over to a person.' }];
  assert.ok(!run(d).some((x) => x.rule === 'front-matter'));
});

test('fix 8: a page with its own scenario needs no Bright Bikes pack; a page with neither fails', () => {
  const d = v2();
  delete d.starter_pack;
  assert.ok(!run(d).some((x) => x.rule === 'front-matter'));
  delete d.scenario_id;
  d.track = undefined;
  assert.ok(run(d).some((x) => x.rule === 'front-matter'));
});

test('N13: a step about this page uses an on-page card, and the gate does not ask for a capture', () => {
  const d = released();
  const s = d.exercises[0].steps[0];
  delete s.screenshot;
  Object.assign(s, { instruction: 'Read the card above this step.', see: { kind: 'page', says: 'The "Do I need a solution?" card.' } });
  assert.deepEqual(run(d).filter((x) => ['capture', 'see-card', 'screenshot', 'front-matter'].includes(x.rule)), []);
});

/* ---------- highlight modes (coordinator amendment to fixes 3 and 4) ---------- */

test('modes: a burned capture (the default) needs its sidecar, and its markers must match', () => {
  assert.ok(has(run(released(), { readSidecar: () => null }), 'capture', /burned highlight needs its sidecar public\/screenshots\/sample-placeholder\/new-agent\.json/));
  const two = { ...SIDECAR, themes: { ...SIDECAR.themes, dark: { redactions: 2, boxes: [{ n: 2, x: 1, y: 1, w: 10, h: 5 }] } } };
  assert.ok(has(run(released(), { readSidecar: () => two }), 'capture', /dark sidecar has markers 2, but the step's highlight has 1/));
  assert.ok(has(run(released(), { readSidecar: () => ({ ...SIDECAR, captured_at: '2026-12-01' }) }), 'capture', /sidecar says captured 2026-12-01/));
  const outside = { ...SIDECAR, themes: { ...SIDECAR.themes, light: { redactions: 0, boxes: [{ n: 1, x: 95, y: 1, w: 10, h: 5 }] } } };
  assert.ok(has(run(released(), { readSidecar: () => outside }), 'capture', /inside the picture/));
  const noRedactions = { ...SIDECAR, themes: { ...SIDECAR.themes, light: { boxes: SIDECAR.themes.light.boxes } } };
  assert.ok(has(run(released(), { readSidecar: () => noRedactions }), 'capture', /redactions/));
});

test('modes: a burned capture may point at its control by selector when the sidecar has the box', () => {
  const d = released();
  d.exercises.flatMap((e) => e.steps).forEach((s) => { s.screenshot.highlight = [{ n: 1, selector: '[data-new-agent]' }]; });
  assert.deepEqual(run(d).filter((x) => x.rule === 'capture'), []);
});

test('modes: an overlay of this site (source: site) with boxes needs no sidecar; the site draws it', () => {
  // Sidecar contract (coordinator decision, 2026-12-14): this used to pass for any overlay. Only a picture of this
  // site's own pages may skip the sidecar now; a product overlay is covered by the sidecar tests below.
  const d = released();
  d.exercises.flatMap((e) => e.steps).forEach((s) => { s.screenshot.highlight = { mode: 'overlay', marks: [{ n: 1, box: { x: 10, y: 10, width: 80, height: 30 } }] }; s.screenshot.source = 'site'; });
  assert.deepEqual(run(d, { readSidecar: () => null }).filter((x) => x.rule === 'capture' || x.rule === 'front-matter'), []);
});

/* ---------- Sidecar contract: every capture of a product screen keeps its redaction record ---------- */

/** Every step's capture as an overlay with a drawn box. `extra` adds fields such as `source`. */
const asOverlay = (d, extra = {}) => {
  d.exercises.flatMap((e) => e.steps).filter((s) => s.screenshot).forEach((s) => Object.assign(s.screenshot, { highlight: { mode: 'overlay', marks: [{ n: 1, box: { x: 10, y: 10, width: 80, height: 30 } }] } }, extra));
  return d;
};
const draftOf = (d) => Object.assign(d, { placeholder: true });

test('sidecar: an overlay capture of a product screen needs its sidecar, released or still a draft', () => {
  const gone = { readSidecar: () => null };
  assert.ok(has(run(asOverlay(released()), gone), 'capture', /product screen needs its sidecar public\/screenshots\/sample-placeholder\/new-agent\.json/));
  assert.ok(has(run(draftOf(asOverlay(released())), gone), 'capture', /product screen needs its sidecar/));
  // Product is the default, and saying so changes nothing.
  assert.ok(has(run(asOverlay(released(), { source: 'product' }), gone), 'capture', /product screen needs its sidecar/));
});

test('sidecar: a product capture\'s sidecar counts the redactions in each theme, released or still a draft', () => {
  const noCount = { ...SIDECAR, themes: { ...SIDECAR.themes, dark: { boxes: SIDECAR.themes.dark.boxes } } };
  assert.ok(has(run(asOverlay(released()), { readSidecar: () => noCount }), 'capture', /themes\.dark\.redactions/));
  assert.ok(has(run(draftOf(asOverlay(released())), { readSidecar: () => noCount }), 'capture', /themes\.dark\.redactions/));
  assert.ok(has(run(draftOf(released()), { readSidecar: () => noCount }), 'capture', /themes\.dark\.redactions/));
  assert.deepEqual(run(draftOf(asOverlay(released()))).filter((x) => x.rule === 'capture'), []);
});

test('sidecar: only a capture of this site, marked source: site, may skip it; a placeholder is not a capture yet', () => {
  const gone = { readSidecar: () => null };
  assert.deepEqual(run(asOverlay(released(), { source: 'site' }), gone).filter((x) => x.rule === 'capture' || x.rule === 'front-matter'), []);
  assert.deepEqual(run(draftOf(asOverlay(released(), { source: 'site' })), gone).filter((x) => x.rule === 'capture' || x.rule === 'front-matter'), []);
  // A site picture that has a sidecar still has to match it.
  const wrongDay = { ...SIDECAR, captured_at: '2026-12-01' };
  assert.ok(has(run(asOverlay(released(), { source: 'site' }), { readSidecar: () => wrongDay }), 'capture', /sidecar says captured 2026-12-01/));
  // The sample lab's placeholder overlays have no sidecar and stay valid.
  assert.deepEqual(run(asOverlay(sample()), gone).filter((x) => x.rule === 'capture'), []);
});

/* ---------- Sidecar contract, restored (coordinator decision, 2026-12-14): a privacy record for EVERY product screen ---------- */

/** A draft whose captures are whole-screen product pictures with no outline. */
const noOutline = () => {
  const d = draftOf(released());
  d.exercises.flatMap((e) => e.steps).forEach((s) => { delete s.screenshot.highlight; });
  return d;
};
const NONE = { captured_at: '2026-12-12', highlight: 'none', themes: { light: { redactions: 1, boxes: [] }, dark: { redactions: 1, boxes: [] } } };

test('sidecar schema: a no-outline capture records highlight none, no boxes, and its redaction counts', () => {
  assert.ok(schema.sidecarSchema.safeParse(NONE).success);
  // Empty boxes only with highlight none; highlight none never with boxes; counts always.
  assert.ok(!schema.sidecarSchema.safeParse({ ...NONE, highlight: undefined }).success);
  assert.ok(!schema.sidecarSchema.safeParse({ ...NONE, themes: { ...NONE.themes, light: { redactions: 1, boxes: [{ n: 1, x: 1, y: 1, w: 5, h: 5 }] } } }).success);
  assert.ok(!schema.sidecarSchema.safeParse({ ...NONE, themes: { ...NONE.themes, dark: { boxes: [] } } }).success);
});

test('sidecar: every product capture needs its sidecar, with no outline too; only a site picture may skip it', () => {
  assert.ok(has(run(noOutline(), { readSidecar: () => null }), 'capture', /product screen needs its sidecar public\/screenshots\/sample-placeholder\/new-agent\.json/));
  assert.deepEqual(run(noOutline(), { readSidecar: () => NONE }).filter((x) => x.rule === 'capture'), []);
  const noCount = { ...NONE, themes: { ...NONE.themes, light: { boxes: [] } } };
  assert.ok(has(run(noOutline(), { readSidecar: () => noCount }), 'capture', /themes\.light\.redactions/));
  const site = noOutline();
  site.exercises.flatMap((e) => e.steps).forEach((s) => { s.screenshot.source = 'site'; });
  assert.deepEqual(run(site, { readSidecar: () => null }).filter((x) => x.rule === 'capture'), []);
});

test('sidecar: no stem is pending any more; a missing sidecar fails for every product capture', () => {
  // The capture pass wrote the eleven wave 5 sidecars (394f247), so the warn-only list is gone (coordinator, 2026-12-14).
  const d = noOutline();
  const shot = d.exercises[0].steps[0].screenshot;
  Object.assign(shot, { light: '/screenshots/sample-placeholder/t0-studio-home.light.webp', dark: '/screenshots/sample-placeholder/t0-studio-home.dark.webp' });
  const all = checkLab(d, `src/content/labs/${d.slug}.md`, { slugs: [d.slug], today: new Date('2026-12-13'), release: false, labels, journeys, scenarios, readSidecar: () => null });
  assert.ok(all.some((x) => x.level === 'error' && x.rule === 'capture' && /t0-studio-home\.json/.test(x.message)));
  assert.ok(!all.some((x) => x.level === 'warn' && x.rule === 'capture' && /sidecar/.test(x.message)));
  assert.equal(checks.SIDECAR_PENDING, undefined);
});

test('naming: a released lab keeps its pictures in public/screenshots/<slug>/', () => {
  const d = released();
  Object.assign(d.exercises[0].steps[0].screenshot, { light: '/screenshots/l200/new-agent.light.webp', dark: '/screenshots/l200/new-agent.dark.webp' });
  assert.ok(has(run(d), 'capture', /public\/screenshots\/sample-placeholder\//));
});

/* ---------- S7 stays strict: how to teach "not needed" (owner decision, 2026-12-13) ---------- */

test('S7: a quiz never asks "Do you need a solution?" on a retrieval page; it asks what you need', () => {
  const asks = v2();
  asks.quiz.questions[0] = { type: 'single', question: 'Do you need a solution?', options: [{ text: 'No', correct: true, why: 'It lives in Microsoft Copilot.' }, { text: 'Yes', correct: false, why: 'Not on this path.' }] };
  assert.ok(has(run(asks), 'infrastructure', /Do you need a solution/));
  const pattern = v2();
  pattern.quiz.questions[0] = { type: 'single', question: 'What do you need to build this?', options: [
    { text: 'A work or school account that opens Copilot Chat', correct: true, why: 'That is all this path needs.' },
    { text: 'An environment', correct: false, why: 'Not on this path. Environments start at the task path.' },
    { text: 'A solution', correct: false, why: 'Not on this path.' },
    { text: 'A publisher', correct: false, why: 'Not on this path.' },
  ] };
  assert.ok(!has(run(pattern), 'infrastructure', /./));
});
