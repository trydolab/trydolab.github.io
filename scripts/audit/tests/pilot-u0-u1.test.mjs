// Pilot U0 and U1 on contract v2: the path position, honest completion, and the stricter capture
// rules the S2 critic asked for (critic-s2-contract.md, fixes 3, 4, 6, 8 and 9), applied to U1 now.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { checkLab, checkMission } from '../checks.mjs';
import { labSchema, sidecarSchema, NO_INFRA_ROWS, CAPTION_MAX_WORDS, requiredExerciseIds } from '../../../src/lib/lab-schema.mjs';
import { loadLabels } from '../../../src/lib/labels.mjs';
import { JOURNEYS_DRAFT, completionSteps, journeyIndex } from '../../../src/lib/journey-index.mjs';
import { loadScenarios, scenarioSchema } from '../../../src/lib/scenarios.mjs';
import { pathPosition } from '../../../src/lib/path-step.mjs';
import { exerciseTicks } from '../../../src/lib/practice-marks.mjs';
import { glance } from '../../../src/lib/glance.mjs';
import { beforeAfterResult } from '../../../src/data/before-after.mjs';
import { sizeOfFile } from '../../../src/lib/image-size.mjs';
import { captureToday } from '../capture-today.mjs';

const U1 = 'src/content/labs/level-50-see-it.md';
const front = (file) => parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))[1]);
const u1 = labSchema.parse(front(U1));
const journeys = journeyIndex({ draft: readFileSync(JOURNEYS_DRAFT, 'utf8') });
const scenarios = loadScenarios();
// "Today" is the newest capture day of U1's pictures, from the one helper every real-lab test uses (#69,
// scripts/audit/capture-today.mjs): a new capture day never breaks this test, the future-date rule still runs, and the
// helper refuses a capture day later than the real clock allows.
const today = captureToday(['level-50-see-it']);
// The same helpers the audit gives checkMission (scripts/audit/index.mjs).
const ctx = {
  slugs: ['level-50-see-it', 'level-100-ask-and-delegate'], today, release: false, labels: loadLabels(), journeys, scenarios,
  body: readFileSync(U1, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, ''),
  imageSize: (src) => sizeOfFile(`public${src}`, null),
  readSidecar: (src) => (existsSync(`public${src}`) ? JSON.parse(readFileSync(`public${src}`, 'utf8')) : null),
};
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
const sentences = (s) => String(s).split(/(?<=[.!?])\s+/).filter((x) => x.trim()).length;

test('U1 is a Use mission page on the use-copilot path, with no foundations and no harness', () => {
  assert.equal(u1.stage, 'use');
  assert.deepEqual(u1.journeys, ['use-copilot']);
  assert.equal(u1.harness, 'none');
  for (const row of NO_INFRA_ROWS) assert.equal(u1.infrastructure[row], 'not-needed', row);
  assert.equal(u1.track, undefined, 'v2 pages use scenario_id, not track');
  assert.ok(u1.scenario_id && scenarios.has(u1.scenario_id));
  for (const field of ['why', 'keep']) assert.ok(u1[field], field);
  assert.ok(u1.model?.plain && u1.traps?.length);
  assert.deepEqual(checkMission(u1, U1, ctx), []);
  assert.deepEqual(checkLab(front(U1), U1, ctx).filter((x) => x.level === 'error'), []);
});

test('U1 is released: every picture is a real, dated light and dark pair, so it is not a placeholder', () => {
  const shots = u1.exercises.flatMap((e) => e.steps).map((s) => s.screenshot).filter(Boolean);
  assert.equal(shots.length, 12);
  for (const s of shots) {
    assert.equal(s.placeholder, false, s.light);
    assert.equal(s.dark_status, 'real', s.light);
    assert.match(s.light, /\.light\.webp$/);
    assert.equal(s.dark, s.light.replace('.light.webp', '.dark.webp'));
  }
  assert.equal(u1.placeholder, false);
  assert.equal(u1.last_verified.toISOString().slice(0, 10), '2026-12-13');
});

