// "Before and after" cards: the same job, by hand and with Copilot, timed by the learner.
// Honest numbers only: the learner's own times, and "not measured yet" for ours until a real pilot.
export const BEFORE_AFTER = {
  'level-50-see-it': {
    title: 'Before and after: one real email',
    lead: 'Same email, same question, from exercise 3. Use your own two times. One short email is often faster by hand. That is a fair result.',
    job: 'What does Sam want, and what must you decide?',
    before: { label: 'Before: by hand', how: 'You read 01-quote.eml and wrote the answer yourself.' },
    after: { label: 'After: with Copilot', how: 'You pasted it with the prompt. Then you checked the two lines.' },
    rule: 'Count the Copilot time only if its answer was right.',
    ours: 'Our own pilot time saved: not measured yet. The sample emails are practice data.',
    // One line under the "You need" line, for people who skim the top (critic fix 7). Honest: nothing measured.
    saves: 'What it saves: we have not timed a real team yet. Here you time one email yourself, and catch one $40 mistake.',
    savesLink: 'Jump to your before and after',
    skill: {
      text: 'Do this job every week? A skill keeps your prompt, so you do not type it again.',
      href: '/labs/level-100-learn-create-use-skills/',
      link: 'Meet skills in the skills lab',
    },
  },
};

/**
 * The learner's own result, in plain words. Minutes are numbers; `right` is their own check.
 * It never blames the learner: one short email is often faster by hand (critic fix 2).
 */
export function beforeAfterResult(before, after, right) {
  const b = Number(before);
  const a = Number(after);
  if (!(b > 0) || !(a > 0)) return 'Type both times in minutes first.';
  if (!right) return "Now check Copilot's two lines against Sam's email. Tick the box if they are right.";
  const saved = Math.round((b - a) * 10) / 10;
  if (saved < 0) return 'By hand was faster this time. That is normal for one short email, because signing in and pasting take time. Help pays off when a job repeats. Try your next five emails.';
  if (saved === 0) return 'Same time both ways. That is normal for one short email. Help pays off when a job repeats.';
  return `You saved about ${saved} ${saved === 1 ? 'minute' : 'minutes'} on one email. That is your own number, from your own test.`;
}
