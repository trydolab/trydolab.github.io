// Progress lives only in this browser (localStorage). No account, no server, no database.
import { localDay } from '../lib/dates.ts';
import { exerciseTicks, sortedEmails } from '../lib/practice-marks.mjs';
import { ALL_PRACTICES } from '../data/practices.mjs';

const KEY = 'copilot-skills-labs:progress:v1';

export type QuizResult = { best: number; last: number; total: number; attempts: number; passed: boolean; at: string };
export type LabProgress = {
  quiz?: QuizResult;
  ticks: Record<string, boolean>;
  checks: Record<string, boolean>;
  /** The last step the learner looked at, such as 'step-2-3', so they can pick up there. */
  at?: string;
};
/** One Monday Inbox set. Keyed by the Monday that starts the week (YYYY-MM-DD). */
export type MondayResult = { id: string; score: number; total: number; at: string };
export type Tier = 'chat' | 'cowork' | 'studio' | 'dev';
export const TIERS: Tier[] = ['chat', 'cowork', 'studio', 'dev'];
export type SimItem = { category?: string; urgency?: string; reply?: string; ms?: number; done?: boolean };
export type SimState = {
  items: Record<string, SimItem>;
  elapsedMs: number;
  finishedAt?: string;
  compared?: boolean;
  downloadedAt?: string;
  traps: Record<string, number>;
};
export type Settings = { sound?: boolean; quiet?: boolean; shortcuts?: boolean };
export type Progress = {
  v: 1;
  labs: Record<string, LabProgress>;
  days: string[];
  name?: string;
  /** What the learner has. Missing means "not said yet", and every path shows. */
  access?: Tier[];
  sim?: SimState;
  settings?: Settings;
  /** A planned rest. The weekly rhythm does not count these weeks (YYYY-MM-DD). */
  pause?: { from: string; to: string };
  selfCheckAt?: string;
  pilotAt?: string;
  /** When the Prompt Coach first saw a strong, safe prompt. */
  coachAt?: string;
  /** When the Daily Briefing Builder first copied a prompt. */
  briefingAt?: string;
  /** The last Skill Worth check: the learner's own answers and numbers, all as text. */
  skillWorth?: Record<string, string>;
  /** When the learner first saved a Skill Worth check. */
  skillWorthAt?: string;
  /** When the Skill Starter first saved a strong, safe skill file. */
  skillStarterAt?: string;
  /** What the learner typed on the pilot card, so it is there next time. */
  pilot?: Record<string, string>;
  /** Words the learner put in the prompt library, such as their own address. */
  you?: Record<string, string>;
  /** Monday Inbox results, one per week played. */
  monday?: Record<string, MondayResult>;
  /** The newest changelog release this learner closed the "What is new" note for. */
  changesSeen?: string;
  /**
   * Signed-out practices, by practice id, with the date of a first-pass run. Never ticks a lab.
   * `<id>:corrected` holds the date of a "corrected on review" note instead: no points, not a first pass.
   */
  practice?: Record<string, string>;
};

const empty = (): Progress => ({ v: 1, labs: {}, days: [] });
const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const isMarks = (value: unknown): value is Record<string, boolean> =>
  isObject(value) && Object.values(value).every((mark) => typeof mark === 'boolean');

function isQuiz(value: unknown): value is QuizResult {
  return isObject(value) &&
    [value.best, value.last, value.total, value.attempts].every((n) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0) &&
    Number(value.attempts) > 0 && Number(value.total) > 0 &&
    Number(value.last) <= Number(value.total) && Number(value.last) <= Number(value.best) &&
    typeof value.passed === 'boolean' && (!value.passed || Number(value.best) > 0) &&
    typeof value.at === 'string' && Number.isFinite(Date.parse(value.at));
}

const optional = (value: unknown, test: (v: unknown) => boolean) => value === undefined || test(value);
const isText = (value: unknown) => typeof value === 'string';
const isStrings = (value: unknown) => isObject(value) && Object.values(value).every(isText);

