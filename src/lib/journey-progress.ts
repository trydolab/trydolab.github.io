// Journey progress, read from this browser only. Tiny and data-free, so pages can ship it cheaply.
// Honest rules: a lab is done only when every exercise is ticked. A quiz pass alone is never done.
// A practice receipt never touches a lab. Practice pages save nothing here, so they are "untracked".
import { exerciseTicks } from './practice-marks.mjs';

export type StepState = 'not-started' | 'in-progress' | 'done' | 'untracked';
export type LabMarks = { ticks?: Record<string, boolean>; checks?: Record<string, boolean>; quiz?: { passed?: boolean }; at?: string };
export type ProgressLike = { labs?: Record<string, LabMarks | undefined> };
/** The least a ready step needs for progress: its number, where it goes, and its lab if it has one. */
export type TrackStep = { id: string; n: number; href: string; lab?: string; optional?: boolean };
export type LabResult = { state: StepState; ticks: number; exercises: number; quizPassed: boolean };

export function labState(lab: LabMarks | undefined, exercises: number): LabResult {
  const ticks = exerciseTicks(lab?.ticks, exercises);
  const quizPassed = lab?.quiz?.passed === true;
  const touched = ticks > 0 || Object.values(lab?.checks ?? {}).some((v) => v === true) || !!lab?.quiz || !!lab?.at;
  const state: StepState = exercises > 0 && ticks >= exercises ? 'done' : touched ? 'in-progress' : 'not-started';
  return { state, ticks, exercises, quizPassed };
}

export interface JourneyProgress<S extends TrackStep = TrackStep> {
  states: Record<string, LabResult | { state: 'untracked' }>;
  started: boolean;
  /** Every ready lab step that is not optional has all its exercises ticked. */
  done: boolean;
  /** Where "Continue" goes. Null before the journey starts, and when it is done. */
  next: S | null;
  /** The next step's address, with the place to pick up inside it when you left it half done. */
  nextHref: string | null;
}

/**
 * Where to pick up an unfinished lab (critic, navigation round): the step you last read, else the first exercise
 * not ticked. Null for a lab not started or done, so "Start" and "Next" keep their own targets.
 */
export function resumeTarget(lab: LabMarks | undefined, exercises: number): { hash: string; exercise: number } | null {
  if (labState(lab, exercises).state !== 'in-progress') return null;
  const at = lab?.at?.match(/^exercise-(\d+)-step-\d+$/);
  if (at && Number(at[1]) <= exercises) return { hash: `#${lab!.at}`, exercise: Number(at[1]) };
  for (let i = 1; i <= exercises; i++) if (lab?.ticks?.[`exercise-${i}`] !== true) return { hash: `#exercise-${i}-title`, exercise: i };
  return null;
}

export function journeyProgress<S extends TrackStep>(ready: S[], progress: ProgressLike, exercises: Record<string, number>): JourneyProgress<S> {
  const states: JourneyProgress['states'] = {};
  for (const s of ready) states[s.id] = s.lab ? labState(progress.labs?.[s.lab], exercises[s.lab] ?? 0) : { state: 'untracked' };
  const tracked = ready.filter((s) => s.lab);
  const stateOf = (s: S) => states[s.id].state;
  const started = tracked.some((s) => stateOf(s) !== 'not-started');
  const required = tracked.filter((s) => !s.optional);
  const done = required.length > 0 && required.every((s) => stateOf(s) === 'done');
  let next: S | null = null;
  if (started && !done) {
    next = tracked.find((s) => stateOf(s) === 'in-progress') ?? null;
    if (!next) {
      const last = Math.max(...tracked.map((s, i) => (stateOf(s) === 'done' ? i : -1)));
      next = required.find((s) => tracked.indexOf(s) > last && stateOf(s) !== 'done') ?? required.find((s) => stateOf(s) !== 'done') ?? null;
    }
  }
  const resume = next?.lab ? resumeTarget(progress.labs?.[next.lab], exercises[next.lab] ?? 0) : null;
  return { states, started, done, next, nextHref: next ? `${next.href}${resume?.hash ?? ''}` : null };
}
