// Journey logic. Pure functions, shared by the build, the browser and the unit tests.
// Nothing here reads storage or the network. Callers pass progress in.
import { ACCESS, GROUPS, INFRA, NEED_ROWS, STAGES } from '../data/journeys.ts';
import type { AccessId, Companion, Journey, Level, Need, NeedRow, Step } from '../data/journeys.ts';
import { journeyProgress as progressOf, labState } from './journey-progress.ts';
import type { JourneyProgress, ProgressLike } from './journey-progress.ts';

export { labState };
export type { JourneyProgress, StepState } from './journey-progress.ts';

export interface LabInfo {
  slug: string;
  title: string;
  duration: number;
  level: number;
  exercises: number;
  sample?: boolean;
  status?: string;
}

export interface ReadyStep extends Step {
  n: number;
  href: string;
  minutes: number;
}

export interface JourneyView {
  journey: Journey;
  /** Every step in order. Ready steps carry their number; coming-soon steps have n = null. */
  items: (ReadyStep | (Step & { n: null; href: null }))[];
  ready: ReadyStep[];
  soon: Step[];
  /** Minutes of the ready steps that are not optional. Coming-soon steps never count. */
  minutes: number;
  optionalMinutes: number;
  /** The first ready step, in order. Null when nothing is ready. */
  start: ReadyStep | null;
}

const LEVELS = [50, 100, 200, 300];
const KINDS = ['practice', 'lab', 'setup', 'foundation', 'decision'];
const WITH_KINDS = ['practice', 'desk', 'tool', 'read', 'lab'];
const RELEASES = ['must', 'should', 'could'];
const STATUSES = ['existing', 'rewrite', 'new'];
const NEEDS = ['needed', 'optional', 'not-needed'];
const POWER_PLATFORM_ROWS: NeedRow[] = ['environment', 'solution', 'publisher', 'connection_reference', 'environment_variable'];

export const stepHref = (step: Step): string | null => (step.lab ? `/labs/${step.lab}/` : step.page ?? null);

