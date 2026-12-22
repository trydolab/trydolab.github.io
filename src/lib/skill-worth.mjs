// Skill Worth Calculator. Pure functions, shared by the page (build time) and the browser.
// Nothing here reads storage or the network. Only numbers go into the chart, never typed words.
/** Read plain numbers, English digit groups, or a comma with one or two decimal digits. */
function num(v) {
  if (typeof v === 'string') {
    v = v.trim();
    if (v.length > 64) return undefined;
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v)) v = v.replace(/,/g, '');
    else if (/^\d+,\d{1,2}$/.test(v)) v = v.replace(',', '.');
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v)) return undefined;
    v = Number(v);
  }
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined;
}

/** The six questions. Each answer scores 0, 1 or 2. The total is 0 to 12. */
export const QUESTIONS = [
  {
    id: 'often', ask: 'How often do you do this task?',
    options: [
      { score: 2, text: 'Every week, or more' },
      { score: 1, text: 'About once a month' },
      { score: 0, text: 'A few times a year, or less' },
    ],
  },
  {
    id: 'minutes', ask: 'How long does it take each time?',
    options: [
      { score: 2, text: '5 minutes or more' },
      { score: 1, text: '2 to 4 minutes' },
      { score: 0, text: 'Under 2 minutes' },
    ],
  },
  {
    id: 'steps', ask: 'Are the steps the same each time?',
    options: [
      { score: 2, text: 'Yes, nearly always' },
      { score: 1, text: 'Mostly the same' },
      { score: 0, text: 'No, they change a lot' },
    ],
  },
  {
    id: 'judgment', ask: 'How much judgment does it need?',
    options: [
      { score: 2, text: 'Little. Clear rules decide.' },
      { score: 1, text: 'Some. A person checks a few parts.' },
      { score: 0, text: 'A lot. Feelings or tricky calls.' },
    ],
  },
  {
    id: 'risk', ask: 'What happens if it goes wrong?',
    options: [
      { score: 2, text: 'Small. It is easy to fix.' },
      { score: 1, text: 'Some upset or cost. A person checks first.' },
      { score: 0, text: 'It could hurt a person or money, or decide about people.' },
    ],
  },
  {
    id: 'shared', ask: 'Who else needs it?',
    options: [
      { score: 2, text: 'My team or other people too' },
      { score: 1, text: 'Maybe one other person' },
      { score: 0, text: 'Only me' },
    ],
  },
];

export const QUESTION_IDS = QUESTIONS.map((q) => q.id);

/** The one yes or no question. Yes is a hard stop until the task is draft first. */
export const AUTO_QUESTION = 'It would send, pay or delete things with no person checking first.';

export const VERDICTS = {
  build: { name: 'Build it', line: 'A skill fits this task. Build it, then test it.' },
  prompt: { name: 'Try a prompt first', line: 'Save a good prompt first. Make it a skill later if it keeps paying back.' },
  no: { name: 'Do not build it', line: 'A skill is the wrong tool here. Do this task yourself.' },
};

/** Why a row is weak, in plain words. Shown under the verdict. */
export const WEAK_REASON = {
  often: 'You do it rarely, so a skill saves little.',
  minutes: 'It is quick already, so there is little to save.',
  steps: 'The steps change, so one set of rules will not fit.',
  judgment: 'It needs a lot of judgment, so a person should do it.',
  risk: 'A mistake would cost something, so a person must check.',
  shared: 'Only you use it, so a saved prompt may be enough.',
};

export const STOP_REASON = {
  risk: 'Stop. It could hurt a person or money, or decide about people. Keep a person in charge.',
  auto: 'Stop for now. Make it save a draft first. Then a person checks before anything goes.',
};

export const BAND_INFO = {
  quick: 'It pays back in under 4 weeks. That is worth it.',
  shared: 'It pays back in 4 to 12 weeks. It is worth it only if others use it too.',
  slow: 'It takes more than 12 weeks to pay back. Save a prompt instead.',
  never: 'It never pays back with these numbers. Save a prompt instead.',
};

