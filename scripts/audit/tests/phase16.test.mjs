// Phase 16: journey-first front door. The journeys data, its validator, the views, the journey bar,
// honest progress, the path picker and the sidebar. Plain Node: no browser, no build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { JOURNEYS, GROUPS } from '../../../src/data/journeys.ts';
import { PICK_WORDS, barsForPath, formatMinutes, journeyProgress, labState, pickJourney, questionsFor, validateJourneys, viewJourney, withJourney } from '../../../src/lib/journeys.ts';
import { journeySidebar } from '../../../src/lib/journeys-sidebar.ts';
import { readProgressFile } from '../../../src/scripts/progress.ts';
import { checkJourneys, labsFromFiles, pageExists, JOURNEYS_TEXT } from '../journeys.mjs';
import { checkReadability } from '../checks.mjs';
import { shouldPrecache } from '../../pwa/pwa.mjs';
import { journeyIndex } from '../../../src/lib/journey-index.mjs';
import { pathPosition } from '../../../src/lib/path-step.mjs';
import { journeyProgress as trackProgress, resumeTarget } from '../../../src/lib/journey-progress.ts';

const labs = labsFromFiles();
const clone = () => structuredClone(JOURNEYS);
const problems = (journeys) => validateJourneys(journeys, { labs, pageExists });
// Since #76 every path has a ready step, so the "nothing ready" rules use a copy of the task path with every step coming soon.
// Since #81 every step on every path is built, so rules about coming-soon steps use a copy with one step made soon.
const makeSoon = (journeys, jid = 'autonomous-agent', sid = 'A2') => {
  const s = journeys.find((x) => x.id === jid).steps.find((x) => x.id === sid);
  delete s.lab;
  Object.assign(s, { soon: 'Planned.', status: 'new' });
  return s;
};
const allSoon = (j) => ({ ...j, steps: j.steps.map(({ lab, page, with: _with, ...s }) => ({ ...s, soon: 'Planned.', status: 'new' })) });
const views = JOURNEYS.map((j) => viewJourney(j, labs));
const view = (id) => views.find((v) => v.journey.id === id);
const counts = Object.fromEntries(Object.values(labs).map((l) => [l.slug, l.exercises]));
const ticks = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`exercise-${i + 1}`, true]));

test('journeys: the real data passes every rule', () => {
  assert.deepEqual(checkJourneys(), []);
});

test('journeys: ids, groups and order follow the blueprint', () => {
  assert.deepEqual(JOURNEYS.map((j) => j.id), ['use-copilot', 'retrieval-agent', 'cowork-skills', 'task-agent', 'autonomous-agent', 'architect-tour']);
  assert.deepEqual(GROUPS.map((g) => g.id), ['microsoft-365', 'power-platform']);
  assert.deepEqual(JOURNEYS.map((j) => j.group), ['microsoft-365', 'microsoft-365', 'microsoft-365', 'power-platform', 'power-platform', 'power-platform']);
  assert.equal(JOURNEYS[0].steps[0].page, '/try-one/');
  assert.equal(JOURNEYS[0].steps[0].kind, 'practice');
  assert.deepEqual(GROUPS.map((g) => g.heading), ['In Microsoft Copilot', 'In Copilot Studio']);
});

