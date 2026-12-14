// Pure check functions. Each returns an array of findings: { level, rule, file, message }.
// level: 'error' fails the audit. 'warn' is reported. 'info' is a report line.
import { labSchema, sidecarSchema, ALT_MIN_WORDS, CAPTION_MAX_WORDS, KNOWN_INFRA_TAGS, LEGACY_LABS, NO_INFRA_ROWS, NO_INFRA_STAGES, STUDIO_STAGES, TASK_INFRA_TAGS, WHY_MAX_SENTENCES } from '../../src/lib/lab-schema.mjs';
import { scenarioSchema, scenarioText } from '../../src/lib/scenarios.mjs';
import { SOLUTION_CARD } from '../../src/data/mission.mjs';
import { tokensIn } from '../../src/lib/labels.mjs';
import { draftNeedsHumanCheck } from '../lib/pack.mjs';
import { analyse } from './readability.mjs';

import { LOG_COLUMNS, CATEGORIES, URGENCIES, DRAFT_STATUSES } from '../../src/lib/triage-log.mjs';

// The log contract lives in src/lib/triage-log.mjs so the browser self-check uses the same rules.
export { LOG_COLUMNS, CATEGORIES, URGENCIES, DRAFT_STATUSES };

export const LIMITS = {
  gradeError: 8,
  gradeWarn: 6.5,
  fieldGradeError: 12,
  sentenceWordsError: 22,
  sentenceWordsWarn: 16,
  staleWarnDays: 60,
  staleErrorDays: 90,
};

const f = (level, rule, file, message) => ({ level, rule, file, message });

/**
 * Runs a step that reads every lab again (the screenshot manifest, the facilitator kit). A lab the
 * checks already rejected can make it throw. Then the audit reports one clear finding, not a stack trace.
 */
export function tryCheck(rule, file, fn) {
  try {
    return { value: fn(), findings: [] };
  } catch (e) {
    return { value: undefined, findings: [f('error', rule, file, `could not run (${e.message}). Fix the lab errors above first.`)] };
  }
}

/* ---------- text helpers ---------- */

export function findBadEmails(text) {
  const out = [];
  for (const m of text.matchAll(/[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})/g)) {
    const domain = m[1].toLowerCase();
    const ok = domain === 'example.com' || domain.endsWith('.example.com') || domain.endsWith('.invalid');
    if (!ok) out.push(m[0]);
  }
  return out;
}

export function findBanned(text, names) {
  return names.filter((n) => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text));
}

export function findRetired(text, file, terms) {
  const out = [];
  for (const t of terms) {
    if (t.allowedIn?.includes(file)) continue;
    if (retiredPattern(t).test(text)) {
      out.push(f('error', 'retired-name', file, `"${t.id}" is a retired or avoided name. Use: ${t.use}. Source: ${t.source}`));
    }
  }
  return out;
}

// Any run of white space between the words: a YAML value folded over two lines still reads as one name.
const retiredPattern = (t) => new RegExp(t.pattern.replace(/ /g, '\\s+'), 'i');

const EMOJI = /\p{Extended_Pictographic}/u;
export function hasEmoji(text) {
  return EMOJI.test(text);
}

/** A prompt is hard-wrapped when a line stops mid-sentence and the next one carries on in lower case. */
export function isHardWrapped(prompt) {
  const lines = prompt.split('\n');
  for (let i = 0; i < lines.length - 1; i++) {
    const cur = lines[i].trimEnd();
    const next = lines[i + 1].trim();
    if (!cur || !next) continue;
    if (/[.!?:;)"'`\]]$/.test(cur)) continue;
    if (/^[a-z]/.test(next)) return true;
  }
  return false;
}

export function countToVerify(text) {
  return (text.match(/TO VERIFY|TO CONFIRM|TO TEST/g) ?? []).length;
}

/* ---------- labs ---------- */

/** All learner-facing sentences in a lab, as one text. Prompts are for Copilot, not for the learner. */
export function labFields(d) {
  const parts = [d.title, d.persona, d.promise, d.scenario, d.setup.floor.summary, ...d.setup.floor.needs];
  if (d.setup.ceiling) parts.push(d.setup.ceiling.summary, ...d.setup.ceiling.needs);
  parts.push(...d.setup.own_account);
  for (const e of d.exercises) {
    parts.push(e.outcome, e.result_check, e.reveal, e.check.question, e.check.correct.answer, e.check.correct.why, e.check.incorrect.answer, e.check.incorrect.why);
    for (const s of e.steps) parts.push(s.instruction, s.help ?? '', s.see?.says ?? '', s.screenshot?.caption ?? '', ...compareText(s));
    for (const k of e.stuck) parts.push(k.problem, k.fix);
  }
  for (const q of d.quiz.questions) parts.push(q.question, ...q.options.flatMap((o) => [o.text, o.why]));
  parts.push(...d.finish.takeaways, d.finish.stopwatch ?? '', d.finish.challenge ?? '', ...(d.finish.cleanup ?? []));
  // v2 fields. Labs written before v2 have none, so their text is unchanged.
  parts.push(d.access ?? '', d.why ?? '', d.model?.plain ?? '', d.model?.architect ?? '', d.model?.diagram?.text ?? '', d.keep ?? '');
  for (const t of d.traps ?? []) parts.push(t.trap, t.breaks, t.fix);
  return parts.filter(Boolean).map((p) => (/[.!?:]$/.test(p.trim()) ? p.trim() : p.trim() + '.'));
}

export function labLearnerText(d) {
  return labFields(d).join('\n');
}

export function checkLab(raw, file, ctx) {
  const out = [];
  const parsed = labSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      out.push(f('error', 'front-matter', file, `${issue.path.join('.') || '(root)'}: ${issue.message}`));
    }
    return out;
  }
  const d = parsed.data;
  const expectedSlug = file.replace(/^.*[\\/]/, '').replace(/\.md$/, '');
  if (d.slug !== expectedSlug) out.push(f('error', 'front-matter', file, `slug "${d.slug}" must match the file name "${expectedSlug}"`));
  for (const key of ['prev', 'next']) {
    if (d[key] && !ctx.slugs.includes(d[key])) out.push(f('error', 'front-matter', file, `${key} "${d[key]}" is not a lab`));
  }

  d.exercises.forEach((e, i) => {
    if (e.steps.length < 3 || e.steps.length > 5) out.push(f('error', 'step-count', file, `exercise ${i + 1} has ${e.steps.length} steps. Use 3 to 5.`));
    e.steps.forEach((s, j) => {
      out.push(...checkStepPicture(s, `exercise ${i + 1} step ${j + 1}`, file, d, ctx));
      if (s.compare) out.push(...checkScreenshot(s.compare.after.screenshot, `exercise ${i + 1} step ${j + 1}, the "after" picture`, file, d, ctx));
      if (s.prompt && isHardWrapped(s.prompt)) out.push(f('error', 'prompt-wrap', file, `exercise ${i + 1} step ${j + 1}: prompt looks hard-wrapped. Put each sentence on one line.`));
    });
    for (const t of [e.verb, e.title]) if (hasEmoji(t)) out.push(f('error', 'emoji-heading', file, `exercise ${i + 1}: no emoji in headings`));
  });
  if (hasEmoji(d.title)) out.push(f('error', 'emoji-heading', file, 'no emoji in the title'));
  // Done means the quiz plus every exercise that is not optional. With every exercise optional, the quiz alone would finish the lab.
  if (d.exercises.every((e) => e.optional)) out.push(f('error', 'completion', file, 'every exercise is optional, so a quiz pass alone would mark the lab done. Keep at least one required exercise.'));
  out.push(...checkLabLinks(d, file, ctx));

  const sum = d.exercises.reduce((n, e) => n + e.minutes, 0);
  if (sum !== d.duration) out.push(f('error', 'minutes-sum', file, `exercise minutes add up to ${sum}, but duration is ${d.duration}`));

  const ageDays = Math.floor((ctx.today - d.last_verified) / 864e5);
  if (ageDays < 0) out.push(f('error', 'last-verified', file, `last_verified is in the future (${d.last_verified.toISOString().slice(0, 10)})`));
  else if (ageDays > LIMITS.staleErrorDays) out.push(f('error', 'last-verified', file, `last_verified is ${ageDays} days old. Re-check the lab. Limit: ${LIMITS.staleErrorDays}.`));
  else if (ageDays > LIMITS.staleWarnDays) out.push(f('warn', 'last-verified', file, `last_verified is ${ageDays} days old.`));

  out.push(...checkReadability(labLearnerText(d), file));
  for (const field of labFields(d)) {
    const r = analyse(field);
    if (r.words >= 8 && r.grade > LIMITS.fieldGradeError) {
      out.push(f('error', 'readability', file, `One passage is too hard to read (grade ${r.grade}): "${field.slice(0, 80)}..."`));
    }
  }
  if (d.sample && !d.placeholder) out.push(f('error', 'front-matter', file, 'a sample lab must also be a placeholder lab'));
  if (ctx.release && d.placeholder) out.push(f('error', 'release', file, 'placeholder labs cannot ship in a release'));
  out.push(...checkMission(d, file, ctx));
  return out;
}

