// "Your progress at a glance" and the colleague challenge. Pure, so the unit tests and the pages share it.
// Everything is worked out from the learner's own saved progress. Nothing is sent anywhere.
import { pilotFromSaved, pilotNumbers } from './pilot.mjs';
import { exerciseTicks, sortedEmails } from './practice-marks.mjs';

/** 75 -> "1 min 15 s". */
export function secondsText(s) {
  const n = Math.max(0, Math.round(s));
  if (n >= 24 * 60 * 60) return 'More than a day';
  if (n < 60) return `${n} s`;
  const m = Math.floor(n / 60);
  const r = n % 60;
  return r ? `${m} min ${r} s` : `${m} min`;
}

const canDo = (access, tier) => !access || tier === 'chat' || access.includes(tier);
const isBonus = (lab) => /^bonus/i.test(lab.title);
// A lab on a path (retrieval, Cowork, task, foundations, autonomous) shows in the list, but it is not part of the level
// ladder: it never ticks a level, and the next best step stays on the ladder until per-path progress exists.
// progress.astro gives every page off the core ladder its path (Cowork's optional pages too, #85).
const onPath = (lab) => typeof lab.path === 'string' && lab.path.length > 0;

/**
 * The core ladder is the level labs (Level 50 to 300), except the skills lab, which moved onto the Cowork path (#85).
 * Any other page on a path (retrieval, Cowork, task, foundations, autonomous) returns its path, so the progress page
 * keeps it out of the next step and levels done. The ladder's own labs return nothing, even when a path also lists them.
 * @param {{ slug: string, stage?: string, journeys?: string[] }} lab
 */
export function pathOffLadder(lab) {
  const onLadder = /^level-\d+-/.test(lab.slug) && lab.stage !== 'extension';
  return !onLadder && lab.journeys?.length ? lab.journeys[0] : undefined;
}

/**
 * @param {any} p saved progress
 * @param {{ labs: { slug: string, level: number, title: string, floor: string, exercises?: number, required?: string[], path?: string }[], inboxSize: number,
 *   trapsRight: number[], thisMonday: string, path?: { title: string, total: number, next: { n: number, href: string } } }} site facts known at
 *   build time, and the path this browser has in progress (the same one the home card continues)
 */
export function glance(p, { labs, inboxSize, trapsRight, thisMonday, path }) {
  const order = [...labs].sort((a, b) => a.level - b.level || Number(onPath(a)) - Number(onPath(b)) || Number(isBonus(a)) - Number(isBonus(b)));
  const rows = order.map((l) => {
    const touched = p.labs?.[l.slug];
    const q = touched?.quiz;
    const exercises = l.exercises ?? 0;
    // The exact tick ids that count, when known. An optional stretch never blocks "done".
    const ticked = exerciseTicks(touched?.ticks, l.required ?? exercises);
    const allTicked = exercises > 0 && ticked === exercises;
    const started = !!touched && (ticked > 0 || Object.values(touched.checks ?? {}).some(Boolean) || !!q);
    // A quiz pass alone is not a finished lab. Done means the quiz and every exercise.
    const state = q?.passed ? (allTicked ? 'done' : 'quiz') : started ? 'started' : 'new';
    return { ...l, state, quizPassed: !!q?.passed, ticked, exercises, open: canDo(p.access, l.floor) };
  });
  const levels = [...new Set(order.filter((l) => !onPath(l)).map((l) => l.level))];
  const levelsDone = levels.filter((lv) => rows.some((r) => r.level === lv && !isBonus(r) && !onPath(r) && r.state === 'done'));

  const sim = p.sim;
  const sorted = sortedEmails(sim?.items, inboxSize);
  const trapsGot = trapsRight.filter((r, i) => sim?.traps?.[i] === r).length;
  const skills = {
    inbox: inboxSize > 0 && sorted === inboxSize,
    traps: trapsGot === trapsRight.length,
    log: !!p.selfCheckAt,
    pilot: !!p.pilotAt,
    coach: !!p.coachAt,
    briefing: !!p.briefingAt,
    starter: !!p.skillStarterAt,
  };
  // Under one second is not a real sort, so it does not count as timed.
  const sortSeconds = skills.inbox && sim?.finishedAt && sim.elapsedMs >= 1000 ? Math.round(sim.elapsedMs / 1000) : undefined;
  const perEmail = sortSeconds !== undefined && inboxSize ? Math.max(1, Math.round(sortSeconds / inboxSize)) : undefined;

  const pilotIn = pilotFromSaved(p.pilot ?? {});
  const pilot = pilotNumbers(pilotIn);

  const mondayDone = !!p.monday?.[thisMonday];
  const next = nextStep({ rows, sim, skills, p, mondayDone, path });

  return {
    labs: rows,
    levels,
    levelsDone,
    labBadges: rows.filter((r) => r.quizPassed).map((r) => `Quiz passed: ${r.title}`),
    skills,
    sorted,
    inboxSize,
    trapsGot,
    trapsTotal: trapsRight.length,
    sortSeconds,
    perEmail,
    helperMatched: !!sim?.compared,
    saved: { text: pilot.saved, note: pilot.note, minutes: pilot.minutes, real: !!pilotIn.real },
    mondayDone,
    next,
  };
}

