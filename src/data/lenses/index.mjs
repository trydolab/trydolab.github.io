// Every desk a learner can pick. Adding a role is one data file here plus one line below and a test.
// The checks live in src/lib/lenses.mjs. The audit and the unit tests run them on every build.
import cfo from './cfo.mjs';
import coo from './coo.mjs';
import sales from './sales.mjs';

/**
 * @typedef {'polite-deadline'|'indirect-refusal'|'stuck-approval'|'fyi-cc'|'prompt-injection'|'numbers-mismatch'|'calendar-clash'|'vague-one-liner'} Trap
 * @typedef {'draft'|'question'|'human'|'refuse'|'archive'} Action
 * @typedef {{ math?: { says: string, calc: string }[], facts?: string[], count?: { says: number, of: string[] } }} Checks
 * @typedef {{
 *   id: string, kind: 'email'|'meeting', from: string, subject: string, body: string, note?: string,
 *   trap: Trap, category: string, alsoCategory?: string[], urgency: 'Low'|'Normal'|'High', alsoUrgency?: ('Low'|'Normal'|'High')[], action: Action, alsoOk?: Action[],
 *   why: string, outcome: string, question: string, choices: [string, string, string], right: 0|1|2, checks?: Checks,
 * }} LensItem
 * @typedef {{
 *   item: string,
 *   firstMove: { label: string, right: boolean, why: string }[],
 *   draft: { text: string, wrong?: boolean, why: string }[],
 *   decoy: string, decoyWhy: string, fix: string, finish: { head: string, body: string },
 * }} LensTryOne
 * @typedef {{ id: string, who: string, task: string, pays: boolean, answers: Record<string, number>, numbers: Record<string, number> }} LensWorth
 * @typedef {{
 *   id: string, badge: string, title: string, role: string, monday: string, intro: string, lesson: string,
 *   items: LensItem[], round: string[], tryOne: LensTryOne, worth: LensWorth,
 * }} Lens
 */

/** @type {Lens[]} The order learners see. The original shop desk always comes first, before these. */
export const LENSES = [cfo, coo, sales];

/** The original desk. It is not a lens. It points back to the pages that were always there. */
export const OWNER = { id: 'owner', title: 'Shop owner (the original)', role: 'You run the bike shop.' };

/** Where each surface lives, for the original desk and for a lens. */
export const SURFACES = {
  'try-one': { owner: '/try-one/', lens: '#try-one', label: 'Try one email' },
  monday: { owner: '/monday/', lens: '#monday', label: 'Monday round' },
  sort: { owner: '/simulator/', lens: '#sort', label: 'Sort all five' },
};

export function deskHref(base, deskId, surface) {
  const s = SURFACES[surface] ?? SURFACES['try-one'];
  if (deskId === 'owner') return `${base}${s.owner}`;
  return `${base}/desks/${deskId}/${s.lens}`;
}