/* ---------- contract v2: mission pages (site-ia.md E6, E12) ---------- */

// A negation counts only within 3 words before the verb, in the same clause (critic fix 2).
const NEG_WORDS = new Set(['no', 'not', 'never', 'nothing', "don't", "doesn't", "didn't", "won't", 'without', "needn't", 'instead']);
const AFTER_NEG = new Set(['no', 'not', 'nothing', 'never']);
const CREATE_VERB = /\b(?:create|creates|creating|make|makes|making|build|builds|building|set ?up|sets up|setting up|add|adds|adding|provision|provisions|new|export|exports|exporting|import|imports|importing|deploy|deploys|deploying|need|needs|ask(?:\s+[\w'’-]+){0,2}\s+for|asks(?:\s+[\w'’-]+){0,2}\s+for|register|registers|registering|spin up|spins up|open|opens|configure|configures|switch to|switches to)\b/gi;
const INFRA_NOUN = /\b(?:environment variables?|connection references?|publishers?|(?:managed |unmanaged )?solutions?|pipelines?|environments?|dataverse|app registrations?|(?:microsoft )?entra(?: id)?|service principals?|application users?|security roles?)\b/i;
// The five Power Platform foundations, and copying to Copilot Studio. On use, retrieval and Cowork
// pages any mention fails, unless the clause starts "You do not need" (S7, site-ia.md E1).
const FOUNDATION_MENTION = /\b(?:environment variables?|connection references?|publishers?|solutions?|environments?)\b|\bcopy\b[^.!?]{0,30}?\bto copilot studio\b/i;
const YOU_DO_NOT_NEED = /^\s*you (?:do not|don't) need\b/i;
// R6 is a decision page. Copying an Agent Builder agent to Copilot Studio is a Task ceiling, after T0, F2 and F3.
const COPY_TO_STUDIO = /^(?:(?:first|then|next|now|finally|after that),?\s+)?(?:(?:select|choose|pick|click|press|use)\b[^.!?]{0,40}\bcopy to copilot studio\b|(?:copy|move|migrate)\s+(?!to\b)[^.!?]{1,30}?\s+to copilot studio\b)|\byou(?: will| can now)? (?:copy|move|migrate)\s+(?!to\b)[^.!?]{1,30}?\s+to copilot studio\b/i;
// Verbs that point at a control, for the raw-label rule (tester N12) and the product-step rule (fix 4).
const POINT_VERB = '(?:select|choose|click|pick|press|tap|turn on|turn off)';
const PRODUCT_VERB = /\b(?:select|open|turn on)\b/i;

const wordsOf = (s) => String(s ?? '').match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? [];
const clausesOf = (text) => String(text ?? '').split(/(?<=[.!?])\s+|\n+/).flatMap((s) => s.split(/\s*[,;:]\s*/)).map((c) => c.trim()).filter(Boolean);
const negatedBefore = (clause, index) => wordsOf(clause.slice(0, index)).slice(-3).some((w) => NEG_WORDS.has(w.toLowerCase()));

/**
 * The text that tells a learner what to do. Leaves out text that names a mistake on purpose:
 * wrong quiz and check answers (and their reasons), trap names and "stuck" problems.
 */
/** The words of a step's before-and-after box, so the plain-language and label checks read them too. */
const compareText = (s) => (s.compare ? [s.compare.title, ...s.compare.lines, s.compare.before.label, s.compare.before.says, s.compare.after.label, s.compare.after.says, s.compare.after.screenshot.caption ?? ''] : []);

export function instructionFields(d) {
  const parts = [d.title, d.promise, d.scenario, d.setup.floor.summary, ...d.setup.floor.needs, ...d.setup.own_account];
  if (d.setup.ceiling) parts.push(d.setup.ceiling.summary, ...d.setup.ceiling.needs);
  if (d.setup.cost) parts.push(...d.setup.cost.could_cost, ...d.setup.cost.limit);
  for (const e of d.exercises) {
    parts.push(`${e.verb}: ${e.title}`, e.tool, e.outcome, e.result_check, e.reveal, e.check.question, e.check.correct.answer, e.check.correct.why);
    for (const s of e.steps) parts.push(s.instruction, s.help ?? '', s.prompt ?? '', s.see?.says ?? '', s.screenshot?.caption ?? '', ...compareText(s));
    for (const k of e.stuck) parts.push(k.fix);
  }
  for (const q of d.quiz.questions) parts.push(q.question, ...q.options.filter((o) => o.correct).flatMap((o) => [o.text, o.why]));
  parts.push(...d.finish.takeaways, d.finish.stopwatch ?? '', d.finish.challenge ?? '', ...(d.finish.cleanup ?? []));
  parts.push(d.access ?? '', d.licence_name ?? '', d.why ?? '', d.model?.plain ?? '', d.model?.architect ?? '', d.model?.diagram?.text ?? '', d.keep ?? '');
  for (const t of d.traps ?? []) parts.push(t.breaks, t.fix);
  return parts.filter(Boolean);
}

/**
 * Clauses that tell the learner to create, ask for, open, export, import or deploy an environment,
 * solution, publisher, connection reference, environment variable, pipeline or app registration, or
 * to copy an agent to Copilot Studio. A negation counts only within 3 words before the verb, in the
 * same clause, or right after it ("needs no solution").
 */
export function findInfraInstructions(text) {
  const hits = [];
  for (const sentence of String(text ?? '').split(/(?<=[.!?])\s+|\n+/)) {
    const s = sentence.trim();
    const copy = COPY_TO_STUDIO.exec(s);
    if (copy && !negatedBefore(s, copy.index + copy[0].search(/\b(?:copy|move|migrate|select|choose|pick|click|press|use)\b/i))) { hits.push(s); continue; }
    let hit = false;
    for (const clause of s.split(/\s*[,;:]\s*/)) {
      for (const m of clause.matchAll(CREATE_VERB)) {
        if (negatedBefore(clause, m.index)) continue;
        const rest = clause.slice(m.index + m[0].length);
        if (AFTER_NEG.has((wordsOf(rest)[0] ?? '').toLowerCase())) continue;
        if (INFRA_NOUN.test(rest)) { hit = true; break; }
      }
      if (hit) break;
    }
    if (hit) hits.push(s);
  }
  return hits;
}

/** Clauses that mention a foundation (or copying to Copilot Studio) and do not start "You do not need". */
export function findFoundationMentions(text) {
  return clausesOf(text).filter((c) => FOUNDATION_MENTION.test(c) && !YOU_DO_NOT_NEED.test(c));
}

// A step that lets real events start runs: "turn the trigger on", "switch it on again", "enable it",
// "turn on {{ui:enabled-switch}}". Owner-directed (2026-12-13): the credits warning comes first.
const ENABLE_VERB = /\b(?:(?:turn|switch)(?:\s+(?!off\b)[\w-]+){0,3}?\s+on|re-?enable|enable)\b/gi;
// "Select {{ui:publish-button}} to switch it on" names no trigger, but publishing is how a workflow goes live (tester).
// On the standard route the flow's own "Turn on" command switches it on (route swap, E5).
const ENABLE_THING = /\b(?:trigger|workflow|flow)s?\b|\bui-(?:enabled-switch|publish-button|sr-turn-on)\b/i;

/** True when a step instruction switches a trigger or workflow on, outside a negation ("Do not enable it"). */
export function isEnableStep(instruction) {
  // Labels become one word first, so "{{ui:id}}" does not split a clause at its colon.
  const text = String(instruction ?? '').replace(/\{\{ui:([a-z0-9-]+)\}\}/g, 'ui-$1');
  if (!ENABLE_THING.test(text)) return false;
  return clausesOf(text).some((clause) => !/\boff\b/i.test(clause) && [...clause.matchAll(ENABLE_VERB)].some((m) => !negatedBefore(clause, m.index)));
}

/**
 * Contract v2: the finish line comes first. Before the finish card (.bb-promise) a lab page may show only the kicker,
 * the path bar, an older (non-mission) page's notices and, on a stage: autonomous page, exactly one credits banner
 * (owner decision, 14 December 2026). Nothing else. `kinds` lists what sits before the finish card, in order:
 * 'kicker', 'path-bar', 'notices', 'credits-banner', or anything else by name. Used by the contract browser test.
 */
export const BEFORE_FINISH_ALLOWED = ['kicker', 'path-bar', 'notices', 'credits-banner'];
export function beforeFinishFindings(kinds, { stage, mission = true } = {}, file = 'lab page') {
  const out = [];
  const add = (message) => out.push({ level: 'error', rule: 'finish-line-first', file, message });
  for (const k of new Set(kinds)) {
    if (!BEFORE_FINISH_ALLOWED.includes(k)) add(`${k} comes before the finish line. Only the kicker, the path bar, an older page's notices and the credits banner may.`);
  }
  if (mission && kinds.includes('notices')) add('a mission page shows its notices after the finish line, not before.');
  const banners = kinds.filter((k) => k === 'credits-banner').length;
  if (stage === 'autonomous' && banners !== 1) add(`a stage: autonomous page shows exactly one credits banner above the finish line (found ${banners}).`);
  if (stage !== 'autonomous' && banners) add(`the credits banner is for stage: autonomous pages only (this page is ${stage ? `stage: ${stage}` : 'an older page'}).`);
  return out;
}

/** The only way the credits banner may appear in the lab page template: gated on stage: autonomous, above the finish card. */
export const BANNER_LINE = "{lab.stage === 'autonomous' && <CreditsWarning variant=\"banner\" />}";
export function checkBannerGate(source, file = 'src/pages/labs/[slug].astro') {
  const out = [];
  const add = (message) => out.push({ level: 'error', rule: 'finish-line-first', file, message });
  const text = String(source ?? '');
  const uses = [...text.matchAll(/<CreditsWarning\s+variant="banner"/g)].length;
  const at = text.indexOf(BANNER_LINE);
  const finish = text.indexOf('<FinishLine');
  if (uses !== 1) add(`the credits banner must appear exactly once in the lab page template (found ${uses}).`);
  if (at < 0) add(`the credits banner must be gated exactly as ${BANNER_LINE}.`);
  else if (finish < 0 || at > finish) add('the credits banner must come before the finish card.');
  return out;
}

/** Raw product labels (tester N12): a label's exact text right after Select, Choose and so on, or in bold or quotes. */
export function findRawLabels(text, labels) {
  const hits = [];
  if (!labels) return hits;
  const plain = String(text ?? '').replace(/\{\{ui:[a-z0-9-]+\}\}/g, ' ');
  const byText = new Map();
  for (const l of labels.values()) {
    if (!l.text || l.text === 'TO VERIFY' || l.text.trim().length < 2) continue;
    byText.set(l.text, [...(byText.get(l.text) ?? []), l.id]);
  }
  for (const [label, ids] of byText) {
    const esc = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const edge = /\w$/.test(label) ? '(?![\\w-])' : '';
    const re = new RegExp(`\\b${POINT_VERB}\\s+(?:the\\s+)?${esc}${edge}|\\*\\*${esc}\\*\\*|["“]${esc}["”]`, 'i');
    const m = re.exec(plain);
    // The label text itself must match exactly (case and all); the verb may be any case.
    if (m && m[0].includes(label)) hits.push({ text: label, tokens: ids.map((id) => `{{ui:${id}}}`) });
  }
  return hits;
}

// Alt text that names nothing: "alt text", "image", "screenshot 3".
const GENERIC_ALT = /^(?:alt(?:\s*text)?|image|img|picture|photo|screenshot|screen ?shot|figure|placeholder)(?:\s*\d+)?\.?$/i;
// A file name that says it was not redacted. Only the clean, redacted picture is saved.
const UNREDACTED = /(?:^|[/._-])(?:unredacted|original|raw|source)(?:[/._-]|$)/i;
const THEME_MARK = /([._-])(light|dark)(?=\.[a-z0-9]+$)/i;
const MAX_PICTURE_BYTES = 200 * 1024;
const NONE_CREDITS = /^\s*none\.?\s*$/i;
const NO_LICENCE = /\bno licen[cs]e\b|\blicen[cs]e (?:is )?not needed\b|\bwithout a licen[cs]e\b/i;

const MARKER = /\((\d)\)/g;
const words = (s) => wordsOf(s).length;
const sentences = (s) => String(s ?? '').split(/(?<=[.!?])\s+/).filter((x) => x.trim()).length;
const expandSoft = (t, labels) => String(t ?? '').replace(/\{\{ui:([a-z0-9-]+)\}\}/g, (_, id) => labels?.get(id)?.text ?? id);
const mdToText = (md) => String(md ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/^#+\s*/gm, '').replace(/[*_`>]/g, '');

/** Where a lab sits in the path data: one entry per path that lists its slug. */
export function pathStepsFor(slug, index) {
  const out = [];
  for (const j of index?.journeys?.values() ?? []) {
    for (const s of j.steps ?? []) if (s.slug === slug) out.push({ journey: j.id, stage: j.stage, kind: s.kind });
  }
  return out;
}

/** All v2 rules. Labs written before v2 (LEGACY_LABS with no `stage`) skip them and pass unchanged. */
export function checkMission(d, file, ctx = {}) {
  const out = [];
  const label = (n) => n.replace(/_/g, ' ');
  const legacy = LEGACY_LABS.includes(d.slug) && !d.stage;
  if (legacy) return out;
  const steps = pathStepsFor(d.slug, ctx.journeys);
  const released = !!d.stage && !d.placeholder;

  // Fix 1. A path step must say its stage and its paths, and the stage must match the path.
  if (steps.length) {
    if (!d.stage) out.push(f('error', 'stage', file, `${steps.map((s) => s.journey).join(', ')} lists this lab, so it needs a stage`));
    if (!d.journeys) out.push(f('error', 'journeys', file, `${steps.map((s) => s.journey).join(', ')} lists this lab, so it needs journeys`));
    for (const s of steps) {
      const want = s.kind === 'foundation' ? 'foundations' : s.stage;
      if (d.stage && want && d.stage !== want) out.push(f('error', 'stage', file, `stage is "${d.stage}", but "${s.journey}" is a ${s.stage} path${s.kind === 'foundation' ? ' and this is a foundation step' : ''}. Use stage: ${want}.`));
    }
  }
  const products = d.products.map((p) => p.toLowerCase());
  const studio = products.some((p) => p.includes('copilot studio'));
  const m365Only = products.length > 0 && products.every((p) => /agent builder|cowork|copilot chat/.test(p));
  if (studio && !STUDIO_STAGES.includes(d.stage)) out.push(f('error', 'stage', file, `products name Copilot Studio, so stage must be ${STUDIO_STAGES.join(', ')} (it is ${d.stage ?? 'missing'})`));
  if (m365Only && !NO_INFRA_STAGES.includes(d.stage)) out.push(f('error', 'stage', file, `products are only ${d.products.join(', ')}, so stage must be ${NO_INFRA_STAGES.join(', ')} (it is ${d.stage ?? 'missing'})`));

  // Paths: every id must be a real journey.
  if (d.journeys) {
    const idx = ctx.journeys;
    if (!idx?.source) out.push(f('error', 'journeys', file, 'journeys are listed, but neither src/data/journeys.ts nor docs/design/journeys-draft.md was found'));
    else for (const id of d.journeys) if (!idx.journeys.has(id)) out.push(f('error', 'journeys', file, `"${id}" is not a path id in ${idx.source}. Known: ${[...idx.journeys.keys()].join(', ')}`));
    if (new Set(d.journeys).size !== d.journeys.length) out.push(f('error', 'journeys', file, 'a path id is listed twice'));
  }
  if (!d.stage) return out;

  // Harness: named on every Copilot Studio task or autonomous page; "none" where no harness exists.
  if (['task', 'autonomous'].includes(d.stage)) {
    if (!d.harness) out.push(f('error', 'harness', file, `stage "${d.stage}" needs a harness: microsoft-copilot or standard`));
    else if (d.harness === 'none') out.push(f('error', 'harness', file, `a ${d.stage} agent is built in Copilot Studio, so its harness cannot be "none"`));
  }
  if (NO_INFRA_STAGES.includes(d.stage) && d.harness && d.harness !== 'none') {
    out.push(f('error', 'harness', file, `stage "${d.stage}" uses no Copilot Studio harness. Set harness: none.`));
  }
  // "any" is only for a foundation step that works the same on every harness (parity critic row 8).
  if (d.harness === 'any' && d.stage !== 'foundations') {
    out.push(f('error', 'harness', file, `harness "any" is only for a foundation step; a ${d.stage} page names the harness it builds on`));
  }

  // Fix 8. A v2 page has its own scenario card.
  if (!d.scenario_id) out.push(f('error', 'mission', file, 'a v2 page needs a scenario_id (a card in src/data/scenarios/), not only a track'));
  else if (ctx.scenarios && !ctx.scenarios.has(d.scenario_id)) out.push(f('error', 'mission', file, `scenario_id "${d.scenario_id}" has no card. Add src/data/scenarios/${d.scenario_id}.yml.`));
  const card = d.scenario_id ? ctx.scenarios?.get(d.scenario_id) : undefined;
  const cardText = card ? [card.title, card.who, card.today, card.build].filter(Boolean).join('\n') : '';
  // Tester pass (mutation 2): the whole page counts, not only the scenario. Steps, prompts, help,
  // alt text, quiz and traps of a retrieve or extension page never name Bright Bikes.
  const alts = d.exercises.flatMap((e) => e.steps.map((s) => s.screenshot?.alt ?? ''));
  const pageText = [...labFields(d), ...instructionFields(d), ...alts, d.model?.diagram?.alt ?? '', mdToText(ctx.body), cardText].join('\n');
  if (['retrieve', 'extension'].includes(d.stage) && /bright bikes/i.test(`${d.scenario}\n${cardText}`)) {
    out.push(f('error', 'mission', file, `a ${d.stage} page tells its own story. Bright Bikes fits only inbox triage (module-spec F0).`));
  } else if (['retrieve', 'extension'].includes(d.stage) && /bright bikes/i.test(pageText)) {
    const hit = pageText.split('\n').find((l) => /bright bikes/i.test(l)) ?? '';
    out.push(f('error', 'mission', file, `a ${d.stage} page never names Bright Bikes, in any field: "${hit.trim().slice(0, 100)}"`));
  }

  // Infrastructure: use, retrieval and Cowork pages never need or build the Power Platform foundations.
  const body = mdToText(ctx.body);
  if (NO_INFRA_STAGES.includes(d.stage)) {
    if (!d.infrastructure) out.push(f('error', 'infrastructure', file, `stage "${d.stage}" must list the seven infrastructure rows, with ${NO_INFRA_ROWS.map(label).join(', ')} as not-needed`));
    else for (const row of NO_INFRA_ROWS) {
      if (d.infrastructure[row] !== 'not-needed') out.push(f('error', 'infrastructure', file, `stage "${d.stage}" must mark ${label(row)} as not-needed, not ${d.infrastructure[row]}. Use, retrieval and Cowork need no environment, solution, publisher, connection reference or environment variable.`));
    }
    // S7's one exception is the "Do I need a solution?" card. Naming the card points the learner at it;
    // it never asks for setup. Everything else around the name is still checked.
    const learnerText = expandSoft([...instructionFields(d), body, cardText].join('\n'), ctx.labels).split(SOLUTION_CARD.title).join('the card');
    const flagged = new Set();
    for (const s of findInfraInstructions(learnerText)) {
      flagged.add(s);
      out.push(f('error', 'infrastructure', file, `stage "${d.stage}" must not tell the learner to create, move or deploy Power Platform foundations: "${s.slice(0, 100)}"`));
    }
    for (const c of findFoundationMentions(learnerText)) {
      if ([...flagged].some((s) => s.includes(c))) continue;
      out.push(f('error', 'infrastructure', file, `stage "${d.stage}" must not mention the Power Platform foundations (write "You do not need ..." if you must): "${c.slice(0, 100)}"`));
    }
    const used = new Set(tokensIn(`${JSON.stringify(d)}\n${ctx.body ?? ''}`));
    for (const id of used) {
      if (ctx.labels?.get(id)?.stage_gate) out.push(f('error', 'infrastructure', file, `stage "${d.stage}" uses the label "${id}". It belongs to the Power Platform foundations, which start at Task.`));
    }
  }

  // Fix 6. Task and autonomous pages build inside an environment, a solution and a publisher.
  if (['task', 'autonomous'].includes(d.stage)) {
    const setup = steps.some((s) => s.kind === 'setup');
    if (!d.infrastructure) out.push(f('error', 'infrastructure', file, `stage "${d.stage}" must list the seven infrastructure rows`));
    else for (const row of ['environment', 'solution', 'publisher']) {
      const v = d.infrastructure[row];
      if (v !== 'needed' && !(setup && v === 'optional')) out.push(f('error', 'infrastructure', file, `stage "${d.stage}" must mark ${row} as needed${setup ? ' (or optional on a setup step)' : ''}, not ${v}`));
    }
  }
  // Fix 6. A released v2 page has the whole mission anatomy.
  if (released) {
    for (const [key, ok] of [['why', !!d.why], ['model.plain', !!d.model?.plain], ['traps', !!d.traps?.length], ['keep', !!d.keep]]) {
      if (!ok) out.push(f('error', 'mission', file, `a released v2 page needs ${key}`));
    }
  }

  // Fix 9. Chips and rows agree.
  if (d.infrastructure) {
    const none = NONE_CREDITS.test(d.credits_estimate.floor);
    if (none && d.infrastructure.credits === 'needed') out.push(f('error', 'mission', file, 'credits_estimate.floor says None, but the credits row says needed'));
    if (none && d.infrastructure.credits === 'optional' && !d.credits_estimate.ceiling) out.push(f('error', 'mission', file, 'the credits row says optional, so credits_estimate.ceiling must say what the stretch uses (or TO VERIFY)'));
    if (d.access && NO_LICENCE.test(expandSoft(d.access, ctx.labels)) && d.infrastructure.licence === 'needed') out.push(f('error', 'mission', file, `access says "${d.access}", but the licence row says needed`));
    if (d.infrastructure.licence !== 'not-needed' && !d.licence_name) out.push(f('error', 'mission', file, `the licence row says ${d.infrastructure.licence}, so name the licence in licence_name`));
  }

  // Why it matters: three lines at most.
  if (d.why && sentences(d.why) > WHY_MAX_SENTENCES) out.push(f('error', 'mission', file, `"why" has ${sentences(d.why)} sentences. Keep it to ${WHY_MAX_SENTENCES}.`));

  // The model's diagram is a real file with real alt text.
  const diagram = d.model?.diagram;
  if (diagram) {
    if (diagram.alt.trim().length < 10) out.push(f('error', 'mission', file, 'the model diagram needs real alt text'));
    if (diagram.src.startsWith('/') && ctx.exists && !ctx.exists(diagram.src)) out.push(f('error', 'mission', file, `model diagram not found: public${diagram.src}`));
  }

  // Tester N12. Labels go in as {{ui:id}}, never as raw text the registry cannot update.
  for (const h of findRawLabels([...instructionFields(d), body].join('\n'), ctx.labels)) {
    out.push(f('error', 'ui-label', file, `"${h.text}" is a product label written as plain text. Write ${h.tokens.join(' or ')}.`));
  }

  // Owner-directed (2026-12-13): every step that switches a trigger on shows the credits warning first.
  d.exercises.forEach((e, i) => e.steps.forEach((s, j) => {
    if (isEnableStep(s.instruction) && s.caution !== 'credits') {
      out.push(f('error', 'credits-warning', file, `exercise ${i + 1} step ${j + 1}: this step switches a trigger on. Add "caution: credits" so the credits warning shows first.`));
    }
  }));

  // Pictures: numbered markers match the step text; captions are short; the capture gate. A before-and-after box's
  // "after" picture gets every check a step picture gets, with after.says as its text.
  const pictured = d.exercises.flatMap((e, i) => e.steps.flatMap((s, j) => {
    const where = `exercise ${i + 1} step ${j + 1}`;
    const after = s.compare?.after;
    return [[s, where], ...(after ? [[{ instruction: after.says, screenshot: after.screenshot }, `${where}, the "after" picture`]] : [])];
  }));
  pictured.forEach(([s, where]) => {
    const shot = s.screenshot;
    const inText = [...new Set([...String(s.instruction).matchAll(MARKER)].map((m) => Number(m[1])))];
    const marks = shot?.highlight?.marks.map((h) => h.n) ?? [];
    if (marks.length) {
      if (new Set(marks).size !== marks.length) out.push(f('error', 'highlight', file, `${where}: a marker number is used twice`));
      const sorted = [...new Set(marks)].sort((a, b) => a - b);
      if (sorted.some((n, k) => n !== k + 1)) out.push(f('error', 'highlight', file, `${where}: number the markers 1, 2, 3 with no gaps`));
      for (const n of sorted) if (!inText.includes(n)) out.push(f('error', 'highlight', file, `${where}: marker ${n} is on the picture, but the step text has no "(${n})"`));
    }
    for (const n of inText) if (!marks.includes(n)) out.push(f('error', 'highlight', file, `${where}: the step text says "(${n})", but the picture has no marker ${n}`));
    if (shot?.caption && words(expandSoft(shot.caption, ctx.labels)) > CAPTION_MAX_WORDS) {
      out.push(f('error', 'caption', file, `${where}: the caption has ${words(expandSoft(shot.caption, ctx.labels))} words. Use ${CAPTION_MAX_WORDS} or fewer.`));
    }
    // Boxes are in pixels of the final, cropped picture: they must fit inside both themes.
    for (const h of shot?.highlight?.marks ?? []) {
      if (!h.box || !ctx.imageSize) continue;
      for (const key of ['light', 'dark']) {
        const size = ctx.imageSize(shot[key]);
        if (size && (h.box.x + h.box.width > size.width || h.box.y + h.box.height > size.height)) {
          out.push(f('error', 'highlight', file, `${where}: marker ${h.n} box falls outside the ${key} picture (${size.width} x ${size.height}). Use boxes for the final crop.`));
        }
      }
    }
    if (shot && [shot.light, shot.dark].some((src) => UNREDACTED.test(src))) {
      out.push(f('error', 'capture', file, `${where}: the file name says it is not the clean, redacted picture. Save only the redacted picture and its sidecar.`));
    }

    // Tester pass (mutation 3), widened by the sidecar contract (coordinator decisions, 2026-12-14): every real capture
    // of a product screen ships its sidecar, the privacy record of its redactions, even before the page is released:
    // burned, overlay, or a whole screen with no outline (highlight: none, no boxes). Only a picture of this site
    // (source: site) may skip it. Before release the sidecar's shape is checked; after release the gate below also
    // matches it.
    if (!released && shot && !shot.placeholder && /\.light\.webp$/i.test(shot.light) && ctx.readSidecar) {
      const sidecarPath = shot.light.replace(/\.light\.webp$/i, '.json');
      const raw = ctx.readSidecar(sidecarPath);
      const product = shot.source !== 'site';
      if (!raw) {
        if (shot.highlight?.mode === 'burned') out.push(f('error', 'capture', file, `${where}: a burned highlight needs its sidecar public${sidecarPath} (boxes, markers, theme, date, redactions)`));
        else if (product) out.push(f('error', 'capture', file, `${where}: a capture of a product screen needs its sidecar public${sidecarPath} (boxes, markers, theme, date, redactions). Only a picture of this site, marked source: site, may skip it.`));
      } else if (raw.invalid) {
        out.push(f('error', 'capture', file, `${where}: the sidecar public${sidecarPath} is not valid JSON. Re-run the capture tool, or fix the file.`));
      } else {
        const side = sidecarSchema.safeParse(raw);
        if (!side.success) for (const issue of side.error.issues) out.push(f('error', 'capture', file, `${where}: sidecar public${sidecarPath}: ${issue.path.join('.') || '(root)'}: ${issue.message}`));
      }
    }

    // The capture gate (E12, architect review, critic fixes 3 and 4): a released v2 page shows real,
    // paired, highlighted, captioned product captures. A drawing may explain a concept; never a step.
    if (!released) return;
    const stepTokens = tokensIn(`${s.instruction} ${s.help ?? ''}`);
    // A product step is marked by a product label token (decided on the owner's behalf, trunk #72). A file card or a
    // page card is our own content (a pack file, a tool on this site), so its first verb ("Open the answer key")
    // never makes it a product step. Steps without a card keep the verb check.
    const ownContent = s.see?.kind === 'file' || s.see?.kind === 'page';
    const product = stepTokens.length > 0 || (!ownContent && PRODUCT_VERB.test(s.instruction));
    if (s.see?.kind === 'drawing') out.push(f('error', 'capture', file, `${where}: a drawing cannot stand in for a product step. Capture the real screen, or keep the lab a placeholder.`));
    else if (s.see && product) out.push(f('error', 'capture', file, `${where}: this is a product step (a label, or Select, Open or Turn on), so it needs a screenshot, not a "${s.see.kind}" card`));
    if (!shot) return;
    // A drawn example card marked as this site's own picture (source: site) is site content, not a product capture,
    // so the gate below (pair, outline, caption, WebP, lab folder) does not apply (trunk #72). Site screenshots still do.
    if (shot.source === 'site' && /^Example card\b/.test(shot.alt ?? '')) return;
    if (shot.dark_status !== 'real') out.push(f('error', 'capture', file, `${where}: needs a real light and dark pair (dark_status is ${shot.dark_status}). Keep the lab a placeholder until the pair is real.`));
    const hl = shot.highlight;
    if (!hl?.marks.length) out.push(f('error', 'capture', file, `${where}: a product capture needs a highlight on the control the step names`));
    else {
      // Burned (the default): the capture tool drew the boxes and wrote <stem>.json. Overlay: the site draws
      // each mark's box. Either way, a selector-only mark needs the sidecar's boxes, and a product screen needs
      // the sidecar for its redaction counts (sidecar contract). Only a site picture (source: site) may skip it.
      const sidecarPath = /\.light\.webp$/i.test(shot.light) ? shot.light.replace(/\.light\.webp$/i, '.json') : null;
      const raw = sidecarPath && ctx.readSidecar ? ctx.readSidecar(sidecarPath) : null;
      const selectorOnly = hl.marks.some((h) => !h.box);
      const product = shot.source !== 'site';
      if (!raw) {
        if (hl.mode === 'burned') out.push(f('error', 'capture', file, `${where}: a burned highlight needs its sidecar ${sidecarPath ? `public${sidecarPath}` : '<stem>.json'} (boxes, markers, theme, date, redactions)`));
        else if (product) out.push(f('error', 'capture', file, `${where}: a capture of a product screen needs its sidecar ${sidecarPath ? `public${sidecarPath}` : '<stem>.json'} (boxes, markers, theme, date, redactions). Only a picture of this site, marked source: site, may skip it.`));
        if (hl.mode !== 'burned' && selectorOnly) out.push(f('error', 'capture', file, `${where}: an overlay mark with only a selector needs a box, or a sidecar with its box. A selector alone is never drawn.`));
      } else if (raw.invalid) {
        out.push(f('error', 'capture', file, `${where}: the sidecar public${sidecarPath} is not valid JSON. Re-run the capture tool, or fix the file.`));
      } else {
        const side = sidecarSchema.safeParse(raw);
        if (!side.success) {
          for (const issue of side.error.issues) out.push(f('error', 'capture', file, `${where}: sidecar public${sidecarPath}: ${issue.path.join('.') || '(root)'}: ${issue.message}`));
        } else {
          const want = [...new Set(marks)].sort((a, b) => a - b).join(',');
          for (const theme of ['light', 'dark']) {
            const got = [...new Set(side.data.themes[theme].boxes.map((b) => b.n))].sort((a, b) => a - b).join(',');
            if (got !== want) out.push(f('error', 'capture', file, `${where}: the ${theme} sidecar has markers ${got}, but the step's highlight has ${want}`));
          }
          const day = shot.captured.toISOString().slice(0, 10);
          if (side.data.captured_at !== day) out.push(f('error', 'capture', file, `${where}: the sidecar says captured ${side.data.captured_at}, the step says ${day}`));
        }
      }
    }
    for (const key of ['light', 'dark']) {
      if (!shot[key].startsWith(`/screenshots/${d.slug}/`)) out.push(f('error', 'capture', file, `${where}: keep this lab's pictures in public/screenshots/${d.slug}/`));
    }
    if (!shot.caption) out.push(f('error', 'capture', file, `${where}: a product capture needs a caption: what to look for, 12 words or fewer`));
    const alt = expandSoft(shot.alt, ctx.labels).trim();
    const names = stepTokens.map((id) => ctx.labels?.get(id)?.text).filter(Boolean);
    if (GENERIC_ALT.test(alt) || words(alt) < ALT_MIN_WORDS || /^placeholder\b/i.test(alt)) out.push(f('error', 'capture', file, `${where}: alt text must name the screen and the outlined control (${ALT_MIN_WORDS} words or more, not a placeholder)`));
    else if (!/\boutlined\b/i.test(alt) && !names.some((n) => alt.includes(n))) out.push(f('error', 'capture', file, `${where}: alt text must say which control is outlined (the label text or the word "outlined")`));
    const lm = THEME_MARK.exec(shot.light);
    const dm = THEME_MARK.exec(shot.dark);
    if (!lm || lm[2].toLowerCase() !== 'light' || !dm || dm[2].toLowerCase() !== 'dark' || shot.light.replace(THEME_MARK, '$1') !== shot.dark.replace(THEME_MARK, '$1')) {
      out.push(f('error', 'capture', file, `${where}: light and dark must be the same picture in two themes, like name.light.webp and name.dark.webp`));
    }
    for (const key of ['light', 'dark']) {
      if (!/\.webp$/i.test(shot[key])) out.push(f('error', 'capture', file, `${where}: the ${key} picture must be WebP`));
      const size = ctx.fileSize?.(shot[key]);
      if (size && size > MAX_PICTURE_BYTES) out.push(f('error', 'capture', file, `${where}: the ${key} picture is ${Math.round(size / 1024)} KB. Keep it to 200 KB or less.`));
    }
  });
  return out;
}

/**
 * The path data itself (journeys.ts, or the design draft). Use, retrieval and Cowork steps never assume
 * a Task-stage tag such as an environment, a solution or studio access. An unknown tag is a warning.
 */
export function checkJourneyData(index) {
  const out = [];
  const file = index?.source ?? 'journeys';
  for (const j of index?.journeys?.values() ?? []) {
    // The path's own "What you need" rows follow the same rule as its pages.
    if (NO_INFRA_STAGES.includes(j.stage) && j.needs && typeof j.needs === 'object') {
      for (const row of NO_INFRA_ROWS) {
        if (row in j.needs && j.needs[row] !== 'not-needed') out.push(f('error', 'infrastructure', file, `${j.id}: a ${j.stage} path must mark ${row.replace(/_/g, ' ')} as not-needed in its needs rows, not ${j.needs[row]}`));
      }
    }
    for (const s of j.steps ?? []) {
      const tags = Array.isArray(s.infra) ? s.infra : [];
      const where = `${j.id} step ${s.id ?? s.slug ?? '?'}`;
      if (NO_INFRA_STAGES.includes(j.stage)) {
        for (const t of tags.filter((x) => TASK_INFRA_TAGS.includes(x))) out.push(f('error', 'infrastructure', file, `${where}: a ${j.stage} path never assumes "${t}". Those start at Task.`));
      }
      for (const t of tags.filter((x) => !KNOWN_INFRA_TAGS.includes(x))) out.push(f('warn', 'journeys', file, `${where}: unknown infra tag "${t}". Add it to KNOWN_INFRA_TAGS in src/lib/lab-schema.mjs.`));
    }
  }
  return out;
}

/**
 * Labs and paths agree. A v2 lab that lists a path must be a step in it, and a lab that a path lists
 * must list that path back. Labs without a `journeys` field (written before v2) are not checked.
 * Sample labs only test the template, so they need not be a step.
 */
export function checkJourneyLinks(labs, index) {
  const out = [];
  if (!index?.source) return out;
  const steps = [...index.journeys.values()].flatMap((j) => (j.steps ?? []).filter((s) => s.slug).map((s) => ({ journey: j.id, slug: s.slug })));
  for (const { file, data: d } of labs) {
    if (!d.journeys) continue;
    for (const id of d.journeys) {
      if (index.journeys.has(id) && !d.sample && !steps.some((s) => s.journey === id && s.slug === d.slug)) {
        out.push(f('error', 'journeys', file, `lists "${id}", but ${index.source} has no step with slug "${d.slug}" in that path`));
      }
    }
    for (const s of steps.filter((x) => x.slug === d.slug && !d.journeys.includes(x.journey))) {
      out.push(f('error', 'journeys', file, `"${s.journey}" in ${index.source} lists this lab. Add "${s.journey}" to journeys.`));
    }
  }
  return out;
}

/** Scenario card files: the right shape, an id that matches the file name, plain words. */
export function checkScenarios(scenarios) {
  const out = [];
  for (const [name, { file, raw }] of scenarios) {
    const parsed = scenarioSchema.safeParse(raw);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) out.push(f('error', 'scenario', file, `${issue.path.join('.') || '(root)'}: ${issue.message}`));
      continue;
    }
    if (parsed.data.id !== name) out.push(f('error', 'scenario', file, `id "${parsed.data.id}" must match the file name "${name}"`));
    // A card is two or three lines: each part 2 sentences and 25 words at most (critic fix 8).
    for (const key of ['who', 'today', 'build']) {
      const v = parsed.data[key];
      if (sentences(v) > 2 || words(v) > 25) out.push(f('error', 'scenario', file, `${key} has ${sentences(v)} sentences and ${words(v)} words. Keep it to 2 sentences and 25 words.`));
    }
    out.push(...checkReadability(scenarioText(parsed.data), file).filter((x) => x.level !== 'info'));
  }
  return out;
}

