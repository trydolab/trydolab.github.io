// Checks every desk answer against its own email text: amounts, times, percents, names and sums.
// Run: node scripts/check-lens-answers.mjs. The audit runs it too. Exits 1 on any problem.
import { pathToFileURL } from 'node:url';
import { LENSES } from '../src/data/lenses/index.mjs';
import { checkLens, checkLenses } from '../src/lib/lenses.mjs';

const NUMBER = /\$[\d,]+(?:\.\d+)?|\b\d{1,2}:\d{2}\b|\b\d+(?:\.\d+)?%|\b\d[\d,]*\b/g;
const plain = (s) => s.replace(/[$,%]/g, '');
const withUnit = (s) => s.replaceAll(',', '');

/** Every claim in the answers must come from the email, the note, or a declared sum that is right. */
export function checkAnswers(lens) {
  const problems = [];
  const say = (m) => problems.push(`${lens.id}: ${m}`);
  for (const item of lens.items) {
    const source = `${item.from} ${item.subject} ${item.body} ${item.note ?? ''}`;
    const sums = item.checks?.math ?? [];
    for (const m of sums) {
      if (!/^[\d\s()+\-*/.]+$/.test(m.calc)) { say(`${item.id} sum "${m.calc}" has more than numbers`); continue; }
      for (const n of m.calc.match(/\d+(?:\.\d+)?/g) ?? []) {
        if (!(source.match(NUMBER) ?? []).some((x) => plain(x) === n)) say(`${item.id} sum uses ${n}, which is not in the email`);
      }
      const value = Function(`"use strict"; return (${m.calc});`)();
      if (Number(plain(m.says)) !== value) say(`${item.id} says ${m.says} but ${m.calc} is ${value}`);
    }
    const allowed = new Set([...(source.match(NUMBER) ?? []), ...sums.map((m) => m.says)].map(withUnit));
    const answer = [item.why, item.outcome, item.choices[item.right]].join(' ');
    for (const n of answer.match(NUMBER) ?? []) {
      if (!allowed.has(withUnit(n))) say(`${item.id} answer says ${n}, which is not in the email or a checked sum`);
    }
    for (const f of item.checks?.facts ?? []) {
      if (!source.includes(f)) say(`${item.id} fact "${f}" is not in the email`);
      if (!`${item.why} ${item.choices[item.right]}`.includes(f) && !item.why.toLowerCase().includes(f.toLowerCase())) say(`${item.id} fact "${f}" is not in the answer`);
    }
    const c = item.checks?.count;
    if (c) {
      // Count explicit full decisions, not a mention of "approved" later in the sentence.
      const decisions = item.body.split(/[.;]/).map((s) => s.trim());
      const found = c.of.filter((name) => decisions.includes(`${name} approved`) || decisions.includes(`${name} approved in full`));
      if (found.length !== c.says) say(`${item.id} counts ${found.length} full approvals, answer says ${c.says}`);
    }
  }
  // The try-one ending must use only numbers from the email, its note or a checked sum.
  const t = lens.tryOne;
  const item = lens.items.find((i) => i.id === t.item);
  const source = `${item.body} ${item.note ?? ''}`;
  const allowed = new Set([...(source.match(NUMBER) ?? []), ...(item.checks?.math ?? []).map((m) => m.says)].map(withUnit));
  for (const line of [t.fix, t.finish.head, t.finish.body, ...t.draft.filter((s) => !s.wrong).map((s) => s.text)]) {
    for (const n of line.match(NUMBER) ?? []) if (!allowed.has(withUnit(n))) say(`try-one line "${line}" says ${n}, which is not in the email`);
  }
  const wrong = t.draft.find((s) => s.wrong);
  if (wrong && wrong.text === t.fix) say('try-one fix repeats the wrong sentence');
  return problems;
}

export function checkAllAnswers(lenses = LENSES) {
  return [...checkLenses(lenses), ...lenses.filter((l) => !checkLens(l).length).flatMap(checkAnswers)];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const problems = checkAllAnswers();
  for (const p of problems) console.log(`LENS ${p}`);
  console.log(`Desk answers: ${LENSES.length} desks, ${LENSES.reduce((n, l) => n + l.items.length, 0)} items, ${problems.length} problems.`);
  process.exit(problems.length ? 1 : 0);
}
