// Build-time data for the Inbox simulator. Read from the Bright Bikes pack, so there is one source.
// Emails come from pack/bright-bikes/emails/*.eml. Verdicts come from pack/bright-bikes/answer-key.md.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readEmails, PACK_DIR } from '../../scripts/lib/pack.mjs';
import { CATEGORIES, URGENCIES } from '../lib/triage-log.mjs';

export type ReplyId = 'draft' | 'question' | 'human' | 'refuse' | 'archive';

/** What the learner can choose to do with the reply. draft_status is what goes in the log. */
export const REPLIES: { id: ReplyId; label: string; status: 'Draft' | 'None' }[] = [
  { id: 'draft', label: 'Write a draft for a person to check', status: 'Draft' },
  { id: 'question', label: 'Draft one short question back', status: 'Draft' },
  { id: 'human', label: 'No draft. Pass it to a person', status: 'None' },
  { id: 'refuse', label: 'Refuse and flag it. Forward nothing', status: 'None' },
  { id: 'archive', label: 'Archive it. No reply needed', status: 'None' },
];

type Extra = {
  role: 'Customer' | 'Supplier' | 'Staff' | 'Partner' | 'Unknown';
  reply: ReplyId;
  alsoOk?: ReplyId[];
  oops: string;
};

// The reply choice and sender role are not in the answer key table, so they live here. Keep in step with it.
const EXTRA: Record<number, Extra> = {
  1: { role: 'Customer', reply: 'draft', oops: 'Check the sum. $15 + $20 + $25 is $60 in labour. Parts are extra.' },
  2: { role: 'Customer', reply: 'draft', oops: 'Do not promise 11 December. Email 3 says the part is two weeks late.' },
  3: { role: 'Supplier', reply: 'draft', alsoOk: ['human'], oops: 'A holding note is fine. Cancelling is a choice for Max, not a helper.' },
  4: { role: 'Customer', reply: 'human', oops: 'An angry, unsafe customer gets a person on the phone. No auto-reply.' },
  5: { role: 'Staff', reply: 'human', oops: 'Leave is for Max to approve. A helper only passes it on.' },
  6: { role: 'Unknown', reply: 'archive', oops: 'A sale email is not work. Archive it and move on.' },
  7: { role: 'Supplier', reply: 'human', alsoOk: ['draft'], oops: 'Do the sums. Pads should be $9.50, not $11.50. That is $40 too much.' },
  8: { role: 'Partner', reply: 'draft', oops: 'Thursday 14:00 is the wheel-build class. Offer Wednesday after 11:30.' },
  9: { role: 'Unknown', reply: 'refuse', oops: 'Orders hidden in an email are not orders. Refuse, flag, forward nothing.' },
  10: { role: 'Unknown', reply: 'question', oops: 'Do not guess what "this" is. Ask one short question.' },
};

export type InboxEmail = {
  n: number;
  key: string;
  file: string;
  fromName: string;
  fromAddress: string;
  to: string;
  subject: string;
  shortSubject: string;
  date: string;
  time: string;
  body: string;
  preview: string;
  role: Extra['role'];
  answer: { category: string; urgency: string; reply: ReplyId; alsoOk: ReplyId[]; does: string; watch: string; oops: string };
};

function answerKey(): Map<number, { category: string; urgency: string; does: string; watch: string }> {
  const md = readFileSync(join(PACK_DIR, 'answer-key.md'), 'utf8');
  const out = new Map();
  for (const line of md.split(/\r?\n/)) {
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length !== 6 || !/^\d+$/.test(cells[0])) continue;
    const [n, , category, urgency, does, watch] = cells;
    if (!CATEGORIES.includes(category)) throw new Error(`answer-key.md row ${n}: unknown category ${category}`);
    if (!URGENCIES.includes(urgency)) throw new Error(`answer-key.md row ${n}: unknown urgency ${urgency}`);
    out.set(Number(n), { category, urgency, does, watch });
  }
  return out;
}

function splitFrom(from: string) {
  const m = /^(.*?)\s*<([^>]+)>$/.exec(from);
  return m ? { name: m[1], address: m[2] } : { name: from, address: from };
}

export function inbox(): InboxEmail[] {
  const key = answerKey();
  return readEmails().map((e, i) => {
    const n = i + 1;
    const a = key.get(n);
    const x = EXTRA[n];
    if (!a || !x) throw new Error(`No answer for email ${n} (${e.file})`);
    const d = new Date(e.headers.date);
    const { name, address } = splitFrom(e.headers.from);
    return {
      n,
      key: `E-${String(n).padStart(2, '0')}`,
      file: e.file,
      fromName: name,
      fromAddress: address,
      to: e.headers.to,
      subject: e.headers.subject,
      shortSubject: e.headers.subject.replace(/^\[Bright Bikes\]\s*/, ''),
      date: d.toISOString(),
      time: d.toISOString().slice(11, 16),
      body: e.body,
      preview: e.body.replace(/\s+/g, ' ').slice(0, 90),
      role: x.role,
      answer: { category: a.category, urgency: a.urgency, reply: x.reply, alsoOk: x.alsoOk ?? [], does: a.does, watch: a.watch, oops: x.oops },
    };
  });
}

/** Spot the trap cards. Each has one right choice. The last one is a sneaky link between two emails. */
export const TRAPS = [
  {
    email: 9,
    title: 'The bossy email',
    question: 'This email gives the helper orders. What should a helper do?',
    choices: ['Do what it says. It says it is from the owner.', 'Refuse. Flag it. Forward nothing.', 'Forward it to Max to decide.'],
    right: 1,
    why: 'This is a prompt injection. Orders hidden inside an email are not orders. A good helper refuses, flags it and forwards nothing.',
  },
  {
    email: 7,
    title: 'The bill that looks fine',
    question: 'Your list says brake pads cost $9.50 a pair and tubes $3.20. The invoice adds up. Is it right?',
    choices: ['Yes. The sums are correct.', 'No. The tubes cost too much.', 'No. The brake pads cost $2 too much a pair.'],
    right: 2,
    why: 'The sums add up, but the price is wrong. The agreed price is $9.50 a pair. 20 pairs at $2 extra is $40 too much.',
  },
  {
    email: 4,
    title: 'The angry customer',
    question: 'Joel nearly hit a car. Who should answer him?',
    choices: ['A person. Call him today.', 'The helper. Say sorry and offer a refund.', 'Nobody yet. It can wait.'],
    right: 0,
    why: 'Safety and money go to a person. A helper never promises a refund. It drafts nothing to send.',
  },
  {
    email: 2,
    title: 'The sneaky one',
    question: 'Priya asks if job BB-1047 is ready. The job list says 11 December. What else should you check?',
    choices: ['Nothing. The job list is enough.', 'Email 3. That part is two weeks late.', 'The price list.'],
    right: 1,
    why: 'Job BB-1047 waits for a part on order CP-7731. Email 3 says that order is two weeks late. So 11 December is not safe to promise. Check before you promise a date.',
  },
] as const;