function nextStep({ rows, sim, skills, p, mondayDone, path }) {
  // A path in progress comes first, so this page and the home card say the same next step (parity critic row 16).
  if (path?.next) {
    return { id: 'path', text: `Continue: step ${path.next.n} of ${path.total}, ${path.title}.`, why: 'You started this path in this browser.', href: path.next.href };
  }
  const core = rows.filter((r) => !onPath(r));
  const firstLab = core.find((r) => r.level === Math.min(...core.map((x) => x.level)));
  if (firstLab && !firstLab.quizPassed) {
    return { id: 'first-lab', text: 'Start with one made-up email.', why: 'No sign-in. Nothing is sent.', href: '/try-one/' };
  }
  if (!sim?.finishedAt) {
    return { id: 'inbox', text: 'Sort the practice inbox by hand.', why: 'Your time becomes the number to beat.', href: '/simulator/' };
  }
  const lab = core.find((r) => !r.quizPassed && r.open);
  if (lab) {
    return { id: 'lab', text: `Do ${lab.title}.`, why: `It is the next lab you can do with what you have.`, href: `/labs/${lab.slug}/` };
  }
  if (!skills.traps) return { id: 'traps', text: 'Spot the traps in the practice inbox.', why: 'Catching mistakes matters more than speed.', href: '/simulator/#traps' };
  if (!skills.coach) return { id: 'coach', text: 'Write one strong, safe prompt in the coach.', why: 'A good prompt saves you time every day.', href: '/prompt-coach/' };
  if (!mondayDone) return { id: 'monday', text: 'Play this week\'s Monday Inbox.', why: 'One short go a week keeps the skill fresh.', href: '/monday/' };
  if (!skills.log) return { id: 'log', text: 'Check your triage log.', why: 'A clean log shows what the helper got right.', href: '/self-check/' };
  if (!skills.pilot) return { id: 'pilot', text: 'Make a pilot decision card.', why: 'It turns your practice into a clear choice.', href: '/pilot-card/' };
  return { id: 'colleague', text: 'Challenge a colleague.', why: 'Teaching someone else is the best way to remember.', href: '/colleague/' };
}

/**
 * The lines on the printable colleague challenge. Names are optional and never stored.
 * @param {ReturnType<typeof glance>} g
 * @param {{ me?: string, them?: string }} names
 */
export function challenge(g, { me = '', them = '' } = {}) {
  const who = me.trim().slice(0, 40);
  const to = them.trim().slice(0, 40);
  const lines = [];
  if (g.sortSeconds !== undefined) {
    lines.push(`I sorted ${g.inboxSize} practice emails by hand in ${secondsText(g.sortSeconds)}. That is about ${secondsText(g.perEmail)} an email.`);
  } else {
    lines.push('I have not timed the practice inbox yet. We can both try it fresh.');
  }
  if (g.helperMatched) lines.push('Then I checked my answers against the helper.');
  if (g.trapsGot > 0) lines.push(`I spotted ${g.trapsGot} of ${g.trapsTotal} traps.`);
  const quizzes = g.labs.filter((l) => l.quizPassed).map((l) => l.title);
  if (quizzes.length) lines.push(`I passed the practice quiz for ${quizzes.join(', ')}.`);
  const badges = Object.entries(g.skills).filter(([, v]) => v).map(([k]) => SKILL_NAMES[k]);
  if (badges.length) lines.push(`My skill badges: ${badges.join(', ')}.`);
  return {
    title: to ? `${to}, can you beat me?` : 'Can you beat me?',
    from: who ? `From ${who}` : 'From a colleague',
    lines,
    target: g.sortSeconds !== undefined ? secondsText(g.sortSeconds) : undefined,
    trapsTotal: g.trapsTotal,
  };
}

export const SKILL_NAMES = {
  inbox: 'Inbox sorted',
  traps: 'Trap spotter',
  log: 'Log keeper',
  pilot: 'Decision maker',
  coach: 'Prompt writer',
  briefing: 'Briefing ready',
  starter: 'Skill writer',
};