test('journeys: steps, status and optional match the final draft', () => {
  const want = {
    'use-copilot': 'U0 U1 U2 U3',
    'retrieval-agent': 'R0 R1 R2 R3 R4 R5 R6',
    'cowork-skills': 'C0 C1 C3 C2 C4',
    'task-agent': 'T0 F2 F3 T1 T2 T3 F4 F5 T4 F10 F9 F8 T5 T6',
    'autonomous-agent': 'A0 A0b A2 A1 A3 F6 F11 A4 F12',
    'architect-tour': 'F0 F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12',
  };
  for (const j of JOURNEYS) assert.equal(j.steps.map((s) => s.id).join(' '), want[j.id], j.id);
  const optional = JOURNEYS.flatMap((j) => j.steps.filter((s) => s.optional).map((s) => `${j.id}/${s.id}`));
  assert.deepEqual(optional, ['cowork-skills/C2', 'cowork-skills/C4', 'task-agent/T5', 'task-agent/T6', 'autonomous-agent/A0b']);
  // Go further (row 23): T5 and T6 come after the core steps, and are the only steps marked further.
  const further = JOURNEYS.flatMap((j) => j.steps.filter((s) => s.further).map((s) => `${j.id}/${s.id}`));
  assert.deepEqual(further, ['task-agent/T5', 'task-agent/T6']);
  const step = (j, s) => JOURNEYS.find((x) => x.id === j).steps.find((x) => x.id === s);
  assert.deepEqual(step('task-agent', 'T0').infra, ['m365-account']);
  assert.deepEqual(step('autonomous-agent', 'A0').infra, ['dev-environment', 'test-environment', 'studio-access']);
  assert.ok(step('autonomous-agent', 'A1').infra.includes('passed-safety-replay'));
  assert.equal(JOURNEYS.find((j) => j.id === 'cowork-skills').needs.credits, 'needed');
});

test('validator: a coming-soon step must say what you will have', () => {
  const j = clone();
  makeSoon(j).soon = '  ';
  assert.ok(problems(j).some((p) => p.includes('must say what you will have')));
});

test('validator: a step needs exactly one target', () => {
  const j = clone();
  j[0].steps[1].page = '/monday/';
  assert.ok(problems(j).some((p) => p.includes('exactly one of page, lab or soon')));
  const k = clone();
  delete k[0].steps[1].lab;
  assert.ok(problems(k).some((p) => p.includes('exactly one of page, lab or soon')));
});

test('validator: a lab step takes its minutes from the lab, so the path data and the page agree (parity critic row 16)', () => {
  const j = clone();
  j[0].steps[1].minutes += 5;
  assert.ok(problems(j).some((p) => p.includes("must be the lab's duration")));
  assert.deepEqual(problems(clone()).filter((p) => p.includes("lab's duration")), []);
});

test('validator: a step and a lab offered alongside it use the lab title, one name per lab (rubric row 16)', () => {
  const j = clone();
  j[0].steps[1].title = 'See it';
  assert.ok(problems(j).some((p) => p.includes('the step name must be the lab title "See it - the Monday inbox"')));
  const k = clone();
  k.find((x) => x.id === 'task-agent').meanwhile[0].title = 'Build a helper (Level 200 lab)';
  assert.ok(problems(k).some((p) => p.includes('/labs/level-200-build-a-helper/ must be called "Build the Bright Bikes helper yourself"')));
});

test('validator: unknown pages and labs fail', () => {
  const j = clone();
  j[0].steps[0].page = '/not-a-page/';
  j[0].steps[1].lab = 'not-a-lab';
  const found = problems(j);
  assert.ok(found.some((p) => p.includes('"/not-a-page/" is not a built page')));
  assert.ok(found.some((p) => p.includes('no lab called "not-a-lab"')));
});

test('validator: a Microsoft 365 journey must not need Power Platform parts', () => {
  const j = clone();
  j[1].needs.solution = 'needed';
  assert.ok(problems(j).some((p) => p.includes('must not need a solution')));
});

test('validator: the retrieval and Cowork cards say no environment or solution is needed', () => {
  for (const id of ['retrieval-agent', 'cowork-skills']) {
    assert.match(JOURNEYS.find((x) => x.id === id).lines.join(' '), /No environment or solution needed\./, id);
    const j = clone();
    const k = j.find((x) => x.id === id);
    k.lines = [k.lines[0], k.lines[1].replace(' No environment or solution needed.', '')];
    assert.ok(problems(j).some((p) => p.includes(`${id}`) && p.includes('No environment or solution needed')), id);
  }
});

test('validator: a page listed twice in one journey fails', () => {
  const j = clone();
  j[0].steps[2].with.push({ page: '/monday/', title: 'Monday Inbox', kind: 'practice', minutes: 3 });
  assert.ok(problems(j).some((p) => p.includes('a page is listed twice: /monday/')));
});

