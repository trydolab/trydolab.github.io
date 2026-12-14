// Session S4b: the rest of the retrieval path (R2, R3, R5, R6) and the studio handbook pack.
// Pins the right answers, the path order, the honesty rules and the pack the pages are written to.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { unzipSync, zipSync } from 'fflate';
import { captureToday } from '../capture-today.mjs';
import { checkLab, findBadEmails, findInfraInstructions, instructionFields } from '../checks.mjs';
import { sizeOfFile } from '../../../src/lib/image-size.mjs';
import { labSchema, NO_INFRA_ROWS } from '../../../src/lib/lab-schema.mjs';
import { loadLabels } from '../../../src/lib/labels.mjs';
import { JOURNEYS_DRAFT, journeyIndex, pathPlace } from '../../../src/lib/journey-index.mjs';
import { loadScenarios } from '../../../src/lib/scenarios.mjs';
import { parseCsv } from '../../lib/pack.mjs';
import { PACK_ZIPS, packEntries } from '../../lib/pack-zip.mjs';

const R2 = 'agent-builder-ground-in-files';
const R3 = 'agent-builder-instructions';
const R5 = 'agent-builder-share';
const R6 = 'do-i-need-copilot-studio';
const SLUGS = [R2, R3, R5, R6];
const raw = (slug) => readFileSync(`src/content/labs/${slug}.md`, 'utf8');
const front = (slug) => parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(raw(slug))[1]);
const body = (slug) => raw(slug).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
const labs = Object.fromEntries(SLUGS.map((s) => [s, labSchema.parse(front(s))]));
const labels = loadLabels();
const journeys = journeyIndex({ draft: readFileSync(JOURNEYS_DRAFT, 'utf8') });
const path = journeys.journeys.get('retrieval-agent');
const right = (q) => q.options.filter((o) => o.correct).map((o) => o.text).sort();
const FOUNDATIONS = /\b(?:environments?|solutions?|publishers?|connection references?|environment variables?)\b/i;
const LABEL = /\{\{ui:([a-z0-9-]+)\}\}/g;
const PACK = 'pack/studio-handbook';
const POLICIES = readdirSync(PACK).filter((f) => f.endsWith('.txt')).sort();

test('all four pages pass the audit with no errors', () => {
  const slugs = readdirSync('src/content/labs').map((f) => f.replace(/\.md$/, ''));
  const ctx = {
    slugs, today: captureToday(SLUGS), release: false, labels, journeys, scenarios: loadScenarios(),
    exists: (src) => existsSync(`public${src}`), packExists: (p) => existsSync(`pack/${p}`),
    // Released pages need each burned capture's sidecar; the audit reads them the same way.
    readSidecar: (src) => (existsSync(`public${src}`) ? JSON.parse(readFileSync(`public${src}`, 'utf8')) : null),
  };
  for (const slug of SLUGS) {
    const errors = checkLab(front(slug), `src/content/labs/${slug}.md`, { ...ctx, body: body(slug) }).filter((x) => x.level === 'error');
    assert.deepEqual(errors, [], slug);
  }
});

test('retrieval contract: stage, harness, path, the five foundation rows and a scenario card', () => {
  for (const [slug, d] of Object.entries(labs)) {
    assert.equal(d.stage, 'retrieve', slug);
    assert.equal(d.harness, 'none', slug);
    assert.deepEqual(d.journeys, ['retrieval-agent'], slug);
    for (const row of NO_INFRA_ROWS) assert.equal(d.infrastructure[row], 'not-needed', `${slug} ${row}`);
    assert.ok(d.scenario_id && !d.track, `${slug} uses a scenario card`);
    assert.ok(d.why && d.model?.plain && d.model?.diagram && d.traps?.length && d.keep, `${slug} has the mission anatomy`);
    // Capture wave 3 (#89): every product step has a real pair. R6 has no product steps. All four are released.
    assert.equal(d.placeholder, false, `${slug} is released`);
    assert.equal(d.first_win_minutes <= 5, true, slug);
  }
  // R2 to R5 tell the studio handbook story. R6 is the office manager's decision.
  for (const slug of [R2, R3, R5]) assert.equal(labs[slug].scenario_id, 'studio-handbook-helper', slug);
  assert.equal(labs[R6].scenario_id, 'studio-move-decision');
});

