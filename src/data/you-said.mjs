// "You said, we did": real problems that reviewers and testers found, and what we changed.
// Each row points to the report it came from in docs/findings. Add new rows at the top.

/** @type {{ said: string, did: string, where: string, source: string }[]} */
export const YOU_SAID = [
  {
    said: 'Opening the answer choices one by one saved a "Corrected on review" note.',
    did: 'A note now needs one real source fact. A wrong or blank fact saves nothing.',
    where: 'Practices',
    source: 'docs/findings/phase14-tester-report.md',
  },
  {
    said: 'One bad correction note made the whole backup file look broken.',
    did: 'We now name the bad notes and ask before keeping the rest. Cancel changes nothing.',
    where: 'Trophy shelf',
    source: 'docs/findings/phase14-tester-report.md',
  },
  {
    said: 'The Monday result card printed on two pages.',
    did: 'Printing the card now prints only the card, on one page.',
    where: 'Monday',
    source: 'docs/findings/phase14-tester-report.md',
  },
  {
    said: 'The Monday checklist jumped down the page while it loaded.',
    did: 'It now sits after the inbox, so nothing moves under you.',
    where: 'Monday',
    source: 'docs/findings/phase14-tester-report.md',
  },
  {
    said: 'The trophy shelf jumped when your saved progress loaded.',
    did: 'We keep room for the points area, so the shelf stays still.',
    where: 'Trophy shelf',
    source: 'docs/findings/phase13-tester-report.md',
  },
  {
    said: 'Printing the repaired email or the blank desk card wasted pages.',
    did: 'Printing one card now prints only that card.',
    where: 'Practices',
    source: 'docs/findings/phase13-tester-report.md',
  },
  {
    said: 'Searching "practice email" did not lead to the first email.',
    did: 'The page title is now accurate, and the search finds it.',
    where: 'Search',
    source: 'docs/findings/phase13-tester-report.md',
  },
  {
    said: 'Finishing a practice also added a learning day, which the notes said it would not.',
    did: 'A practice now saves only the day. It adds nothing else to your progress.',
    where: 'Practices',
    source: 'docs/findings/phase12-tester-report.md',
  },
  {
    said: 'A practice said "Saved" even when the browser had refused to save.',
    did: 'It now says so when it could not save, and still shows your receipt.',
    where: 'Practices',
    source: 'docs/findings/phase12-tester-report.md',
  },
  {
    said: 'After changing a box in the broken total, the old "Right" stayed on screen.',
    did: 'The old verdict clears as soon as you change a box.',
    where: 'Practice: a broken total',
    source: 'docs/findings/phase12-tester-report.md',
  },
  {
    said: 'On a very narrow phone with extra zoom, most pages scrolled sideways.',
    did: 'We fixed the shared layout, and a test now visits every page at that size.',
    where: 'Every page',
    source: 'docs/findings/phase12-tester-report.md',
  },
  {
    said: 'The pilot card said Go with no weekly count.',
    did: 'It now holds Go until the count is a plausible number.',
    where: 'Pilot card',
    source: 'docs/findings/rc2-tester-report.md',
  },
  {
    said: 'The Level 200 note said only mail with that subject would start the helper.',
    did: 'It now says the tag can match anywhere in the subject line.',
    where: 'Level 200',
    source: 'docs/findings/rc2-tester-report.md',
  },
  {
    said: 'On a phone, the header covered the top of the home page.',
    did: 'We gave the page more room at the top, so nothing hides under the header.',
    where: 'Home page',
    source: 'docs/findings/integration-report.md',
  },
  {
    said: 'The lab list jumped while the access switch loaded.',
    did: 'We kept the space for the switch, so the list stays still.',
    where: 'All labs',
    source: 'docs/findings/integration-report.md',
  },
  {
    said: 'Opening the sample .eml files opened a mail app, not the text.',
    did: 'The step now says to open them in Notepad or TextEdit.',
    where: 'Level 50 and Level 100',
    source: 'docs/findings/L50-L100-beginner-review.md',
  },
  {
    said: 'Words like "tally mark", "pilot" and "toggle" were hard to follow.',
    did: 'We use plain words now, and we explain each new word the first time.',
    where: 'Level 50 and Level 100',
    source: 'docs/findings/L50-L100-beginner-review.md',
  },
  {
    said: 'The help said Copilot Cowork always asks before it sends. In a test, it did not.',
    did: 'The step now says it may not ask. It tells you to check the mail went to you only.',
    where: 'Level 100',
    source: 'docs/findings/L50-L100-beginner-review.md',
  },
  {
    said: 'The "template" banner showed on real labs.',
    did: 'It now shows only on the sample lab.',
    where: 'Every lab',
    source: 'docs/findings/L50-L100-beginner-review.md',
  },
  {
    said: 'A step used a column called next_step that did not exist.',
    did: 'The step now uses the notes column that is really in the log.',
    where: 'Level 200',
    source: 'docs/findings/L200-beginner-review.md',
  },
  {
    said: 'The test file had no column to mark a pass or a fail.',
    did: 'The step now says to check each answer and write pass or fail next to it.',
    where: 'Level 200',
    source: 'docs/findings/L200-beginner-review.md',
  },
  {
    said: 'Running the dev tool kept the terminal busy, so the next command failed.',
    did: 'The step now says to open a second terminal first.',
    where: 'Level 300',
    source: 'docs/findings/L300-beginner-review.md',
  },
  {
    said: 'Words like "dashboard", "tile", "MCP" and "environment" were not explained.',
    did: 'Each one now has a short plain meaning where it first appears.',
    where: 'Level 300',
    source: 'docs/findings/L300-beginner-review.md',
  },
  {
    said: 'Importing a broken backup file could break the trophy shelf.',
    did: 'We now check the file first and keep your old progress if it is wrong.',
    where: 'Trophy shelf',
    source: 'docs/findings/phase1-review.md',
  },
  {
    said: 'Keyboard focus got lost after answering a quiz question.',
    did: 'Focus now moves to the feedback, so keyboard users can carry on.',
    where: 'Every quiz',
    source: 'docs/findings/phase1-review.md',
  },
  {
    said: 'Labs opened with a table of facts before saying what you will do.',
    did: 'Each lab now starts with the finish line. The details come after.',
    where: 'Every lab',
    source: 'docs/findings/phase1-review.md',
  },
  {
    said: 'With reduced motion on, the celebration script still loaded.',
    did: 'It no longer loads when you ask for less motion.',
    where: 'Every quiz',
    source: 'docs/findings/phase1-review.md',
  },
];
