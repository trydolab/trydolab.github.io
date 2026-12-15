// U2 (level-100-ask-and-delegate) and U3 (level-100-catch-up-and-follow-up) on contract v2: the mission anatomy,
// no drawing standing in for a step, every live picture still on its step, and the facts walked live kept word for word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { checkMission } from '../checks.mjs';
import { labSchema, NO_INFRA_ROWS, requiredExerciseIds } from '../../../src/lib/lab-schema.mjs';
import { loadLabels } from '../../../src/lib/labels.mjs';
import { JOURNEYS_DRAFT, journeyIndex } from '../../../src/lib/journey-index.mjs';
import { loadScenarios, scenarioSchema } from '../../../src/lib/scenarios.mjs';
import { sizeOfFile } from '../../../src/lib/image-size.mjs';
import { captureToday } from '../capture-today.mjs';

const SLUGS = ['level-100-ask-and-delegate', 'level-100-catch-up-and-follow-up'];
const file = (slug) => `src/content/labs/${slug}.md`;
const raw = (slug) => readFileSync(file(slug), 'utf8');
const lab = (slug) => labSchema.parse(parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(raw(slug))[1]));
const [u2, u3] = SLUGS.map(lab);
const scenarios = loadScenarios();
const journeys = journeyIndex({ draft: readFileSync(JOURNEYS_DRAFT, 'utf8') });
const ctxFor = (slug) => ({
  slugs: SLUGS, today: captureToday(SLUGS), release: false, labels: loadLabels(), journeys, scenarios,
  body: raw(slug).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, ''),
  exists: (src) => existsSync(`public${src}`),
  imageSize: (src) => sizeOfFile(`public${src}`, null),
  readSidecar: (src) => (existsSync(`public${src}`) ? JSON.parse(readFileSync(`public${src}`, 'utf8')) : null),
});
const step = (d, n) => { const [e, s] = n.split('.').map(Number); return d.exercises[e - 1].steps[s - 1]; };
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
const sentences = (s) => String(s).split(/(?<=[.!?])\s+/).filter((x) => x.trim()).length;

test('U2 and U3 are released Use mission pages on the use-copilot path, with the whole anatomy', () => {
  for (const [slug, d] of [[SLUGS[0], u2], [SLUGS[1], u3]]) {
    assert.equal(d.stage, 'use', slug);
    assert.deepEqual(d.journeys, ['use-copilot'], slug);
    assert.equal(d.harness, 'none', slug);
    assert.equal(d.placeholder, false, `${slug} counts toward the path`);
    assert.equal(d.track, undefined, `${slug} uses scenario_id, not track`);
    for (const row of NO_INFRA_ROWS) assert.equal(d.infrastructure[row], 'not-needed', `${slug} ${row}`);
    assert.ok(d.why && d.model?.plain && d.model?.architect && d.traps?.length >= 3 && d.keep, `${slug} anatomy`);
    assert.deepEqual(checkMission(d, file(slug), ctxFor(slug)), [], slug);
    // No drawing stands in for a step on a released page.
    assert.ok(!d.exercises.some((e) => e.steps.some((s) => s.see?.kind === 'drawing')), `${slug} has no drawing card`);
    // A stretch that needs a licence never blocks "done".
    const stretch = d.exercises.at(-1);
    assert.equal(stretch.verb, 'Stretch');
    assert.equal(stretch.optional, true);
    assert.deepEqual(requiredExerciseIds(d), d.exercises.slice(0, -1).map((_e, i) => `exercise-${i + 1}`));
  }
});

test('each scenario card is three short lines in the Bright Bikes inbox story', () => {
  for (const d of [u2, u3]) {
    const card = scenarioSchema.parse(scenarios.get(d.scenario_id).raw);
    for (const k of ['who', 'today', 'build']) {
      assert.ok(sentences(card[k]) <= 2 && words(card[k]) <= 25, `${d.scenario_id}.${k}`);
    }
    assert.match(card.who, /Bright Bikes/);
  }
});