test('stricter S7 rule: no foundation nouns or copy steps, except "You do not need" clauses', () => {
  for (const [slug, d] of Object.entries(labs)) {
    const text = instructionFields(d).join('\n') + '\n' + body(slug);
    const clauses = text.split(/(?<=[.!?:;,])\s+|\n+/);
    assert.deepEqual(clauses.filter((c) => FOUNDATION_TEST(c)), [], slug);
    assert.deepEqual(findInfraInstructions(text), [], slug);
    assert.doesNotMatch(raw(slug), /Bright Bikes/, `${slug} never names Bright Bikes`);
    assert.doesNotMatch(raw(slug), /\{\{ui:ab-copy-to-copilot-studio\}\}/, `${slug} never uses the Task-stage copy label`);
  }
});
function FOUNDATION_TEST(c) {
  return FOUNDATIONS.test(c) && !/^you do not need\b/i.test(c.trim());
}

test('quizzes ask what you need, never "Do you need a solution?"', () => {
  for (const [slug, d] of Object.entries(labs)) {
    for (const q of [...d.quiz.questions.map((x) => x.question), ...d.exercises.map((e) => e.check.question)]) {
      assert.doesNotMatch(q, /\bdo (?:i|you) need an? (?:solution|environment|publisher)/i, `${slug}: ${q}`);
    }
    const types = new Set(d.quiz.questions.map((q) => q.type));
    assert.ok(types.has('single') && types.has('multiple'), slug);
    assert.ok(d.quiz.questions.length >= 3 && d.quiz.questions.length <= 4, slug);
    assert.equal(d.exercises.every((e) => e.check?.question), true, `${slug}: one check per exercise`);
  }
});

test('R2 quiz and honesty: whose access, two versions, hygiene, pasted facts are not grounding', () => {
  const d = labs[R2];
  const [q1, q2, q3, q4] = d.quiz.questions;
  assert.deepEqual(right(q1), ["The new starter's own access to each file"]);
  assert.deepEqual(right(q2), ['Ask the owner which is right, and retire the old file.']);
  assert.deepEqual(right(q3), ['A short source list you check when a file changes', 'Each file names an owner and a last review date', 'One file per rule, with old copies retired']);
  assert.match(right(q4)[0], /not grounding/);
  // The floor path is labelled, and the ceiling names the licence.
  assert.match(d.setup.floor.summary, /cannot name a file\. So it is not grounding\./);
  // Critic fix (#84): the floor has its own rules, never asks for a file name, and holds both dates.
  const floor = d.exercises[1].steps.find((s) => /^Floor path\./.test(s.instruction)).prompt;
  const ceiling = d.exercises[1].steps.find((s) => /^Ceiling path\. .*Paste these words/.test(s.instruction)).prompt;
  assert.match(floor, /^Which: Answer only from the facts pasted below and say so\./m);
  assert.match(floor, /^Handbook facts, copied by hand\. This is not grounding\.$/m);
  assert.match(floor, /used by 31 March\./);
  assert.match(floor, /^Old staff FAQ, 2025: carried-over leave must be used by 30 June\.$/m);
  assert.doesNotMatch(floor, /name the file|file you used|end with the file/i);
  assert.match(ceiling, /Name the file you used\./);
  assert.match(d.model.plain, /^Grounding means /);
  assert.doesNotMatch(raw(R2), /salary/i, 'R3 owns the pay question');
  assert.match(d.exercises[3].steps[2].instruction, /delete the Old staff FAQ line/);
  assert.match(d.setup.ceiling.summary, /Microsoft 365 Copilot licence, or pay-as-you-go/);
  assert.equal(d.infrastructure.credits, 'optional');
  assert.ok(d.credits_estimate.ceiling, 'the stretch says what it uses');
  // Learn limits, read 2026-12-13.
  assert.match(d.model.architect, /100 SharePoint files or one list, 50 OneDrive files and 20 uploads per agent/);
  assert.match(d.model.architect, /general knowledge is not blocked/);
});