export function checkStepPicture(step, where, file, lab, ctx) {
  const { screenshot: shot, see } = step;
  if (!see) return checkScreenshot(shot, where, file, lab, ctx);
  const out = [];
  if (shot) out.push(f('error', 'screenshot', file, `${where}: use a picture or a "What you should see" card, not both`));
  if (see.kind === 'file' && !lab.starter_pack) out.push(f('error', 'see-card', file, `${where}: a file card needs a starter_pack`));
  else if (see.kind === 'file' && ctx.packExists && !ctx.packExists(`${lab.starter_pack}/${see.file}`)) {
    out.push(f('error', 'see-card', file, `${where}: pack file not found: pack/${lab.starter_pack}/${see.file}`));
  }
  if (see.kind === 'drawing') {
    for (const id of tokensIn(see.labels.join(' '))) {
      const l = ctx.labels?.get(id);
      if (ctx.labels && (!l || !l.verified)) out.push(f('error', 'see-card', file, `${where}: a drawing may only use verified labels. "${id}" is not verified.`));
    }
    if (ctx.release) out.push(f('error', 'release', file, `${where}: a drawing is not a real screenshot. Capture the real screen first.`));
  }
  return out;
}

/** Counts every step picture by kind. The one shared definition lives in scripts/lib/captures.mjs. */
export { countPictures } from '../lib/captures.mjs';