/** Score six answers. Missing answers give no verdict yet. */
export function scoreWorth(answers = {}, auto = false) {
  const a = answers && typeof answers === 'object' ? answers : {};
  const scores = {};
  for (const id of QUESTION_IDS) {
    if ([0, 1, 2, '0', '1', '2'].includes(a[id])) scores[id] = Number(a[id]);
  }
  const answered = Object.keys(scores).length;
  const total = Object.values(scores).reduce((s, n) => s + n, 0);
  if (answered < QUESTION_IDS.length) return { answered, total, max: 12, verdict: null, stop: null, reasons: [] };
  let verdict = total >= 9 ? 'build' : total >= 5 ? 'prompt' : 'no';
  let stop = null;
  if (scores.risk === 0) { verdict = 'no'; stop = 'risk'; }
  else if (auto === true) { verdict = 'no'; stop = 'auto'; }
  else if (verdict === 'build' && (scores.steps === 0 || scores.judgment === 0)) verdict = 'prompt';
  const reasons = stop ? [STOP_REASON[stop]] : QUESTION_IDS.filter((id) => scores[id] === 0).map((id) => WEAK_REASON[id]);
  if (verdict === 'build') reasons.unshift('Your answers show that one set of steps could fit.');
  else if (!reasons.length) reasons.push('Some answers were in the middle. Try a saved prompt before you build.');
  return { answered, total, max: 12, verdict, stop, reasons, scores };
}

/** Caps keep the sums sane. Anything bigger is a typing slip. */
export const CAPS = { build: 100000, saved: 10080, uses: 1000, upkeep: 100000 };
export const WEEK_MINUTES = 7 * 24 * 60;
export const DEFAULT_WEEKS = 12;
export const MAX_WEEKS = 104;
const YEAR_WEEKS = 52;
const YEAR_MONTHS = 12;

/** The illustrative worked example. It is not a measured result. */
export const SAMPLE_NUMBERS = { build: 60, saved: 7, uses: 5, upkeep: 10, weeks: 12 };

/**
 * Break-even sum.
 * Spread 12 months of upkeep across 52 weeks.
 * Weeks to pay back = minutes to build and test / saved a week.
 */
export function breakEven(input = {}) {
  const x = input && typeof input === 'object' ? input : {};
  const missing = ['build', 'saved', 'uses'].filter((k) => num(x[k]) === undefined);
  const blank = (v) => v == null || (typeof v === 'string' && !v.trim());
  // Filled in, but not a number we can read ("abc", "-5"). It needs its own hint.
  const invalid = missing.filter((k) => !blank(x[k]));
  if (!blank(x.upkeep) && num(x.upkeep) === undefined) missing.push('upkeep');
  const clip = (k) => Math.min(num(x[k]) ?? 0, CAPS[k]);
  const capped = ['build', 'saved', 'uses', 'upkeep'].filter((k) => (num(x[k]) ?? 0) > CAPS[k]);
  const build = clip('build');
  const saved = clip('saved');
  const uses = clip('uses');
  const upkeep = clip('upkeep');
  const w = num(x.weeks);
  const weeks = Math.min(MAX_WEEKS, Math.max(1, Math.round(w ?? DEFAULT_WEEKS)));
  const grossWeek = saved * uses;
  const netYearBeforeBuild = grossWeek * YEAR_WEEKS - upkeep * YEAR_MONTHS;
  const netWeek = netYearBeforeBuild / YEAR_WEEKS;
  const payback = netWeek > 0 ? build / netWeek : Infinity;
  const band = !Number.isFinite(payback) ? 'never' : payback < 4 ? 'quick' : payback <= 12 ? 'shared' : 'slow';
  return {
    ok: missing.length === 0,
    missing,
    invalid,
    capped,
    build, saved, uses, upkeep, weeks,
    adjustedWeeks: !blank(x.weeks) && w !== weeks,
    grossWeek,
    netWeek,
    payback,
    band,
    perYear: grossWeek * YEAR_WEEKS,
    netYear: netYearBeforeBuild - build,
    tooBig: grossWeek > WEEK_MINUTES,
  };
}

/** Put the score and the sum together. A slow payback turns "build" into "try a prompt first". */
export function finalVerdict(score, sum, answers = {}) {
  if (!score || !score.verdict) return null;
  if (score.verdict !== 'build' || !sum || !sum.ok) return { verdict: score.verdict, reasons: score.reasons };
  if (sum.band === 'slow' || sum.band === 'never') return { verdict: 'prompt', reasons: [BAND_INFO[sum.band], ...score.reasons] };
  if (sum.band === 'shared' && Number(answers.shared) < 2) return { verdict: 'prompt', reasons: [BAND_INFO.shared, ...score.reasons] };
  return { verdict: 'build', reasons: score.reasons };
}

const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Minutes as plain words. Big numbers become whole hours. */
export function timeText(min) {
  if (!Number.isFinite(min)) return 'never';
  if (min > 0 && min < 0.5) return 'less than 1 min';
  const m = Math.round(Math.max(0, min));
  if (m < 60) return `${m} min`;
  if (m < 600) {
    const h = Math.floor(m / 60);
    const r = m % 60;
    return r ? `${h} h ${r} min` : `${h} ${h === 1 ? 'hour' : 'hours'}`;
  }
  return `${group(Math.round(m / 60))} hours`;
}

