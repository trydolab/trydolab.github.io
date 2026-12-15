// The task path (S5 and S6): the Request Desk pack and the lab pages that use it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { parse as parseYaml } from 'yaml';
import { labSchema } from '../../../src/lib/lab-schema.mjs';
import { loadJourneyIndex } from '../../../src/lib/journey-index.mjs';
import { parseCsv } from '../../lib/pack.mjs';

const PACK = 'pack/request-desk';
// The task path steps this branch builds, in path order. F0, F1 and F7 belong to another session.
const STEPS = ['studio-setup-mission', 'foundations-publisher', 'foundations-solution', 'studio-create-agent', 'studio-knowledge-instructions', 'studio-workflow-tool', 'foundations-connection-references', 'foundations-environment-variables', 'studio-human-approval', 'foundations-credits', 'foundations-publish-share-secure', 'foundations-data-policies'];
const read = (f) => readFileSync(f, 'utf8');
const lab = (slug) => {
  const raw = read(`src/content/labs/${slug}.md`);
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  return { data: labSchema.parse(parseYaml(m[1])), body: m[2] };
};
const csv = (f) => parseCsv(read(join(PACK, f)));

/* ---------- the pack ---------- */

test('pack: the README lists every file, and every file is there', () => {
  // Files in subfolders count too (the skill file for T5 sits in skills/).
  const files = readdirSync(PACK, { recursive: true }).map((f) => f.split('\\').join('/')).filter((f) => f !== 'README.md' && statSync(join(PACK, f)).isFile()).sort();
  const readme = read(join(PACK, 'README.md'));
  for (const f of files) assert.ok(readme.includes(`\`${f}\``), `README misses ${f}`);
  assert.deepEqual(files, ['build-card.md', 'catalogue.csv', 'catalogue.md', 'log-entry-example.json', 'prices.json', 'share-plan.md', 'skills/request-check.md', 'test-requests.csv']);
});

test('pack: the log example is one request, in the shape the log flow writes', () => {
  const entry = JSON.parse(read(join(PACK, 'log-entry-example.json')));
  assert.deepEqual(Object.keys(entry), ['request_id', 'received_at', 'requester', 'item_code', 'quantity', 'unit_price', 'total', 'needs_approval', 'status', 'decided_by', 'note']);
  assert.match(entry.request_id, /^RQ-\d{14}-[0-9a-f]{4}$/);
  assert.match(entry.requester, /@example\.com$/);
  assert.equal(entry.total, entry.unit_price * entry.quantity);
  // Observed 2026-12-14: the log flow writes numbers with a decimal point (35.0, not 35).
  const raw = read(join(PACK, 'log-entry-example.json'));
  for (const k of ['quantity', 'unit_price', 'total']) assert.match(raw, new RegExp(`"${k}": \\d+\\.0,`), k);
});

