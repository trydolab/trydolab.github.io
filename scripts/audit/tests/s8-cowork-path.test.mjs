// S8: the Cowork path. Run with: npm run test:unit
// These fail if a Cowork page breaks an owner rule the general audit cannot see on its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { isDraft, labSchema } from '../../../src/lib/lab-schema.mjs';
import { journeyIndex } from '../../../src/lib/journey-index.mjs';
import { loadLabels } from '../../../src/lib/labels.mjs';

const read = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const lab = (slug) => labSchema.parse(parse(/^---\n([\s\S]*?)\n---/.exec(read(`src/content/labs/${slug}.md`))[1]));
const path = journeyIndex({ draft: read('docs/design/journeys-draft.md') }).journeys.get('cowork-skills');
const slugs = path.steps.map((s) => s.slug);
const labs = slugs.map(lab);
const prompts = (d) => d.exercises.flatMap((e) => e.steps.map((s) => s.prompt).filter(Boolean));

test('prev and next follow the Cowork path order, start to end', () => {
  assert.deepEqual(slugs, ['cowork-check', 'level-100-learn-create-use-skills', 'cowork-plugins-share', 'cowork-projects', 'cowork-safe-delegation']);
  labs.forEach((d, i) => {
    assert.equal(d.prev, slugs[i - 1] ?? null, `${d.slug} prev`);
    assert.equal(d.next, slugs[i + 1] ?? null, `${d.slug} next`);
  });
  // The skills lab left the Bright Bikes badge ladder, so the ladder closes the gap. Level 200 is now step A0b of the
  // autonomous path (#81), so its own previous lab is that path's setup mission.
  assert.equal(lab('level-100-catch-up-and-follow-up').next, 'level-200-build-a-helper');
  assert.equal(lab('level-200-build-a-helper').prev, 'autonomous-setup-import');
});

test('every Cowork page is an extension with no harness, and stays a draft while any picture is a placeholder', () => {
  for (const d of labs) {
    assert.equal(d.stage, 'extension', d.slug);
    assert.equal(d.harness, 'none', d.slug);
    const steps = d.exercises.flatMap((e) => e.steps);
    const unfinished = steps.some((s) => s.screenshot?.placeholder || s.compare?.after.screenshot.placeholder || s.see?.kind === 'drawing');
    assert.equal(isDraft(d), unfinished, `${d.slug}: a draft exactly while a picture is still a placeholder`);
    if (!unfinished) for (const s of steps.filter((x) => x.screenshot)) assert.match(s.screenshot.light, new RegExp(`^/screenshots/${d.slug}/`), d.slug);
  }
  // The live capture wave (2026-12-14) finished four pages. Wave 8b (the C1 5.4 "after" picture) finished the skills lab.
  assert.deepEqual(labs.filter(isDraft).map((d) => d.slug), []);
});

test('each new page asks what you need, with the real need right and every foundation wrong', () => {
  for (const d of labs.filter((x) => x.slug !== 'level-100-learn-create-use-skills')) {
    const q = d.quiz.questions.find((x) => x.question === 'What do you need to build this?');
    assert.ok(q, `${d.slug} has the what-you-need question`);
    const right = q.options.filter((o) => o.correct);
    assert.equal(right.length, 1, d.slug);
    assert.doesNotMatch(right[0].text, /environment|solution|publisher/i, d.slug);
    for (const word of ['An environment', 'A solution', 'A publisher']) {
      const o = q.options.find((x) => x.text === word);
      assert.ok(o && !o.correct && /Not on this path/.test(o.why), `${d.slug}: ${word}`);
    }
    for (const x of d.quiz.questions) assert.doesNotMatch(x.question, /do you need a solution/i, d.slug);
  }
});

test('no prompt on the path lets Cowork send, post or book without a person', () => {
  for (const d of labs) {
    for (const p of prompts(d)) {
      if (/\b(email|schedule|every friday|book|post)\b/i.test(p)) {
        assert.match(p, /\b(?:do not|never)\b[^.]*\bsend\b|until i say yes/i, `${d.slug}: ${p.split('\n')[0]}`);
      }
    }
  }
});

