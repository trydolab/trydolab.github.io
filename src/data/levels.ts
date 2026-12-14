export type Level = {
  level: 50 | 100 | 200 | 300;
  name: string;
  who: string;
  time: string;
  floor: string;
  ceiling: string;
  artifact: string;
};

export const levels: Level[] = [
  {
    level: 50,
    name: 'See it',
    who: 'Leaders and busy people',
    time: 'About 40 minutes',
    floor: 'Watch a Monday inbox get sorted. Paste one email into Copilot Chat. Fill in a decision card.',
    ceiling: 'Run it on your own inbox with Copilot Cowork.',
    artifact: 'A one-page pilot decision card',
  },
  {
    level: 100,
    name: 'Ask and Delegate',
    who: 'People new to Copilot',
    time: 'About 75 minutes',
    floor: 'Paste the 10 sample emails into Chat. Sort, rank and draft. Then find the mistake.',
    ceiling: 'Ask Cowork for drafts. Send one to yourself by hand. Let Cowork sort it.',
    artifact: 'Your own prompt card and first log rows',
  },
  {
    level: 200,
    name: 'Build a Helper',
    who: 'Makers',
    time: 'About 2 hours',
    floor: 'An agent is a helper set up for one job. A workflow is the set of steps it follows. Build both in Copilot Studio. Publish the workflow to test it. A person approves each draft.',
    ceiling: 'Let new mail in your own inbox start it.',
    artifact: 'A working helper, a test set and a log',
  },
  {
    level: 300,
    name: 'Measure and Scale',
    who: 'Tech-curious people and developers',
    time: 'Half a day',
    floor: 'Make a dashboard from the 200-row sample log. Use a governance checklist.',
    ceiling: 'Use developer tools and your own run data.',
    artifact: 'A dashboard and a limited time-back estimate',
  },
];

/** A lab that is not the main lab for its level says its own floor task on its card. */
export const LAB_FLOOR: Record<string, string> = {
  'level-100-catch-up-and-follow-up': 'Paste 12 made-up messages from three days away into Chat. Get five short points. Then draft a safe follow-up.',
};

export const LAB_CEILING: Record<string, string> = {
  'level-100-catch-up-and-follow-up': 'Let Cowork draft the follow-up and send it only to you.',
};