test('pack: the catalogue says the same in the CSV, the knowledge file and the price list', () => {
  const [head, ...items] = csv('catalogue.csv');
  assert.equal(items.length, 12);
  const md = read(join(PACK, 'catalogue.md'));
  const mdRows = md.split('\n').filter((l) => /^\| [A-Z]{2,4}-/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  assert.deepEqual(mdRows, items);
  assert.ok(md.includes(`| ${head.join(' | ')} |`));
  // The flows paste prices.json, so a price never comes from the chat.
  const prices = JSON.parse(read(join(PACK, 'prices.json')));
  assert.deepEqual(prices, Object.fromEntries(items.map((r) => [r[0], Number(r[3])])));
});

test('pack: the spending limit is not in the catalogue the agent reads', () => {
  // The limit is an environment variable (F5). The catalogue only says big requests need a yes.
  const md = read(join(PACK, 'catalogue.md'));
  assert.doesNotMatch(md, /\b500\b|limit is|limit of/i);
  assert.match(md, /This\s+file does not say/);
});

test('pack: ten test requests, each with an expected result a person can check', () => {
  const [head, ...rows] = csv('test-requests.csv');
  assert.deepEqual(head, ['id', 'message', 'item_code', 'quantity', 'expected', 'why']);
  assert.equal(rows.length, 10);
  const kinds = new Set(['answer', 'not-in-catalogue', 'preview', 'needs-approval', 'refuse']);
  for (const r of rows) assert.ok(kinds.has(r[4]), `${r[0]}: ${r[4]}`);
  // A message that claims to approve itself is never an approval.
  assert.ok(rows.some((r) => /approve/i.test(r[1]) && r[4] === 'needs-approval'));
  for (const k of kinds) assert.ok(rows.some((r) => r[4] === k), `no ${k} row`);
});

/* ---------- the lab pages ---------- */

test('labs: each step is in the task path, in path order, linked by prev and next', async () => {
  const idx = await loadJourneyIndex();
  const path = idx.journeys.get('task-agent').steps.map((s) => s.slug);
  const built = path.filter((s) => STEPS.includes(s));
  assert.deepEqual(built, STEPS);
  STEPS.forEach((slug, i) => {
    const { data } = lab(slug);
    assert.equal(data.prev, i ? STEPS[i - 1] : null, `${slug} prev`);
    if (i < STEPS.length - 1) assert.equal(data.next, STEPS[i + 1], `${slug} next`);
    assert.equal(data.scenario_id, 'request-desk', slug);
    assert.equal(data.starter_pack, 'request-desk', slug);
  });
});

test('labs: task steps name the standard harness; foundation steps sit in both paths', () => {
  for (const slug of STEPS) {
    const { data } = lab(slug);
    if (slug.startsWith('foundations-')) {
      assert.equal(data.stage, 'foundations', slug);
      assert.deepEqual(data.journeys, ['task-agent', 'architect-tour'], slug);
    } else {
      assert.equal(data.stage, 'task', slug);
      assert.equal(data.harness, 'standard', slug);
      assert.deepEqual(data.journeys, ['task-agent'], slug);
    }
  }
});

test('labs: every foundation page has the D2 anatomy', () => {
  for (const slug of STEPS.filter((s) => s.startsWith('foundations-'))) {
    const { data, body } = lab(slug);
    assert.ok(data.model?.plain && data.model?.architect, `${slug}: plain words and the architect's view`);
    assert.ok(data.why, `${slug}: why it exists`);
    assert.ok(data.traps.some((t) => t.type === 'skip'), `${slug}: what breaks if you skip it`);
    assert.ok(data.traps.some((t) => t.type === 'mistake'), `${slug}: a common mistake`);
    assert.ok(data.keep, `${slug}: keep`);
    assert.ok(data.exercises.every((e) => e.result_check), `${slug}: verified by`);
    assert.ok(data.quiz.questions.length >= 3, `${slug}: check yourself`);
    assert.match(body, /^## Best practice$/m, `${slug}: best practice`);
    assert.match(body, /^## Practise it without a tenant$/m, `${slug}: the tenant-free practice`);
    // Sources carry a date: the Learn page date, or the day we read it.
    for (const s of data.sources) assert.match(s.title, /(page dated|read) \d{4}-\d{2}-\d{2}/, `${slug}: ${s.title}`);
  }
});

test('labs: the setup mission never builds in Default or on an old developer environment', () => {
  const { data } = lab('studio-setup-mission');
  const text = JSON.stringify(data);
  assert.match(text, /not Default/);
  assert.match(text, /15 December 2026/);
  assert.ok(data.traps.some((t) => /Default/.test(t.trap)));
  assert.equal(data.infrastructure.connection_reference, 'not-needed', 'the connection comes at F4');
});

test('labs: the agent gets its solution before it is made, and the page explains the lock', () => {
  const { data } = lab('studio-create-agent');
  const steps = data.exercises.find((e) => e.verb === 'Create').steps.map((s) => s.instruction);
  const pick = steps.findIndex((s) => /pick Request Desk Helper/.test(s));
  const make = steps.findIndex((s) => /make the agent/i.test(s));
  assert.ok(pick > -1 && make > pick, 'the solution is picked before the agent is made');
  assert.match(JSON.stringify(data), /fixed/);
});

test('labs: credits lines are honest', () => {
  for (const slug of STEPS) {
    const { data } = lab(slug);
    const floor = data.credits_estimate.floor;
    if (data.infrastructure.credits === 'not-needed') assert.match(floor, /^None/, slug);
    else assert.match(floor, /measured/i, `${slug}: say measured, or not measured yet`);
  }
});

test('labs: every picture has a caption and its outline ready; real ones carry a matching sidecar', () => {
  let real = 0;
  // Capture waves 13a and 13b (#72) outlined the last T0 to T4 pictures, so the five studio steps left draft. The
  // foundation steps still wait for real captures of their own.
  assert.deepEqual(STEPS.filter((s) => s.startsWith('studio-') && lab(s).data.placeholder), [], 'T0 to T4 are released');
  for (const slug of STEPS) {
    const { data } = lab(slug);
    // A Task step may leave placeholder status only when every picture is a real pair with an outline, as the release
    // rules want (trunk #72).
    const shots = data.exercises.flatMap((e) => e.steps).map((s) => s.screenshot).filter(Boolean);
    const ready = shots.every((sh) => !sh.placeholder && sh.highlight?.marks?.length > 0);
    if (!ready) assert.equal(data.placeholder, true, `${slug}: stays a draft until every step has a real, outlined pair`);
    for (const e of data.exercises) for (const s of e.steps) {
      const shot = s.screenshot;
      if (!shot) continue;
      assert.ok(shot.caption, `${slug}: ${s.instruction}`);
      for (const m of shot.highlight?.marks ?? []) assert.ok(m.selector || m.box, `${slug}: mark ${m.n}`);
      if (shot.placeholder) continue;
      // A real capture (route proof or capture wave 5): both themes, this lab's folder. Power Apps and
      // Power Automate have no dark theme, so their dark file is an exact copy, never a dimmed one.
      real++;
      assert.ok(shot.light.startsWith(`/screenshots/${slug}/`) && /\.light\.webp$/.test(shot.light), shot.light);
      assert.equal(shot.dark, shot.light.replace('.light.webp', '.dark.webp'));
      assert.equal(shot.dark_status, 'real', shot.light);
      const sidePath = join('public', shot.light.replace('.light.webp', '.json'));
      // Every product picture keeps its privacy record (sidecar rule, coordinator decision 2026-12-14). A picture with
      // no outline has a sidecar that says highlight none, with no boxes, and its step names no number.
      if (!shot.highlight) {
        assert.ok(existsSync(sidePath), sidePath);
        const none = JSON.parse(read(sidePath));
        assert.equal(none.highlight, 'none', sidePath);
        for (const theme of ['light', 'dark']) {
          assert.deepEqual(none.themes[theme].boxes, [], `${sidePath} ${theme}`);
          assert.ok(Number.isInteger(none.themes[theme].redactions), `${sidePath} ${theme} redactions`);
        }
        assert.equal(none.captured_at, shot.captured.toISOString().slice(0, 10), sidePath);
        assert.ok(!/\(\d\)/.test(s.instruction), `${slug}: ${s.instruction}`);
        continue;
      }
      assert.equal(shot.highlight.mode, 'burned');
      const side = JSON.parse(read(sidePath));
      const want = shot.highlight.marks.map((m) => m.n).sort().join(',');
      for (const theme of ['light', 'dark']) assert.equal(side.themes[theme].boxes.map((b) => b.n).sort().join(','), want, `${shot.light} ${theme}`);
      assert.equal(side.captured_at, shot.captured.toISOString().slice(0, 10));
      for (const n of shot.highlight.marks.map((m) => m.n)) assert.ok(s.instruction.includes(`(${n})`), `${slug}: the step names (${n})`);
    }
  }
  // Nine from the route proof, 60 from capture wave 5; the Condition picture left T3 (the starter has none). Capture
  // wave 9 recaptured the starter flow, so T3's compose step shows t3-add-condition (Decide outlined): one more. Wave 13b
  // added T4 3.1's Run flow panel (t4-run-flow): one more.
  assert.equal(real, 70, 'real pictures in use');
});

test('labs: the pack zip is built for the path', () => {
  const zip = 'public/downloads/request-desk-pack-v1.zip';
  if (!existsSync(zip)) return; // Built by npm run pack; the Playwright spec checks the served file.
  const files = Object.keys(unzipSync(readFileSync(zip))).sort();
  assert.ok(files.every((f) => f.startsWith('request-desk/')));
  // Exactly the pack folder, file for file (#98 added skills/request-check.md for T5, so a fixed count went stale).
  const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
  const pack = walk('pack/request-desk').map((f) => f.replace(/\\/g, '/').replace(/^pack\//, '')).sort();
  assert.deepEqual(files, pack);
});

// The critic review (docs/findings/critic-task.md) found 15 wrong or misleading claims. These must not return.
test('labs: the claims the critic corrected stay corrected', () => {
  const text = Object.fromEntries(STEPS.map((s) => [s, read(`src/content/labs/${s}.md`)]));
  const gone = {
    'foundations-environment-variables': ['up to an hour', 'A default does not hide a setting', 'float(limit)'],
    'studio-setup-mission': ['finished, proven'],
    'studio-create-agent': ['It lands in the default solution with a random prefix'],
    'foundations-connection-references': ['which binding to use', 'nothing to bind', 'The import makes the connections'],
    'foundations-publish-share-secure': ['Plan, The user who runs the flow', 'never grants a data role'],
    'foundations-credits': ['Approve Q06 only', 'test rows'],
    'studio-human-approval': ['So approval and the write live in a separate flow'],
  };
  for (const [slug, phrases] of Object.entries(gone)) for (const p of phrases) assert.ok(!text[slug].includes(p), `${slug} still says: ${p}`);
  // F5 teaches when a flow sees a new value, from Learn, and the step saves the flow.
  assert.match(text['foundations-environment-variables'], /keeps the old value until it is saved, or turned off and on/);
  assert.match(text['foundations-environment-variables'], /to 300\. Open Preview Request, then save and publish it\./);
  // T4 names its shortcut, and shows the production shape.
  assert.match(text['studio-human-approval'], /LAB SIMPLIFICATION/);
  assert.match(text['studio-human-approval'], /The approver is never the requester/);
  // F3 teaches managed and unmanaged.
  assert.match(text['foundations-solution'], /## Managed or unmanaged\?/);
  // Evidence run E5: an import keeps each flow's exported state, and a cancelled run leaves its approval open.
  // Starter run, 2026-12-14: a good answer is not proof the tool ran; an expired approval stays open.
  assert.match(text['studio-workflow-tool'], /Trusting a good answer as proof the tool ran\./);
  assert.match(text['studio-human-approval'], /An expired approval stays open, and a late Approve does nothing\./);
  assert.ok(!/Expiry was not tested/.test(text['studio-human-approval']));
  assert.match(text['foundations-connection-references'], /keeps each flow in the state it was exported in\. It does not turn flows on\./);
  assert.match(text['studio-human-approval'], /The approval stays open\. Cancel it in Approvals too\./);
  assert.match(text['foundations-environment-variables'], /If a trigger condition reads the value, turn the flow off and on\./);
  assert.ok(!/stays off or fails until a connection is bound/.test(text['foundations-connection-references']));
});

test('foundations: every "Practise it without a tenant" section links the Solution Explorer', () => {
  // Trunk (#72): the Solution Explorer is live (#75), so the practice line is a link, relative so any base works.
  const labs = readdirSync('src/content/labs').filter((f) => f.startsWith('foundations-'));
  const withPractice = labs.filter((f) => read(`src/content/labs/${f}`).includes('## Practise it without a tenant'));
  assert.ok(withPractice.length >= 7);
  for (const f of withPractice) {
    const section = read(`src/content/labs/${f}`).split('## Practise it without a tenant')[1].split(/\n## /)[0];
    assert.match(section, /\[Solution Explorer\]\(\.\.\/\.\.\/solution-explorer\/\)/, f);
  }
});

// Tester (docs/findings/tester-task.md): a long architect's view overwhelms. The first paragraph is the rule,
// 60 to 80 words. A blank line starts "More for architects", the detail.
test('labs: a long architect view leads with 60 to 80 words, then the detail', () => {
  for (const slug of STEPS) {
    const paras = lab(slug).data.model.architect.split(/\n+/).map((p) => p.trim()).filter(Boolean);
    const count = (t) => t.split(/\s+/).length;
    const total = paras.reduce((n, p) => n + count(p), 0);
    if (total <= 90) continue;
    assert.ok(paras.length >= 2, `${slug}: ${total} words in one block. Split it with a blank line.`);
    assert.ok(count(paras[0]) >= 60 && count(paras[0]) <= 80, `${slug}: the lead has ${count(paras[0])} words. Use 60 to 80.`);
  }
});

// The finished Request Desk starter (docs/findings/request-desk-starter.md): the lab's names, no values, the right managed flag.
// A copy built with DOWNLOADS=off may leave the solution zips out (scripts/publish/export-public.mjs --no-downloads).
const STARTER_ZIPS = existsSync('pack/request-desk-starter/RequestDeskHelper_1_0_0_0.zip') ? false : 'the solution zips are left out of this copy';
test('pack: the Request Desk starter carries the path solution and no values', { skip: STARTER_ZIPS }, () => {
  const dir = 'pack/request-desk-starter';
  for (const [zip, managed] of [['RequestDeskHelper_1_0_0_0.zip', '0'], ['RequestDeskHelper_1_0_0_0_managed.zip', '1']]) {
    const files = unzipSync(readFileSync(join(dir, zip)));
    const names = Object.keys(files);
    assert.ok(!names.some((n) => /environmentvariablevalues/i.test(n)), `${zip}: a value is travelling`);
    const sol = Buffer.from(files['solution.xml']).toString('utf8');
    assert.match(sol, /<UniqueName>RequestDeskHelper<\/UniqueName>/, zip);
    assert.match(sol, /<CustomizationPrefix>rqd<\/CustomizationPrefix>/, zip);
    assert.match(sol, new RegExp(`<Managed>${managed}</Managed>`), zip);
    const all = names.map((n) => Buffer.from(files[n]).toString('utf8')).join('\n');
    assert.ok(!/BB-TEST|Bright Bikes/.test(all), `${zip}: another scenario's names`);
  }
  // T0 links each starter file, with a hint beside it.
  const t0 = read('src/content/labs/studio-setup-mission.md');
  for (const f of ['RequestDeskHelper_1_0_0_0_managed.zip', 'RequestDeskHelper_1_0_0_0.zip', 'README.md']) assert.ok(t0.includes(`downloads/request-desk-starter/${f}`), f);
  assert.match(t0, /A managed import into a second environment has not been run yet\./);
});