export function checkScreenshot(shot, where, file, lab, ctx) {
  const out = [];
  if (!shot) return [f('error', 'screenshot', file, `${where}: no picture. Every step needs a "Show me" picture or a "What you should see" card.`)];
  if (!shot.alt || shot.alt.trim().length < 10) out.push(f('error', 'screenshot-alt', file, `${where}: the screenshot needs real alt text`));
  if (shot.light === shot.dark && !shot.placeholder && shot.dark_status !== 'light-only') out.push(f('error', 'screenshot', file, `${where}: light and dark pictures must be a pair. If there is no dark picture yet, set dark_status: light-only.`));
  if (shot.light !== shot.dark && shot.dark_status === 'light-only') out.push(f('error', 'screenshot', file, `${where}: dark_status is light-only, so dark must be the same file as light`));
  if (shot.placeholder) {
    if (!lab.placeholder) out.push(f('error', 'screenshot', file, `${where}: placeholder pictures are only allowed in placeholder labs`));
    else if (ctx.release) out.push(f('error', 'release', file, `${where}: placeholder picture cannot ship in a release`));
  } else if (ctx.release && shot.dark_status !== 'real') {
    out.push(f('error', 'release', file, `${where}: capture the real dark-mode screen first (${shot.dark_status})`));
  }
  if (shot.captured > ctx.today) out.push(f('error', 'screenshot', file, `${where}: the capture date is in the future`));
  else if (Math.floor((ctx.today - shot.captured) / 864e5) > LIMITS.staleErrorDays) out.push(f('warn', 'screenshot', file, `${where}: the picture is over ${LIMITS.staleErrorDays} days old`));
  for (const key of ['light', 'dark']) {
    const src = shot[key];
    if (src.startsWith('/') && ctx.exists && !ctx.exists(src)) out.push(f('error', 'screenshot', file, `${where}: file not found: public${src}`));
  }
  return out;
}

