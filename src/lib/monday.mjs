// Monday Inbox rules. Plain JavaScript with no Node imports, so the browser and the unit tests share it.
// Everything is worked out from the date. There is no server and no network.

const DAY = 864e5;
const WEEK = 7 * DAY;
// Monday 5 January 1970 is week index 0.
const EPOCH_MONDAY = Date.UTC(1970, 0, 5);

/** The ISO 8601 week of a local date, for example { year: 2026, week: 50, key: '2026-W50' }. */
export function isoWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const year = d.getUTCFullYear();
  const week = Math.ceil(((d.getTime() - Date.UTC(year, 0, 1)) / DAY + 1) / 7);
  return { year, week, key: `${year}-W${String(week).padStart(2, '0')}` };
}

/** Whole weeks since Monday 5 January 1970, for a local date. Next week is always this number plus 1. */
export function weekIndex(date) {
  const t = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((t - EPOCH_MONDAY) / WEEK);
}

/** The Monday of a week index, as YYYY-MM-DD. */
export function mondayOf(index) {
  return new Date(EPOCH_MONDAY + index * WEEK).toISOString().slice(0, 10);
}

/** Which scenario to play this week. Same answer for everyone in the same week. Walks the list in order. */
export function scenarioIndex(date, count) {
  if (!Number.isInteger(count) || count < 1) throw new Error('count must be a positive whole number');
  return ((weekIndex(date) % count) + count) % count;
}

/**
 * A weekly rhythm with one free rest week. No guilt, no push.
 * played: week indexes the learner played. now: this week's index.
 * One quiet week between played weeks is a free rest. Two quiet weeks in a row end the run.
 * This week is still open, so a quiet this-week never counts against you.
 * marks: the last 8 weeks, oldest first. Each is 'played', 'rest', 'gap' or 'now'.
 */
export function weeklyRun(played, now) {
  const set = new Set(played.filter((n) => Number.isInteger(n) && n <= now));
  const thisWeek = set.has(now);
  const mark = new Map();
  let weeks = 0;
  let restAt = -1;
  // This week is still open, so a quiet this-week never counts against you.
  for (let i = thisWeek ? now : now - 1; i > now - 520; i--) {
    if (set.has(i)) { weeks++; restAt = -1; mark.set(i, 'played'); continue; }
    if (restAt >= 0) { mark.set(restAt, 'gap'); break; }
    mark.set(i, 'rest');
    restAt = i;
  }
  if (weeks === 0) mark.clear();
  const marks = [];
  for (let i = now - 7; i <= now; i++) {
    const m = set.has(i) ? 'played' : i === now ? 'now' : mark.get(i) === 'rest' ? 'rest' : 'gap';
    marks.push({ index: i, monday: mondayOf(i), mark: m });
  }
  return { weeks, thisWeek, restNow: !thisWeek && mark.get(now - 1) === 'rest', marks };
}
/** Kind words for the run. Never loss-framed. */
export function runLine({ weeks, thisWeek, restNow }) {
  if (weeks === 0) return 'Play this week to start your rhythm. One go a week is plenty.';
  const w = `${weeks} week${weeks === 1 ? '' : 's'}`;
  if (thisWeek) return `You have played ${w} in your rhythm. See you next Monday, or any day that suits you.`;
  if (restNow) return `Your rhythm is ${w}. Come back for another set whenever it suits you.`;
  return `Your rhythm is ${w}. Play any day this week to keep it rolling.`;
}

// Calls with a person, money or safety on the line say the most about judgment, so they lead.
const WEIGHTY = ['Safety', 'Finance check', 'Escalate'];

/**
 * The one call a result card leads with: a decision the learner got right, and its reason.
 * `rights` holds the indexes of emails answered right in this round. With none known, the card
 * leads with the set's rule instead, and says so. It never claims a call the learner did not make.
 */
export function pickCall(set, rights = []) {
  const mails = rights.map((i) => set.emails[i]).filter(Boolean);
  const mail = mails.find((m) => WEIGHTY.includes(m.category)) ?? mails[0];
  if (mail) return { label: 'One call I made', decision: mail.choices[mail.right], why: mail.why };
  return { label: 'One rule I practised', decision: set.lesson, why: '' };
}

/** Check one scenario has the shape the page needs. Returns a list of problems in plain words. */
export function checkScenario(s, { categories = [] } = {}) {
  const problems = [];
  const say = (m) => problems.push(`${s?.id ?? '?'}: ${m}`);
  if (!s || typeof s !== 'object') return ['a scenario is not an object'];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id ?? '')) say('id must be lower-case words joined by hyphens');
  for (const k of ['title', 'intro', 'lesson']) if (typeof s[k] !== 'string' || !s[k].trim()) say(`${k} is missing`);
  if (!Array.isArray(s.emails) || s.emails.length !== 3) say('needs exactly 3 emails');
  for (const [i, e] of (s.emails ?? []).entries()) {
    const at = `email ${i + 1}`;
    if (!/^[^<>]+ <[^@\s]+@([a-z0-9-]+\.)*(example\.com|[a-z0-9-]+\.invalid)>$/i.test(e.from ?? '')) say(`${at} must come from an example.com or .invalid address`);
    if (!String(e.subject ?? '').startsWith('[Bright Bikes] ')) say(`${at} subject must start with [Bright Bikes]`);
    if (typeof e.body !== 'string' || e.body.trim().split(/\s+/).length < 8) say(`${at} body is too short`);
    if (!Array.isArray(e.choices) || e.choices.length !== 3) say(`${at} needs 3 choices`);
    if (!Number.isInteger(e.right) || e.right < 0 || e.right > 2) say(`${at} right must be 0, 1 or 2`);
    if (typeof e.why !== 'string' || !e.why.trim()) say(`${at} needs a why`);
    if (categories.length && !categories.includes(e.category)) say(`${at} category "${e.category}" is not one of the 10 groups`);
  }
  return problems;
}
