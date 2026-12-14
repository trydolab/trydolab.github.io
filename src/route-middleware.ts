// Starlight route middleware.
// 1. Journey pages (the path pages and every step a path lists) show no left menu: the path bar's
//    "All steps" is the one step list (critic-front-door.md, fix 1). With no sidebar, Starlight widens
//    the column to 67.5rem, so screenshots can grow toward their natural width.
// 2. Journey steps in the sidebar carry ?journey=<id>, which Starlight's own "current page" match ignores.
//    With no other match, mark the first journey step for this page. The journey bar script moves the
//    mark to the journey named in the address.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { JOURNEYS } from './data/journeys.ts';

type Entry = { type: 'link'; href: string; isCurrent: boolean } | { type: 'group'; entries: Entry[] };

const STEP_PATHS = new Set(
  JOURNEYS.flatMap((j) => j.steps.map((s) => (s.lab ? `/labs/${s.lab}/` : s.page)).filter((p): p is string => !!p)),
);

// Every path stage that lists a page, as a step or as a practice or helper that goes with a step.
const STAGES_OF = new Map<string, Set<string>>();
for (const j of JOURNEYS) {
  for (const s of j.steps) {
    for (const p of [s.lab ? `/labs/${s.lab}/` : s.page, ...(s.with ?? []).map((c) => c.page)]) {
      if (!p) continue;
      if (!STAGES_OF.has(p)) STAGES_OF.set(p, new Set());
      STAGES_OF.get(p)!.add(j.stage);
    }
  }
}
/** Pages that belong only to the retrieval or Cowork (extension) paths, and their facilitator guides. The Bright Bikes
 *  pack is for the inbox labs, so its menu link does not show there (front-door tester, #72). */
const noPackLink = (path: string) => {
  if (/^\/facilitators\/(retrieval-[a-z-]+|level-100-skills)\/$/.test(path)) return true;
  const stages = STAGES_OF.get(path);
  return !!stages && [...stages].every((s) => s === 'retrieve' || s === 'extension');
};

/** A path page, the path list, the picker, or a page that is a step in a path. `path` has no base. */
export const isJourneyPage = (path: string) => path.startsWith('/journeys/') || STEP_PATHS.has(path);

export const onRequest = defineRouteMiddleware((context) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const path = context.url.pathname.startsWith(base) ? context.url.pathname.slice(base.length) || '/' : context.url.pathname;
  if (isJourneyPage(path)) context.locals.starlightRoute.hasSidebar = false;
  if (noPackLink(path)) {
    const drop = (entries: Entry[]): Entry[] =>
      entries
        .filter((e) => !(e.type === 'link' && e.href.replace(/\/$/, '').endsWith('/download-pack')))
        .map((e) => (e.type === 'group' ? { ...e, entries: drop(e.entries) } : e));
    context.locals.starlightRoute.sidebar = drop(context.locals.starlightRoute.sidebar as Entry[]) as typeof context.locals.starlightRoute.sidebar;
  }

  const links: Extract<Entry, { type: 'link' }>[] = [];
  const walk = (entries: Entry[]) => {
    for (const e of entries) {
      if (e.type === 'group') walk(e.entries);
      else links.push(e);
    }
  };
  walk(context.locals.starlightRoute.sidebar as Entry[]);
  if (links.some((l) => l.isCurrent)) return;
  const first = links.find((l) => l.href.includes('?journey=') && l.href.split('?')[0] === context.url.pathname);
  if (first) first.isCurrent = true;
});
