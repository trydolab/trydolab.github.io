// Build-time journeys: reads the labs collection, checks every rule and fails the build on a broken journey.
import { getCollection } from 'astro:content';
import { JOURNEYS } from '../data/journeys.ts';
import { assertJourneys, viewJourney } from './journeys.ts';
import type { JourneyView, LabInfo } from './journeys.ts';

// Built pages, from the page files and the shared docs. Dynamic routes ([lens]) are not step targets.
const PAGE_FILES = Object.keys(import.meta.glob('/src/pages/**/*.astro'));
const PAGES = new Set(
  PAGE_FILES.filter((f) => !f.includes('[')).map((f) => {
    const rel = f.replace(/^\/src\/pages/, '').replace(/\.astro$/, '');
    return rel.endsWith('/index') ? rel.slice(0, -'index'.length) : `${rel}/`;
  }),
);

export interface JourneySite {
  views: JourneyView[];
  labs: Record<string, LabInfo>;
  /** Exercise counts per lab slug, for the progress script. */
  exercises: Record<string, number>;
}

let cached: Promise<JourneySite> | undefined;

export function journeySite(): Promise<JourneySite> {
  cached ??= (async () => {
    const labs: Record<string, LabInfo> = {};
    for (const { data } of await getCollection('labs')) {
      labs[data.slug] = { slug: data.slug, title: data.title, duration: data.duration, level: data.level, exercises: data.exercises.length, sample: !!data.sample, status: data.status };
    }
    const docs = new Set((await getCollection('docs')).map((d) => (d.id === 'index' ? '/' : `/${d.id}/`)));
    assertJourneys(JOURNEYS, { labs, pageExists: (path) => PAGES.has(path) || docs.has(path) });
    const exercises = Object.fromEntries(Object.values(labs).map((l) => [l.slug, l.exercises]));
    return { views: JOURNEYS.map((j) => viewJourney(j, labs)), labs, exercises };
  })();
  return cached;
}

/** The small, data-only description of a journey's ready steps that the progress script needs. */
export function trackSteps(view: JourneyView) {
  return view.ready.map((s) => ({ id: s.id, n: s.n, href: s.href, lab: s.lab, optional: s.optional }));
}
