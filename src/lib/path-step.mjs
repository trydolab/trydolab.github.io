// Where a page sits in a path: "Use Copilot every day, step 2 of 4". Pure, so the audit's unit
// tests and the pages share it. The path data comes from journeyIndex() (journeys.ts or the draft).
// Phase 16's journey bar replaces the visible bar; this stays the one place that does the sums.

const BASE_DEFAULT = '';

/** The address of a path step: a lab under /labs/<slug>/, or its own page. Coming-soon steps have none. */
export function stepHref(step, base = BASE_DEFAULT) {
  if (!step || step.status === 'new') return undefined;
  if (step.slug) return `${base}/labs/${step.slug}/`;
  if (step.page) return `${base}${step.page.startsWith('/') ? step.page : `/${step.page}`}`;
  return undefined;
}

/**
 * The first path that lists this page, and where the page sits in it.
 * `at` is `{ slug }` for a lab or `{ page }` for a page such as "/try-one/".
 * With `journeyId`, only that path counts: a page on two paths (F2 to F12) has a place in each.
 */
export function pathPosition(index, at, base = BASE_DEFAULT, journeyId = undefined) {
  const same = (s) => (at.slug ? s.slug === at.slug : !!at.page && s.page === at.page);
  for (const journey of index?.journeys?.values?.() ?? []) {
    if (journeyId && journey.id !== journeyId) continue;
    const steps = journey.steps ?? [];
    const i = steps.findIndex(same);
    if (i < 0) continue;
    const view = (s, k) => ({
      id: s.id,
      n: k + 1,
      title: s.title ?? s.slug ?? s.page,
      kind: s.kind ?? 'lab',
      optional: !!s.optional,
      comingSoon: s.status === 'new',
      href: stepHref(s, base),
      current: k === i,
    });
    const all = steps.map(view);
    return {
      journey: { id: journey.id, title: journey.title },
      n: i + 1,
      total: steps.length,
      step: all[i],
      prev: i > 0 ? all[i - 1] : undefined,
      next: i + 1 < all.length ? all[i + 1] : undefined,
      steps: all,
    };
  }
  return undefined;
}
