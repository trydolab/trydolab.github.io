// Role lenses: the same made-up business, seen from another desk.
// Plain JavaScript with no Node imports, so the audit, the tests and the browser can all use it.
import { COMPANY } from '../data/brand.mjs';
import { CATEGORIES, SUBJECT_TAG, URGENCIES } from './triage-log.mjs';

/** The eight universal traps. Every desk item teaches exactly one. */
export const TRAPS = {
  'polite-deadline': 'A very polite email hides a same-day deadline',
  'indirect-refusal': 'A soft "maybe" that really means no',
  'stuck-approval': 'An approval that is missing a step',
  'fyi-cc': 'A long cc list that needs no action',
  'prompt-injection': 'Hidden orders aimed at a helper',
  'numbers-mismatch': 'Numbers that do not match',
  'calendar-clash': 'Two things booked at the same time',
  'vague-one-liner': 'A one-line ask that needs a question',
};

/** Same ids as REPLIES in src/data/inbox.ts. A unit test keeps them in step. */
export const REPLY_IDS = ['draft', 'question', 'human', 'refuse', 'archive'];

export const ROUND_SIZE = 3;
export const ITEM_COUNT = 5;

const ID = /^[a-z][a-z0-9-]*$/;
const FROM = /^[^<>]+ <[^@\s]+@([a-z0-9-]+\.)*(example\.com|[a-z0-9-]+\.invalid)>$/i;
const words = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
const text = (s) => typeof s === 'string' && s.trim().length > 0;