test('the schedule lab allows no actions at set-up, never runs it now, then pauses, checks runs and deletes', () => {
  const d = lab('cowork-safe-delegation');
  const steps = d.exercises.flatMap((e) => e.steps.map((s) => `${s.instruction} ${s.help ?? ''}`));
  assert.ok(steps.some((s) => /without asking you say none/i.test(s)), 'check the schedule may take no action alone');
  assert.ok(steps.some((s) => /Clear \{\{ui:cw-run-once-now\}\}/.test(s)), 'the test schedule does not run at once');
  assert.ok(steps.every((s) => !/\{\{ui:cw-allow-in-session\}\}[^.]*\(\d\)\.? *Select|Select \{\{ui:cw-allow-in-session\}\}/.test(s)), 'never selects Allow in this session');
  const stop = d.exercises.find((e) => e.verb === 'Stop').steps.map((s) => s.instruction).join(' ');
  for (const want of [/Turn off \{\{ui:cw-schedule-status\}\}/, /\{\{ui:cw-runs\}\}[^.]*\. It should say no runs yet/, /Select \{\{ui:cw-schedule-delete\}\}/, /schedule is gone/]) assert.match(stop, want);
  assert.ok(stop.indexOf('cw-schedule-status') < stop.indexOf('cw-schedule-delete'), 'pause before delete');
  assert.ok(d.finish.cleanup.some((c) => /Delete the test schedule/.test(c)));
});

test('the test schedule gets a TEST name, and the find and pause steps use that name', () => {
  const d = lab('cowork-safe-delegation');
  const make = d.exercises.find((e) => e.verb === 'Make');
  const name = /Name the schedule ([^.\n]*\bTEST)\./.exec(prompts({ exercises: [make] }).join('\n'))?.[1];
  assert.ok(name, 'the schedule prompt names the schedule with TEST in it');
  assert.ok(make.steps.some((s) => (s.help ?? '').includes(`Find ${name}`)), 'the find step looks for the TEST name');
  const pause = d.exercises.find((e) => e.verb === 'Stop').steps[0].instruction;
  assert.ok(pause.includes(`Open ${name}`) && /cw-schedule-status/.test(pause), 'the pause step names the TEST schedule');
});

test('the approval exercise has a way on when no card shows', () => {
  const read = lab('cowork-safe-delegation').exercises.find((e) => e.verb === 'Read');
  const s = read.stuck.find((x) => /no card showed/i.test(x.problem));
  assert.ok(s, 'a stuck item for an action with no approval card');
  assert.match(s.fix, /your own test email/);
  // The only thing the exercise asks Cowork to touch is an email the learner sent to themself.
  assert.match(read.steps[0].instruction, /Send yourself an email with the subject [^.]*TEST/);
});

test('the plugins lab keeps the skill private and never publishes or adds a new plugin', () => {
  const d = lab('cowork-plugins-share');
  const text = d.exercises.flatMap((e) => e.steps.map((s) => `${s.instruction}\n${s.help ?? ''}`)).join('\n');
  assert.match(text, /Keep \{\{ui:cowork-only-you\}\}/);
  // The dialog is called Publish, so the lab may name it, but it never tells you to select it.
  assert.match(text, /Do not select \{\{ui:cw-publish\}\}/);
  for (const line of text.split('\n').filter((l) => l.includes('{{ui:cw-publish}}'))) assert.doesNotMatch(line.replace(/Do not select \{\{ui:cw-publish\}\}/g, ''), /\b(?:select|pick|choose|click)\s+\{\{ui:cw-publish\}\}/i);
  assert.match(text, /Do not add a new plugin for this lab/);
});

test('every one-word Cowork label is used by a lab step, so none rots unused', () => {
  const used = readdirSync('src/content/labs').map((f) => read(`src/content/labs/${f}`)).join('\n');
  const oneWord = [...loadLabels().values()].filter((l) => l.id.startsWith('cw-') && l.text !== 'TO VERIFY' && !/\s/.test(l.text.trim()));
  for (const l of oneWord) assert.ok(used.includes(`{{ui:${l.id}}}`), `${l.id} is not used by any lab`);
});

