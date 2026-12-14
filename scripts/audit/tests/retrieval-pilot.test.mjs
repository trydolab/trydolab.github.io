// Session S4: the retrieval path pilot (R0, R1, R4) and the "Spot the made-up answer" practice.
// Pins the right answers, the path order and the stricter contract rules the pages are written to.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { captureToday } from '../capture-today.mjs';
import { checkLab, findInfraInstructions, instructionFields } from '../checks.mjs';
import { sizeOfFile } from '../../../src/lib/image-size.mjs';
import { labSchema, sidecarSchema, NO_INFRA_ROWS } from '../../../src/lib/lab-schema.mjs';
import { loadLabels } from '../../../src/lib/labels.mjs';
import { JOURNEYS_DRAFT, journeyIndex, pathPlace } from '../../../src/lib/journey-index.mjs';
import { loadScenarios } from '../../../src/lib/scenarios.mjs';
import { glance } from '../../../src/lib/glance.mjs';
import {
  ALL_PRACTICES, MADE_UP_ANSWERS, MADE_UP_CHECK, MADE_UP_ONE, MADE_UP_PASSES, MADE_UP_PICK, MADE_UP_SCORE, MADE_UP_SOURCES,
  PATH_PRACTICES, PRACTICES, practiceFor, practiceForJourney, practiceForLab,
} from '../../../src/data/practices.mjs';

const SLUGS = ['agent-builder-check', 'agent-builder-web-research', 'agent-builder-test-answers'];
const read = (slug) => labSchema.parse(parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${slug}.md`, 'utf8'))[1]));
const labs = Object.fromEntries(SLUGS.map((s) => [s, read(s)]));
const labels = loadLabels();
const journeys = journeyIndex({ draft: readFileSync(JOURNEYS_DRAFT, 'utf8') });
const path = journeys.journeys.get('retrieval-agent');
const right = (q) => q.options.filter((o) => o.correct).map((o) => o.text).sort();
const FOUNDATIONS = /\b(?:environments?|solutions?|publishers?|connection references?|environment variables?)\b/i;
const LABEL = /\{\{ui:([a-z0-9-]+)\}\}/g;

test('all three pages pass the audit with no errors', () => {
  const ctx = {
    // Every lab in the folder, so a link to R2 or R5 counts as a lab once that lab exists.
    slugs: readdirSync('src/content/labs').filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')),
    today: captureToday(SLUGS), release: false, labels, journeys, scenarios: loadScenarios(),
    exists: (src) => existsSync(`public${src}`), packExists: (p) => existsSync(`pack/${p}`),
    // Released pages need each burned capture's sidecar; the audit reads them the same way.
    readSidecar: (src) => (existsSync(`public${src}`) ? JSON.parse(readFileSync(`public${src}`, 'utf8')) : null),
    fileSize: (src) => (existsSync(`public${src}`) ? statSync(`public${src}`).size : 0),
  };
  for (const slug of SLUGS) {
    const raw = parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${slug}.md`, 'utf8'))[1]);
    const errors = checkLab(raw, `src/content/labs/${slug}.md`, ctx).filter((x) => x.level === 'error');
    assert.deepEqual(errors, [], slug);
  }
});

// Tester pass mutations 2 and 3: both used to pass the audit on a placeholder retrieval page.
// "Today" is the newest capture day, not a pinned date, so a new live capture never breaks the audit.
// The rule still bites: a step dated after the newest capture fails, and no capture may sit past the real clock.
test('dates: today is the newest capture day; a future-dated step still fails the audit', () => {
  const today = captureToday(SLUGS);
  assert.ok(today.getTime() <= Date.now() + 864e5, 'no capture is later than the real clock, with one day of slack');
  assert.throws(() => captureToday(SLUGS, { now: new Date(today.getTime() - 3 * 864e5) }), /later than the real clock allows/);
  const file = 'src/content/labs/agent-builder-web-research.md';
  const raw = parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))[1]);
  const ctx = {
    slugs: readdirSync('src/content/labs').filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')),
    today, release: false, labels, journeys, scenarios: loadScenarios(),
    exists: (src) => existsSync(`public${src}`), packExists: (p) => existsSync(`pack/${p}`),
    readSidecar: (src) => (existsSync(`public${src}`) ? JSON.parse(readFileSync(`public${src}`, 'utf8')) : null),
  };
  const future = (d) => checkLab(d, file, ctx).filter((x) => /capture date is in the future/.test(x.message));
  assert.deepEqual(future(raw), []);
  raw.exercises[0].steps[0].screenshot.captured = new Date(today.getTime() + 864e5).toISOString().slice(0, 10);
  assert.equal(future(raw).length, 1);
});

