// Your progress at a glance. Reads only what this browser saved.
import { glance, SKILL_NAMES, secondsText } from '../lib/glance.mjs';
import { mondayOf, weekIndex } from '../lib/monday.mjs';
import { journeyProgress, type TrackStep } from '../lib/journey-progress';
import { rememberedJourney } from '../lib/journey-key';
import { load, receipts, rhythm, streak, type Progress } from './progress';

export type Facts = { labs: { slug: string; level: number; title: string; floor: string; exercises?: number }[]; inboxSize: number; trapsRight: number[] };
type PathFacts = { id: string; title: string; total: number; steps: TrackStep[]; exercises: Record<string, number> };
type OpenPath = { title: string; total: number; next: { n: number; href: string } };

export const readFacts = (box: HTMLElement): Facts => JSON.parse(box.dataset.facts!);
export const glanceOf = (p: Progress, f: Facts, path?: OpenPath) => glance(p, { ...f, thisMonday: mondayOf(weekIndex(new Date())), path });

/** The path the home card would continue: the one you last moved along if it is in progress, else the first in progress. */
export function pathInProgress(box: HTMLElement, p: Progress): OpenPath | undefined {
  let paths: PathFacts[] = [];
  try {
    paths = JSON.parse(box.dataset.paths ?? '[]');
  } catch {
    return undefined;
  }
  const open = paths
    .map((j) => ({ j, r: journeyProgress(j.steps, p, j.exercises) }))
    .filter(({ r }) => r.started && !r.done && r.next);
  const last = rememberedJourney();
  const pick = open.find(({ j }) => j.id === last) ?? open[0];
  return pick && pick.r.next ? { title: pick.j.title, total: pick.j.total, next: { n: pick.r.next.n, href: pick.r.nextHref ?? pick.r.next.href } } : undefined;
}

const STATE_TEXT: Record<string, string> = {
  done: 'Done: quiz passed and every exercise ticked.',
  quiz: 'Quiz passed, exercises not finished.',
  started: 'Started.',
  new: 'No exercises checked yet.',
};
const tickText = (l: { ticked: number; exercises: number }) => (l.exercises ? ` Exercises ticked: ${l.ticked} of ${l.exercises}.` : '');

export function startGlance(box: HTMLElement) {
  const base = box.dataset.base ?? '';
  const p = load();
  const g = glanceOf(p, readFacts(box), pathInProgress(box, p));
  const $ = (s: string) => box.querySelector<HTMLElement>(s)!;
  const stat = (k: string, v: string) => ($(`[data-stat="${k}"]`).textContent = v);
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

  $('[data-next-text]').textContent = g.next.text;
  $('[data-next-why]').textContent = g.next.why;
  const link = box.querySelector<HTMLAnchorElement>('[data-next-link]')!;
  link.href = base + g.next.href;
  link.textContent = 'Go to the next step';

  const skillsWon = Object.entries(g.skills).filter(([, v]) => v).map(([k]) => SKILL_NAMES[k as keyof typeof SKILL_NAMES]);
  const badges = [...g.labBadges, ...skillsWon];
  const s = streak(p);
  const r = rhythm(p);
  stat('levels', `${g.levelsDone.length} of ${g.levels.length}`);
  stat('badges', String(badges.length));
  stat('streak', s ? plural(s, 'day') : 'None yet');
  stat('rhythm', r.weeks ? plural(r.weeks, 'week') : 'Not started');
  stat('sort', g.sortSeconds !== undefined ? `${secondsText(g.sortSeconds)} for ${g.inboxSize} emails` : `${g.sorted} of ${g.inboxSize} sorted`);
  stat('saved', g.saved.minutes !== undefined && !g.saved.real ? `${g.saved.text} (practice)` : g.saved.text);
  $('[data-saved-note]').textContent =
    g.saved.minutes !== undefined
      ? g.saved.real
        ? 'Time back comes from your pilot card. You marked it as a real pilot run.'
        : 'Time back comes from your pilot card. These are practice numbers, not a pilot result.'
      : 'Time back shows after you fill in the pilot card. Fast but wrong does not count.';

  $('[data-labs]').replaceChildren(
    ...g.labs.map((l) => {
      const li = document.createElement('li');
      li.dataset.state = l.state;
      const a = document.createElement('a');
      a.href = `${base}/labs/${l.slug}/`;
      a.textContent = `Level ${l.level}: ${l.title}`;
      const note = document.createElement('span');
      note.className = 'gl-state';
      note.textContent = ` ${STATE_TEXT[l.state]}${l.state === 'quiz' || l.state === 'started' ? tickText(l) : ''}${l.open ? '' : ' Needs more than you said you have.'}`;
      li.append(a, note);
      return li;
    }),
  );
  $('[data-badges]').replaceChildren(
    ...(badges.length ? badges : ['None yet. Pass a lab quiz or sort the practice inbox to win one.']).map((b) => {
      const li = document.createElement('li');
      li.textContent = b;
      return li;
    }),
  );
  const did = receipts(p, g.inboxSize);
  $('[data-did]').replaceChildren(
    ...(did.length ? did : ['Nothing saved yet. The first email leaves no record.']).map((d) => {
      const li = document.createElement('li');
      li.textContent = d;
      return li;
    }),
  );

  document.querySelector<HTMLElement>('[data-glance-nojs]')!.hidden = true;
  box.hidden = false;
  box.dataset.ready = 'true';
}