// Earlier practice backups used Date.toISOString(). Accept those, but export only calendar days.
function practiceDay(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}\.\d{3}Z)?$/.test(value)) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const iso = date.toISOString();
  if (value === iso.slice(0, 10)) return value;
  return value === iso ? localDay(date) : null;
}

const CORRECTED = ':corrected';
/** Where a corrected-on-review note lives: `<practice id>:corrected`, beside the first-pass receipts. Only a date. */
export const correctedKey = (id: string) => `${id}${CORRECTED}`;
const practiceOf = (key: string) => (key.endsWith(CORRECTED) ? key.slice(0, -CORRECTED.length) : key);

function validPracticeEntry(key: string, value: unknown) {
  const day = practiceDay(value);
  return day !== null && ALL_PRACTICES.some((p) => p.id === practiceOf(key)) &&
    (!key.endsWith(CORRECTED) || day <= localDay());
}

const isPractice = (value: unknown) => isObject(value) &&
  Object.entries(value).every(([key, at]) => validPracticeEntry(key, at));

function isMonday(value: unknown): boolean {
  return isObject(value) && Object.entries(value).every(([week, r]) => /^\d{4}-\d{2}-\d{2}$/.test(week) &&
    isObject(r) && isText(r.id) && isText(r.at) &&
    [r.score, r.total].every((n) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0) &&
    (r.score as number) <= (r.total as number));
}

function isSim(value: unknown): boolean {
  return isObject(value) && isObject(value.items) && isObject(value.traps) &&
    typeof value.elapsedMs === 'number' && Number.isFinite(value.elapsedMs) && value.elapsedMs >= 0 &&
    Object.values(value.items).every(isObject) &&
    Object.values(value.traps).every((n) => typeof n === 'number');
}

/** True when the data looks like a progress file from this site. */
export function isProgress(value: unknown): value is Progress {
  return isObject(value) && value.v === 1 && Array.isArray(value.days) &&
    value.days.every((day) => typeof day === 'string') &&
    (value.name === undefined || typeof value.name === 'string') && isObject(value.labs) &&
    Object.values(value.labs).every((lab) => isObject(lab) && isMarks(lab.ticks) &&
      isMarks(lab.checks) && (lab.quiz === undefined || isQuiz(lab.quiz)) && optional(lab.at, isText)) &&
    optional(value.access, (a) => Array.isArray(a) && a.every((t) => TIERS.includes(t as Tier))) &&
    optional(value.sim, isSim) &&
    optional(value.settings, (s) => isObject(s) && Object.values(s).every((b) => typeof b === 'boolean')) &&
    optional(value.pause, (x) => isObject(x) && isText(x.from) && isText(x.to)) &&
    optional(value.selfCheckAt, isText) && optional(value.pilotAt, isText) && optional(value.coachAt, isText) && optional(value.briefingAt, isText) && optional(value.pilot, isStrings) &&
    optional(value.you, isStrings) && optional(value.monday, isMonday) && optional(value.changesSeen, isText) &&
    optional(value.skillWorth, isStrings) && optional(value.skillWorthAt, isText) && optional(value.skillStarterAt, isText) &&
    optional(value.practice, isPractice);
}

/** Only optional correction notes can be skipped. All other fields must pass the normal checks. */
export function readProgressFile(text: string): { progress: Progress; skipped: number } | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  let skipped = 0;
  if (isObject(value) && isObject(value.practice)) {
    for (const [key, at] of Object.entries(value.practice)) {
      if (key.endsWith(CORRECTED) && !validPracticeEntry(key, at)) {
        delete value.practice[key];
        skipped++;
      }
    }
  }
  if (!isProgress(value)) return null;
  if (value.practice) {
    for (const [id, at] of Object.entries(value.practice)) value.practice[id] = practiceDay(at)!;
  }
  return { progress: value, skipped };
}

export function parseProgress(text: string): Progress | null {
  const file = readProgressFile(text);
  return file && !file.skipped ? file.progress : null;
}

export function storageWorks(): boolean {
  try {
    localStorage.setItem(KEY + ':t', '1');
    localStorage.removeItem(KEY + ':t');
    return true;
  } catch {
    return false;
  }
}