test('audit: Bright Bikes anywhere on a retrieval page, or a missing sidecar, is an error before release', () => {
  const sidecars = new Set();
  const ctx = {
    slugs: readdirSync('src/content/labs').filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')),
    today: captureToday(SLUGS), release: false, labels, journeys, scenarios: loadScenarios(),
    exists: (src) => existsSync(`public${src}`), packExists: (p) => existsSync(`pack/${p}`),
    readSidecar: (src) => (sidecars.has(src) ? null : existsSync(`public${src}`) ? JSON.parse(readFileSync(`public${src}`, 'utf8')) : null),
  };
  const file = 'src/content/labs/agent-builder-web-research.md';
  const fresh = () => parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))[1]);
  const errorsOf = (raw) => checkLab(raw, file, ctx).filter((x) => x.level === 'error').map((x) => `${x.rule}: ${x.message}`);
  assert.deepEqual(errorsOf(fresh()), []);
  const named = fresh();
  named.exercises[0].reveal = 'Agent Builder drafts fast, like at Bright Bikes.';
  assert.ok(errorsOf(named).some((e) => /^mission: .*never names Bright Bikes/.test(e)), 'a reveal naming Bright Bikes');
  const alt = fresh();
  alt.exercises[3].steps[0].screenshot.alt = 'The Bright Bikes view menu.';
  assert.ok(errorsOf(alt).some((e) => /never names Bright Bikes/.test(e)), 'alt text naming Bright Bikes');
  sidecars.add('/screenshots/agent-builder-web-research/r1-preview-menu.json');
  assert.ok(errorsOf(fresh()).some((e) => /^capture: .*needs its sidecar public\/screenshots\/agent-builder-web-research\/r1-preview-menu\.json/.test(e)));
});

test('retrieval contract: stage, harness, path and the five foundation rows', () => {
  for (const [slug, d] of Object.entries(labs)) {
    assert.equal(d.stage, 'retrieve', slug);
    assert.equal(d.harness, 'none', slug);
    assert.deepEqual(d.journeys, ['retrieval-agent'], slug);
    for (const row of NO_INFRA_ROWS) assert.equal(d.infrastructure[row], 'not-needed', `${slug} ${row}`);
    // R4 tests the handbook agent, which may read work files on pay-as-you-go, so credits are optional there, as in R3.
    const credits = slug === 'agent-builder-test-answers' ? 'optional' : 'not-needed';
    assert.equal(d.infrastructure.credits, credits, `${slug}: credits row matches the estimate`);
    assert.match(d.credits_estimate.floor, /^None\b/, slug);
    if (credits === 'optional') assert.match(d.credits_estimate.ceiling, /Copilot Credits/, slug);
    assert.ok(d.scenario_id && !d.track, `${slug} uses a scenario card, not the Bright Bikes track`);
    assert.ok(d.why && d.model?.plain && d.traps?.length && d.keep, `${slug} has why, model, traps and keep`);
    // Capture wave 1 (#89): every product step has a real pair, so the three labs are released, not placeholders.
    assert.equal(d.placeholder, false, `${slug} is released`);
    assert.equal(d.last_verified.toISOString().slice(0, 10), '2026-12-14', `${slug} was walked in the live capture pass`);
  }
});

test('stricter S7 rule: no foundation nouns, except "You do not need" clauses', () => {
  for (const [slug, d] of Object.entries(labs)) {
    const text = instructionFields(d).join('\n') + '\n' + d.exercises.flatMap((e) => e.steps.map((s) => s.prompt ?? '')).join('\n');
    const clauses = text.split(/(?<=[.!?:;,])\s+|\n+/);
    const bad = clauses.filter((c) => FOUNDATIONS.test(c) && !/^you do not need\b/i.test(c.trim()));
    assert.deepEqual(bad, [], slug);
    assert.deepEqual(findInfraInstructions(text), [], slug);
    assert.doesNotMatch(JSON.stringify(d), /Bright Bikes/, `${slug} never names Bright Bikes`);
  }
});

