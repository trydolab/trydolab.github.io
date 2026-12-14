// Words for the mission page template (contract v2, site-ia.md E6). One place, so the audit can
// check them for plain language and the components never retype them.

export const STAGE_NAMES = {
  use: 'Use',
  retrieve: 'Retrieve',
  task: 'Task',
  autonomous: 'Autonomous',
  extension: 'Extension',
  foundations: 'Foundations',
};

// microsoft-copilot uses the label registry ({{ui:microsoft-copilot-harness}}), so a rename is one edit.
export const HARNESS_NAMES = {
  'microsoft-copilot': '{{ui:microsoft-copilot-harness}}',
  standard: 'Standard harness',
  // Learn lists it (agents overview, 2026-12-13). No lab uses it yet; the current set is TO VERIFY.
  'customer-conversation': 'Customer Conversation harness',
  // A foundation step (solution, publisher, policies, pipelines) works the same on every harness (parity critic row 8).
  any: 'any (we build on standard)',
  none: 'No harness. This is not a Copilot Studio agent.',
};

// Learn, "Compare Copilot Studio agent harnesses", page dated 2026-11-24, read 2026-12-14. The Task path page says
// why it teaches the standard harness and where the Microsoft Copilot harness differs (parity critic row 8).
export const HARNESS_WHY = {
  lead: 'Why the standard harness?',
  text: 'Our Request Desk helper does short, bounded work. The standard harness gives you close control of it. The {{ui:microsoft-copilot-harness}} differs. It runs long tasks in loops, keeps memory between runs and bills by use.',
  link: 'Compare the harnesses on Microsoft Learn',
  // T5 (#98) builds a small second agent on that harness, so the path page points to it (row 8).
  tryIt: 'Try it on the {{ui:microsoft-copilot-harness}} in step T5',
};

// Learn, "Compare Copilot Studio agent harnesses", page dated 2026-11-24.
export const HARNESS_CHOICE = {
  source: 'https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness',
  lines: [
    'Pick the standard harness for short, bounded work. It gives you close control.',
    'Pick the {{ui:microsoft-copilot-harness}} for long work across many systems. It reasons and loops.',
    'A bigger harness can overwork a small job. It can cost more credits for the same answer.',
  ],
};

export const INFRA_NAMES = {
  licence: 'Licence',
  environment: 'Environment',
  solution: 'Solution',
  publisher: 'Publisher',
  connection_reference: 'Connection reference',
  environment_variable: 'Environment variable',
  credits: 'Credits',
};

export const INFRA_VALUE_NAMES = { needed: 'Needed', optional: 'Optional', 'not-needed': 'Not needed' };
export const INFRA_VALUE_HELP = {
  needed: 'You cannot do this step without it.',
  optional: 'Only the ceiling or a stretch uses it.',
  'not-needed': 'This step never uses it. Do not build it.',
};

// The "Do I need a solution?" card (journey-first blueprint, B5). The page shows only its own case;
// the others sit in a fold. A case with no stage is never "this page" (it is a later step).
export const SOLUTION_CARD = {
  title: 'Do I need a solution?',
  lead: 'A solution is a box. It holds the parts of a Power Platform project, so you can move them together.',
  cases: [
    { stage: ['retrieve'], ask: 'Agent Builder agent?', answer: 'No. You build and share it in Microsoft Copilot with your work account. You never pick an environment, a solution or a publisher for it.' },
    // Learn, "Customize Copilot Cowork": uploaded skills save to your OneDrive; plugins are added by you or
    // your admin, and the plugin registry is governed by admins.
    { stage: ['extension', 'use'], ask: 'Cowork skill?', answer: 'No. Your own skills save to your OneDrive. Plugins come from the Plugins page and your admin. No solution either way.' },
    // Apps are a separate topic (blueprint B5): do not infer app portability from this rule (tester N10).
    { stage: ['task', 'autonomous', 'foundations'], ask: 'Copilot Studio agent or workflow?', answer: 'Yes. Make your own publisher, then a solution, before you build. Build inside it from the start.' },
    { stage: [], ask: 'Copying an Agent Builder agent to Copilot Studio later?', answer: 'Then the copy lives in a solution. Do the task path setup steps first.' },
  ],
  more: 'The other cases',
  tip: 'Not sure where your thing lives? If you opened Copilot Studio to make it, it needs a solution.',
  // When an Agent Builder agent outgrows itself (journey-first blueprint, C6). Shown on retrieval pages.
  move: { stage: ['retrieve'], title: 'When would you move?', text: 'Move to Copilot Studio when it must act, like updating a list or asking a manager to approve.' },
};

/** The case for this stage (never the "later" case), and the rest. */
export function solutionCases(stage) {
  const current = SOLUTION_CARD.cases.find((c) => !!stage && c.stage.includes(stage));
  return { current, others: SOLUTION_CARD.cases.filter((c) => c !== current) };
}

/** All the plain words above, for the readability audit. */
export const MISSION_TEXT = [
  ...Object.values(STAGE_NAMES).map((s) => `${s}.`),
  HARNESS_NAMES.none,
  ...HARNESS_CHOICE.lines,
  HARNESS_WHY.text,
  ...Object.values(INFRA_VALUE_HELP),
  SOLUTION_CARD.lead,
  ...SOLUTION_CARD.cases.flatMap((c) => [c.ask, c.answer]),
  SOLUTION_CARD.tip,
  SOLUTION_CARD.move.title,
  SOLUTION_CARD.move.text,
].join('\n').replace(/\{\{ui:[a-z0-9-]+\}\}/g, 'Microsoft Copilot harness');