export function load(): Progress {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return empty();
  }
  if (raw === null) return empty();
  const file = readProgressFile(raw);
  if (!file) console.warn('Saved lab progress could not be read.');
  else if (file.skipped) console.warn('An invalid correction note was skipped.');
  return file?.progress ?? empty();
}

export function save(p: Progress): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function labOf(p: Progress, slug: string): LabProgress {
  return (p.labs[slug] ??= { ticks: {}, checks: {} });
}

const day = localDay;

export function touchDay(p: Progress) {
  const t = day();
  if (!p.days.includes(t)) p.days = [...p.days, t].slice(-120);
}

/** Days in a row, counting today or yesterday as the latest. */
export function streak(p: Progress): number {
  const set = new Set(p.days);
  let n = 0;
  const d = new Date();
  if (!set.has(day(d))) d.setDate(d.getDate() - 1);
  while (set.has(day(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** The Monday that starts the week of a date, as YYYY-MM-DD. */
export function weekOf(d: Date): string {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return day(m);
}

export type WeekMark = 'learn' | 'rest' | 'pause' | 'gap' | 'now';

/**
 * A weekly rhythm, not a daily streak. One quiet week is a free rest and does not break it.
 * Two quiet weeks in a row end the run. Paused weeks are skipped. This week never counts against you.
 * weeks: learning weeks in the current run. marks: the last 8 weeks, oldest first.
 */
export function rhythm(p: Progress, now = new Date()) {
  const learned = new Set(p.days.map((s) => weekOf(new Date(`${s}T12:00:00`))));
  const from = p.pause ? weekOf(new Date(`${p.pause.from}T12:00:00`)) : '';
  const to = p.pause ? weekOf(new Date(`${p.pause.to}T12:00:00`)) : '';
  const marks: { week: string; mark: WeekMark }[] = [];
  const d = new Date(now);
  for (let i = 0; i < 26; i++) {
    const w = weekOf(d);
    const mark: WeekMark = learned.has(w) ? 'learn' : from && w >= from && w <= to ? 'pause' : 'gap';
    marks.push({ week: w, mark });
    d.setDate(d.getDate() - 7);
  }
  if (marks[0].mark === 'gap') marks[0].mark = 'now';
  let weeks = 0;
  let restAt = -1;
  // Index 0 is this week. It is still open, so a quiet this-week never counts against you.
  for (let i = 1 - (learned.has(marks[0].week) ? 1 : 0); i < marks.length; i++) {
    const m = marks[i];
    if (m.mark === 'learn') { weeks++; restAt = -1; continue; }
    if (m.mark === 'pause') continue;
    if (restAt >= 0) { marks[restAt].mark = 'gap'; break; }
    m.mark = 'rest';
    restAt = i;
  }
  if (weeks === 0) for (const m of marks) if (m.mark === 'rest') m.mark = 'gap';
  const today = day(now);
  return {
    weeks,
    thisWeek: learned.has(marks[0].week),
    paused: !!p.pause && p.pause.from <= today && p.pause.to >= today,
    marks: marks.slice(0, 8).reverse(),
  };
}

/** What the learner really did, in plain words. Shown instead of bare points on cards. Never stored. */
export function receipts(p: Progress, inboxSize: number) {
  const out: string[] = [];
  // A real decision about replying comes first. It is the moment worth remembering.
  if (Object.keys(p.monday ?? {}).length) out.push('Checked a Monday Inbox before replying');
  const sorted = sortedEmails(p.sim?.items, inboxSize);
  if (sorted) out.push(sorted >= inboxSize ? `Sorted all ${inboxSize} practice emails by hand` : `Sorted ${sorted} practice email${sorted === 1 ? '' : 's'} by hand`);
  if (p.sim?.compared) out.push("Checked the helper's choices against mine");
  if (Object.keys(p.sim?.traps ?? {}).length) out.push('Looked for wrong dates and made-up promises');
  if (p.coachAt) out.push('Wrote a safe prompt');
  if (p.briefingAt) out.push('Copied a briefing prompt');
  if (p.selfCheckAt) out.push('Checked a triage log');
  if (p.pilotAt) out.push('Made a pilot decision card');
  for (const l of Object.values(p.labs)) if (l.quiz?.passed) { out.push('Passed a practice quiz'); break; }
  for (const x of ALL_PRACTICES) if (p.practice?.[x.id]) out.push(`${x.receipt} (practice, no sign-in)`);
  // Checking again and fixing it is its own evidence. It is labelled, and it earns no first-pass points.
  for (const x of ALL_PRACTICES) if (p.practice?.[correctedKey(x.id)]) out.push(`Corrected on review: ${x.corrected} (practice, no points)`);
  return out;
}

/** Points for things you did. Worked out each time, never stored, so it cannot drift. */
export function xp(p: Progress, inboxSize: number, exerciseCounts: Record<string, number | string[]>) {
  const parts: { what: string; points: number }[] = [];
  for (const [slug, count] of Object.entries(exerciseCounts)) {
    const l = p.labs[slug];
    if (!l) continue;
    if (l.quiz?.passed) parts.push({ what: 'Lab quiz passed', points: 100 });
    const ticks = exerciseTicks(l.ticks, count);
    if (ticks) parts.push({ what: 'Exercises ticked', points: ticks * 20 });
  }
  const sorted = sortedEmails(p.sim?.items, inboxSize);
  if (sorted) parts.push({ what: 'Emails sorted by hand', points: sorted * 10 });
  const traps = Object.keys(p.sim?.traps ?? {}).length;
  if (traps) parts.push({ what: 'Trap cards turned', points: traps * 15 });
  if (p.selfCheckAt) parts.push({ what: 'Log passed the self-check', points: 50 });
  if (p.pilotAt) parts.push({ what: 'Pilot card made', points: 50 });
  const mondays = Object.keys(p.monday ?? {}).length;
  if (mondays) parts.push({ what: 'Monday Inbox sets played', points: mondays * 25 });
  if (p.coachAt) parts.push({ what: 'Strong prompt written', points: 50 });
  if (p.briefingAt) parts.push({ what: 'Briefing prompt copied', points: 50 });
  if (p.skillWorthAt) parts.push({ what: 'Skill worth checked', points: 30 });
  if (p.skillStarterAt) parts.push({ what: 'Strong skill file written', points: 50 });
  const practices = ALL_PRACTICES.filter((x) => p.practice?.[x.id]).length;
  if (practices) parts.push({ what: 'Signed-out practices finished', points: practices * 20 });
  const total = parts.reduce((s, x) => s + x.points, 0);
  const ranks = [
    [0, 'New in the shop'], [50, 'Apprentice'], [150, 'Wheel truer'], [300, 'Inbox mechanic'], [500, 'Head mechanic'],
  ] as const;
  const at = ranks.filter(([n]) => total >= n).length - 1;
  const next = ranks[at + 1];
  const toNext = next ? (total - ranks[at][0]) / (next[0] - ranks[at][0]) : 1;
  return { total, parts, rank: ranks[at][1], toNext, next: next ? { name: next[1], need: next[0] - total } : null };
}

export function update(change: (p: Progress) => void, learned = true) {
  const p = load();
  change(p);
  if (learned) touchDay(p);
  save(p);
  return p;
}

export function record(slug: string, change: (l: LabProgress) => void) {
  const p = load();
  change(labOf(p, slug));
  touchDay(p);
  save(p);
  return p;
}

export function recordQuiz(slug: string, score: number, total: number, passPercent: number) {
  let result!: QuizResult;
  const p = record(slug, (l) => {
    const prev = l.quiz;
    const passed = (score / total) * 100 >= passPercent;
    result = {
      best: Math.max(prev?.best ?? 0, score),
      last: score,
      total,
      attempts: (prev?.attempts ?? 0) + 1,
      passed: passed || !!prev?.passed,
      at: new Date().toISOString(),
    };
    l.quiz = result;
  });
  return { result, progress: p, justPassed: (score / total) * 100 >= passPercent };
}

export function reducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