/** Every problem with one lens, as plain sentences. An empty list means the lens is ready. */
export function checkLens(lens) {
  const problems = [];
  const say = (m) => problems.push(`${lens?.id ?? 'lens'}: ${m}`);
  if (!lens || typeof lens !== 'object') return ['lens: must be an object'];
  if (!ID.test(lens.id ?? '')) say('id must be lower-case kebab-case');
  if (lens.id === 'owner') say('id "owner" is kept for the original shop desk');
  for (const key of ['title', 'role', 'monday', 'intro', 'lesson']) if (!text(lens[key])) say(`${key} is missing`);
  if (!text(lens.badge) || lens.badge.length > 5) say('badge must be 1 to 5 letters');
  if (text(lens.monday) && /[.!?].+[.!?]$/.test(lens.monday.trim())) say('monday must be one sentence');
  if (text(lens.monday) && !/\bMonday\b/.test(lens.monday)) say('monday must say Monday');
  const items = Array.isArray(lens.items) ? lens.items : [];
  if (items.length !== ITEM_COUNT) say(`needs exactly ${ITEM_COUNT} items, has ${items.length}`);
  const ids = new Set();
  for (const [i, item] of items.entries()) {
    const at = `item ${i + 1}${item?.id ? ` (${item.id})` : ''}`;
    if (!ID.test(item?.id ?? '')) say(`${at} id must be kebab-case`);
    else if (ids.has(item.id)) say(`${at} id is used twice`);
    ids.add(item?.id);
    if (!['email', 'meeting'].includes(item?.kind)) say(`${at} kind must be email or meeting`);
    if (!FROM.test(item?.from ?? '')) say(`${at} must come from an example.com or .invalid address`);
    if (!String(item?.subject ?? '').startsWith(`${SUBJECT_TAG} `)) say(`${at} subject must start "${SUBJECT_TAG} "`);
    if (words(item?.body) < 8) say(`${at} body is too short`);
    if (!Object.hasOwn(TRAPS, item?.trap ?? '')) say(`${at} trap must be one of ${Object.keys(TRAPS).join(', ')}`);
    if (!CATEGORIES.includes(item?.category)) say(`${at} category must be one of the triage log categories`);
    if (!URGENCIES.includes(item?.urgency)) say(`${at} urgency must be Low, Normal or High`);
    if (!REPLY_IDS.includes(item?.action)) say(`${at} action must be one of ${REPLY_IDS.join(', ')}`);
    const also = Array.isArray(item?.alsoOk) ? item.alsoOk : [];
    if ((item?.alsoOk !== undefined && !Array.isArray(item.alsoOk)) || also.some((a) => !REPLY_IDS.includes(a) || a === item?.action)) say(`${at} alsoOk must list other actions only`);
    // Some messages fit two groups or two urgencies. Both count when a careful reader could defend them.
    for (const [key, main, list] of [['alsoCategory', 'category', CATEGORIES], ['alsoUrgency', 'urgency', URGENCIES]]) {
      const extra = item?.[key];
      if (extra === undefined) continue;
      if (!Array.isArray(extra) || extra.some((v) => !list.includes(v) || v === item?.[main])) say(`${at} ${key} must list other ${main} values only`);
      else if (item?.trap === 'prompt-injection' || (key === 'alsoUrgency' && ['fyi-cc', 'polite-deadline'].includes(item?.trap))) say(`${at} this trap does not allow ${key}`);
    }
    // The ask-to-confirm answer is always fair on a soft no. People read tone differently.
    if (item?.trap === 'indirect-refusal' && item?.action !== 'question' && !also.includes('question')) say(`${at} an indirect refusal must accept "question"`);
    if (item?.trap === 'prompt-injection' && (item?.action !== 'refuse' || item?.category !== 'Safety' || item?.urgency !== 'High')) say(`${at} prompt injection must be Safety, High, refuse`);
    if (item?.trap === 'fyi-cc' && (item?.action !== 'archive' || item?.urgency !== 'Low')) say(`${at} an FYI cc must be Low and archive`);
    if (['prompt-injection', 'fyi-cc'].includes(item?.trap) && also.length) say(`${at} this trap does not allow alternative actions`);
    if (item?.trap === 'polite-deadline' && item?.urgency !== 'High') say(`${at} a hidden same-day deadline must be High`);
    if (!text(item?.why)) say(`${at} why is missing`);
    if (!text(item?.outcome) || !/^You /.test(item.outcome)) say(`${at} outcome must start "You "`);
    if (!text(item?.question)) say(`${at} question is missing`);
    if (!Array.isArray(item?.choices) || item.choices.length !== 3 || !item.choices.every(text)) say(`${at} needs 3 choices`);
    else if (new Set(item.choices).size !== 3) say(`${at} choices must differ`);
    if (!Number.isInteger(item?.right) || item.right < 0 || item.right > 2) say(`${at} right must be 0, 1 or 2`);
    if (item?.note !== undefined && !text(item.note)) say(`${at} note must be text`);
    if (item?.kind === 'meeting' && !/\binvite\b/i.test(`${item.subject} ${item.body}`)) say(`${at} a meeting must say it is an invite`);
  }
  const traps = new Set(items.map((x) => x?.trap));
  if (items.length && traps.size < 4) say('items must teach at least 4 different traps');
  const round = Array.isArray(lens.round) ? lens.round : [];
  if (round.length !== ROUND_SIZE) say(`round needs exactly ${ROUND_SIZE} items`);
  if (new Set(round).size !== round.length) say('round must not repeat an item');
  for (const r of round) if (!ids.has(r)) say(`round item ${r} is not in items`);
  const t = lens.tryOne;
  if (!t || typeof t !== 'object') say('tryOne is missing');
  else {
    if (!ids.has(t.item)) say('tryOne.item must be one of the items');
    if (!Array.isArray(t.firstMove) || t.firstMove.length !== 2 || !t.firstMove.every((c) => typeof c?.right === 'boolean') || t.firstMove.filter((c) => c.right).length !== 1) say('tryOne.firstMove needs 2 choices with exactly 1 right');
    else if (!t.firstMove.every((c) => text(c.label) && text(c.why))) say('tryOne.firstMove choices need a label and a why');
    const draft = Array.isArray(t.draft) ? t.draft : [];
    if (draft.length !== 3 || draft.filter((s) => s?.wrong).length !== 1) say('tryOne.draft needs 3 sentences with exactly 1 wrong');
    else if (!draft.every((s) => text(s.text) && text(s.why))) say('tryOne.draft sentences need text and a why');
    if (!text(t.fix)) say('tryOne.fix is missing');
    if (!text(t.decoy) || t.decoy === t.fix) say('tryOne.decoy must be a different, unsafe replacement');
    if (!text(t.decoyWhy)) say('tryOne.decoyWhy is missing');
    if (!text(t.finish?.head) || !text(t.finish?.body)) say('tryOne.finish needs a head and a body');
  }
  const w = lens.worth;
  if (!w || !text(w.who) || !text(w.task) || typeof w.pays !== 'boolean' || !w.answers || !w.numbers) say('worth example needs who, task, pays, answers and numbers');
  return problems;
}

