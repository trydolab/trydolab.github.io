// Feedback loop with no backend. Pure functions only, so they can be unit tested.
// Votes stay in this browser (localStorage). Nothing is sent unless the learner
// opens a GitHub link and chooses to post it.

export const STORE_KEY = 'csl.feedback.v1';
export const MAX_ITEMS = 500;

const VOTES = new Set(['yes', 'no']);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PAGE_RE = /^\/[\w\-./]*$/;
const STEP_RE = /^[\w-]{0,80}$/;

/** Today as YYYY-MM-DD. Date only, no time, to keep the record small and private. */
export function today(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/** True when a record has exactly the shape we store. */
export function isRecord(r) {
  return (
    !!r &&
    typeof r === 'object' &&
    !Array.isArray(r) &&
    typeof r.page === 'string' &&
    PAGE_RE.test(r.page) &&
    r.page.length <= 200 &&
    typeof r.step === 'string' &&
    STEP_RE.test(r.step) &&
    VOTES.has(r.vote) &&
    typeof r.date === 'string' &&
    DATE_RE.test(r.date)
  );
}

/** Read stored text. Bad or old data gives an empty list instead of an error. */
export function parseStore(raw) {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    const items = Array.isArray(data) ? data : data?.v === 1 && Array.isArray(data.items) ? data.items : [];
    return items.filter(isRecord).map(({ page, step, vote, date }) => ({ page, step, vote, date })).slice(-MAX_ITEMS);
  } catch {
    return [];
  }
}

export function serialise(items) {
  return JSON.stringify({ v: 1, items });
}

/** Add or replace the vote for one page and step. The newest vote wins. */
export function recordVote(items, rec) {
  if (!isRecord(rec)) throw new TypeError('Not a valid feedback record');
  const clean = { page: rec.page, step: rec.step, vote: rec.vote, date: rec.date };
  const rest = items.filter((i) => !(i.page === clean.page && i.step === clean.step));
  return [...rest, clean].slice(-MAX_ITEMS);
}

export function findVote(items, page, step = '') {
  return items.find((i) => i.page === page && i.step === step)?.vote ?? null;
}

/** Counts for the summary page, newest page first. */
export function summarise(items) {
  const pages = new Map();
  for (const i of items) {
    const p = pages.get(i.page) ?? { page: i.page, yes: 0, no: 0, last: i.date };
    p[i.vote] += 1;
    if (i.date > p.last) p.last = i.date;
    pages.set(i.page, p);
  }
  const yes = items.filter((i) => i.vote === 'yes').length;
  return {
    total: items.length,
    yes,
    no: items.length - yes,
    pages: [...pages.values()].sort((a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : a.page.localeCompare(b.page))),
  };
}

/** The file a learner can download and share however they like. */
export function toExport(items, now = new Date()) {
  return JSON.stringify(
    {
      about: 'Your helpful and not helpful votes from this browser. No name, email or account is stored.',
      version: 1,
      exported: today(now),
      items,
    },
    null,
    2,
  );
}

function issueUrl(repo, params) {
  return `${repo.replace(/\/$/, '')}/issues/new?${new URLSearchParams(params).toString()}`;
}

/** The lab slug from a page path like /base/labs/<slug>/, or ''. */
export function labFromPage(page) {
  return /\/labs\/([\w-]+)\/?$/.exec(page)?.[1] ?? '';
}

/** Prefilled "This did not help" issue. Holds the page, step and date only. */
export function notHelpfulUrl(repo, { page, step = '', date }) {
  const lab = labFromPage(page);
  const where = lab || page;
  return issueUrl(repo, {
    template: 'page-feedback.yml',
    title: `[feedback] ${where}${step ? ` ${step}` : ''} did not help`,
    labels: lab ? `feedback,lab:${lab}` : 'feedback',
    page,
    step: step || 'whole page',
    date,
    vote: 'Not helpful',
  });
}

/** Prefilled "Suggest an improvement" issue using the existing idea form. */
export function suggestUrl(repo, { page, step = '' }) {
  return issueUrl(repo, {
    template: 'content-idea.yml',
    title: `[idea] ${labFromPage(page) || page}${step ? ` ${step}` : ''}`,
    idea: `Page: ${page}${step ? `\nStep: ${step}` : ''}\n\nMy idea: `,
  });
}

/** The issue chooser, for "Report a problem" in the header. */
export function problemUrl(repo) {
  return `${repo.replace(/\/$/, '')}/issues/new/choose`;
}

/** Card filter: a lab shows when it matches the chosen level and tag. Empty means any. */
export function matchesFilter(lab, { level = '', tag = '' } = {}) {
  if (level && String(lab.level) !== String(level)) return false;
  if (tag && !lab.tags.includes(tag)) return false;
  return true;
}

/** Stable, URL-safe id for a tag like "Copilot Studio". */
export function tagId(tag) {
  return tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