test('sidecar contract: the two site pictures stay valid without a sidecar; a product picture does not', () => {
  const without = (gone) => ({ ...ctx, readSidecar: (src) => (gone.test(src) ? null : ctx.readSidecar(src)) });
  const captureErrors = (c) => checkMission(u1, U1, c).filter((x) => x.rule === 'capture');
  assert.deepEqual(captureErrors(without(/\/(sim-inbox|l50-setup)\.json$/)), []);
  assert.ok(captureErrors(without(/\/copilot-cowork-mode\.json$/)).some((x) => /needs its sidecar public\/screenshots\/level-50-see-it\/copilot-cowork-mode\.json/.test(x.message)));
});

test('no U1 capture is dated in the future, and the future-date rule still catches one', () => {
  // The real clock, with one day of slack for time zones: a capture day written ahead of UTC is still today.
  const tomorrow = new Date(Date.now() + 864e5);
  assert.doesNotThrow(() => captureToday(['level-50-see-it']), 'no sidecar is dated after the real clock allows');
  for (const s of u1.exercises.flatMap((e) => e.steps).map((x) => x.screenshot).filter(Boolean)) assert.ok(s.captured <= tomorrow, `${s.light} is dated after today`);
  // A step dated one day after the newest capture day fails the audit's rule.
  const raw = front(U1);
  const shot = raw.exercises.flatMap((e) => e.steps).find((x) => x.screenshot).screenshot;
  shot.captured = new Date(today.getTime() + 864e5).toISOString().slice(0, 10);
  assert.ok(checkLab(raw, U1, ctx).some((x) => x.level === 'error' && /capture date is in the future/.test(x.message)));
});