test('validator: card lines stay short', () => {
  const j = clone();
  j[2].lines = ['x'.repeat(100), 'y'.repeat(41)];
  assert.ok(problems(j).some((p) => p.includes('140 characters or fewer')));
});

test('validator: the first journey starts with a no-sign-in practice', () => {
  const j = clone();
  j.unshift(j.splice(3, 1)[0]);
  assert.ok(problems(j).some((p) => p.includes('the first journey must start with a ready practice')));
});

test('validator: journey count and group order', () => {
  const extra = clone();
  extra.push({ ...extra[5], id: 'extra-tour' });
  assert.ok(problems(extra).some((p) => p.includes('keep 4 to 6 journeys')));
  const swapped = clone();
  [swapped[2], swapped[3]] = [swapped[3], swapped[2]];
  assert.ok(problems(swapped).some((p) => p.includes('keep the group order')));
});

test('validator: a journey with nothing ready offers something to try', () => {
  const j = clone();
  j[3] = allSoon(j[3]);
  delete j[3].meanwhile;
  assert.ok(problems(j).some((p) => p.includes('must offer something ready to try')));
});

test('validator: status new means coming soon, and the other way round', () => {
  const j = clone();
  j[0].steps[1].status = 'new';
  assert.ok(problems(j).some((p) => p.includes('a step with the status new must be coming soon')));
  const k = clone();
  makeSoon(k).status = 'existing';
  assert.ok(problems(k).some((p) => p.includes('a coming-soon step must have the status new')));
});

test('validator: release and needs use known words', () => {
  const j = clone();
  j[1].steps[0].release = 'maybe';
  j[1].steps[1].infra = ['a-castle'];
  const found = problems(j);
  assert.ok(found.some((p) => p.includes('release must be must, should or could')));
  assert.ok(found.some((p) => p.includes('unknown need "a-castle"')));
});

test('validator: a lab offered as a helper must be a real lab', () => {
  const j = clone();
  j[3].meanwhile = [{ page: '/labs/not-a-lab/', title: 'Not a lab', kind: 'lab', minutes: 10 }];
  assert.ok(problems(j).some((p) => p.includes('"/labs/not-a-lab/" is not a built page')));
  const k = clone();
  k[3].meanwhile = [{ page: '/labs/sample-placeholder/', title: 'Sample', kind: 'lab', minutes: 10 }];
  assert.ok(problems(k).some((p) => p.includes('"/labs/sample-placeholder/" is not a built page')));
});

test('validator: a lab step keeps its real level', () => {
  const j = clone();
  j[0].steps[1].level = 100;
  assert.ok(problems(j).some((p) => p.includes('the lab is Level 50, not Level 100')));
});

test('view: coming-soon steps never count in time or steps', () => {
  // Since #81 every step is built, so a copy of the autonomous path with A2 coming soon shows the rule.
  const j = structuredClone(JOURNEYS);
  makeSoon(j);
  const v = viewJourney(j.find((x) => x.id === 'autonomous-agent'), labs);
  const full = view('autonomous-agent');
  assert.deepEqual(v.soon.map((s) => s.id), ['A2']);
  assert.equal(v.ready.length, full.ready.length - 1);
  assert.deepEqual(v.ready.map((s) => s.n), v.ready.map((_, i) => i + 1));
  assert.equal(v.minutes, full.minutes - labs['autonomous-guardrails'].duration);
  assert.equal(v.items.find((s) => s.id === 'A2').n, null);
  assert.equal(v.items.find((s) => s.id === 'A2').href, null);
  // A built path counts every step: Cowork's five steps, two of them optional.
  const cowork = view('cowork-skills');
  assert.deepEqual(cowork.ready.map((s) => [s.id, s.n]), [['C0', 1], ['C1', 2], ['C3', 3], ['C2', 4], ['C4', 5]]);
  assert.equal(cowork.minutes, labs['cowork-check'].duration + labs['level-100-learn-create-use-skills'].duration + labs['cowork-plugins-share'].duration);
  assert.equal(cowork.optionalMinutes, labs['cowork-projects'].duration + labs['cowork-safe-delegation'].duration);
  const use = view('use-copilot');
  assert.equal(use.minutes, 5 + labs['level-50-see-it'].duration + labs['level-100-ask-and-delegate'].duration + labs['level-100-catch-up-and-follow-up'].duration);
});