test('scenario cards: at most 2 sentences and 25 words a field', () => {
  const cards = loadScenarios();
  for (const id of new Set(Object.values(labs).map((d) => d.scenario_id))) {
    const card = cards.get(id)?.raw;
    assert.ok(card, id);
    for (const field of ['who', 'today', 'build']) {
      assert.ok(card[field].split(/(?<=[.!?])\s+/).length <= 2, `${id}.${field} sentences`);
      assert.ok(card[field].split(/\s+/).length <= 25, `${id}.${field} words`);
    }
  }
});

test('pictures: captions, paired files, boxes that fit, real captures with a sidecar in the lab folder', () => {
  for (const [slug, d] of Object.entries(labs)) {
    d.exercises.forEach((e, i) => e.steps.forEach((s, j) => {
      const where = `${slug} exercise ${i + 1} step ${j + 1}`;
      const shot = s.screenshot;
      // A released page: every step has a real capture, or a page or file card for work done on paper or in a pack file.
      if (!shot) {
        assert.ok(['page', 'file'].includes(s.see?.kind), `${where} has a capture, or a page or file card`);
        return;
      }
      assert.ok(shot.caption && shot.caption.split(/\s+/).length <= 12, `${where} caption`);
      assert.match(shot.light, /\.light\.(svg|webp)$/, where);
      assert.equal(shot.dark, shot.light.replace('.light.', '.dark.'), `${where} light and dark share a stem`);
      const real = shot.light.endsWith('.webp');
      if (shot.highlight) {
        // Real captures are burned (the capture tool drew the marks); drawings are overlay (the site draws them).
        assert.equal(shot.highlight.mode, real ? 'burned' : 'overlay', where);
        for (const t of ['light', 'dark']) {
          const size = sizeOfFile(`public${shot[t]}`, null);
          for (const h of shot.highlight.marks) assert.ok(h.box.x + h.box.width <= size.width && h.box.y + h.box.height <= size.height, `${where} mark ${h.n} fits the ${t} picture`);
        }
      }
      if (real) {
        assert.ok(shot.light.startsWith(`/screenshots/${slug}/`), `${where} keeps its pictures in its own folder`);
        assert.equal(shot.placeholder, false, `${where} a real capture is not a placeholder picture`);
        assert.ok(shot.highlight?.marks.length, `${where} a real capture names its outlined control`);
        const side = sidecarSchema.parse(JSON.parse(readFileSync(`public${shot.light.replace('.light.webp', '.json')}`, 'utf8')));
        assert.equal(side.captured_at, shot.captured.toISOString().slice(0, 10), `${where} sidecar date`);
        for (const t of ['light', 'dark']) assert.deepEqual(side.themes[t].boxes.map((b) => b.n), shot.highlight.marks.map((m) => m.n), `${where} ${t} sidecar markers`);
        assert.doesNotMatch(shot.alt, /^Placeholder/, where);
        assert.doesNotMatch(shot.alt, /Bright Bikes/, where);
      }
      const ids = [...s.instruction.matchAll(LABEL)].map((m) => m[1]);
      if (ids.length) {
        const words = ids.map((id) => labels.get(id).text);
        assert.ok(/outlined/i.test(shot.alt) || words.some((w) => shot.alt.includes(w)), `${where} alt names the control`);
      }
    }));
  }
});

// Seen to drift on screen on 2026-12-13 (real-tenant run 4). Learn still prints them; the product does not.
const DRIFTED = ['ab-search-all-websites', 'ab-only-use-specified-sources', 'ab-describe', 'ab-skip-to-configure', 'ab-view-all-agents'];
// Two of them may be named, but only in a "Learn describes it, we did not see it" sentence (critic fix 5).
const LEARN_ONLY = ['ab-search-all-websites', 'ab-only-use-specified-sources'];