/** Add ?journey=<id> to a site path, keeping any #hash. */
export function withJourney(href: string, id: string): string {
  const [path, hash] = href.split('#');
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}journey=${encodeURIComponent(id)}${hash !== undefined ? `#${hash}` : ''}`;
}

export function viewJourney(journey: Journey, labs: Record<string, LabInfo>): JourneyView {
  let n = 0;
  const items = journey.steps.map((step) => {
    const href = stepHref(step);
    if (step.soon || !href) return { ...step, n: null, href: null };
    n++;
    const minutes = step.lab ? labs[step.lab]?.duration ?? step.minutes : step.minutes;
    return { ...step, n, href, minutes } as ReadyStep;
  });
  const ready = items.filter((s): s is ReadyStep => s.n !== null);
  const sum = (list: ReadyStep[]) => list.reduce((t, s) => t + s.minutes, 0);
  return {
    journey,
    items,
    ready,
    soon: journey.steps.filter((s) => s.soon),
    minutes: sum(ready.filter((s) => !s.optional)),
    optionalMinutes: sum(ready.filter((s) => s.optional)),
    start: ready[0] ?? null,
  };
}

/** "About 45 minutes", "About 3 hours", "About 1.5 hours". Never "0". */
export function formatMinutes(minutes: number): string {
  if (minutes <= 0) return 'Coming soon';
  if (minutes < 60) return `About ${Math.max(5, Math.round(minutes / 5) * 5)} minutes`;
  const hours = Math.round((minutes / 60) * 2) / 2;
  return `About ${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

export const levelText = ([a, b]: [Level, Level]) => (a === b ? `Level ${a}` : `Level ${a} to ${b}`);

/** "12 steps, plus 2 optional": optional steps never count as the path's size, as its time does not (parity critic, issue 4). */
export function stepsText(ready: { optional?: boolean }[], suffix = ''): { main: string; optional: string } {
  const opt = ready.filter((s) => s.optional).length;
  const req = ready.length - opt;
  return { main: `${req} ${req === 1 ? 'step' : 'steps'}${suffix}`, optional: opt ? `, plus ${opt} optional` : '' };
}

/** ", plus about 45 minutes optional", or nothing. */
export const optionalTime = (optionalMinutes: number) =>
  optionalMinutes > 0 ? `, plus ${formatMinutes(optionalMinutes).replace('About ', 'about ')} optional` : '';

/** What a journey says it does not need, as plain words. */
export const notNeeded = (journey: Journey) => NEED_ROWS.filter((r) => journey.needs[r.id] === 'not-needed');

export type BarLink = { n: number | null; title: string; href: string | null };
export interface BarVariant {
  journey: string;
  journeyTitle: string;
  /** step: a ready step. with: a practice or helper for a step. meanwhile: a lab offered while the path has no ready step. */
  mode: 'step' | 'with' | 'meanwhile';
  total: number;
  /** The step this page is, or the step this practice or helper goes with. */
  step: BarLink;
  /** For a practice or helper: its own title. */
  page?: string;
  prev: BarLink | null;
  next: BarLink | null;
}

/** Every journey bar a page can show, one per journey that lists the page. The ?journey= value picks one. */
export function barsForPath(views: JourneyView[], path: string): BarVariant[] {
  const out: BarVariant[] = [];
  for (const view of views) {
    const { journey, ready } = view;
    const link = (s: ReadyStep | undefined): BarLink | null => (s ? { n: s.n, title: s.title, href: s.href } : null);
    const index = ready.findIndex((s) => s.href === path);
    if (index >= 0) {
      const s = ready[index];
      out.push({ journey: journey.id, journeyTitle: journey.title, mode: 'step', total: ready.length, step: link(s)!, prev: link(ready[index - 1]), next: link(ready[index + 1]) });
      continue;
    }
    for (const item of view.items) {
      const companion = item.with?.find((c) => c.page === path);
      if (!companion) continue;
      const parent: BarLink = item.n !== null ? { n: item.n, title: item.title, href: item.href } : { n: null, title: item.title, href: null };
      const position = (id: string) => journey.steps.findIndex((x) => x.id === id);
      const after = item.n !== null ? ready[item.n] : ready.find((s) => position(s.id) > position(item.id));
      out.push({ journey: journey.id, journeyTitle: journey.title, mode: 'with', total: ready.length, step: parent, page: companion.title, prev: item.n !== null ? parent : null, next: link(after) });
      break;
    }
  }
  // A lab a path offers while it has no ready step. It comes last, so it shows only when you came from that path.
  for (const view of views) {
    if (out.some((b) => b.journey === view.journey.id)) continue;
    const lab = meanwhileLabs(view.journey).find((c) => c.page === path);
    if (lab) out.push({ journey: view.journey.id, journeyTitle: view.journey.title, mode: 'meanwhile', total: view.ready.length, step: { n: null, title: lab.title, href: lab.page }, page: lab.title, prev: null, next: null });
  }
  return out;
}

/** Labs a path offers while its steps are coming soon. They are not steps and never count. */
export const meanwhileLabs = (journey: Journey): Companion[] => (journey.meanwhile ?? []).filter((c) => c.kind === 'lab');

/** Every site path a journey links to with ?journey=: its ready steps, the pages that go with its steps, and the labs it offers meanwhile. */
export function journeyPaths(view: JourneyView): string[] {
  const paths = new Set<string>();
  for (const s of view.ready) paths.add(s.href);
  for (const s of view.journey.steps) for (const c of s.with ?? []) paths.add(c.page);
  for (const c of meanwhileLabs(view.journey)) paths.add(c.page);
  return [...paths];
}

/** Everything a learner can open for a journey without signing in: practices, desks, helpers and reading. */
export function companionsOf(journey: Journey): Companion[] {
  const seen = new Set<string>();
  const out: Companion[] = [];
  for (const c of [...journey.steps.flatMap((s) => s.with ?? []), ...(journey.meanwhile ?? [])]) {
    if (!seen.has(c.page)) { seen.add(c.page); out.push(c); }
  }
  return out;
}

export interface ValidateOptions {
  labs: Record<string, LabInfo>;
  pageExists: (path: string) => boolean;
}

/** Shape and honesty rules. Returns plain-words problems; an empty list means the data is good. */
export function validateJourneys(journeys: Journey[], { labs, pageExists }: ValidateOptions): string[] {
  const problems: string[] = [];
  // A companion may be a lab page; it must be a real lab, not a sample or a retired one.
  const companionExists = (path: string) => {
    const lab = /^\/labs\/([a-z0-9-]+)\/$/.exec(path)?.[1];
    return lab ? !!labs[lab] && !labs[lab].sample && labs[lab].status !== 'retired' : pageExists(path);
  };
  /** The title of the lab at a /labs/<slug>/ path, if it is one. A lab offered alongside a step keeps its own name. */
  const labTitle = (path: string) => labs[/^\/labs\/([a-z0-9-]+)\/$/.exec(path)?.[1] ?? '']?.title;
  // One name per lab means the same words: a non-breaking space a lab title uses to keep " - " together on a phone
  // (T0) counts as a space.
  const same = (a?: string, b?: string) => (a ?? '').replace(/\s+/g, ' ') === (b ?? '').replace(/\s+/g, ' ');
  const say = (where: string, what: string) => problems.push(`${where}: ${what}`);
  const ids = journeys.map((j) => j.id);
  if (journeys.length < 4 || journeys.length > 6) say('journeys', `keep 4 to 6 journeys, found ${journeys.length}`);
  if (new Set(ids).size !== ids.length) say('journeys', 'two journeys share an id');
  const groupOrder = GROUPS.map((g) => g.id);
  const seenGroups = journeys.map((j) => groupOrder.indexOf(j.group));
  if (seenGroups.some((g) => g < 0)) say('journeys', 'a journey names an unknown group');
  if (seenGroups.some((g, i) => i > 0 && g < seenGroups[i - 1])) say('journeys', 'journeys must keep the group order');
  const first = journeys[0];
  const firstReady = first?.steps.find((s) => !s.soon);
  if (!first || first.steps[0]?.kind !== 'practice' || first.steps[0] !== firstReady || !first.access.includes('no-sign-in')) {
    say('journeys', 'the first journey must start with a ready practice that needs no sign-in');
  }

  for (const j of journeys) {
    const at = `journey ${j.id}`;
    if (!/^[a-z][a-z0-9-]*$/.test(j.id)) say(at, 'the id must be lower-case words joined by hyphens');
    if (!j.title?.trim()) say(at, 'needs a title');
    if (!Array.isArray(j.lines) || j.lines.length !== 2 || j.lines.some((l) => !l?.trim())) say(at, 'needs exactly two card lines');
    else if (j.lines.join(' ').length > 140) say(at, 'the two card lines must be 140 characters or fewer');
    if (!j.who?.trim()) say(at, 'needs a "who it is for" line');
    if (!LEVELS.includes(j.levels?.[0]) || !LEVELS.includes(j.levels?.[1]) || j.levels[0] > j.levels[1]) say(at, 'levels must be 50, 100, 200 or 300, low then high');
    if (!(j.stage in STAGES)) say(at, `unknown stage "${j.stage}"`);
    if (!j.accessChip?.trim()) say(at, 'needs the one access chip for its card');
    if (!j.access?.length) say(at, 'needs at least one access chip');
    for (const a of j.access ?? []) if (!(a in ACCESS)) say(at, `unknown access chip "${a}"`);
    for (const row of NEED_ROWS) if (!NEEDS.includes(j.needs?.[row.id] as Need)) say(at, `the "${row.id}" need must be needed, optional or not-needed`);
    if (j.group === 'microsoft-365') {
      for (const row of POWER_PLATFORM_ROWS) if (j.needs?.[row] !== 'not-needed') say(at, `a Microsoft 365 Copilot journey must not need a ${row.replace(/_/g, ' ')}`);
      // The owner's rule: the retrieval and Cowork cards say it themselves, not only the group heading above them.
      if (j.stage !== 'use' && !/no environment or solution needed/i.test(j.lines?.join(' ') ?? '')) say(at, 'a Microsoft 365 Copilot path that builds must say "No environment or solution needed." on its card');
    }
    if (!j.steps?.length) { say(at, 'needs at least one step'); continue; }
    const stepIds = j.steps.map((s) => s.id);
    if (new Set(stepIds).size !== stepIds.length) say(at, 'two steps share an id');
    const paths: string[] = [];
    const levels: number[] = [];
    for (const s of j.steps) {
      const where = `${at} step ${s.id}`;
      const targets = [s.page, s.lab, s.soon].filter((x) => x !== undefined);
      if (targets.length !== 1) { say(where, 'needs exactly one of page, lab or soon'); continue; }
      if (!s.title?.trim()) say(where, 'needs a title');
      if (!KINDS.includes(s.kind)) say(where, `unknown kind "${s.kind}"`);
      if (!LEVELS.includes(s.level)) say(where, 'level must be 50, 100, 200 or 300');
      else levels.push(s.level);
      if (!Number.isInteger(s.minutes) || s.minutes <= 0 || s.minutes > 600) say(where, 'minutes must be a whole number from 1 to 600');
      if (s.soon !== undefined && !s.soon.trim()) say(where, 'a coming-soon step must say what you will have at the end');
      if (!RELEASES.includes(s.release)) say(where, 'release must be must, should or could');
      if (!STATUSES.includes(s.status)) say(where, 'status must be existing, rewrite or new');
      else if ((s.status === 'new') !== (s.soon !== undefined)) say(where, s.soon !== undefined ? 'a coming-soon step must have the status new' : 'a step with the status new must be coming soon, not a link');
      for (const i of s.infra ?? []) if (!(i in INFRA)) say(where, `unknown need "${i}"`);
      if (s.further && !s.optional) say(where, 'a Go further step must be optional, so it never blocks "journey done"');
      if (s.page !== undefined) {
        if (!/^\/[a-z0-9/-]*\/$/.test(s.page) || s.page.startsWith('/labs/')) say(where, `"${s.page}" must be a site path like /try-one/, and labs use "lab"`);
        else if (!pageExists(s.page)) say(where, `"${s.page}" is not a built page`);
        paths.push(s.page);
      }
      if (s.lab !== undefined) {
        const lab = labs[s.lab];
        if (!lab) say(where, `no lab called "${s.lab}"`);
        else {
          if (lab.sample) say(where, 'a sample lab cannot be a step');
          if (lab.status === 'retired') say(where, 'a retired lab cannot be a step');
          if (lab.level !== s.level) say(where, `the lab is Level ${lab.level}, not Level ${s.level}`);
          // One name per lab (front-door tester, rubric row 16): a step is called exactly what its lab is called.
          if (!same(lab.title, s.title)) say(where, `the step name must be the lab title "${lab.title}"`);
          // One time per lab (parity critic row 16): the step's minutes are the lab's duration, so data and page agree.
          if (lab.duration !== undefined && s.minutes !== lab.duration) say(where, `minutes ${s.minutes} must be the lab's duration, ${lab.duration}`);
        }
        paths.push(`/labs/${s.lab}/`);
      }
      for (const c of s.with ?? []) {
        if (!WITH_KINDS.includes(c.kind)) say(where, `unknown kind "${c.kind}" for ${c.page}`);
        if (!c.title?.trim()) say(where, `${c.page} needs a title`);
        if (!Number.isInteger(c.minutes) || c.minutes <= 0) say(where, `${c.page} needs whole minutes`);
        if (!/^\/[a-z0-9/-]*\/$/.test(c.page) || !companionExists(c.page)) say(where, `"${c.page}" is not a built page`);
        if (labTitle(c.page) && !same(labTitle(c.page), c.title)) say(where, `${c.page} must be called "${labTitle(c.page)}"`);
        paths.push(c.page);
      }
    }
    for (const c of j.meanwhile ?? []) {
      if (!WITH_KINDS.includes(c.kind) || !c.title?.trim()) say(at, `"${c.page}" needs a known kind and a title`);
      if (!companionExists(c.page)) say(at, `"${c.page}" is not a built page`);
      if (labTitle(c.page) && !same(labTitle(c.page), c.title)) say(at, `${c.page} must be called "${labTitle(c.page)}"`);
      paths.push(c.page);
    }
    const dupes = paths.filter((p, i) => paths.indexOf(p) !== i);
    if (dupes.length) say(at, `a page is listed twice: ${[...new Set(dupes)].join(', ')}`);
    if (levels.length && (Math.min(...levels) < j.levels[0] || Math.max(...levels) > j.levels[1])) say(at, 'the journey levels must cover every step');
    const ready = j.steps.filter((s) => !s.soon);
    if (!ready.length && !(j.meanwhile?.length || j.steps.some((s) => s.with?.length))) say(at, 'a journey with no ready step must offer something ready to try');
    if (ready.length && ready.every((s) => s.optional)) say(at, 'a journey cannot have only optional ready steps');
    for (const n of j.next ?? []) {
      if (!ids.includes(n.journey) || n.journey === j.id) say(at, `"where next" points to an unknown journey "${n.journey}"`);
      if (!n.signal?.trim()) say(at, 'each "where next" needs a signal');
    }
    if (j.before && (!ids.includes(j.before.journey) || j.before.journey === j.id || !j.before.why?.trim())) say(at, '"before" must name another journey and say why');
  }
  return problems;
}

/** Throws when the journeys break a rule. Used at build time so a bad journey never ships. */
export function assertJourneys(journeys: Journey[], options: ValidateOptions): void {
  const problems = validateJourneys(journeys, options);
  if (problems.length) throw new Error(`Journeys data is not valid:\n- ${problems.join('\n- ')}`);
}

/* ---------- Progress, read from this browser only ---------- */

/** A journey's progress. Practice pages are "untracked" and never block or finish a journey. */
export function journeyProgress(view: JourneyView, progress: ProgressLike, exercises: Record<string, number>): JourneyProgress<ReadyStep> {
  return progressOf(view.ready, progress, exercises);
}

/* ---------- "Not sure? Answer 3 questions" (the path picker) ---------- */

export type Goal = 'own-work' | 'answers' | 'repeat' | 'tasks' | 'auto' | 'fit';
export type Opens = 'none' | 'chat' | 'm365' | 'studio';
export type Who = 'me' | 'team' | 'many';
export type Built = 'yes' | 'no';
export interface Answers { goal: Goal; opens: Opens; who: Who; built?: Built }
export interface Question {
  id: keyof Answers;
  ask: string;
  hint?: string;
  /** Asked only after this first answer. */
  onlyIf?: Goal;
  options: { value: string; label: string }[];
}

/** Three questions, and a fourth only for "starts by itself". The page asks them one at a time. */
export const QUESTIONS: Question[] = [
  {
    id: 'goal',
    ask: 'What do you want to do first?',
    options: [
      { value: 'own-work', label: 'Get help with my own work today' },
      { value: 'answers', label: 'Make an agent that answers from our files or websites' },
      { value: 'repeat', label: 'Teach Copilot a job I repeat, step by step' },
      { value: 'tasks', label: 'Make an agent that does tasks, like asking for approval' },
      { value: 'auto', label: 'Make an agent that starts by itself when something happens' },
      { value: 'fit', label: 'Understand how the Power Platform fits together' },
    ],
  },
  {
    id: 'opens',
    ask: 'What can you open today?',
    hint: 'Pick the most you can open.',
    options: [
      { value: 'none', label: 'Nothing yet, or I am not sure' },
      { value: 'chat', label: 'Copilot Chat with my work or school account' },
      { value: 'm365', label: 'A Microsoft 365 Copilot licence that my work pays for' },
      { value: 'studio', label: 'Copilot Studio, in an environment my IT team gave me' },
    ],
  },
  {
    id: 'who',
    ask: 'Who will use what you make?',
    options: [
      { value: 'me', label: 'Just me' },
      { value: 'team', label: 'My team' },
      { value: 'many', label: 'Many people, or people outside my team' },
    ],
  },
  {
    id: 'built',
    ask: 'Have you built a Copilot Studio agent with a workflow?',
    onlyIf: 'auto',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No, not yet' },
    ],
  },
];

