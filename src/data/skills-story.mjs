// Max's skills story, shown near the top of the skills lab.
// ILLUSTRATIVE numbers from pack/bright-bikes/skills/break-even-worksheet.md. Not a measured result.
// scripts/audit/tests/phase13.test.mjs checks these against the pack, so the two never drift.

export const SKILLS_SLUG = 'level-100-learn-create-use-skills';

export const MAX_NUMBERS = { build: 40, test: 20, old: 12, run: 3, check: 2, perWeek: 5, keepPerMonth: 10 };

export const savedEachTime = (n = MAX_NUMBERS) => n.old - n.run - n.check;
// Upkeep is spread over the year: K x 12 / 52, the same sum as the Skill Worth Calculator. One decimal place.
export const savedEachWeek = (n = MAX_NUMBERS) => Math.round((savedEachTime(n) * n.perWeek - (n.keepPerMonth * 12) / 52) * 10) / 10;
export const weeksToPayBack = (n = MAX_NUMBERS) => (n.build + n.test) / savedEachWeek(n);

/** Test email 2 in skills/test-set.md. The one the new rule fixes. */
export const FIXED_MAIL = {
  from: 'Priya Raman',
  subject: '[Bright Bikes] Still on for Friday?',
  ask: 'Is my bike, job BB-1047, still ready on Friday 11 December?',
};

/** The "Shop news" lines from skills/answer-key.md, word for word. */
export const SHOP_NEWS = [
  'Part order CP-7731 is two weeks late.',
  'Job BB-1047 waits for that part. Its 11 December date is out of date.',
  'For any email about BB-1047, add a flag: do not promise a date. A person confirms a new one.',
];