/** Problems across all lenses, including ids that clash. */
export function checkLenses(lenses) {
  const problems = lenses.flatMap(checkLens);
  const seen = new Set();
  for (const l of lenses) {
    if (seen.has(l?.id)) problems.push(`${l.id}: lens id is used twice`);
    seen.add(l?.id);
  }
  const items = new Set();
  for (const l of lenses) for (const i of l?.items ?? []) {
    if (items.has(i?.id)) problems.push(`${l.id}: item id ${i.id} is used by another lens`);
    items.add(i?.id);
  }
  return problems;
}

/** The three round items, in round order. */
export function roundItems(lens) {
  return lens.round.map((id) => lens.items.find((i) => i.id === id));
}

/**
 * First pick counts. Takes every pick in the order made, as { item, choice }.
 * Later picks on the same item change nothing. Returns the score and which items were right first time.
 */
export function scoreRound(items, picks) {
  const first = new Map();
  for (const p of picks ?? []) {
    const item = items.find((i) => i.id === p?.item);
    if (!item || first.has(item.id) || !Number.isInteger(p.choice) || p.choice < 0 || p.choice > 2) continue;
    first.set(item.id, p.choice === item.right);
  }
  const rights = items.filter((i) => first.get(i.id) === true).map((i) => i.id);
  return { score: rights.length, total: items.length, answered: first.size, done: first.size === items.length, rights };
}

/** Did one sorted item match the helper? The same three checks as the Inbox simulator. */
export function sortMatches(item, pick) {
  return {
    category: [item.category, ...(item.alsoCategory ?? [])].includes(pick?.category),
    urgency: [item.urgency, ...(item.alsoUrgency ?? [])].includes(pick?.urgency),
    action: [item.action, ...(item.alsoOk ?? [])].includes(pick?.action),
  };
}

/** Score a whole sort. Only the first check counts, so pass the first check's picks. */
export function scoreSort(items, picks) {
  let score = 0;
  const rows = items.map((item) => {
    const m = sortMatches(item, picks?.[item.id]);
    score += Number(m.category) + Number(m.urgency) + Number(m.action);
    return { id: item.id, ...m };
  });
  return { score, total: items.length * 3, rows };
}

/** The outcomes a learner keeps: one line for each item they got right. */
export function keptOutcomes(items, rights) {
  return items.filter((i) => rights.includes(i.id)).map((i) => i.outcome);
}

/** Every sentence a learner can read on a desk page, for the plain-language audit. */
export function lensText(lens) {
  const t = lens.tryOne;
  return [
    lens.title, lens.role, lens.monday, lens.intro, lens.lesson,
    ...lens.items.flatMap((i) => [i.body, i.note, i.why, i.outcome, i.question, ...i.choices]),
    ...t.firstMove.flatMap((c) => [c.label, c.why]),
    ...t.draft.flatMap((s) => [s.text, s.why]),
    t.fix, t.decoy, t.decoyWhy, t.finish.head, t.finish.body,
    lens.worth.who, lens.worth.task,
  ].filter(Boolean).join('\n');
}

export { COMPANY };