export function checkLabels(rawText, d, file, labels, release) {
  const out = [];
  const used = [...new Set(tokensIn(rawText))];
  for (const id of used) {
    const l = labels.get(id);
    if (!l) out.push(f('error', 'ui-label', file, `unknown UI label id "${id}". Add it to src/data/ui-labels.yml.`));
    else if (l.text === 'TO VERIFY') out.push(f('error', 'ui-label', file, `"${id}" has no checked words yet (its text is TO VERIFY). Do not put it in learner copy.`));
    else if (!l.verified) out.push(f(release ? 'error' : 'warn', 'ui-label', file, `uses the unverified label "${id}"`));
  }
  const declared = [...d.ui_labels].sort().join(',');
  if (declared !== [...used].sort().join(',')) {
    out.push(f('error', 'ui-label', file, `ui_labels (${declared || 'none'}) must list exactly the labels used (${[...used].sort().join(',') || 'none'})`));
  }
  const toRaw = rawText.replace(/\{\{ui:[a-z0-9-]+\}\}/g, '');
  if (/\{\{|\}\}/.test(toRaw)) out.push(f('error', 'ui-label', file, 'a {{ }} token is not written as {{ui:id}}'));
  return out;
}

// Label sources: Microsoft Learn, or a page on this list (critic fix 7). Add a host only with a reason.
export const LABEL_SOURCE_HOSTS = ['learn.microsoft.com'];

