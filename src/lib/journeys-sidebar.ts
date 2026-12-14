// The sidebar, grouped by journey with numbered steps. Built from the journeys data, so it never drifts.
// Each step link carries ?journey=<id>, so the journey bar shows on the page it opens.
import { JOURNEYS } from '../data/journeys.ts';
import { viewJourney, withJourney } from './journeys.ts';

type Item = { label: string; link: string };
type Group = { label: string; collapsed?: boolean; items: Item[] };

export function journeySidebar(): Group[] {
  const views = JOURNEYS.map((j) => viewJourney(j, {}));
  return [
    {
      label: 'Paths',
      items: [
        { label: 'All paths', link: '/journeys/' },
        { label: 'Not sure? Answer 3 questions', link: '/journeys/pick/' },
        { label: 'All labs, by level', link: '/labs/' },
      ],
    },
    ...views.map((v) => ({
      label: v.ready.length ? v.journey.title : `${v.journey.title} (coming soon)`,
      collapsed: true,
      items: [
        { label: 'About this path', link: `/journeys/${v.journey.id}/` },
        ...v.ready.map((s) => ({ label: `${s.n}. ${s.title}${s.optional ? ' (optional)' : ''}`, link: withJourney(s.href, v.journey.id) })),
      ],
    })),
  ];
}