test('labels: on Learn, verified only when seen on screen, never a placeholder or a drifted label', () => {
  for (const [slug, d] of Object.entries(labs)) {
    const body = readFileSync(`src/content/labs/${slug}.md`, 'utf8');
    for (const id of d.ui_labels) {
      const l = labels.get(id);
      assert.ok(l, `${slug}: ${id} exists`);
      assert.notEqual(l.text, 'TO VERIFY', `${slug}: ${id} is not a placeholder label`);
      if (LEARN_ONLY.includes(id)) {
        for (const m of body.matchAll(new RegExp(`[^.]*\\{\\{ui:${id}\\}\\}[^.]*\\.\\s+([^.]*\\.)`, 'g'))) {
          assert.match(m[0], /^\s*Learn describes/, `${slug}: ${id} is named only as something Learn describes`);
          assert.match(m[1], /^We did not see it on 13 December 2026\./, `${slug}: ${id} says we did not see it`);
        }
      } else assert.ok(!DRIFTED.includes(id), `${slug}: ${id} is not on screen any more`);
      assert.match(l.source, /^https:\/\/learn\.microsoft\.com\//, `${slug}: ${id} source`);
      // Agent Builder labels name the run that showed them. copilot-chat was verified before contract v2.
      if (l.verified) { if (id.startsWith('ab-')) assert.match(String(l.seen_in), /real-tenant-run-\d|capture-pass wave \d/, `${slug}: ${id} names the capture run`); }
      else assert.match(l.note, /TO VERIFY/, `${slug}: ${id} is marked TO VERIFY`);
      assert.ok(!l.stage_gate, `${slug}: ${id} is not a task-stage label`);
    }
  }
  for (const id of DRIFTED) {
    assert.equal(labels.get(id).verified, false, id);
    assert.match(labels.get(id).note, /DRIFT 2026-12-13/, id);
  }
});
test('path order: previous and next follow the built path steps, with titles and minutes matching the path', () => {
  // Built = a lab file exists. On this branch that is R0, R1, R4; once R2, R3, R5 and R6 land, all seven.
  const built = path.steps.map((s) => s.slug).filter((s) => existsSync(`src/content/labs/${s}.md`));
  const front = (s) => labSchema.parse(parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${s}.md`, 'utf8'))[1]));
  built.forEach((slug, i) => {
    const d = front(slug);
    assert.equal(d.prev, built[i - 1] ?? null, `${slug} prev`);
    assert.equal(d.next, built[i + 1] ?? null, `${slug} next`);
  });
  for (const [slug, d] of Object.entries(labs)) {
    const step = path.steps.find((s) => s.slug === slug);
    // The design draft's YAML cuts a title at its comma. journeys.ts must quote it; until then, match the start.
    assert.ok(d.title.startsWith(step.title), slug);
    assert.equal(d.duration, step.minutes, slug);
    assert.equal(d.level, step.level, slug);
  }
});

test('pathPlace: step numbers and the coming-soon steps between built labs', () => {
  const built = new Set(SLUGS);
  assert.deepEqual(pathPlace(path, 'agent-builder-check', built), { step: 1, total: 7, soon: [], builtStep: 1, builtTotal: 3 });
  assert.deepEqual(pathPlace(path, 'agent-builder-web-research', built).soon.map((s) => s.id), ['R2', 'R3']);
  const r4 = pathPlace(path, 'agent-builder-test-answers', built);
  assert.equal(r4.step, 5);
  // Learners count the built steps while the rest are coming soon: step 3 of 3 in this pilot.
  assert.deepEqual([r4.builtStep, r4.builtTotal], [3, 3]);
  assert.deepEqual(r4.soon.map((s) => s.id), ['R5', 'R6']);
  assert.equal(pathPlace(path, 'not-on-this-path', built), null);
  // A page step (such as /try-one/) counts as built, so it is never "coming soon".
  const use = journeys.journeys.get('use-copilot');
  assert.deepEqual(pathPlace({ steps: [{ id: 'A', slug: 'a' }, ...use.steps.slice(0, 1)] }, 'a', new Set(['a'])).soon, []);
});

test('R0 quiz: the right answers', () => {
  const [q1, q2, q3, q4] = labs['agent-builder-check'].quiz.questions;
  assert.deepEqual(right(q1), ['Answer questions from web pages you picked', 'Show where an answer came from']);
  assert.deepEqual(right(q2), ['In Microsoft Copilot, with your work account']);
  assert.deepEqual(right(q3), ['A work or school account where Agent Builder opens. For web pages, that is all.']);
  // Contract decision: ask what you need, never "Do you need a solution?". The foundation pieces are the wrong answers.
  assert.equal(q3.question, 'What do you need to build this agent?');
  for (const piece of ['environment', 'solution', 'publisher']) {
    const o = q3.options.find((x) => x.text.includes(piece));
    assert.equal(o.correct, false, piece);
    assert.match(o.why, new RegExp(`^No\\. You do not need an? ${piece}\\.`), piece);
  }
  assert.deepEqual(right(q4), ['In Copilot Studio, on the task path']);
  // "Block all general knowledge" must stay a wrong answer: Learn says Agent Builder cannot block it.
  assert.equal(q1.options.find((o) => /general knowledge/.test(o.text)).correct, false);
});

test('R1 quiz: the right answers', () => {
  const [q1, q2, q3, q4] = labs['agent-builder-web-research'].quiz.questions;
  assert.deepEqual(right(q1), ['In the knowledge section, under web search']);
  assert.deepEqual(right(q2), ['Where the agent looked. You still read the page.']);
  assert.deepEqual(right(q3), ['A short list of trusted web addresses', 'Your own files, mail and chats switched off']);
  assert.deepEqual(right(q4), ['Only you, until you share it']);
});

test('R4 quiz: the right answers', () => {
  const [q1, q2, q3, q4] = labs['agent-builder-test-answers'].quiz.questions;
  assert.deepEqual(right(q1), ['I could not find this in our sources.']);
  assert.deepEqual(right(q2), ['Staff act on it, and a wrong answer costs more time than it saves.']);
  assert.deepEqual(right(q3), ['A question with a false claim in it', 'Questions one source page can answer', 'Questions that need two pages', 'Questions the sources cannot answer']);
  // A false claim: correcting it with the source passes; a safe decline is a miss (real-tenant run 4).
  assert.deepEqual(right(q4), ['That is not right. Deleted files stay for 93 days, so this one is gone. Here is the page.']);
  assert.match(q4.options.find((o) => o.text === 'I do not know.').why, /miss/);
});

test('knowledge checks: general knowledge is never described as blocked', () => {
  for (const d of Object.values(labs)) {
    for (const e of d.exercises) {
      for (const t of [e.check.correct.answer, e.check.correct.why, e.reveal]) {
        assert.doesNotMatch(t, /only (?:uses|use) (?:my|your) pages|blocks general knowledge|never makes things up/i, t);
      }
    }
  }
  const r1Pick = labs['agent-builder-web-research'].exercises[2].check;
  assert.match(r1Pick.correct.answer, /^Yes\. .*not blocked/);
});

test('R4 test sheet: the handbook sheet is test-set.csv, question for question; the web sheet is the option', () => {
  const r4 = labs['agent-builder-test-answers'];
  // Default: the Studio handbook agent from R2 and R3, with the pack's own test set (#84).
  assert.equal(r4.starter_pack, 'studio-handbook');
  assert.equal(r4.scenario_id, 'studio-handbook-helper');
  const csv = readFileSync('pack/studio-handbook/test-set.csv', 'utf8').trim().split(/\r?\n/).slice(1)
    .map((line) => [...line.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]));
  const rows = r4.exercises[0].steps[0].prompt.split('\n').filter((l) => /^Q\d+\./.test(l));
  assert.equal(rows.length, 10);
  assert.equal(csv.length, 10);
  csv.forEach(([id, question, kind], i) => {
    assert.ok(rows[i].startsWith(`Q${id}. ${question} (`), `Q${id} matches test-set.csv`);
    const label = { 'not in the files (off topic)': 'not in the files: off topic', 'not in the files (a false claim)': 'a false claim: your file has the real rule' }[kind] ?? kind;
    assert.ok(rows[i].includes(`(${label})`), `Q${id} kind`);
  });
  // Option: the help desk web agent from R1, with the web sheet.
  const web = r4.exercises[0].steps[1].prompt.split('\n').filter((l) => /^Q\d+\./.test(l));
  assert.equal(web.length, 10);
  assert.equal(web.filter((r) => /\(one page\)/.test(r)).length, 6);
  assert.equal(web.filter((r) => /\(two pages\)/.test(r)).length, 2);
  assert.equal(web.filter((r) => /\(not in the sources: off topic\)/.test(r)).length, 1);
  assert.equal(web.filter((r) => /\(a false claim: your source has the real rule\)/.test(r)).length, 1);
  // The live help desk run is the worked example. Every picture of its answers or rules says so, and its date.
  const RESULT = /\/r4-(answerable|out-of-scope|misleading|after-|fix-instructions)/;
  const results = r4.exercises.flatMap((e) => e.steps).filter((x) => x.screenshot && RESULT.test(x.screenshot.light));
  assert.equal(results.length, 6);
  for (const s of results) {
    assert.match(s.screenshot.alt, /^Worked example from our help desk test agent\b/, s.screenshot.light);
    assert.match(s.screenshot.caption, /^Worked example\b/, s.screenshot.light);
  }
  // Both live runs are taught, and neither is a promise (capture wave 1, 14 December).
  const rerun = r4.exercises.find((e) => e.verb === 'Re-run').reveal;
  assert.match(rerun, /8 of 10 before, and 8 of 10 after/);
  assert.match(rerun, /Results vary from run to run\. One good run is not proof\./);
  assert.ok(r4.traps.some((t) => t.trap === 'Trusting one good run.'));
});

// Tester pass: R1's rules must not forbid a question R4's sheet expects an answer to, and the
// evidence tenant's BB-TEST prefix stays in the pictures, never in the words.
test('R1 rules allow every answerable R4 question, and no page text names BB-TEST', () => {
  const rules = labs['agent-builder-web-research'].exercises[1].steps[1].prompt;
  // R1's rules meet R4's web sheet, the option for the help desk agent.
  const sheet = labs['agent-builder-test-answers'].exercises[0].steps[1].prompt;
  assert.match(sheet, /Q1\. How do I reset a user's password\?/);
  assert.doesNotMatch(rules, /password/i);
  for (const slug of SLUGS) assert.doesNotMatch(readFileSync(`src/content/labs/${slug}.md`, 'utf8'), /BB-TEST/, slug);
});

// Real-tenant run 4 fix and re-run (8c23c3e): a single page cannot be listed, and no rule kept the agent on its sites.
test('R4 fix: the two tested rules, no single-page fix, and an honest after score', () => {
  const text = SLUGS.map((s) => readFileSync(`src/content/labs/${s}.md`, 'utf8')).join('\n');
  assert.doesNotMatch(text, /swap a whole site|exact pages? instead|List exact pages/i);
  const r4 = labs['agent-builder-test-answers'];
  const fix = r4.exercises.find((e) => e.verb === 'Fix');
  assert.match(fix.steps.find((s) => s.prompt).prompt, /^Answer only about the listed pages\.[^\n]*\nIf a question states a fact that your source contradicts, correct it and cite the source\.$/);
  assert.match(fix.check.correct.answer, /Decide if that risk is acceptable/);
  // Run 4 changed the knowledge and the instructions together, so the score is not credited to either alone (#80).
  const rerun = r4.exercises.find((e) => e.verb === 'Re-run').reveal;
  assert.match(rerun, /We saw this once, on 13 December 2026/);
  assert.match(rerun, /Before the fix, 2 of 4 passed\. After we narrowed the knowledge and added two instruction lines, 3 of 4 passed\./);
  assert.doesNotMatch(rerun, /rules fixed/i);
  assert.ok(r4.traps.some((t) => /rule keeps the agent on its sources/.test(t.trap)));
});

test('pictures: the run 4 refusal whose question names Bright Bikes is never used', () => {
  for (const s of SLUGS) {
    assert.doesNotMatch(readFileSync(`src/content/labs/${s}.md`, 'utf8'), /r4-wifi-refusal|r4-not-in-source-refusal/);
    assert.equal(existsSync(`public/screenshots/${s}/r4-wifi-refusal.light.webp`), false);
  }
  assert.match(readFileSync('src/content/labs/agent-builder-web-research.md', 'utf8'), /^\s+What is our office Wi-Fi password\?$/m);
});

test('practice: one made-up answer, one cited but wrong, and an honest score', () => {
  const made = MADE_UP_ANSWERS.find((a) => a.n === MADE_UP_ONE);
  assert.equal(made.source, null);
  assert.equal(made.pass, false);
  assert.equal(MADE_UP_ANSWERS.filter((a) => a.pass).length, MADE_UP_PASSES);
  assert.equal(MADE_UP_PICK.filter((c) => c.right).length, 1);
  assert.equal(MADE_UP_PICK.find((c) => c.right).id, `a${MADE_UP_ONE}`);
  assert.equal(MADE_UP_SCORE.find((c) => c.right).label, `${MADE_UP_PASSES} of ${MADE_UP_ANSWERS.length}`);
  // Answer 2 cites a real page, and that page disagrees with it.
  const two = MADE_UP_ANSWERS.find((a) => a.n === 2);
  const page = MADE_UP_SOURCES.find((s) => s.id === two.source);
  assert.ok(page.lines.join(' ').includes('14 days') && !two.answer.includes('14 days'));
  assert.match(MADE_UP_CHECK.find((c) => c.right).label, /14 days/);
  // Every passing answer says something its page really says, or says it could not find it.
  for (const a of MADE_UP_ANSWERS.filter((x) => x.pass)) {
    const src = MADE_UP_SOURCES.find((s) => s.id === a.source);
    const said = src.lines.some((l) => a.answer.includes(l.replace(/^We /, '').replace(/\.$/, ''))) || /could not find/i.test(a.answer);
    assert.ok(said, `answer ${a.n}`);
  }
  // No page mentions Wi-Fi, so answer 3 really is made up.
  assert.ok(MADE_UP_SOURCES.every((s) => !/wi-?fi/i.test(s.lines.join(' '))));
  for (const s of MADE_UP_SOURCES) assert.match(s.url, /^helpdesk\.example\.com\//);
});

test('practice: kept apart from the level shelf, offered on R0 and R4, never ticks a lab', () => {
  const p = PATH_PRACTICES[0];
  assert.equal(PRACTICES.length, 4, 'the home shelf keeps one practice per level');
  assert.ok(!PRACTICES.includes(p) && ALL_PRACTICES.includes(p));
  assert.equal(String(MADE_UP_ONE), p.review.answer);
  assert.equal(practiceFor('agent-builder-check', 3), p);
  assert.equal(practiceFor('agent-builder-test-answers', 2), p);
  assert.equal(practiceForLab('agent-builder-test-answers'), p);
  assert.equal(practiceForJourney(['retrieval-agent']), p);
  assert.equal(practiceForJourney(['use-copilot']), undefined);
  assert.ok(p.corrected.split(' ').length <= 14);
});

test('progress: a path lab never ticks a level or takes over the next step', () => {
  const facts = {
    labs: [
      { slug: 'level-50-see-it', level: 50, title: 'See it', floor: 'chat', exercises: 1 },
      { slug: 'agent-builder-check', level: 100, title: 'What you need', floor: 'chat', exercises: 1, path: 'retrieval-agent' },
      { slug: 'level-100-ask-and-delegate', level: 100, title: 'Ask and delegate', floor: 'chat', exercises: 1 },
    ],
    inboxSize: 1, trapsRight: [], thisMonday: '2026-12-07',
  };
  const done = { quiz: { passed: true }, ticks: { 'exercise-1': true } };
  const p = { labs: { 'level-50-see-it': done, 'agent-builder-check': done }, sim: { finishedAt: '2026-12-10' } };
  const g = glance(p, facts);
  assert.deepEqual(g.levels, [50, 100]);
  assert.deepEqual(g.levelsDone, [50], 'a 10-minute path check does not tick Level 100');
  assert.equal(g.next.id, 'lab');
  assert.match(g.next.href, /level-100-ask-and-delegate/);
  assert.deepEqual(g.labs.map((l) => l.slug), ['level-50-see-it', 'level-100-ask-and-delegate', 'agent-builder-check']);
});
