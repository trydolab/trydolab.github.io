// "Manager 15": a 15-minute team session for managers.
// Evidence comes only from sources already vetted in docs/STRATEGY-success-forever.md (S30).

export const manager15 = {
  title: 'Manager 15',
  goal: 'In 15 minutes, a manager shows the team it is safe to try AI. And how to try it well.',
  who: 'Any team manager. Four to twelve people. No tech skill needed.',
  needs: [
    'A big screen or a shared screen in a call.',
    'The Inbox simulator open. It needs no account, so everyone can join in.',
    'Optional: Copilot Chat, for people who can open it.',
    'One printed or shared copy of the challenge and the charter.',
  ],
  practice: [
    'Open emails 1, 4 and 7. Pick a category for each.',
    'Go to Spot the trap. Open the card for email 7.',
    'Ask if the invoice is right. It is $40 too high.',
  ],
  evidence: {
    source: 'Microsoft WorkLab, 2026 Work Trend Index report: Agents, human agency, and the opportunity for every organization. 5 May 2026.',
    url: 'https://www.microsoft.com/en-us/worklab/work-trend-index/agents-human-agency-and-the-opportunity-for-every-organization',
    points: [
      'The report shares a Microsoft-led study of 1,800 workers.',
      'Where managers showed their own AI use, people said AI was worth more. The report gives 17 points.',
      'The same group scored 22 points higher on careful thinking. Trust in AI agents was 30 points higher.',
      'Teams that felt safe to try things scored up to 20 points higher on being ready.',
      'In one group, 85 in 100 said their manager used AI openly. In the other group, 64 in 100 said so.',
    ],
    caveats: [
      'People reported these numbers about themselves. That is not the same as a measured result.',
      'The study shows things that go together. It does not prove one thing causes the other.',
      'It is not a prediction. Your team may see something different.',
      'We have not read the full method yet. TO VERIFY before you quote the numbers outside your team.',
    ],
  },
  slideCaveat: 'Read with care. People reported these about themselves. Things that go together do not prove cause. It is not a prediction for your team.',
  agenda: [
    { start: 0, minutes: 2, title: 'Why we are here', do: 'Say the goal. Share one point from the evidence.', say: 'In the study, people who used AI more often saw their managers use it openly. Today I go first.' },
    { start: 2, minutes: 3, title: 'I go first', do: 'Show one thing you tried with AI this week. Recreate it with made-up data.', say: 'Here is what I asked. Here is where it was wrong. I checked, so no harm done.' },
    { start: 5, minutes: 6, title: 'Try it together', do: 'Sort three practice emails. Use the trap card to check an invoice.', say: 'No account needed. Pick a pile for each email. Now check if the invoice is right.' },
    { start: 11, minutes: 2, title: 'Agree the charter', do: 'Read the safe-to-try charter. Ask if anyone wants to change a line.', say: 'These are our rules for trying. Change one now if it feels wrong.' },
    { start: 13, minutes: 2, title: 'Set the one-week challenge', do: 'Hand out the challenge. Pick a day to share what you found.', say: 'One small try each this week. Next week, we each share one win and one miss.' },
  ],
  challenge: {
    title: 'Try it with your team: the one-week challenge',
    intro: 'One small try each. Five minutes a day is plenty. Share one win and one miss next week.',
    days: [
      { day: 'Day 1', task: 'Pick one boring task you do every week. Write it down.' },
      { day: 'Day 2', task: 'Ask Copilot to help with it. Use made-up data.' },
      { day: 'Day 3', task: 'Check the answer. Find one thing it got wrong or left out.' },
      { day: 'Day 4', task: 'Ask again with better facts. Is it better now?' },
      { day: 'Day 5', task: 'Write one line: what worked, and what did not.' },
    ],
    share: [
      'One thing that helped.',
      'One thing that was wrong.',
      'Would you use it again? Yes, no or maybe.',
    ],
    noLicence: 'No Copilot? Use the Inbox simulator on the site. It needs no account.',
  },
  charter: {
    title: 'Our safe-to-try charter',
    intro: 'We agree these rules for trying AI at work. Anyone can ask to change them.',
    rules: [
      'Trying is part of the job. Nobody gets in trouble for a careful try.',
      'We share misses, not just wins. A miss we share helps everyone.',
      'A person checks every answer before it leaves the team.',
      'We never paste customer, staff or secret data into a tool that is not approved.',
      'We follow our company AI rules. If we are not sure, we ask first.',
      'Fast but wrong does not count. We only count time saved on checked work.',
      'Anyone can say stop. We stop, look, then decide together.',
    ],
    signoff: 'Team: ________   Manager: ________   Date: ________',
  },
};