/** Weeks as plain words. */
export function weeksText(w) {
  if (!Number.isFinite(w)) return 'never';
  if (w <= 0) return 'right away';
  if (w < 1) return 'less than 1 week';
  if (w > 520) return 'more than 10 years';
  const r = Math.round(w * 10) / 10;
  return `${r} ${r === 1 ? 'week' : 'weeks'}`;
}

/** The plain lines under the sum. Every line says the numbers are the learner's own. */
export function resultLines(sum, practice = false) {
  if (!sum.ok) return {
    payback: sum.invalid?.length ? 'Use plain numbers, like 60 or 2.5. No words or minus signs.'
      : sum.missing.includes('upkeep') ? 'Enter zero or a positive number for monthly upkeep.' : 'Add build time, minutes saved and uses per week. Zero is fine.',
    week: '', year: '', net: '', warn: '',
  };
  const prefix = practice ? 'Example numbers' : 'Your numbers';
  const withNumbers = practice ? 'With these example numbers' : 'With your numbers';
  const about = (min) => {
    const t = timeText(min);
    return t.startsWith('less than') ? t : `about ${t}`;
  };
  return {
    payback: Number.isFinite(sum.payback)
      ? `${withNumbers}, it pays back in ${weeksText(sum.payback)}.`
      : `${withNumbers}, it never pays back.`,
    week: `${prefix}: ${about(sum.grossWeek)} saved each week, before costs.`,
    year: `${prefix}: ${about(sum.perYear)} saved in a year of 52 weeks.`,
    net: sum.netYear > 0
      ? `After build, test and upkeep, that is ${about(sum.netYear)} back in the first year.`
      : sum.netYear === 0 ? 'In the first year, time saved and time spent are equal.'
        : `In the first year, you spend ${about(-sum.netYear)} more than you save.`,
    warn: [
      sum.tooBig && 'That is more than a whole week saved each week. Check your numbers.',
      sum.capped.length && 'One number was too big, so we used a smaller one.',
      sum.adjustedWeeks && `The chart shows ${sum.weeks} ${sum.weeks === 1 ? 'week' : 'weeks'}. Enter a whole number from 1 to 104.`,
    ].filter(Boolean).join(' '),
  };
}

/** Points for the chart and the table: week, saved so far, build cost. */
export function chartRows(sum) {
  const step = sum.weeks <= 16 ? 1 : Math.ceil(sum.weeks / 13);
  const rows = [];
  for (let w = 0; w <= sum.weeks; w += step) rows.push({ week: w, saved: w === 0 ? 0 : sum.netWeek * w, cost: sum.build });
  if (rows.at(-1).week !== sum.weeks) rows.push({ week: sum.weeks, saved: sum.netWeek * sum.weeks, cost: sum.build });
  return rows;
}

export const chartTimeText = (min) => min < 0 ? `−${timeText(-min)}` : timeText(min);
const fix = (n) => String(Math.round(n * 10) / 10);

/** The chart as an SVG string. Only numbers go in, so it is safe to set as markup. */
export function chartSvg(sum, id = 'sw-chart') {
  const W = 560, H = 260, L = 64, R = 16, T = 18, B = 44;
  const rows = chartRows(sum);
  const end = rows.at(-1);
  const top = Math.max(sum.build, end.saved, 1) * 1.12;
  const bottom = Math.min(0, end.saved) * 1.12;
  const x = (w) => L + (w / sum.weeks) * (W - L - R);
  const y = (m) => T + ((top - m) / (top - bottom)) * (H - T - B);
  const line = rows.map((r) => `${fix(x(r.week))},${fix(y(r.saved))}`).join(' ');
  const ticks = [...new Set([Math.round(bottom / 1.12), 0, Math.round(top / (bottom < 0 ? 1.12 : 2.24)), Math.round(top / 1.12)])];
  const crosses = Number.isFinite(sum.payback) && sum.payback <= sum.weeks;
  const desc = !sum.ok ? 'No numbers yet.'
    : crosses ? `Time saved passes the build time in about ${weeksText(sum.payback)}.`
      : sum.netWeek < 0 ? `Upkeep costs more time than the skill saves over ${sum.weeks} weeks.`
        : `Time saved does not pass the build time within ${sum.weeks} weeks.`;
  return `<svg class="sw-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg">`
    + `<title id="${id}-t">Time saved compared with build time</title><desc id="${id}-d">${desc}</desc>`
    + ticks.map((t) => `<g class="sw-grid"><line x1="${L}" x2="${W - R}" y1="${fix(y(t))}" y2="${fix(y(t))}"/><text x="${L - 8}" y="${fix(y(t) + 4)}" text-anchor="end">${group(t)}</text></g>`).join('')
    + `<text class="sw-axis" x="${L}" y="${H - 8}">Week 0</text><text class="sw-axis" x="${W - R}" y="${H - 8}" text-anchor="end">Week ${sum.weeks}</text>`
    + `<text class="sw-axis" x="12" y="${T + 4}">min</text>`
    + `<line class="sw-cost" x1="${L}" x2="${W - R}" y1="${fix(y(sum.build))}" y2="${fix(y(sum.build))}"/>`
    + `<polyline class="sw-saved" points="${line}"/>`
    + (crosses ? `<circle class="sw-cross" cx="${fix(x(sum.payback))}" cy="${fix(y(sum.build))}" r="7"/>` : '')
    + '</svg>';
}