test('view: optional steps are counted apart, and the start is the first ready step', () => {
  const v = view('autonomous-agent');
  const required = v.ready.filter((s) => !s.optional).map((s) => labs[s.lab].duration);
  assert.equal(v.minutes, required.reduce((a, b) => a + b, 0));
  assert.equal(v.optionalMinutes, labs['level-200-build-a-helper'].duration);
  // A0 (import the starter) is built (#81), so it comes first; building the helper yourself (A0b) is optional.
  assert.equal(v.start.href, '/labs/autonomous-setup-import/');
});

test('view: a journey with nothing ready has no start', () => {
  const none = viewJourney(allSoon(JOURNEYS.find((j) => j.id === 'task-agent')), labs);
  assert.equal(none.start, null);
  assert.equal(none.ready.length, 0);
  // The task path has its twelve pages built (#76), plus two optional Go further steps; it starts at its setup mission.
  assert.equal(view('task-agent').start.href, '/labs/studio-setup-mission/');
  assert.equal(view('task-agent').ready.length, 14);
  assert.equal(view('task-agent').ready.filter((s) => !s.optional).length, 12);
  // The architect's tour has F0, F1 and F7 (S3, #75), the Task path's foundations F2 to F5 and F8 to F10 (#76), and the
  // autonomous path's F6, F11 and F12 (#81): every step.
  assert.equal(view('architect-tour').start.href, '/labs/foundations-map/');
  assert.deepEqual(view('architect-tour').ready.map((s) => s.id), ['F0', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12']);
  // The retrieval path is built from R0 to R6 (S4, S4b, #69); it starts at its Agent Builder check.
  assert.equal(view('retrieval-agent').start.href, '/labs/agent-builder-check/');
  assert.deepEqual(view('retrieval-agent').ready.map((s) => s.id), ['R0', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6']);
});
test('formatMinutes: plain, rounded and never zero', () => {
  assert.equal(formatMinutes(45), 'About 45 minutes');
  assert.equal(formatMinutes(3), 'About 5 minutes');
  assert.equal(formatMinutes(60), 'About 1 hour');
  assert.equal(formatMinutes(90), 'About 1.5 hours');
  assert.equal(formatMinutes(165), 'About 3 hours');
  assert.equal(formatMinutes(0), 'Coming soon');
});

test('withJourney keeps the path, the query and the hash', () => {
  assert.equal(withJourney('/try-one/', 'use-copilot'), '/try-one/?journey=use-copilot');
  assert.equal(withJourney('/try-one/#step-2', 'use-copilot'), '/try-one/?journey=use-copilot#step-2');
  assert.equal(withJourney('/a/?x=1', 'b'), '/a/?x=1&journey=b');
});

test('bar: a step shows its place, and previous and next skip coming soon', () => {
  const [bar] = barsForPath(views, '/labs/level-100-catch-up-and-follow-up/');
  assert.equal(bar.journey, 'use-copilot');
  assert.equal(bar.mode, 'step');
  assert.deepEqual([bar.step.n, bar.total], [4, 4]);
  assert.equal(bar.prev.href, '/labs/level-100-ask-and-delegate/');
  assert.equal(bar.next, null);
  const [first] = barsForPath(views, '/try-one/');
  assert.equal(first.prev, null);
  assert.equal(first.next.href, '/labs/level-50-see-it/');
});

test('bar: a practice or helper shows the step it goes with', () => {
  const [bar] = barsForPath(views, '/desks/');
  assert.equal(bar.mode, 'with');
  assert.equal(bar.step.n, 2);
  assert.equal(bar.prev.href, '/labs/level-50-see-it/');
  assert.equal(bar.next.href, '/labs/level-100-ask-and-delegate/');
  const coach = barsForPath(views, '/prompt-coach/');
  assert.equal(coach.find((b) => b.journey === 'use-copilot').step.n, 4);
  // In the retrieval path, Prompt Coach goes with R3, step 4 of 7 since #69.
  const r3 = coach.find((b) => b.journey === 'retrieval-agent');
  assert.deepEqual([r3.step.n, r3.total, r3.step.href], [4, 7, '/labs/agent-builder-instructions/']);
  // A helper that goes with a coming-soon step gets no number and no link (a copy with R3 coming soon).
  const copy = JOURNEYS.map((j) => (j.id !== 'retrieval-agent' ? j : { ...j, steps: j.steps.map(({ lab, ...s }) => (s.id === 'R3' ? { ...s, soon: 'Planned.', status: 'new' } : { ...s, lab })) }));
  const soonParent = barsForPath(copy.map((j) => viewJourney(j, labs)), '/prompt-coach/').find((b) => b.journey === 'retrieval-agent');
  assert.equal(soonParent.step.n, null);
  assert.equal(soonParent.step.href, null);
  assert.equal(soonParent.prev, null);
});

test('bar: a page in two journeys gets one bar for each', () => {
  assert.deepEqual(barsForPath(views, '/prompt-coach/').map((b) => b.journey), ['use-copilot', 'retrieval-agent']);
  assert.deepEqual(barsForPath(views, '/practice/approver-chair/').map((b) => b.journey), ['task-agent', 'autonomous-agent']);
  assert.deepEqual(barsForPath(views, '/glossary/'), []);
  assert.deepEqual(barsForPath(views, '/'), []);
});

test('bar: a shared step has its own place on each path, so All steps never jumps to the other path', () => {
  // Navigation round (21 Dec 2026): F4 from the architect tour opened as the task path's step 7 of 14.
  const index = journeyIndex({ tsModule: { JOURNEYS } });
  const f4 = { slug: 'foundations-connection-references' };
  const task = pathPosition(index, f4, '/b', 'task-agent');
  const tour = pathPosition(index, f4, '/b', 'architect-tour');
  assert.equal(`${task.journey.id} ${task.n} of ${task.total}`, 'task-agent 7 of 14');
  assert.equal(`${tour.journey.id} ${tour.n} of ${tour.total}`, 'architect-tour 5 of 13');
  assert.equal(tour.prev.href, '/b/labs/foundations-solution/');
  assert.equal(tour.next.href, '/b/labs/foundations-environment-variables/');
  // With no path named, the first path that lists the page still answers, as before.
  assert.equal(pathPosition(index, f4, '/b').journey.id, 'task-agent');
  assert.equal(pathPosition(index, f4, '/b', 'use-copilot'), undefined);
  // The bar adds the path to every step link, so the next page opens on the same path.
  assert.equal(withJourney(tour.next.href, tour.journey.id), '/b/labs/foundations-environment-variables/?journey=architect-tour');
});

test('resume: an unfinished lab picks up where you were; a lab not started or done has no resume', () => {
  // Critic (navigation round): A0b with 3 of 5 ticked, read to exercise 4, offered Next and left the lab.
  const all = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`exercise-${i + 1}`, true]));
  assert.equal(resumeTarget(undefined, 5), null);
  assert.equal(resumeTarget({ ticks: all(5) }, 5), null);
  assert.deepEqual(resumeTarget({ ticks: all(3), at: 'exercise-4-step-2' }, 5), { hash: '#exercise-4-step-2', exercise: 4 });
  assert.deepEqual(resumeTarget({ ticks: { 'exercise-1': true } }, 5), { hash: '#exercise-2-title', exercise: 2 });
  assert.deepEqual(resumeTarget({ quiz: { passed: true } }, 3), { hash: '#exercise-1-title', exercise: 1 });
  // A place saved by an older, longer version of the lab falls back to the first open exercise.
  assert.deepEqual(resumeTarget({ ticks: { 'exercise-1': true }, at: 'exercise-9-step-1' }, 5), { hash: '#exercise-2-title', exercise: 2 });
  // Continue carries the same place; a finished lab sends you on to the next step's top.
  const steps = [{ id: 'A', n: 1, href: '/labs/a/?journey=x', lab: 'a' }, { id: 'B', n: 2, href: '/labs/b/?journey=x', lab: 'b' }];
  assert.equal(trackProgress(steps, { labs: { a: { ticks: all(1), at: 'exercise-2-step-3' } } }, { a: 3, b: 2 }).nextHref, '/labs/a/?journey=x#exercise-2-step-3');
  assert.equal(trackProgress(steps, { labs: { a: { ticks: all(3) } } }, { a: 3, b: 2 }).nextHref, '/labs/b/?journey=x');
  assert.equal(trackProgress(steps, { labs: {} }, { a: 3, b: 2 }).nextHref, null);
});

test('bar: a lab offered while a path is coming soon gets that path last, as not a step', () => {
  // Without ?journey= the lab still shows the path it is a step of. From the task path it says "Not a step".
  const bars = barsForPath(views, '/labs/level-200-build-a-helper/');
  assert.deepEqual(bars.map((b) => [b.journey, b.mode]), [['autonomous-agent', 'step'], ['task-agent', 'meanwhile']]);
  const task = bars[1];
  // The task path now has fourteen ready steps (two optional); the long lab is still offered beside them, never as one of them.
  assert.deepEqual([task.step.n, task.total, task.prev, task.next], [null, 14, null, null]);
  assert.equal(task.step.title, 'Build the Bright Bikes helper yourself');
  // Safety rails, offered to read while the tour is coming soon, is not a lab, so it gets no bar.
  assert.deepEqual(barsForPath(views, '/safety/'), []);
});

test('progress: a quiz pass alone is never done', () => {
  const s = labState({ ticks: {}, checks: {}, quiz: { passed: true } }, 7);
  assert.equal(s.state, 'in-progress');
  assert.equal(s.quizPassed, true);
});

test('progress: every exercise ticked is done', () => {
  assert.equal(labState({ ticks: ticks(7), checks: {} }, 7).state, 'done');
  assert.equal(labState({ ticks: ticks(6), checks: {} }, 7).state, 'in-progress');
  assert.equal(labState(undefined, 7).state, 'not-started');
});

test('progress: old ticks past the last exercise do not count', () => {
  const stale = labState({ ticks: { 'exercise-9': true, 'exercise-8': true }, checks: {} }, 7);
  assert.equal(stale.ticks, 0);
  assert.equal(stale.state, 'not-started');
});

test('progress: practice receipts never start or finish a journey', () => {
  const p = { v: 1, labs: {}, days: [], practice: { 'sample-table': '2026-12-01', 'match-a-point': '2026-12-02' } };
  const r = journeyProgress(view('use-copilot'), p, counts);
  assert.equal(r.started, false);
  assert.equal(r.done, false);
  assert.equal(r.next, null);
  assert.equal(r.states.U0.state, 'untracked');
});

test('progress: continue goes to the step in progress, else past the last done step', () => {
  const inProgress = journeyProgress(view('use-copilot'), { labs: { 'level-50-see-it': { ticks: { 'exercise-1': true }, checks: {} } } }, counts);
  assert.equal(inProgress.next.n, 2);
  const after = journeyProgress(view('use-copilot'), { labs: { 'level-50-see-it': { ticks: ticks(counts['level-50-see-it']), checks: {} } } }, counts);
  assert.equal(after.next.n, 3);
  const skipped = journeyProgress(view('use-copilot'), { labs: { 'level-100-ask-and-delegate': { ticks: ticks(counts['level-100-ask-and-delegate']), checks: {} } } }, counts);
  assert.equal(skipped.next.n, 4);
});

test('progress: optional steps never block done', () => {
  // Every required step ticked, and the optional A0b (build the helper yourself) left alone (#81 built the path).
  const v = view('autonomous-agent');
  const done = Object.fromEntries(v.ready.filter((s) => !s.optional).map((s) => [s.lab, { ticks: ticks(counts[s.lab]), checks: {} }]));
  const r = journeyProgress(v, { labs: done }, counts);
  assert.equal(r.done, true);
  assert.equal(r.next, null);
});

test('progress: an old backup loads and reads the same', () => {
  // The shape of a Phase 9 backup: no access, no practice, no monday, a passed quiz with no ticks.
  const old = JSON.stringify({ v: 1, days: ['2026-11-02'], labs: { 'level-50-see-it': { ticks: ticks(counts['level-50-see-it']), checks: {} }, 'level-100-ask-and-delegate': { ticks: {}, checks: {}, quiz: { best: 4, last: 4, total: 4, attempts: 1, passed: true, at: '2026-11-02T10:00:00.000Z' } } } });
  const file = readProgressFile(old);
  assert.ok(file);
  const r = journeyProgress(view('use-copilot'), file.progress, counts);
  assert.equal(r.states.U1.state, 'done');
  assert.equal(r.states.U2.state, 'in-progress');
  assert.equal(r.states.U2.quizPassed, true);
  assert.equal(r.next.n, 3);
});

test('picker: each first answer leads to its path', () => {
  const want = { 'own-work': 'use-copilot', answers: 'retrieval-agent', repeat: 'cowork-skills', tasks: 'task-agent', auto: 'autonomous-agent', fit: 'architect-tour' };
  for (const [goal, journey] of Object.entries(want)) assert.equal(pickJourney({ goal, opens: 'studio', who: 'team', built: 'yes' }, JOURNEYS).journey, journey, goal);
});

test('picker: the fourth question is asked only for starts by itself', () => {
  assert.deepEqual(questionsFor('auto').map((q) => q.id), ['goal', 'opens', 'who', 'built']);
  assert.deepEqual(questionsFor('answers').map((q) => q.id), ['goal', 'opens', 'who']);
  assert.equal(pickJourney({ goal: 'auto', opens: 'studio', who: 'team' }, JOURNEYS), null);
  const no = pickJourney({ goal: 'auto', opens: 'studio', who: 'team', built: 'no' }, JOURNEYS);
  assert.equal(no.journey, 'task-agent');
  assert.equal(no.reason, PICK_WORDS.buildFirst);
});

test('picker: a task just for you suggests a Cowork skill first', () => {
  const r = pickJourney({ goal: 'tasks', opens: 'm365', who: 'me' }, JOURNEYS);
  assert.equal(r.journey, 'cowork-skills');
  assert.match(r.reason, /may not need an agent/);
});

test('picker: nothing open leads with the no-sign-in practice and what to ask IT', () => {
  const use = pickJourney({ goal: 'own-work', opens: 'none', who: 'me' }, JOURNEYS);
  assert.deepEqual([use.first.id, use.now.href, use.now.kind], ['U0', '/try-one/', 'step']);
  const task = pickJourney({ goal: 'tasks', opens: 'none', who: 'team' }, JOURNEYS);
  assert.deepEqual(task.ask, ['studio-env', 'credits']);
  // T0 is built (#76), but with nothing open the learner practises first and asks IT.
  assert.deepEqual([task.first.id, task.first.href, task.now.href], ['T0', '/labs/studio-setup-mission/', '/practice/approver-chair/']);
  assert.ok(task.notes.includes(PICK_WORDS.practice));
});

test('picker: Copilot Chat users start the retrieval path at its Agent Builder check', () => {
  const r = pickJourney({ goal: 'answers', opens: 'chat', who: 'team' }, JOURNEYS);
  // R0 is built (S4), so step 1 is a link and the learner starts there today.
  assert.deepEqual([r.first.id, r.first.href, r.ask.length], ['R0', '/labs/agent-builder-check/', 0]);
  assert.ok(r.notes.includes(PICK_WORDS.agentBuilder));
  assert.ok(!r.notes.includes(PICK_WORDS.soon));
  assert.deepEqual([r.now.href, r.now.kind], ['/labs/agent-builder-check/', 'step']);
});

test('picker: a licence starts Cowork at its check, and says billing is separate', () => {
  const r = pickJourney({ goal: 'repeat', opens: 'm365', who: 'team' }, JOURNEYS);
  // C0 is built (#85), so the check is the step to start today.
  assert.deepEqual([r.first.id, r.first.href, r.now.href, r.now.kind], ['C0', '/labs/cowork-check/', '/labs/cowork-check/', 'step']);
  assert.ok(!r.notes.includes(PICK_WORDS.soon));
  assert.ok(r.notes.includes(PICK_WORDS.billing));
  const chat = pickJourney({ goal: 'repeat', opens: 'chat', who: 'team' }, JOURNEYS);
  assert.deepEqual(chat.ask, ['m365-copilot']);
});

test('picker: Copilot Studio starts the task path at its setup mission, today', () => {
  // T0 is built (#76), so the setup mission is the step to start now, not the long Level 200 lab.
  const r = pickJourney({ goal: 'tasks', opens: 'studio', who: 'team' }, JOURNEYS);
  assert.deepEqual([r.first.id, r.now.kind, r.now.href], ['T0', 'step', '/labs/studio-setup-mission/']);
  assert.ok(!r.notes.includes(PICK_WORDS.soon));
});

test('picker: many people asking from files hear about Copilot Studio early', () => {
  assert.ok(pickJourney({ goal: 'answers', opens: 'm365', who: 'many' }, JOURNEYS).notes.includes(PICK_WORDS.many));
  assert.ok(!pickJourney({ goal: 'answers', opens: 'm365', who: 'team' }, JOURNEYS).notes.includes(PICK_WORDS.many));
});

test('picker: incomplete answers give no pick', () => {
  assert.equal(pickJourney({ goal: 'tasks', opens: 'studio' }, JOURNEYS), null);
  assert.equal(pickJourney({ goal: 'nope', opens: 'studio', who: 'me' }, JOURNEYS), null);
});
test('plain words: the journeys text passes the reading-level audit', () => {
  assert.deepEqual(checkReadability(JOURNEYS_TEXT, 'journeys').filter((f) => f.level !== 'info'), []);
});

test('sidebar: grouped by journey, numbered, and every step keeps its journey', () => {
  const groups = journeySidebar();
  assert.equal(groups[0].label, 'Paths');
  const use = groups.find((g) => g.label === 'Use Copilot every day');
  assert.deepEqual(use.items.map((i) => i.label), ['About this path', '1. Try one email', '2. See it - the Monday inbox', '3. Ask and delegate - the whole inbox', '4. Bonus: Catch up and follow up']);
  assert.ok(use.items.slice(1).every((i) => i.link.endsWith('?journey=use-copilot')));
  const retrieval = groups.find((g) => g.label === 'Build a retrieval agent');
  assert.deepEqual(retrieval.items.map((i) => i.label), ['About this path', '1. What you need, and what a retrieval agent is', '2. Build a web research agent', '3. Ground it in your files', '4. Write instructions that hold', '5. Test it and catch made-up answers', '6. Share it safely', '7. Do I need to move to Copilot Studio?']);
  // Every path has a ready step since #76, so no group says "(coming soon)", and each lists its built steps.
  assert.ok(groups.every((g) => !g.label.endsWith('(coming soon)')));
  const task = groups.find((g) => g.label === 'Build a task agent');
  assert.equal(task.items.length, 15);
  assert.deepEqual(task.items.slice(-2).map((i) => i.label), ['13. Give your agent a skill (optional)', '14. Connect more: MCP tools, connected agents and the Microsoft Copilot harness (optional)']);
  assert.ok(task.items.slice(1).every((i) => i.link.endsWith('?journey=task-agent')));
});

test('precache: journey and desk pages are kept for offline use', () => {
  for (const page of ['journeys/index.html', 'journeys/use-copilot/index.html', 'journeys/pick/index.html', 'desks/index.html', 'desks/cfo/index.html', 'tools/index.html']) {
    assert.ok(shouldPrecache(page, 40_000), page);
  }
});