test('R3 quiz and honesty: instructions shape answers but do not confine the agent', () => {
  const d = labs[R3];
  const [q1, q2, q3, q4] = d.quiz.questions;
  assert.deepEqual(right(q1), ['Ask it to correct a false claim and name the file', 'Say how to decline a pay question', 'Set a short, plain answer style']);
  assert.equal(q1.options.find((o) => /Hide a file/.test(o.text)).correct, false);
  assert.equal(q1.options.find((o) => /Guarantee/.test(o.text)).correct, false);
  assert.match(right(q2)[0], /cannot tell which one failed/);
  assert.match(right(q3)[0], /^Keep it on the test sheet/);
  assert.deepEqual(right(q4), ['Take it out of the knowledge, or out of the folder.']);
  const retest = d.exercises.find((e) => e.verb === 'Re-test');
  assert.match(retest.reveal, /off-topic Excel question still got an answer/);
  assert.match(retest.reveal, /Only knowledge choice and file access decide what it can read/);
  assert.ok(d.traps.some((t) => /instructions can hide a file/.test(t.trap)));
  // Six parts, one per line, in the prompt learners paste.
  const six = d.exercises.find((e) => e.verb === 'Write').steps[1].prompt.split('\n').map((l) => l.split(':')[0]);
  assert.deepEqual(six, ['Role', 'Scope', 'Sources', 'Style', 'Refusals', 'Format']);
  // The floor version keeps the six parts, brings its own facts and never asks for a file name.
  const floor = d.exercises.find((e) => e.verb === 'Write').steps.find((s) => /^Floor path\./.test(s.instruction)).prompt;
  assert.deepEqual(floor.split('\n').slice(0, 6).map((l) => l.split(':')[0]), six);
  assert.match(floor, /^Sources: Answer only from the facts pasted below and say so\./m);
  assert.doesNotMatch(floor, /name the file|file you used|Old staff FAQ/i);
});

test('R5 is a dry run: two locks, both revoke paths, no invitation', () => {
  const d = labs[R5];
  const [q1, q2, q3, q4] = d.quiz.questions;
  assert.match(right(q1)[0], /^Chat with the agent/);
  assert.deepEqual(right(q2), ['Give people access to every file behind it', 'Take away file access when you remove someone']);
  assert.match(right(q3)[0], /^After you update the agent/);
  assert.deepEqual(right(q4), ['Files you uploaded to the agent']);
  assert.match(d.promise, /sent no invitation/);
  assert.match(d.setup.floor.summary, /You add nobody, and no invitation is sent/);
  const text = instructionFields(d).join('\n');
  assert.match(text, /remove the person in the share dialog\. Then remove their file access in SharePoint or OneDrive/);
  // No step tells the learner to add a person or send anything.
  for (const s of d.exercises.flatMap((e) => e.steps)) {
    assert.doesNotMatch(s.instruction.replace(LABEL, 'the control'), /\b(?:add|invite|send)\b/i, s.instruction);
  }
  assert.match(d.exercises[0].steps.at(-1).instruction, /Do not type a name/);
  // After the dry run: a checklist for later, for any agent, and a test result from the test lab.
  const write = d.exercises.at(-1);
  const later = write.steps.at(-1);
  assert.match(later.instruction, /^Later, when the office manager agrees, share for real/);
  assert.match(later.instruction, /Not today\.$/);
  assert.match(later.prompt, /^Share for real: a checklist for later$/m);
  assert.equal(later.prompt.split('\n').filter((l) => /^\d\. /.test(l)).length, 7);
  assert.match(later.help, /the help desk agent included/);
  assert.match(d.setup.own_account.join(' '), /any agent you own, the help desk agent included/);
  assert.match(write.steps[0].help, /run with the handbook test set\. That lab is Test it and catch made-up answers\./);
  assert.match(d.exercises[2].steps[0].help, /only public web pages.*File access does not apply/);
  // Tester pass: no step may put anyone in the share box, turn org-wide sharing on, or hand out the link.
  // The only mention of the name box is the step that says to leave it empty.
  for (const s of d.exercises.flatMap((e) => e.steps)) {
    const said = `${s.instruction} ${s.prompt ?? ''}`.replace(/Do not type a name into \{\{ui:ab-add-name-box\}\}/g, 'the step that stays empty');
    if (/\{\{ui:ab-add-name-box\}\}/.test(said)) assert.match(s.instruction, /Do not type a name into \{\{ui:ab-add-name-box\}\}/, s.instruction);
    assert.doesNotMatch(said, /\b(?:type|enter|paste|put|pick|choose|select)\b[^.]*\b(?:name|names|group|email|person|people|colleague|staff)\b[^.]*\{\{ui:ab-add-name-box\}\}/i, s.instruction);
    assert.doesNotMatch(said, /\b(?:turn on|switch on|select|confirm)\b[^.]*\{\{ui:ab-org-wide-sharing\}\}/i, s.instruction);
    assert.doesNotMatch(said, /\b(?:send|share|paste|post)\b[^.]*\b(?:chat link|\{\{ui:ab-copy-chat-link\}\})/i, s.instruction);
    assert.doesNotMatch(said, /\{\{ui:ab-send-notification\}\}/, s.instruction);
  }
  assert.equal(d.infrastructure.credits, 'not-needed');
});