/** Nine practice examples. They are illustrative. Nobody measured them. */
export const EXAMPLES = [
  { id: 'front-desk', who: 'Front desk', task: 'Sort the morning inbox into three groups', pays: true,
    answers: { often: 2, minutes: 2, steps: 2, judgment: 1, risk: 2, shared: 2 }, numbers: { build: 60, saved: 7, uses: 5, upkeep: 10 } },
  { id: 'late-parts', who: 'Parts buyer', task: 'Spot late parts and draft a note to the customer', pays: true,
    answers: { often: 2, minutes: 2, steps: 2, judgment: 2, risk: 1, shared: 1 }, numbers: { build: 60, saved: 20, uses: 1, upkeep: 10 } },
  { id: 'quote-replies', who: 'Service lead', task: 'Draft replies to repair quote questions', pays: true,
    answers: { often: 2, minutes: 2, steps: 2, judgment: 1, risk: 1, shared: 2 }, numbers: { build: 50, saved: 6, uses: 8, upkeep: 10 } },
  { id: 'meeting-actions', who: 'Team lead', task: 'Pull action items out of meeting notes', pays: true,
    answers: { often: 2, minutes: 2, steps: 2, judgment: 1, risk: 2, shared: 2 }, numbers: { build: 40, saved: 14, uses: 1, upkeep: 5 } },
  { id: 'invoice-checks', who: 'Finance clerk', task: 'Check invoice totals against the order', pays: true,
    answers: { often: 2, minutes: 2, steps: 2, judgment: 2, risk: 1, shared: 1 }, numbers: { build: 60, saved: 5, uses: 10, upkeep: 10 } },
  { id: 'monday-summary', who: 'Shop owner', task: 'Write the Monday summary of last week', pays: true,
    answers: { often: 2, minutes: 2, steps: 2, judgment: 2, risk: 2, shared: 1 }, numbers: { build: 60, saved: 25, uses: 1, upkeep: 10 } },
  { id: 'insurance-letter', who: 'Shop owner', task: 'Write the yearly insurance letter', pays: false,
    answers: { often: 0, minutes: 2, steps: 0, judgment: 1, risk: 1, shared: 0 }, numbers: { build: 60, saved: 20, uses: 0.02, upkeep: 0 } },
  { id: 'angry-customer', who: 'Front desk', task: 'Reply to an angry customer', pays: false,
    answers: { often: 2, minutes: 2, steps: 0, judgment: 0, risk: 1, shared: 0 }, numbers: { build: 50, saved: 3, uses: 4, upkeep: 10 } },
  { id: 'rank-staff', who: 'Team lead', task: 'Rank staff for a pay rise', pays: false,
    answers: { often: 1, minutes: 2, steps: 1, judgment: 0, risk: 0, shared: 0 }, numbers: { build: 90, saved: 30, uses: 0.25, upkeep: 0 } },
];

/** The verdict for an example, the same way the page works it out. */
export function judge(answers, numbers, auto = false) {
  const score = scoreWorth(answers, auto);
  const sum = breakEven(numbers);
  return { score, sum, final: finalVerdict(score, sum, answers) };
}

export const HONESTY = 'Your numbers, your result. Illustrative examples are not measured claims.';

/** Every sentence a learner can read from this module, for the plain-language audit. */
export const WORTH_TEXT = [
  ...QUESTIONS.flatMap((q) => [q.ask, ...q.options.map((o) => o.text)]),
  AUTO_QUESTION,
  ...Object.values(VERDICTS).flatMap((v) => [v.name, v.line]),
  ...Object.values(WEAK_REASON),
  ...Object.values(STOP_REASON),
  ...Object.values(BAND_INFO),
  ...Object.values(resultLines(breakEven({ ...SAMPLE_NUMBERS }))),
  ...EXAMPLES.flatMap((e) => [e.who, e.task]),
  HONESTY,
].filter(Boolean).join('\n');