/** The questions to ask for these answers, in order. */
export const questionsFor = (goal?: string) => QUESTIONS.filter((q) => !q.onlyIf || q.onlyIf === goal);

export const GOAL_TO_JOURNEY: Record<Goal, { journey: string; reason: string }> = {
  'own-work': { journey: 'use-copilot', reason: 'You want help with your own work. Start by using Copilot every day.' },
  answers: { journey: 'retrieval-agent', reason: 'You want an agent that answers from files or sites. That is a retrieval agent.' },
  repeat: { journey: 'cowork-skills', reason: 'You repeat the same job. A Cowork skill can learn it.' },
  tasks: { journey: 'task-agent', reason: 'You want an agent that does tasks. That is a task agent.' },
  auto: { journey: 'autonomous-agent', reason: 'You want an agent that starts by itself. That is an autonomous agent.' },
  fit: { journey: 'architect-tour', reason: 'You want to see how the parts fit. Take the tour.' },
};

/** Every sentence the picker can add to a verdict. Kept here so the reading-level audit sees them. */
export const PICK_WORDS = {
  justMe: 'It is just for you, so a Cowork skill may be enough. You may not need an agent.',
  buildFirst: 'An autonomous agent is a task agent with a trigger and stricter rules. Build a task agent first.',
  many: 'Many people will use it. Channels, analytics and rules may need Copilot Studio. Read the last step early.',
  billing: 'Cowork also needs separate billing. Ask your admin to turn on Cowork and its billing.',
  agentBuilder: 'Step 1 checks if you can open Agent Builder. Your licences decide.',
  soon: 'Step 1 is coming soon. You can start with the one below today.',
  practice: 'You cannot open this path yet. Start with the practice. It needs no sign-in.',
  askIt: 'Ask your IT team for this.',
} as const;