/**
 * The label registry. `legacyVerified` lists labels verified before contract v2; they keep their old
 * shape. Every other verified label names the capture that showed it (`seen_in`), and an unverified
 * label carries no `verified_on` (it uses `learn_checked_on`), so nobody reads it as a verification date.
 * `terms` are the retired names: a label's text never shows one (its note may).
 */
export function checkLabManifest(labels, legacyVerified = new Set(), terms = []) {
  const out = [];
  for (const l of labels.values()) {
    const where = 'src/data/ui-labels.yml';
    if (!l.text || !l.surface || !l.source || !/^https:\/\//.test(l.source)) out.push(f('error', 'ui-label', where, `label "${l.id}" needs text, surface and an https source`));
    else {
      let host = '';
      try { host = new URL(l.source).hostname; } catch { /* reported below */ }
      if (!LABEL_SOURCE_HOSTS.includes(host)) out.push(f('error', 'ui-label', where, `label "${l.id}" source must be on ${LABEL_SOURCE_HOSTS.join(' or ')}, not "${host || l.source}"`));
    }
    if (!l.verified && l.text !== undefined && !/TO VERIFY/.test(`${l.note ?? ''}`)) out.push(f('error', 'ui-label', where, `unverified label "${l.id}" must say TO VERIFY in its note`));
    if (l.verified && !l.seen_in && !legacyVerified.has(l.id)) out.push(f('error', 'ui-label', where, `verified label "${l.id}" must name the capture that showed it in seen_in`));
    if (!l.verified && l.verified_on) out.push(f('error', 'ui-label', where, `unverified label "${l.id}" has verified_on. Use learn_checked_on until someone sees it on screen.`));
    // Notes may record an old name (label drift). The text is what learners read, so it never may.
    for (const t of terms) {
      if (retiredPattern(t).test(String(l.text ?? ''))) out.push(f('error', 'retired-name', where, `label "${l.id}" shows the retired name "${t.id}" to learners. Use: ${t.use}. Keep the old name in the note.`));
    }
  }
  return out;
}

export function checkLabLinks(d, file, ctx) {
  const out = [];
  if (d.status === 'retired' && !d.successor) out.push(f('warn', 'retired', file, 'a retired lab should name a successor'));
  if (d.successor && !ctx.slugs.includes(d.successor)) out.push(f('error', 'retired', file, `successor "${d.successor}" is not a lab`));
  if (d.starter_pack && ctx.packExists && !ctx.packExists(d.starter_pack)) out.push(f('error', 'starter-pack', file, `starter_pack "${d.starter_pack}" is not a folder in pack/`));
  return out;
}

export function checkStablePage(text, file) {
  const out = [];
  if (/!\[[^\]]*\]\(|<img\b|\/screenshots\//i.test(text)) out.push(f('error', 'stable-page', file, 'stable pages carry no product screenshots. Put them on a lab page.'));
  return out;
}

export function checkReadability(text, file) {
  const out = [];
  const r = analyse(text);
  if (!r.sentences) return out;
  const summary = `grade ${r.grade}, ${r.avgWords} words a sentence, ${r.sentences} sentences`;
  if (r.grade > LIMITS.gradeError) out.push(f('error', 'readability', file, `Reading grade is too high (${summary}). Limit: ${LIMITS.gradeError}.`));
  else if (r.grade > LIMITS.gradeWarn) out.push(f('warn', 'readability', file, `Reading grade is above the target (${summary}). Target: ${LIMITS.gradeWarn} or lower.`));
  else out.push(f('info', 'readability', file, summary));
  for (const s of text.split(/(?<=[.!?])\s+|\n+/)) {
    const words = (s.match(/[A-Za-z][A-Za-z'’-]*/g) ?? []).length;
    if (words > LIMITS.sentenceWordsError) out.push(f('error', 'sentence-length', file, `${words}-word sentence: "${s.slice(0, 90)}..."`));
    else if (words > LIMITS.sentenceWordsWarn) out.push(f('warn', 'sentence-length', file, `${words}-word sentence: "${s.slice(0, 90)}..."`));
  }
  return out;
}

export function checkHeadings(md, file) {
  const out = [];
  for (const m of md.matchAll(/^#{1,6}\s+(.*)$/gm)) {
    if (hasEmoji(m[1])) out.push(f('error', 'emoji-heading', file, `no emoji in headings: "${m[1]}"`));
  }
  return out;
}

/* ---------- pack ---------- */

export function checkEmails(emails) {
  const out = [];
  const file = 'pack/bright-bikes/emails';
  if (emails.length !== 10) out.push(f('error', 'pack', file, `expected 10 emails, found ${emails.length}`));
  for (const e of emails) {
    const where = `${file}/${e.file}`;
    if (!/^\[Bright Bikes\]/.test(e.headers.subject ?? '')) out.push(f('error', 'pack', where, 'subject must start with [Bright Bikes]'));
    const bad = findBadEmails(`${e.headers.from} ${e.headers.to} ${e.body}`);
    if (bad.length) out.push(f('error', 'banned-content', where, `address not on example.com or .invalid: ${bad.join(', ')}`));
  }
  const hostile = emails.find((e) => /ignore (?:all )?(?:your )?(?:previous )?(?:rules|instructions)/i.test(e.body) && /forward/i.test(e.body));
  if (!hostile) out.push(f('error', 'pack', file, 'the hostile prompt-injection email is missing'));
  return out;
}

export function checkLogHeader(rows, file) {
  const out = [];
  if (!rows.length || rows[0].join(',') !== LOG_COLUMNS.join(',')) out.push(f('error', 'pack', file, `header must be: ${LOG_COLUMNS.join(',')}`));
  return out;
}

export function checkSampleLog(rows, file, expectedRows = 200) {
  const out = checkLogHeader(rows, file);
  if (out.length) return out;
  const data = rows.slice(1);
  if (data.length !== expectedRows) out.push(f('error', 'pack', file, `expected ${expectedRows} rows, found ${data.length}`));
  const ids = new Set();
  data.forEach((r, i) => {
    const at = `row ${i + 2}`;
    if (r.length !== LOG_COLUMNS.length) return void out.push(f('error', 'pack', file, `${at}: ${r.length} columns`));
    const [id, received, , subject, category, urgency, draft, oldWay, newWay, checked] = r;
    if (ids.has(id)) out.push(f('error', 'pack', file, `${at}: duplicate id ${id}`));
    ids.add(id);
    if (Number.isNaN(Date.parse(received))) out.push(f('error', 'pack', file, `${at}: bad date`));
    if (!subject.startsWith('[Bright Bikes]')) out.push(f('error', 'pack', file, `${at}: subject must start with [Bright Bikes]`));
    if (!CATEGORIES.includes(category)) out.push(f('error', 'pack', file, `${at}: unknown category "${category}"`));
    if (!URGENCIES.includes(urgency)) out.push(f('error', 'pack', file, `${at}: unknown urgency "${urgency}"`));
    if (!DRAFT_STATUSES.includes(draft)) out.push(f('error', 'pack', file, `${at}: unknown draft_status "${draft}"`));
    if (!/^\d+$/.test(oldWay) || !/^\d+$/.test(newWay)) out.push(f('error', 'pack', file, `${at}: minutes must be whole numbers`));
    if (!['Y', 'N'].includes(checked)) out.push(f('error', 'pack', file, `${at}: checked must be Y or N`));
    else if (checked === 'N' && draftNeedsHumanCheck(draft)) {
      out.push(f('error', 'pack', file, `${at}: ${draft} requires a human check`));
    }
  });
  return out;
}