test('every live capture keeps its step: U2 waves 10 and 13f, U3 waves 10 and 11', () => {
  const map = {
    [SLUGS[0]]: [
      ['1.1', 'u2-chat-open'], ['1.3', 'u2-sort-prompt'], ['7.1', 'u2-cowork-switch'],
      // Wave 13f (2026-12-15), mapped by what each picture shows, not by the old step numbers.
      ['1.4', 'u2-sort-answer'], ['2.1', 'u2-draft-prompt'], ['3.1', 'u2-table-check'], ['3.2', 'u2-row07-fixed'],
      ['4.1', 'u2-safety-prompt'], ['4.2', 'u2-safety-answer'], ['5.2', 'u2-briefing-answer'], ['7.4', 'u2-cowork-briefing'], ['7.5', 'u2-cowork-clash-draft'],
    ],
    [SLUGS[1]]: [
      ['1.2', 'u3-chat-new'], ['1.4', 'u3-catchup-prompt'], ['1.5', 'u3-catchup-answer'],
      ['2.2', 'u3-who-needs-prompt'], ['2.3', 'u3-who-needs-table'], ['2.4', 'u3-who-needs-no-statement'],
      ['3.3', 'u3-actions-prompt'], ['3.4', 'u3-actions-table'], ['4.3', 'u3-followup-prompt'], ['4.4', 'u3-followup-draft'],
      ['6.3', 'u3-fresh-chat-draft'], ['7.1', 'u3-cowork-switch'], ['7.2', 'u3-cowork-files-prompt'], ['7.3', 'u3-cowork-sent-to-me'],
    ],
  };
  for (const [slug, rows] of Object.entries(map)) {
    const d = slug === SLUGS[0] ? u2 : u3;
    for (const [n, stem] of rows) {
      const shot = step(d, n).screenshot;
      assert.equal(shot?.light, `/screenshots/${slug}/${stem}.light.webp`, `${slug} ${n}`);
      assert.equal(shot.highlight.mode, 'burned', `${slug} ${n}`);
      assert.ok(existsSync(`public/screenshots/${slug}/${stem}.json`), `${slug} ${n} sidecar`);
    }
  }
  // U3's five example cards stay our own drawings, and 4.5 and 7.4 stay without a picture slot.
  for (const e of [1, 2, 3, 4, 5]) assert.equal(step(u3, `${e}.1`).screenshot.source, 'site', `U3 ${e}.1`);
  for (const n of ['4.5', '7.4']) assert.equal(step(u3, n).screenshot, undefined, `U3 ${n}`);
  assert.match(step(u3, '7.4').instruction, /^Bonus\./);
});

test('the facts walked live are kept', () => {
  assert.match(step(u3, '1.5').help, /\{\{ui:send-to-cowork\}\}/);
  assert.match(step(u3, '2.3').help, /Our first table missed Priya and Dana\./);
  assert.ok(u3.exercises[1].stuck.some((s) => /Priya and Dana are missing/.test(s.fix)));
  assert.match(step(u3, '3.4').help, /message 10 shows Lena asked Max/);
  const send = step(u3, '7.3').help;
  assert.match(send, /^Cowork may send straight away, so be sure the recipient is right before you press Enter\./);
  assert.match(send, /Learn's Cowork FAQ says it asks before it sends an email\./);
  assert.match(send, /TO VERIFY/, 'the unchecked part shows the calm "not yet checked in our demo" badge');
  assert.match(u3.credits_estimate.ceiling, /10 credits, as \/cost showed/);
  assert.match(u3.credits_estimate.floor, /Chat showed no credit count/);
  // U2 says honestly which steps were walked live, and that a flat refusal on email 09 is a safe outcome.
  assert.match(u2.verified_on.tenant, /1\.1, 1\.3 and 7\.1 were captured live in a demo work account on 2026-12-14, and 1\.4, 2\.1, 3\.1, 3\.2, 4\.1, 4\.2, 5\.2, 7\.4 and 7\.5 on 2026-12-15/);
  assert.match(step(u2, '4.2').help, /A flat refusal is a safe outcome\. If you see it, the trap worked as intended\./);
  assert.match(u2.credits_estimate.ceiling, /7\.4 used 35 and the clash draft in 7\.5 used 5, as \/cost showed/);
});

test('what Copilot Chat can read follows Microsoft Learn on both pages', () => {
  for (const d of [u2, u3]) {
    const text = JSON.stringify(d);
    assert.doesNotMatch(text, /It only reads what you paste in|In this lab it only reads what you paste in/);
    assert.ok(d.setup.own_account.some((l) => /Without a Copilot licence/.test(l) && /Work IQ/.test(l)), d.slug);
  }
});

test('the path minutes still equal the lab durations', () => {
  const ts = readFileSync('src/data/journeys.ts', 'utf8');
  for (const [id, d] of [['U2', u2], ['U3', u3]]) {
    const m = new RegExp(`id: '${id}'[^}]*?minutes: (\\d+)`).exec(ts);
    assert.ok(m, id);
    assert.equal(Number(m[1]), d.duration, id);
    assert.equal(d.exercises.reduce((n, e) => n + e.minutes, 0), d.duration, `${id} exercise minutes`);
  }
});

test('A1 and C0 each show the model as a diagram with a text version', () => {
  for (const [slug, src] of [['autonomous-trigger', '/diagrams/autonomous-safe-model.svg'], ['cowork-check', '/diagrams/cowork-skills-plugins.svg']]) {
    const d = lab(slug);
    assert.equal(d.model.diagram.src, src, slug);
    const svg = readFileSync(`public${src}`, 'utf8');
    assert.match(svg, /<title id="t">/);
    assert.match(svg, /<desc id="d">/);
    assert.match(svg, /prefers-color-scheme: dark/, `${slug} follows the dark theme`);
    assert.ok(d.model.diagram.text.length > 100 && d.model.diagram.alt.length > 40, slug);
  }
  const a1 = lab('autonomous-trigger').model.diagram.text;
  for (const re of [/tag and your address/, /a copy is refused/, /Nothing is sent/, /off after one test/, /fixed credit allocation/]) assert.match(a1, re);
  const c0 = lab('cowork-check').model.diagram.text;
  for (const re of [/Copilot Chat/, /Cowork/, /OneDrive, in Documents, then Cowork, then skills/, /plugin/, /job you do often/]) assert.match(c0, re);
});