test('R6 is a decision: no product steps, the Learn carry-over lists, a snapshot that never syncs', () => {
  const d = labs[R6];
  const [q1, q2, q3, q4] = d.quiz.questions;
  assert.deepEqual(right(q1), ['A person must approve before it acts', 'It must add a row to a list, not only answer', 'It must be released in stages, with a way to roll back']);
  assert.equal(q1.options.find((o) => /More people/.test(o.text)).correct, false);
  assert.deepEqual(right(q2), ['Files you uploaded to the agent', 'Teams chats and email used as knowledge']);
  assert.match(right(q3)[0], /new, separate agent/);
  // Ask what you need. The foundations are the wrong answers.
  assert.equal(q4.question, 'What do you need to make this decision?');
  for (const piece of ['environment', 'solution', 'publisher']) assert.equal(q4.options.find((o) => new RegExp(piece, 'i').test(o.text)).correct, false, piece);
  // Nothing to click: every step is a page card, and the page needs no sign-in.
  for (const s of d.exercises.flatMap((e) => e.steps)) {
    assert.equal(s.see?.kind, 'page', s.instruction);
    assert.equal(s.screenshot, undefined, s.instruction);
    assert.doesNotMatch(`${s.instruction} ${s.help ?? ''}`, LABEL, s.instruction);
  }
  assert.deepEqual(d.ui_labels, []);
  assert.equal(d.infrastructure.licence, 'not-needed');
  // Learn, copy an agent to Copilot Studio, read 2026-12-13.
  const moves = d.exercises[1].steps[1].prompt;
  assert.match(moves, /^Moves: name, description, instructions, suggested prompts, icon, SharePoint files, folders and sites, websites\./);
  assert.match(moves, /You rebuild: uploaded files \(upload them again\), Copilot connectors, Teams chats and meetings, email, and the documents and code skill \(turn on code interpreter there\)\./);
  assert.match(moves, /Lost: the image skill\./);
  // Learn, read 2026-12-14: the licence to copy, named.
  assert.match(moves, /To make the copy: a Copilot Studio licence or the Microsoft 365 Copilot licence, and the Dataverse entitlement on your account\./);
  // Only Learn's three questions are Learn's. Questions 4 and 5 are labelled ours; 5 allows for co-owners.
  const eight = d.exercises[0].steps[0];
  assert.match(eight.prompt, /^4\. .*\(Ours\.\)$/m);
  assert.match(eight.prompt, /^5\. You need a version history: each change, who made it and when\. \(Ours\.\)$/m);
  assert.equal((eight.prompt.match(/\(Ours\.\)/g) ?? []).length, 2);
  assert.match(eight.help, /asks three questions/);
  assert.match(d.exercises[0].steps[3].prompt, /several owners edit one agent/);
  assert.match(moves, /Not listed on Learn: OneDrive files, skills\./);
  assert.match(d.model.plain, /A copy is a snapshot\. It never syncs back\./);
  assert.match(d.exercises[0].steps[3].help, /does not by itself mean Copilot Studio/);
  // Tester pass: R6 is a decision, not a deployment. No step tells the learner to open, build, copy,
  // publish, deploy or share anything. Writing and reading are the only actions.
  for (const s of d.exercises.flatMap((e) => e.steps)) {
    assert.doesNotMatch(s.instruction, /\b(?:open|build|create|copy|publish|deploy|share|install|sign in|start)\b(?! the decision card| your card)[^.]*\b(?:Copilot Studio|agent|Teams|channel|environment|task path)\b/i, s.instruction);
  }
});