/** The least you must open to use each access chip for real. */
const ACCESS_FROM: Record<AccessId, Opens> = {
  'no-sign-in': 'none', 'read-only': 'none', 'copilot-chat': 'chat', 'agent-builder': 'chat', 'm365-copilot': 'm365', 'studio-env': 'studio', credits: 'studio', 'test-env': 'studio',
};
const RANK: Record<Opens, number> = { none: 0, chat: 1, m365: 2, studio: 3 };
/** Which helper to offer first: a real lab when you can open the path, a no-sign-in practice when you cannot. */
const ORDER_LIVE: Record<string, number> = { lab: 0, practice: 1, tool: 2, desk: 3, read: 4 };
const ORDER_PRACTICE: Record<string, number> = { practice: 0, tool: 1, desk: 2, read: 3, lab: 4 };

export type StepRef = { id: string; title: string; href: string | null };
export type NowKind = 'step' | 'practice' | 'tool' | 'desk' | 'read' | 'lab';
export interface Verdict {
  journey: string;
  reason: string;
  /** Where the path starts for you. It can be a coming-soon step. */
  first: StepRef;
  /** What you can open today: the first step, the first ready step, or a no-sign-in helper. */
  now: { href: string; title: string; kind: NowKind } | null;
  /** Access to ask your IT team for. Empty when you can open the path. */
  ask: AccessId[];
  notes: string[];
}

