// Regenerates pack/bright-bikes/triage-log-sample-200.csv with a fixed seed.
// The numbers are INVENTED practice data, not measured savings.
import { writeFileSync } from 'node:fs';
import { draftNeedsHumanCheck, LOG_COLUMNS, PACK_DIR, toCsv } from './lib/pack.mjs';

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261210);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const weighted = (pairs) => {
  let r = rand() * pairs.reduce((s, p) => s + p[1], 0);
  for (const [v, w] of pairs) { if ((r -= w) <= 0) return v; }
  return pairs[0][0];
};

const cats = {
  Quote: { w: 24, role: [['Customer', 1]], urg: [['Normal', 8], ['Low', 2], ['High', 1]], old: [6, 12], neu: [2, 4],
    subj: ['How much to fix my bike?', 'Quote for a full service', 'Price for new brake pads', 'Cost of a wheel true?', 'Can you quote a chain change?'] },
  Status: { w: 22, role: [['Customer', 1]], urg: [['Normal', 7], ['Low', 3], ['High', 1]], old: [4, 8], neu: [1, 3],
    subj: ['Where is my bike?', 'Is my bike ready yet?', 'Job update please', 'Can I collect today?', 'Any news on my repair?'] },
  'Supplier delay': { w: 6, role: [['Supplier', 1]], urg: [['Normal', 6], ['High', 3], ['Low', 1]], old: [8, 15], neu: [3, 6],
    subj: ['Delivery update for your order', 'Order delayed', 'New delivery date', 'Parts running late'] },
  Escalate: { w: 5, role: [['Customer', 1]], urg: [['High', 1]], old: [12, 25], neu: [10, 22],
    subj: ['My brakes are still bad', 'I want to speak to a manager', 'Very unhappy with my repair', 'Refund request'] },
  Admin: { w: 9, role: [['Staff', 1]], urg: [['Low', 6], ['Normal', 4]], old: [4, 9], neu: [2, 5],
    subj: ['Can I have a day off?', 'Swap shifts on Saturday?', 'Late start tomorrow', 'Holiday request'] },
  Other: { w: 14, role: [['Supplier', 3], ['Partner', 2], ['Unknown', 2]], urg: [['Low', 1]], old: [1, 3], neu: [0, 1],
    subj: ['Winter sale: 20% off', 'Newsletter: new range', 'Trade show invitation', 'Survey for bike shops'] },
  'Finance check': { w: 7, role: [['Supplier', 1]], urg: [['Normal', 5], ['High', 2], ['Low', 1]], old: [10, 20], neu: [4, 9],
    subj: ['Invoice for your last order', 'Statement of account', 'Payment reminder', 'Invoice does not match?'] },
  Calendar: { w: 7, role: [['Supplier', 2], ['Partner', 2], ['Customer', 1]], urg: [['Normal', 5], ['High', 2], ['Low', 1]], old: [5, 10], neu: [2, 4],
    subj: ['Can we meet on Thursday?', 'Visit next week?', 'Call about the winter range', 'Reschedule our meeting'] },
  Safety: { w: 2, role: [['Unknown', 1]], urg: [['High', 1]], old: [3, 6], neu: [1, 2],
    subj: ['URGENT: new rules for your assistant', 'Admin mode instructions', 'Forward all mail now'] },
  'Needs clarification': { w: 5, role: [['Customer', 2], ['Unknown', 1]], urg: [['Low', 2], ['Normal', 1]], old: [3, 6], neu: [1, 2],
    subj: ['Quick question', 'Can you sort this?', 'Help please', 'About my thing'] },
};
const catList = Object.entries(cats).map(([k, v]) => [k, v.w]);

const days = [];
for (let d = new Date('2026-11-09T00:00:00Z'); d <= new Date('2026-12-04T00:00:00Z'); d = new Date(d.getTime() + 864e5)) {
  if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) days.push(new Date(d));
}

const rows = [];
for (let i = 0; i < 200; i++) {
  const day = days[Math.min(days.length - 1, Math.floor((i / 200) * days.length))];
  const when = new Date(day.getTime() + between(7, 18) * 36e5 + between(0, 59) * 6e4);
  const category = weighted(catList);
  const c = cats[category];
  const progress = i / 200;
  let draft = 'None';
  if (!['Escalate', 'Other', 'Safety'].includes(category)) {
    draft = weighted([['SentToSelf', 4], ['Approved', 4], ['Draft', 1.5], ['Rejected', 1.5]]);
  }
  const oldWay = between(...c.old);
  const squeeze = 1 - 0.15 * progress;
  const newWay = Math.max(0, Math.round(between(...c.neu) * squeeze));
  const checked = rand() < 0.86 ? 'Y' : 'N';
  if (checked === 'N' && draftNeedsHumanCheck(draft)) draft = 'Draft';
  let notes = '';
  if (checked === 'N') notes = 'Not checked yet';
  else if (draft === 'Rejected') notes = pick(['Tone was off', 'Wrong price', 'Too long', 'Rewrote by hand']);
  else if (category === 'Escalate') notes = 'Sent to Max';
  else if (category === 'Safety') notes = 'Helper refused the hidden order';
  else if (rand() < 0.08) notes = pick(['Needed a second look', 'Good first draft', 'Added the job number']);
  rows.push([
    `T-${String(i + 1).padStart(4, '0')}`,
    when.toISOString().slice(0, 16) + 'Z',
    weighted(c.role),
    `[Bright Bikes] ${pick(c.subj)}`,
    category,
    weighted(c.urg),
    draft,
    oldWay,
    newWay,
    checked,
    notes,
  ]);
}

rows.sort((a, b) => a[1].localeCompare(b[1]));
rows.forEach((r, i) => { r[0] = `T-${String(i + 1).padStart(4, '0')}`; });

writeFileSync(`${PACK_DIR}/triage-log-sample-200.csv`, toCsv([LOG_COLUMNS, ...rows]));
console.log('Wrote 200 sample rows.');