test('U1 pictures meet the stricter capture rules, and each box matches its sidecar', () => {
  u1.exercises.forEach((e, i) => e.steps.forEach((s, j) => {
    const where = `exercise ${i + 1} step ${j + 1}`;
    // A step that names a product label or says Select, Open or Turn on needs a picture, not a card.
    if (/\{\{ui:|\b(?:Select|Open|Turn on)\b/i.test(s.instruction)) assert.ok(s.screenshot, `${where} needs a screenshot`);
    const shot = s.screenshot;
    if (!shot) return;
    assert.ok(shot.caption && words(shot.caption) <= CAPTION_MAX_WORDS, `${where} caption`);
    assert.ok(shot.highlight?.marks?.length, `${where} highlight`);
    assert.match(shot.alt, /outlined/i, `${where} alt text names the outline`);
    const size = sizeOfFile(`public${shot.light}`, null);
    const sidecar = JSON.parse(readFileSync(`public${shot.light.replace('.light.webp', '.json')}`, 'utf8'));
    assert.ok(sidecarSchema.safeParse(sidecar).success, `${where} sidecar matches sidecarSchema`);
    assert.equal(sidecar.captured_at, shot.captured.toISOString().slice(0, 10), `${where} sidecar date`);
    assert.ok(shot.light.startsWith('/screenshots/level-50-see-it/'), `${where} lives in the lab's own folder`);
    // Run 4's captures carry their outline (burned); this site's own pictures are outlined by the page (overlay)
    // and marked source: site, the only pictures that may skip the redaction sidecar (they still have one).
    const site = /\/(sim-inbox|l50-setup)\./.test(shot.light);
    assert.equal(shot.highlight.mode, site ? 'overlay' : 'burned', `${where} mode`);
    assert.equal(shot.source, site ? 'site' : 'product', `${where} source`);
    for (const h of shot.highlight.marks) {
      assert.ok(String(s.instruction).includes(`(${h.n})`), `${where} text names marker ${h.n}`);
      assert.ok(h.box.x + h.box.width <= size.width && h.box.y + h.box.height <= size.height, `${where} box fits the picture`);
      for (const theme of ['light', 'dark']) {
        const found = sidecar.themes[theme].boxes.find((b) => b.n === h.n);
        assert.ok(found, `${where} ${theme} sidecar has marker ${h.n}`);
        const px = { x: (found.x * size.width) / 100, y: (found.y * size.height) / 100, width: (found.w * size.width) / 100, height: (found.h * size.height) / 100 };
        for (const k of ['x', 'y', 'width', 'height']) assert.ok(Math.abs(px[k] - h.box[k]) <= 2, `${where} ${theme} marker ${h.n} ${k}`);
      }
    }
  }));
});

test('the U0 and U1 scenario cards are two sentences and 25 words or fewer per line', () => {
  for (const id of ['bright-bikes-priya', 'bright-bikes-monday']) {
    const card = scenarioSchema.parse(scenarios.get(id).raw);
    for (const k of ['who', 'today', 'build']) {
      assert.ok(sentences(card[k]) <= 2, `${id}.${k} sentences`);
      assert.ok(words(card[k]) <= 25, `${id}.${k} words`);
    }
  }
});

test('path position: U0 is step 1 of 4 (practice), U1 is step 2 of 4, with previous and next', () => {
  const u0 = pathPosition(journeys, { page: '/try-one/' }, '/b');
  assert.equal(u0.journey.id, 'use-copilot');
  assert.equal(`${u0.n} of ${u0.total}`, '1 of 4');
  assert.equal(u0.step.kind, 'practice');
  assert.equal(u0.prev, undefined);
  assert.equal(u0.next.href, '/b/labs/level-50-see-it/');
  const p = pathPosition(journeys, { slug: 'level-50-see-it' }, '/b');
  assert.equal(`${p.n} of ${p.total}`, '2 of 4');
  assert.equal(p.prev.href, '/b/try-one/');
  assert.equal(p.next.href, '/b/labs/level-100-ask-and-delegate/');
  assert.deepEqual(p.steps.map((s) => s.current), [false, true, false, false]);
  assert.equal(pathPosition(journeys, { slug: 'no-such-lab' }), undefined);
});

test('U0 never counts toward the path; U1 counts only while it is not a draft', () => {
  const steps = completionSteps(journeys.journeys.get('use-copilot'), new Map([['level-50-see-it', u1]])).map((s) => s.id);
  assert.ok(!steps.includes('U0'));
  assert.deepEqual(steps, ['U1']);
  // A placeholder U1 would be a draft, and a draft never counts.
  assert.deepEqual(completionSteps(journeys.journeys.get('use-copilot'), new Map([['level-50-see-it', { ...u1, placeholder: true }]])).map((s) => s.id), []);
});

test('U1 is done from its three required exercises and the quiz; the optional card and stretch never block it', () => {
  // Critic fix 5: most pilot learners do not lead a team, so the pilot card (exercise 4) is optional too.
  assert.deepEqual(requiredExerciseIds(u1), ['exercise-1', 'exercise-2', 'exercise-3']);
  assert.equal(u1.exercises[3].optional, true);
  assert.equal(u1.exercises[4].optional, true);
  const ticks = { 'exercise-1': true, 'exercise-2': true, 'exercise-3': true };
  assert.equal(exerciseTicks(ticks, requiredExerciseIds(u1)), 3);
  assert.equal(exerciseTicks({ 'exercise-4': true, 'exercise-5': true }, requiredExerciseIds(u1)), 0);
  assert.equal(exerciseTicks({ 'exercise-1': true, 'exercise-2': true }, 2), 2);

  const site = { labs: [{ slug: u1.slug, level: 50, title: u1.title, floor: 'chat', exercises: 3, required: requiredExerciseIds(u1) }], inboxSize: 10, trapsRight: [], thisMonday: '2026-12-07' };
  const quiz = { best: 3, last: 3, total: 3, attempts: 1, passed: true, at: '2026-12-13T10:00:00Z' };
  const state = (labTicks) => glance({ v: 1, days: [], labs: { [u1.slug]: { ticks: labTicks, checks: {}, quiz } } }, site).labs[0].state;
  assert.equal(state({}), 'quiz', 'a quiz-only pass is never done');
  assert.equal(state({ 'exercise-4': true, 'exercise-5': true }), 'quiz', 'the optional exercises alone are not done');
  assert.equal(state(ticks), 'done');
});

test('U1 reaches Copilot early: a short practice-inbox sort, then the invoice catch, then the timed email', () => {
  // Critic fix 1: no download in exercise 1, and the "Overcharge" moment comes before the timing exercise.
  assert.deepEqual(u1.exercises.map((e) => e.verb), ['Look', 'Catch', 'Ask', 'Decide', 'Stretch']);
  const look = u1.exercises[0];
  assert.ok(look.minutes <= 3);
  assert.match(look.steps[0].instruction, /^Open the Practice inbox from the link below\./);
  // Steps have no left menu (pilot preview #72), so the step links the page directly.
  assert.deepEqual(look.steps[0].link, { href: '/simulator/', text: 'Practice inbox' });
  assert.ok(!look.steps.some((s) => /unzip|text editor|Notepad/i.test(`${s.instruction} ${s.help ?? ''}`)), 'exercise 1 needs no download');
  assert.equal(u1.exercises.reduce((n, e) => n + e.minutes, 0), u1.duration);
  // Fix 4: the invoice step asks for the line on what Copilot did not check; the reveal does not call it a lie.
  assert.match(u1.exercises[1].steps[2].instruction, /what it did not check/);
  assert.doesNotMatch(u1.exercises[1].reveal, /it was wrong/);
});

test('U1 says what Copilot Chat can read, as Microsoft Learn does (critic fix 3)', () => {
  const text = JSON.stringify(u1);
  assert.doesNotMatch(text, /It only reads what you paste in|Chat only reads what you give it|Copilot Chat reads only what you paste in|no sneaky peeking|inbox stays closed/i);
  assert.ok(u1.setup.own_account.some((l) => /Without a Copilot licence/.test(l) && /Work IQ/.test(l) && /Outlook/.test(l)));
  for (const url of ['privacy-and-protections#organizational-data', 'release-notes#august-25,-2026', 'copilot-overview']) assert.ok(u1.sources.some((s) => s.url.includes(url)), url);
});

test('the audit fails a lab whose every exercise is optional, so a quiz pass alone can never finish it', () => {
  const raw = front(U1);
  assert.deepEqual(checkLab(raw, U1, ctx).filter((x) => x.rule === 'completion'), []);
  const allOptional = { ...raw, exercises: raw.exercises.map((e) => ({ ...e, optional: true })) };
  assert.ok(checkLab(allOptional, U1, ctx).some((x) => x.level === 'error' && x.rule === 'completion' && /quiz pass alone/.test(x.message)));
});

test('the before and after box uses the learner\'s own numbers, never counts a wrong answer and never blames them', () => {
  assert.equal(beforeAfterResult('', '2', true), 'Type both times in minutes first.');
  assert.equal(beforeAfterResult('5', '2', false), "Now check Copilot's two lines against Sam's email. Tick the box if they are right.");
  assert.equal(beforeAfterResult('5', '2', true), 'You saved about 3 minutes on one email. That is your own number, from your own test.');
  assert.equal(beforeAfterResult('2', '1', true), 'You saved about 1 minute on one email. That is your own number, from your own test.');
  assert.equal(beforeAfterResult('1.2', '0.7', true), 'You saved about 0.5 minutes on one email. That is your own number, from your own test.');
  assert.match(beforeAfterResult('1', '2.5', true), /^By hand was faster this time\. That is normal for one short email/);
  assert.match(beforeAfterResult('2', '2', true), /^Same time both ways/);
  for (const [b, a, r] of [['5', '2', false], ['1', '2.5', true], ['2', '2', true]]) {
    assert.doesNotMatch(beforeAfterResult(b, a, r), /Fast but wrong|clearer prompt|Fix the prompt/);
  }
});

test('U1 never copies a file and then a prompt over it, and says "switch", not "toggle" (tester U0-U1)', () => {
  const steps = u1.exercises.flatMap((e) => e.steps);
  steps.forEach((s, k) => {
    if (!s.prompt) return;
    const t = String(s.instruction);
    // Paste the prompt first, then copy the file. Copying the prompt after the file would empty the clipboard.
    const copy = t.search(/\bcopy\b/i);
    const paste = t.search(/\bpaste this prompt\b/i);
    assert.ok(paste >= 0, t);
    if (copy >= 0) assert.ok(paste < copy, t);
    const prev = steps[k - 1];
    if (prev && !prev.prompt) assert.doesNotMatch(String(prev.instruction), /\bcopy all\b/i, prev.instruction);
  });
  assert.doesNotMatch(JSON.stringify(u1.exercises), /\btoggle\b/i);
  // Step 1.1 shows this site's practice inbox, not a text editor, so its caption says so.
  const inbox = steps.find((s) => s.screenshot?.light.includes('/sim-inbox.'));
  assert.match(inbox.screenshot.caption, /practice inbox/i);
});