const isGoal = (v: unknown): v is Goal => typeof v === 'string' && v in GOAL_TO_JOURNEY;
const isOpens = (v: unknown): v is Opens => typeof v === 'string' && v in RANK;
const isWho = (v: unknown): v is Who => v === 'me' || v === 'team' || v === 'many';

/** One path for these answers, worked out in the browser. It stores nothing and sends nothing. Null until every question is answered. */
export function pickJourney(answers: Partial<Answers>, journeys: Journey[]): Verdict | null {
  if (!isGoal(answers.goal) || !isOpens(answers.opens) || !isWho(answers.who)) return null;
  const { goal, opens, who } = answers;
  if (goal === 'auto' && answers.built !== 'yes' && answers.built !== 'no') return null;
  let { journey, reason } = GOAL_TO_JOURNEY[goal];
  if (goal === 'tasks' && who === 'me') {
    journey = 'cowork-skills';
    reason = PICK_WORDS.justMe;
  }
  if (goal === 'auto' && answers.built === 'no') {
    journey = 'task-agent';
    reason = PICK_WORDS.buildFirst;
  }
  const j = journeys.find((x) => x.id === journey);
  if (!j) return null;
  const view = viewJourney(j, {});
  const notes: string[] = [];
  const ask = j.access.filter((a) => RANK[opens] < RANK[ACCESS_FROM[a]]);
  const live = ask.length === 0;
  const ref = (s: Step): StepRef => ({ id: s.id, title: s.title, href: s.soon ? null : stepHref(s) });
  const helper = (order: Record<string, number>) => {
    const c = [...companionsOf(j)].sort((a, b) => order[a.kind] - order[b.kind])[0];
    return c ? { href: c.page, title: c.title, kind: c.kind } : null;
  };
  // A step of the path is "Start", even a practice step. Only extra helpers are "Practise first".
  const stepNow = (s: Step) => ({ href: stepHref(s)!, title: s.title, kind: 'step' as const });
  let first: StepRef;
  let now: Verdict['now'];
  if (live || (j.access.includes('no-sign-in') && view.start)) {
    // You can open the path, or its first ready step needs no sign-in.
    const step = live ? j.steps[0] : view.start!;
    first = ref(step);
    if (first.href) now = stepNow(step);
    else {
      now = view.start ? stepNow(view.start) : helper(live ? ORDER_LIVE : ORDER_PRACTICE);
      notes.push(PICK_WORDS.soon);
    }
  } else {
    first = ref(j.steps[0]);
    now = helper(ORDER_PRACTICE);
    notes.push(PICK_WORDS.practice);
  }
  if (journey === 'retrieval-agent' && RANK[opens] >= RANK.chat) notes.push(PICK_WORDS.agentBuilder);
  if (journey === 'cowork-skills' && RANK[opens] >= RANK.m365) notes.push(PICK_WORDS.billing);
  if (journey === 'retrieval-agent' && who === 'many') notes.push(PICK_WORDS.many);
  return { journey, reason, first, now, ask: live ? [] : ask, notes };
}
/* ---------- Plain words, for the readability audit ---------- */