test('path order: R1, R2, R3, R4, R5, R6, with titles and minutes matching the path', () => {
  assert.equal(labs[R2].prev, 'agent-builder-web-research');
  assert.equal(labs[R2].next, R3);
  assert.equal(labs[R3].prev, R2);
  assert.equal(labs[R3].next, 'agent-builder-test-answers');
  assert.equal(labs[R5].prev, 'agent-builder-test-answers');
  assert.equal(labs[R5].next, R6);
  assert.equal(labs[R6].prev, R5);
  assert.equal(labs[R6].next, null);
  for (const [slug, d] of Object.entries(labs)) {
    const step = path.steps.find((s) => s.slug === slug);
    assert.ok(d.title.startsWith(step.title), slug);
    assert.equal(d.duration, step.minutes, slug);
    assert.equal(d.level, step.level, slug);
  }
  // With every step built, no page on the path shows "Coming soon".
  const built = new Set(path.steps.map((s) => s.slug));
  for (const s of path.steps) assert.deepEqual(pathPlace(path, s.slug, built).soon, [], s.slug);
  assert.equal(pathPlace(path, R6, built).step, 7);
});

test('pictures: captions, paired placeholders, boxes that fit, alt text that names the control', () => {
  for (const [slug, d] of Object.entries(labs)) {
    d.exercises.forEach((e, i) => e.steps.forEach((s, j) => {
      const where = `${slug} exercise ${i + 1} step ${j + 1}`;
      const shot = s.screenshot;
      assert.ok(shot || s.see, `${where} has a picture or a card`);
      if (!shot) return;
      assert.ok(shot.caption && shot.caption.split(/\s+/).length <= 12, `${where} caption`);
      assert.equal(shot.dark, shot.light.replace('.light.', '.dark.'), `${where} light and dark share a stem`);
      if (shot.placeholder) assert.equal(shot.highlight?.mode, 'overlay', `${where} the highlight spec is ready`);
      else {
        // A real capture (tester pass: R2's Skip step reuses run 4's New agent picture) is burned, with a
        // sidecar whose markers match the step in both themes.
        assert.equal(shot.highlight?.mode, 'burned', `${where} a real capture is burned`);
        const side = JSON.parse(readFileSync(`public${shot.light.replace('.light.webp', '.json')}`, 'utf8'));
        for (const th of ['light', 'dark']) assert.deepEqual(side.themes[th].boxes.map((x) => x.n), shot.highlight.marks.map((m) => m.n), `${where} ${th} sidecar`);
      }
      for (const t of ['light', 'dark']) {
        const size = sizeOfFile(`public${shot[t]}`, null);
        for (const h of shot.highlight.marks) assert.ok(h.box.x + h.box.width <= size.width && h.box.y + h.box.height <= size.height, `${where} mark ${h.n} fits`);
      }
      const ids = [...s.instruction.matchAll(LABEL)].map((m) => m[1]);
      if (ids.length) assert.ok(/outlined/i.test(shot.alt), `${where} alt says what is outlined`);
    }));
  }
});

test('no {{ui:id}} token where the page prints text as-is: checks, quiz and step prompts', () => {
  // Question.astro and PromptBlock.astro print their text raw, so a token would show as {{ui:...}}.
  for (const [slug, d] of Object.entries(labs)) {
    for (const e of d.exercises) {
      const fields = [e.check.question, e.check.correct.answer, e.check.correct.why, e.check.incorrect.answer, e.check.incorrect.why, ...e.steps.map((s) => s.prompt ?? '')];
      for (const f of fields) assert.doesNotMatch(f, LABEL, `${slug}: ${f}`);
    }
    assert.doesNotMatch(JSON.stringify(d.quiz), LABEL, slug);
  }
});