test('the Skill Starter examples behind the C1 links are real, safe and named like Cowork bands', async () => {
  const { STARTERS, BANDS, lintFields, buildSkill } = await import('../../../src/lib/skill-starter.mjs');
  assert.deepEqual(BANDS.map((b) => [b.name, b.min]), [['Excellent', 85], ['Good', 70], ['Needs work', 50], ['Poor', 0]]);
  const sort = lintFields(STARTERS.find((s) => s.id === 'morning-sort').fields);
  assert.ok(sort.score >= 85 && sort.safety.every((s) => s.status === 'ok'), 'the lab example is safe to start from');
  const v1 = STARTERS.find((s) => s.id === 'morning-sort').fields;
  assert.doesNotMatch(Object.values(v1).join('\n'), /CP-7731|BB-1047/, 'version 1 keeps the planted gap for the Use exercise');
  const fridayFields = STARTERS.find((s) => s.id === 'weekly-supplier-summary').fields;
  const friday = lintFields(fridayFields);
  assert.equal(friday.strong, true);
  // Cowork's report scored version 1 at 40 (2026-12-14) and version 2 at 64 (2026-12-15); it needs 70. Version 2 had
  // these parts only in the body. The report reads the description: it must say what, when, and when NOT, with 4 or 5 phrases.
  const desc = fridayFields.when;
  assert.ok(desc.length <= 1024, 'Learn: a description is 1 to 1,024 characters');
  const phrases = [...desc.matchAll(/"([^"]+)"/g)];
  assert.ok(phrases.length >= 4 && phrases.length <= 5, `4 or 5 trigger phrases, got ${phrases.length}`);
  assert.match(desc, /^Writes my weekly supplier summary[^.]*\. Use when [^.]*\. For example: [^]*\. Do NOT use for emailing suppliers, placing, changing or cancelling orders, or paying bills\.$/);
  assert.match(fridayFields.never, /Save drafts only, in my Outlook Drafts folder/, 'drafts have a set place');
  assert.match(fridayFields.rules, /^Late means /m, 'late has a rule');
  assert.match(fridayFields.output, /Check by hand[\s\S]*Flags/, 'flagged items have a set place');
  assert.match(fridayFields.sample, /Supplier A/, 'one short, made-up example of the finished summary');
  assert.doesNotMatch(fridayFields.sample, /Chainline|Rimworks|Tidy Tyres|Spokes/, 'the example does not give away the practice answers');
  // The pack copy is the Starter's own file, byte for byte, so the two never drift.
  assert.equal(read('pack/bright-bikes/skills/weekly-supplier-summary.md'), buildSkill(fridayFields));
  // Every page-card link on the path points at a page that exists.
  for (const d of labs) for (const e of d.exercises) for (const s of e.steps) {
    if (!s.see?.link) continue;
    const page = s.see.link.href.replace(/\?.*$/, '').replace(/^\/|\/$/g, '');
    assert.ok(readdirSync('src/pages').includes(`${page}.astro`), `${d.slug}: no page for ${s.see.link.href}`);
    const id = /example=([a-z0-9-]+)/.exec(s.see.link.href)?.[1];
    if (id) assert.ok(STARTERS.some((x) => x.id === id), `${d.slug}: no Skill Starter example ${id}`);
  }
});