const sentence = (s: string) => (/[.!?:]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/** Every learner-facing sentence in the journeys data, one per line. */
export function journeysText(journeys: Journey[]): string {
  const lines: string[] = [];
  for (const g of GROUPS) lines.push(g.heading, g.line);
  lines.push(...Object.values(STAGES));
  for (const a of Object.values(ACCESS)) lines.push(a.label, a.explain);
  for (const r of NEED_ROWS) lines.push(r.label, r.explain);
  for (const j of journeys) {
    lines.push(j.title, ...j.lines, j.who, j.accessChip);
    for (const s of j.steps) {
      lines.push(s.title);
      if (s.soon) lines.push(s.soon);
      for (const c of s.with ?? []) lines.push(c.title);
    }
    for (const n of j.next) lines.push(n.signal);
    if (j.before) lines.push(j.before.why);
  }
  for (const s of journeys.flatMap((j) => j.steps)) for (const i of s.infra ?? []) lines.push(INFRA[i]);
  for (const c of journeys.flatMap((j) => j.meanwhile ?? [])) lines.push(c.title);
  for (const q of QUESTIONS) lines.push(q.ask, ...(q.hint ? [q.hint] : []), ...q.options.map((o) => o.label));
  for (const g of Object.values(GOAL_TO_JOURNEY)) lines.push(g.reason);
  lines.push(...Object.values(PICK_WORDS));
  return lines.map(sentence).join('\n');
}
