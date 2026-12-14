// Audit rules for the facilitator kit. Pure: every input comes in through the arguments.
import { checkHeadings, checkReadability, hasEmoji } from './checks.mjs';

const err = (rule, file, message) => ({ level: 'error', rule, file, message });

/**
 * @param {object} kit
 *   guides: full guides (allGuides), labs: real labs, manager15, pilot, lengths,
 *   text: kitText(), files: kitFiles(), packCopies, packExists(name)
 */
export function checkFacilitatorKit(kit) {
  const out = [];
  const FILE = 'src/data/facilitators';

  out.push(...checkReadability(kit.text.join(' '), `${FILE} (kit text)`));

  for (const lab of kit.labs) {
    if (!kit.guides.some((g) => g.slug === lab.slug)) out.push(err('facilitator-kit', `${FILE}/guides.mjs`, `${lab.slug} has no facilitator guide`));
  }

  const ids = kit.guides.map((g) => g.id);
  for (const id of new Set(ids)) {
    if (ids.filter((x) => x === id).length > 1) out.push(err('facilitator-kit', `${FILE}/guides.mjs`, `two guides share the id ${id}`));
  }
  for (const g of kit.guides) {
    const where = `${FILE}/guides.mjs (${g.id ?? `Level ${g.level}`})`;
    for (const len of kit.lengths) {
      const sum = g.runSheet.reduce((s, b) => s + (b.minutes[len] ?? 0), 0);
      if (sum !== len) out.push(err('facilitator-kit', where, `the ${len}-minute run sheet adds up to ${sum} minutes`));
    }
    for (const b of g.runSheet) {
      if (b.exercise && !g.lab.exercises.some((e) => e.verb === b.exercise)) out.push(err('facilitator-kit', where, `run sheet block "${b.id}" points at a missing exercise: ${b.exercise}`));
      if (!b.do || !b.say) out.push(err('facilitator-kit', where, `run sheet block "${b.id}" needs both "do" and "say"`));
      if (hasEmoji(b.title)) out.push(err('headings', where, `emoji in block title: ${b.title}`));
    }
    if (g.poll.length !== 5) out.push(err('facilitator-kit', where, `exit poll has ${g.poll.length} questions, not 5`));
    for (const f of g.answerKeys) {
      if (!kit.packCopies.includes(f)) out.push(err('facilitator-kit', where, `answer key ${f} is not copied into the kit`));
    }
  }

  const agenda = kit.manager15.agenda;
  const total = agenda.reduce((s, a) => s + a.minutes, 0);
  if (total !== 15) out.push(err('facilitator-kit', `${FILE}/manager15.mjs`, `the agenda adds up to ${total} minutes, not 15`));
  let t = 0;
  for (const a of agenda) {
    if (a.start !== t) out.push(err('facilitator-kit', `${FILE}/manager15.mjs`, `"${a.title}" should start at minute ${t}, not ${a.start}`));
    t += a.minutes;
  }
  if (!kit.manager15.evidence.caveats.some((c) => /TO VERIFY/.test(c))) out.push(err('facilitator-kit', `${FILE}/manager15.mjs`, 'the evidence needs a TO VERIFY caveat until the method is read'));

  const inv = kit.pilot.invitation;
  if (!/^\[Bright Bikes\] /.test(inv.subject)) out.push(err('facilitator-kit', `${FILE}/pilot.mjs`, 'the invitation subject must start with [Bright Bikes]'));
  if (!/@example\.com$|\.invalid$/.test(inv.to)) out.push(err('banned-content', `${FILE}/pilot.mjs`, `the invitation must go to example.com or .invalid, not ${inv.to}`));

  for (const name of kit.packCopies) {
    if (!kit.packExists(name)) out.push(err('facilitator-kit', 'src/lib/facilitators.mjs', `pack file ${name} is missing from pack/bright-bikes`));
  }

  for (const f of kit.files) {
    if (f.text) out.push(...checkHeadings(f.text, `facilitator kit: ${f.file}`));
  }
  return out;
}