test('C1 5.4 teaches why the description matters, before (64, Fail) and after (81, Good), and warns about credits first', async () => {
  const c1 = lab('level-100-learn-create-use-skills');
  const apply = c1.exercises.find((e) => e.verb === 'Apply');
  const step = apply.steps[3];
  // Wave 8b, 2026-12-14: the two checks used 118 and 131 credits.
  assert.match(step.instruction, /about 120 to 130 credits in our demo \(2026-12-14\)\. So run it once you are happy with the skill\. Read the \{\{ui:cw-quality-score\}\} row \(1\)/);
  assert.match(step.help, /Incomplete\. That is only because the skill has no tools\. It is not a fault\./);
  assert.match(step.screenshot.light, /c1-skill-report\.light\.webp$/);
  assert.match(step.screenshot.alt, /Fail, 64\/100 \(needs 70\)/);
  assert.equal(step.compare.title, 'Why the description matters');
  assert.ok(step.compare.lines.length <= 3, 'a few lines, no wall of text');
  assert.match(step.compare.lines.join(' '), /description first[\s\S]*when NOT to use it[\s\S]*trigger phrases/);
  assert.match(step.compare.before.label, /64, Fail/);
  assert.match(step.compare.after.label, /81, Good/);
  assert.match(step.compare.after.says, /when to use it\. It has five example requests, and what not to use it for\. See the score row \(1\)\./);
  const after = step.compare.after.screenshot;
  assert.match(after.light, /level-100-learn-create-use-skills\/c1-skill-report-after\.light\.webp$/);
  assert.equal(after.placeholder, false, 'the real 81 picture fills the after slot');
  assert.match(after.alt, /81\/100, medium risk, Pass \(needs 70\)[\s\S]*outlined/);
  assert.equal(after.caption, 'Ours scored 81 (Good), up from 64.');
  assert.notEqual(c1.placeholder, true, 'C1 releases now the after picture has landed');
  // The optional stretch sits folded inside 5.4 (the exercise already has 5 steps). It keeps the scored Starter as
  // it is and lists the report's remaining advice, the first one worked.
  assert.equal(apply.steps.length, 5);
  const { stretch } = step;
  assert.equal(stretch.title, 'Make it even better');
  assert.match(stretch.intro, /Keep a copy of the scored skill as it is\./);
  assert.equal(stretch.challenges.length, 4);
  assert.match(stretch.challenges[0].ask, /Save drafts only, in my Outlook Drafts folder[\s\S]*Show it to me in this chat/);
  assert.match(stretch.challenges[0].worked, /summary[\s\S]*this chat[\s\S]*Drafts/);
  assert.ok(stretch.challenges.slice(1).every((c) => !c.worked), 'only the first challenge is worked');
  assert.match(stretch.challenges.map((c) => c.ask).join(' '), /never invent dates, prices or names[\s\S]*not given[\s\S]*pasted in, and only those[\s\S]*disagree[\s\S]*please confirm by reply/i);
  assert.equal(stretch.end, 'Re-check costs about 120–130 credits, so batch your edits first.');
  // The "after" quote is the end of the Starter's own description, word for word.
  const { STARTERS } = await import('../../../src/lib/skill-starter.mjs');
  const desc = STARTERS.find((s) => s.id === 'weekly-supplier-summary').fields.when;
  assert.ok(desc.endsWith(step.compare.after.quote.replace(/^\.\.\. /, '')), 'the after quote matches the Starter');
  const c3 = lab('cowork-plugins-share').exercises.find((e) => e.verb === 'Make').steps.find((s) => /cw-quality-score/.test(s.instruction));
  assert.match(c3.help, /Cowork reads the description first/);
  assert.match(c3.help, /at 81, after we fixed its description\. It scored 64 before\./);
  assert.match(c3.help, /only because the skill has no tools/);
  assert.match(c3.screenshot.light, /cowork-plugins-share\/c3-skill-report-after\.light\.webp$/);
  assert.match(c3.screenshot.alt, /81\/100, medium risk, Pass \(needs 70\)/);
  assert.match(c3.instruction, /about 120 to 130 credits/);
});

test('C3 says sharing with named people needs no admin approval, and keeps the no-unapproved-plugin rule', () => {
  const d = lab('cowork-plugins-share');
  const body = read('src/content/labs/cowork-plugins-share.md');
  assert.match(d.setup.own_account.join(' '), /specific people needs no admin approval/);
  assert.match(body, /## For IT[\s\S]*needs no admin approval[\s\S]*cowork-plugin-development/);
  assert.match(JSON.stringify(d.exercises), /Do not add a new plugin for this lab/);
});

test('a pack Markdown file reads as headings, lists and tables on a phone', async () => {
  const { packBlocks } = await import('../../../src/lib/pack-markdown.mjs');
  const blocks = packBlocks(read('pack/bright-bikes/skills/where-skills-live.md'));
  const table = blocks.find((b) => b.type === 'table');
  assert.deepEqual(table.head, ['Tool', 'Who starts it', 'Good for']);
  assert.equal(table.rows.length, 3);
  assert.ok(blocks.some((b) => b.type === 'h' && b.text === 'What is a skill?'));
  assert.ok(blocks.every((b) => !JSON.stringify(b).includes('**')), 'inline marks become plain text');
});

test('the Cowork pages speak to "you": no bike jokes, and C1 tells the supplier summary story', () => {
  for (const slug of slugs) {
    const text = read(`src/content/labs/${slug}.md`);
    assert.doesNotMatch(text, /Wobbly wheel|handlebars|flat tyre|Max says/, slug);
  }
  const c1 = lab('level-100-learn-create-use-skills');
  assert.equal(c1.scenario_id, 'cowork-own-job');
  assert.match(read('src/data/scenarios/cowork-own-job.yml'), /office manager[\s\S]*supplier summary/);
  assert.doesNotMatch(read('src/components/lab/SkillsStory.astro'), /\bMax\b/);
});