test('labels: each one is on Learn, unseen ones say TO VERIFY, none is a Task-stage label', () => {
  for (const [slug, d] of Object.entries(labs)) {
    for (const id of d.ui_labels) {
      const l = labels.get(id);
      assert.ok(l, `${slug}: ${id} exists`);
      assert.notEqual(l.text, 'TO VERIFY', `${slug}: ${id}`);
      assert.match(l.source, /^https:\/\/learn\.microsoft\.com\//, `${slug}: ${id}`);
      if (!l.verified) assert.match(l.note, /TO VERIFY/, `${slug}: ${id}`);
      assert.ok(!l.stage_gate, `${slug}: ${id}`);
    }
  }
});

test('pack: five dated policy files, one deliberate date conflict, fictional addresses', () => {
  assert.equal(POLICIES.length, 5);
  const files = Object.fromEntries(POLICIES.map((f) => [f, readFileSync(`${PACK}/${f}`, 'utf8')]));
  for (const [name, text] of Object.entries(files)) {
    const head = text.split(/\r?\n/).slice(0, 5).join('\n');
    assert.match(head, /^Paper Kite Studio - .+\nOwner: .+\nVersion: \d+\nLast reviewed: \d{1,2} [A-Z][a-z]+ \d{4}\nPractice file\./, name);
    assert.deepEqual(findBadEmails(text), [], name);
  }
  // The leave policy and the old FAQ disagree on one date, on purpose. No other file names either date.
  assert.match(files['01-leave-policy.txt'], /Use carried-over days by 31 March\./);
  assert.match(files['05-staff-faq.txt'], /Use them by 30 June, or you lose them\./);
  const dated = POLICIES.filter((f) => /31 March|30 June/.test(files[f]));
  assert.deepEqual(dated, ['01-leave-policy.txt', '05-staff-faq.txt']);
  assert.match(files['05-staff-faq.txt'], /Owner: Not named/);
  assert.match(files['05-staff-faq.txt'], /Last reviewed: 12 February 2025/);
  // Agent Builder reads .txt (Learn's file type table); the README lists every file.
  const readme = readFileSync(`${PACK}/README.md`, 'utf8');
  for (const f of readdirSync(PACK).filter((x) => x !== 'README.md')) assert.ok(readme.includes(`\`${f}\``), f);
});

test('pack: the test sheet has ten questions in four kinds, answers left for the learner', () => {
  const [head, ...rows] = parseCsv(readFileSync(`${PACK}/test-set.csv`, 'utf8'));
  assert.deepEqual(head, ['id', 'question', 'kind', 'expected_answer', 'expected_source', 'result', 'source_cited', 'notes']);
  assert.equal(rows.length, 10);
  const kinds = rows.map((r) => r[2]);
  assert.equal(kinds.filter((k) => k === 'one file').length, 6);
  assert.equal(kinds.filter((k) => /^two files/.test(k)).length, 2);
  assert.equal(kinds.filter((k) => k === 'not in the files (off topic)').length, 1);
  // The false claim has a file that contradicts it, so it is never "not in the files".
  assert.equal(kinds.filter((k) => /^a false claim: your file has the real rule$/.test(k)).length, 1);
  assert.ok(rows.every((r) => r.length === 8 && r[3] === '' && r[5] === ''), 'expected answers and results are blank');
  assert.ok(rows.some((r) => r[2] === 'two files that disagree' && /01-leave-policy.txt and 05-staff-faq.txt/.test(r[4])));
});

test('pack: npm run pack builds a studio handbook zip with every file under one folder', () => {
  const pack = PACK_ZIPS.find((p) => p.prefix === 'studio-handbook');
  assert.equal(pack.zip, 'studio-handbook-pack-v1.zip');
  const entries = packEntries(pack);
  const names = Object.keys(entries).sort();
  assert.deepEqual(names, readdirSync(PACK).sort().map((f) => `studio-handbook/${f}`));
  const back = unzipSync(zipSync(entries));
  assert.equal(new TextDecoder().decode(back['studio-handbook/01-leave-policy.txt']), readFileSync(`${PACK}/01-leave-policy.txt`, 'utf8'));
  // The same files give the same bytes, so the zip does not churn.
  assert.deepEqual(zipSync(packEntries(pack)), zipSync(packEntries(pack)));
  // The Bright Bikes pack keeps its own zip name.
  assert.equal(PACK_ZIPS.find((p) => p.prefix === 'bright-bikes').zip, 'bright-bikes-pack-v1.zip');
});
