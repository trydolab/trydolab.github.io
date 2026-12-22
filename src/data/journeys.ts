// Learning journeys: the one source for the home cards, the journey pages, the sidebar and the journey bar.
// It matches the journey-first blueprint (docs/design/journeys-draft.md, final review on its own branch):
// the same journey ids, groups, step order, status, optional, release and "needs" rows.
// Added here, not in the draft: the planned outcome of each coming-soon step, the practices and helpers
// that go with a step, and where each journey leads.
//
// Rules (checked by validateJourneys in src/lib/journeys.ts, at build time and in `npm run audit`):
// - A step is exactly one of: `page` (a built page), `lab` (a lab slug) or `soon` (the planned outcome).
// - `status` is the draft's: `new` steps are `soon`; `existing` and `rewrite` steps are built pages or labs.
// - `soon` steps are "Coming soon". They are never links and never count in time or step totals.
// - `optional` steps never block "journey done".
// - `further` steps are optional "Go further" steps after the core steps. They must be optional.
// - `with` lists no-sign-in practices and free helpers that go with a step. They are not steps.
// - Lab minutes come from the lab's front matter `duration`. Other minutes are plain estimates.
// - Display text may change. Ids never change.

export type Level = 50 | 100 | 200 | 300;
export type GroupId = 'microsoft-365' | 'power-platform';
export type NeedRow = 'licence' | 'environment' | 'solution' | 'publisher' | 'connection_reference' | 'environment_variable' | 'credits';
export type Need = 'needed' | 'optional' | 'not-needed';
export type AccessId = 'no-sign-in' | 'copilot-chat' | 'agent-builder' | 'm365-copilot' | 'studio-env' | 'credits' | 'test-env' | 'read-only';
export type StepKind = 'practice' | 'lab' | 'setup' | 'foundation' | 'decision';
export type CompanionKind = 'practice' | 'desk' | 'tool' | 'read' | 'lab';
export type InfraId =
  | 'm365-account' | 'agent-builder' | 'sharepoint-or-onedrive' | 'chat-or-cowork' | 'cowork' | 'onedrive'
  | 'environment' | 'publisher' | 'solution' | 'agent' | 'workflow' | 'connection' | 'connection_reference'
  | 'dev-environment' | 'test-environment' | 'studio-access' | 'passed-safety-replay' | 'log' | 'managed-environment-optional';
export type Icon = 'chat' | 'search' | 'puzzle' | 'gear' | 'bolt' | 'map';
export type Stage = 'use' | 'retrieve' | 'extension' | 'task' | 'autonomous' | 'foundations';

export const STAGE_PRODUCT: Record<Stage, string> = {
  use: 'Copilot Chat',
  retrieve: 'Agent Builder',
  extension: 'Copilot Cowork',
  task: 'Copilot Studio',
  autonomous: 'Copilot Studio',
  foundations: 'Power Platform',
};

export interface Companion {
  page: string;
  title: string;
  kind: CompanionKind;
  minutes: number;
}

export interface Step {
  id: string;
  title: string;
  kind: StepKind;
  level: Level;
  /** A built page that is not a lab, such as '/try-one/'. */
  page?: string;
  /** A lab slug under /labs/<slug>/. */
  lab?: string;
  /** Not built yet: what the learner will have at the end of this step. */
  soon?: string;
  /** Plain estimate. A lab's own duration wins. */
  minutes: number;
  /** What you need before this step, from the draft. */
  infra?: InfraId[];
  optional?: boolean;
  /** A "Go further" step after the path's core steps. Always optional too. */
  further?: boolean;
  release: 'must' | 'should' | 'could';
  status: 'existing' | 'rewrite' | 'new';
  with?: Companion[];
}

export interface Journey {
  id: string;
  group: GroupId;
  icon: Icon;
  /** Where the path sits on the journey map: retrieve, then task, then autonomous. */
  stage: Stage;
  title: string;
  /** Two short lines for the card. Together 140 characters or fewer. */
  lines: [string, string];
  who: string;
  /** Shown as "Level 50 to 100". */
  levels: [Level, Level];
  /** The one access chip on the card, from the draft. */
  accessChip: string;
  access: AccessId[];
  needs: Record<NeedRow, Need>;
  steps: Step[];
  /** Another journey to do first, with the reason. */
  before?: { journey: string; why: string };
  /** Where next, and the signal that says it is time. */
  next: { journey: string; signal: string }[];
  /** Ready things to do while a journey has no step yet. */
  meanwhile?: Companion[];
}

/** The stage chip on each card. Retrieve, task and autonomous are the three stations; Cowork is a side path. */
export const STAGES: Record<Stage, string> = {
  use: 'Start here',
  retrieve: 'Stage 1: Retrieve',
  extension: 'Side path: Extend',
  task: 'Stage 2: Task',
  autonomous: 'Stage 3: Autonomous',
  foundations: 'Foundations',
};

export const GROUPS: { id: GroupId; heading: string; line: string }[] = [
  { id: 'microsoft-365', heading: 'In Microsoft Copilot', line: 'Copilot Chat, Agent Builder and Cowork, with your work account. No environment and no solution.' },
  { id: 'power-platform', heading: 'In Copilot Studio', line: 'You build inside an environment and a solution, like a real project.' },
];

// Checked on Microsoft Learn, 13 December 2026.
export const LEARN = {
  chat: 'https://learn.microsoft.com/copilot/plan/microsoft-copilot-requirements#licensing-requirements',
  agentBuilder: 'https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder',
  studio: 'https://learn.microsoft.com/microsoft-copilot-studio/requirements-licensing',
};

/** The access chips. One plain line each, shown on the journey page. */
export const ACCESS: Record<AccessId, { label: string; explain: string; href?: string }> = {
  'no-sign-in': { label: 'No sign-in to start', explain: 'The first step uses made-up data. You need no account for it.' },
  'copilot-chat': { label: 'Copilot Chat', explain: 'A work or school account that can open Copilot Chat. Eligible accounts need no Copilot licence.', href: LEARN.chat },
  'agent-builder': { label: 'Agent Builder', explain: 'Agent Builder in Microsoft 365 Copilot. Your licences decide if you can open it. Ask your IT team.', href: LEARN.agentBuilder },
  'm365-copilot': { label: 'Microsoft 365 Copilot', explain: 'Cowork needs a Microsoft 365 Copilot licence. Your admin must also turn on Cowork and its billing.' },
  'studio-env': { label: 'Copilot Studio environment', explain: 'Copilot Studio in an environment that is not the default one. Your IT team can give you one.', href: LEARN.studio },
  credits: { label: 'Copilot Credits', explain: 'Units your organisation pays for. Building and testing an agent use them.' },
  'test-env': { label: 'A test environment', explain: 'A second environment, so you can test a release before people use it.' },
  'read-only': { label: 'No sign-in to read', explain: 'You can read every step with no account.' },
};

/** The seven "What you need" rows, in the same order on every journey page. */
export const NEED_ROWS: { id: NeedRow; label: string; explain: string }[] = [
  { id: 'licence', label: 'A licence', explain: 'The product access on your work account.' },
  { id: 'environment', label: 'An environment', explain: 'A space in Power Platform where you build. Not the default one.' },
  { id: 'solution', label: 'A solution', explain: 'A box that holds your parts, so they move together.' },
  { id: 'publisher', label: 'A publisher', explain: 'Your name tag on the parts, with a short prefix.' },
  { id: 'connection_reference', label: 'A connection reference', explain: 'A named link to a service, such as your email.' },
  { id: 'environment_variable', label: 'An environment variable', explain: 'A setting that can change in each environment.' },
  { id: 'credits', label: 'Copilot Credits', explain: 'Units your organisation pays for when helpers run.' },
];

/** What a step needs before you start it, in plain words. */
export const INFRA: Record<InfraId, string> = {
  'm365-account': 'a work or school account',
  'agent-builder': 'Agent Builder',
  'sharepoint-or-onedrive': 'a SharePoint site or OneDrive',
  'chat-or-cowork': 'Copilot Chat or Cowork',
  cowork: 'Cowork',
  onedrive: 'OneDrive',
  environment: 'your own environment',
  publisher: 'your publisher',
  solution: 'your solution',
  agent: 'your agent',
  workflow: 'your workflow',
  connection: 'a connection',
  connection_reference: 'a connection reference',
  'dev-environment': 'a dev environment',
  'test-environment': 'a test environment',
  'studio-access': 'Copilot Studio access',
  'passed-safety-replay': 'a passed safety test',
  log: 'a run log',
  'managed-environment-optional': 'a managed environment, if you have one',
};

export const NEED_WORDS: Record<Need, string> = { needed: 'Needed', optional: 'Optional', 'not-needed': 'Not needed' };

const notNeededInPowerPlatform = { environment: 'not-needed', solution: 'not-needed', publisher: 'not-needed', connection_reference: 'not-needed', environment_variable: 'not-needed' } as const;
const allNeeded: Record<NeedRow, Need> = { licence: 'needed', environment: 'needed', solution: 'needed', publisher: 'needed', connection_reference: 'needed', environment_variable: 'needed', credits: 'needed' };

const PROMPT_COACH: Companion = { page: '/prompt-coach/', title: 'Prompt Coach', kind: 'tool', minutes: 5 };
const MATCH_A_POINT: Companion = { page: '/practice/match-a-point/', title: 'Match a point to the notes', kind: 'practice', minutes: 4 };
const APPROVER_CHAIR: Companion = { page: '/practice/approver-chair/', title: "Borrow the approver's chair", kind: 'practice', minutes: 5 };
const SPOT_MADE_UP: Companion = { page: '/practice/spot-the-made-up-answer/', title: 'Spot the made-up answer', kind: 'practice', minutes: 5 };

export const JOURNEYS: Journey[] = [
  {
    id: 'use-copilot',
    group: 'microsoft-365',
    icon: 'chat',
    stage: 'use',
    title: 'Use Copilot every day',
    // Critic fix 5: lead with the first win, not the total time (the path page has the total).
    lines: ['First win in 5 minutes. No sign-in.', 'Sort email and meeting notes with Copilot Chat.'],
    who: 'For anyone at work who reads email and goes to meetings.',
    levels: [50, 100],
    accessChip: 'No sign-in to start',
    access: ['no-sign-in', 'copilot-chat'],
    needs: { licence: 'optional', ...notNeededInPowerPlatform, credits: 'not-needed' },
    steps: [
      { id: 'U0', title: 'Try one email', kind: 'practice', level: 50, page: '/try-one/', minutes: 5, release: 'must', status: 'existing' },
      {
        id: 'U1', title: 'See it - the Monday inbox', kind: 'lab', level: 50, lab: 'level-50-see-it', minutes: 40, release: 'must', status: 'existing',
        with: [
          { page: '/monday/', title: 'Monday Inbox', kind: 'practice', minutes: 3 },
          { page: '/desks/', title: 'Pick your desk', kind: 'desk', minutes: 10 },
        ],
      },
      {
        id: 'U2', title: 'Ask and delegate - the whole inbox', kind: 'lab', level: 100, lab: 'level-100-ask-and-delegate', minutes: 75, release: 'must', status: 'existing',
        with: [
          { page: '/practice/sample-table/', title: 'See a sample table', kind: 'practice', minutes: 3 },
          { page: '/briefing-builder/', title: 'Daily Briefing Builder', kind: 'tool', minutes: 5 },
        ],
      },
      { id: 'U3', title: 'Bonus: Catch up and follow up', kind: 'lab', level: 100, lab: 'level-100-catch-up-and-follow-up', minutes: 45, release: 'must', status: 'existing', with: [MATCH_A_POINT, PROMPT_COACH] },
    ],
    next: [
      { journey: 'retrieval-agent', signal: 'You keep asking Copilot the same questions about the same files.' },
      { journey: 'cowork-skills', signal: 'You keep giving Copilot the same steps, again and again.' },
    ],
  },
  {
    id: 'retrieval-agent',
    group: 'microsoft-365',
    icon: 'search',
    stage: 'retrieve',
    title: 'Build a retrieval agent',
    // Critic fix 7: the cards and the picker say "agent". Front-door tester: the card says what you do not need.
    lines: ['Make an agent that searches the sites or files you pick.', 'Check Agent Builder access first. No environment or solution needed.'],
    who: 'For people who answer the same questions from the same files.',
    levels: [100, 100],
    accessChip: 'Needs Agent Builder',
    access: ['agent-builder'],
    // TO VERIFY: when Agent Builder agents use Copilot Credits. Learn says access and capabilities depend on your licences.
    needs: { licence: 'needed', ...notNeededInPowerPlatform, credits: 'optional' },
    steps: [
      // R0 to R6 are all built (S4 and S4b, #69), so their status is existing, not the draft's new.
      { id: 'R0', title: 'What you need, and what a retrieval agent is', kind: 'setup', level: 100, lab: 'agent-builder-check', minutes: 10, infra: ['m365-account'], release: 'must', status: 'existing', with: [SPOT_MADE_UP] },
      { id: 'R1', title: 'Build a web research agent', kind: 'lab', level: 100, lab: 'agent-builder-web-research', minutes: 30, infra: ['agent-builder'], release: 'must', status: 'existing' },
      { id: 'R2', title: 'Ground it in your files', kind: 'lab', level: 100, lab: 'agent-builder-ground-in-files', minutes: 30, infra: ['agent-builder', 'sharepoint-or-onedrive'], release: 'must', status: 'existing' },
      { id: 'R3', title: 'Write instructions that hold', kind: 'lab', level: 100, lab: 'agent-builder-instructions', minutes: 25, infra: ['agent-builder'], release: 'should', status: 'existing', with: [PROMPT_COACH] },
      { id: 'R4', title: 'Test it and catch made-up answers', kind: 'lab', level: 100, lab: 'agent-builder-test-answers', minutes: 30, infra: ['agent-builder'], release: 'must', status: 'existing', with: [MATCH_A_POINT] },
      { id: 'R5', title: 'Share it safely', kind: 'lab', level: 100, lab: 'agent-builder-share', minutes: 20, infra: ['agent-builder'], release: 'must', status: 'existing' },
      { id: 'R6', title: 'Do I need to move to Copilot Studio?', kind: 'decision', level: 100, lab: 'do-i-need-copilot-studio', minutes: 15, release: 'must', status: 'existing' },
    ],
    next: [{ journey: 'task-agent', signal: 'The agent must do something, such as update a list or ask for approval.' }],
  },
  {
    id: 'cowork-skills',
    group: 'microsoft-365',
    icon: 'puzzle',
    stage: 'extension',
    title: 'Extend Cowork with skills and plugins',
    lines: ['Teach Cowork a job you repeat.', 'Personal skills use OneDrive; plugins are managed separately. No environment or solution needed.'],
    who: 'For people who give Copilot the same steps again and again.',
    levels: [100, 200],
    accessChip: 'Needs Cowork',
    access: ['no-sign-in', 'm365-copilot'],
    needs: { licence: 'needed', ...notNeededInPowerPlatform, credits: 'needed' },
    steps: [
      { id: 'C0', title: 'What you need for Cowork', kind: 'setup', level: 100, lab: 'cowork-check', minutes: 10, infra: ['m365-account'], release: 'must', status: 'existing' },
      {
        id: 'C1', title: 'Learn, create and use skills', kind: 'lab', level: 100, lab: 'level-100-learn-create-use-skills', minutes: 45, infra: ['chat-or-cowork'], release: 'must', status: 'existing',
        with: [
          { page: '/skill-worth/', title: 'Skill Worth Calculator', kind: 'tool', minutes: 5 },
          { page: '/skill-starter/', title: 'Skill Starter', kind: 'tool', minutes: 10 },
        ],
      },
      { id: 'C3', title: 'Add a plugin, make a skill, share it', kind: 'lab', level: 200, lab: 'cowork-plugins-share', minutes: 35, infra: ['cowork', 'onedrive'], release: 'must', status: 'existing' },
      { id: 'C2', title: 'Give Cowork standing rules with a project', kind: 'lab', level: 200, lab: 'cowork-projects', minutes: 35, infra: ['cowork', 'onedrive'], release: 'should', status: 'existing', optional: true },
      { id: 'C4', title: 'Approvals, schedules and how to stop them', kind: 'lab', level: 200, lab: 'cowork-safe-delegation', minutes: 25, infra: ['cowork'], release: 'should', status: 'existing', optional: true },
    ],
    next: [{ journey: 'task-agent', signal: 'The job must run for other people, or be moved between environments.' }],
  },
  {
    id: 'task-agent',
    group: 'power-platform',
    icon: 'gear',
    stage: 'task',
    title: 'Build a task agent',
    lines: ['Build an agent that does work for people - a tool, a workflow and a human approval.', 'You learn the Power Platform basics on the way.'],
    who: 'For makers who want an agent that does a task, not just answers.',
    levels: [200, 200],
    accessChip: 'Needs Copilot Studio and credits',
    access: ['studio-env', 'credits'],
    needs: allNeeded,
    steps: [
      { id: 'T0', title: 'Setup mission - account, environment and access checks', kind: 'setup', level: 200, lab: 'studio-setup-mission', minutes: 25, infra: ['m365-account'], release: 'must', status: 'existing' },
      { id: 'F2', title: 'Make your own publisher and prefix', kind: 'foundation', level: 200, lab: 'foundations-publisher', minutes: 15, infra: ['environment'], release: 'must', status: 'existing' },
      { id: 'F3', title: 'Create a solution and make it your preferred one', kind: 'foundation', level: 200, lab: 'foundations-solution', minutes: 15, infra: ['environment', 'publisher'], release: 'must', status: 'existing' },
      { id: 'T1', title: 'Choose a harness and create the agent in your solution', kind: 'lab', level: 200, lab: 'studio-create-agent', minutes: 25, infra: ['environment', 'solution'], release: 'must', status: 'existing' },
      { id: 'T2', title: 'Give it knowledge and instructions', kind: 'lab', level: 200, lab: 'studio-knowledge-instructions', minutes: 20, infra: ['solution', 'agent'], release: 'must', status: 'existing' },
      { id: 'T3', title: 'Add a workflow it can call', kind: 'lab', level: 200, lab: 'studio-workflow-tool', minutes: 40, infra: ['solution', 'agent'], release: 'must', status: 'existing' },
      { id: 'F4', title: 'Connections and connection references', kind: 'foundation', level: 200, lab: 'foundations-connection-references', minutes: 20, infra: ['solution', 'workflow'], release: 'must', status: 'existing' },
      { id: 'F5', title: 'Environment variables', kind: 'foundation', level: 200, lab: 'foundations-environment-variables', minutes: 25, infra: ['solution', 'workflow'], release: 'must', status: 'existing' },
      { id: 'T4', title: 'Ask a person before big requests', kind: 'lab', level: 200, lab: 'studio-human-approval', minutes: 25, infra: ['solution', 'workflow'], release: 'must', status: 'existing', with: [APPROVER_CHAIR] },
      { id: 'F10', title: 'Test it and see where credits go', kind: 'foundation', level: 200, lab: 'foundations-credits', minutes: 30, infra: ['solution', 'agent', 'workflow'], release: 'must', status: 'existing' },
      { id: 'F9', title: 'Publish, share and secure it', kind: 'foundation', level: 200, lab: 'foundations-publish-share-secure', minutes: 20, infra: ['solution', 'agent'], release: 'must', status: 'existing' },
      { id: 'F8', title: 'Why a connector can be blocked', kind: 'foundation', level: 200, lab: 'foundations-data-policies', minutes: 20, infra: ['environment'], release: 'should', status: 'existing' },
      // Go further (parity row 23): optional, so they never block "journey done". Built, so their status is existing.
      { id: 'T5', title: 'Give your agent a skill', kind: 'lab', level: 200, lab: 'studio-agent-skill', minutes: 25, infra: ['solution'], optional: true, further: true, release: 'should', status: 'existing' },
      { id: 'T6', title: 'Connect more: MCP tools, connected agents and the Microsoft Copilot harness', kind: 'decision', level: 200, lab: 'studio-connect-more', minutes: 20, infra: ['solution', 'agent'], optional: true, further: true, release: 'should', status: 'existing' },
    ],
    next: [{ journey: 'autonomous-agent', signal: 'The work should start with no one asking, and you can name who approves.' }],
    // Not a step. The Level 200 lab builds a helper with an approval in one long page; the task path builds it step by step (#76).
    meanwhile: [{ page: '/labs/level-200-build-a-helper/', title: 'Build the Bright Bikes helper yourself', kind: 'lab', minutes: 120 }],
  },
  {
    id: 'autonomous-agent',
    group: 'power-platform',
    icon: 'bolt',
    stage: 'autonomous',
    title: 'Make an agent autonomous',
    lines: ['Let an agent start when an email arrives.', 'With approvals, guardrails, monitoring, a safe release and a stop switch.'],
    // Critic fix 9: the intro does not ask for the task path first, so either way in works.
    who: 'No Request Desk Helper? You do not need one here. Start with the setup mission for Bright Bikes.',
    levels: [200, 300],
    accessChip: 'Needs Copilot Studio, credits and a test environment',
    access: ['studio-env', 'credits', 'test-env'],
    needs: allNeeded,
    before: { journey: 'task-agent', why: 'An autonomous agent is a task agent that starts by itself.' },
    steps: [
      { id: 'A0', title: 'Setup mission: dev and test, and import the starter', kind: 'setup', level: 200, lab: 'autonomous-setup-import', minutes: 38, infra: ['dev-environment', 'test-environment', 'studio-access'], release: 'must', status: 'existing' },
      { id: 'A0b', title: 'Build the Bright Bikes helper yourself', kind: 'lab', level: 200, lab: 'level-200-build-a-helper', minutes: 105, optional: true, infra: ['solution', 'connection'], release: 'must', status: 'existing', with: [APPROVER_CHAIR] },
      { id: 'A2', title: 'Approvals, guardrails and the hostile email', kind: 'lab', level: 300, lab: 'autonomous-guardrails', minutes: 35, infra: ['solution', 'agent', 'workflow'], release: 'must', status: 'existing' },
      { id: 'A1', title: 'Let new mail start it', kind: 'lab', level: 300, lab: 'autonomous-trigger', minutes: 35, infra: ['solution', 'agent', 'workflow', 'connection_reference', 'passed-safety-replay'], release: 'must', status: 'existing' },
      { id: 'A3', title: 'Monitor and measure it before you scale', kind: 'lab', level: 300, lab: 'level-300-measure-and-scale', minutes: 145, infra: ['solution', 'log'], release: 'must', status: 'existing', with: [{ page: '/practice/broken-total/', title: 'A dashboard with a broken total', kind: 'practice', minutes: 4 }] },
      { id: 'F6', title: 'Managed or unmanaged: ship it to test', kind: 'foundation', level: 300, lab: 'foundations-managed-unmanaged', minutes: 40, infra: ['dev-environment', 'test-environment', 'solution'], release: 'must', status: 'existing' },
      { id: 'F11', title: 'Pipelines, service principals and a release gate', kind: 'foundation', level: 300, lab: 'foundations-pipelines', minutes: 45, infra: ['managed-environment-optional'], release: 'should', status: 'existing' },
      { id: 'A4', title: 'Stop it, roll it back and cap the cost', kind: 'lab', level: 300, lab: 'autonomous-stop-and-rollback', minutes: 25, infra: ['solution', 'agent', 'workflow'], release: 'must', status: 'existing' },
      { id: 'F12', title: 'The solution health check', kind: 'foundation', level: 300, lab: 'foundations-solution-health', minutes: 15, release: 'must', status: 'existing' },
    ],
    next: [{ journey: 'architect-tour', signal: 'You must explain, approve or govern what others build.' }],
  },
  {
    id: 'architect-tour',
    group: 'power-platform',
    icon: 'map',
    stage: 'foundations',
    title: "Architect's tour: the Power Platform world",
    lines: ['Environments, solutions, publishers, connection references, environment variables and safe releases.', "Explained from the architect's chair."],
    who: 'For IT teams, architects and anyone who approves what others build.',
    levels: [100, 300],
    accessChip: 'No sign-in to read',
    access: ['read-only'],
    needs: { licence: 'optional', environment: 'optional', solution: 'optional', publisher: 'optional', connection_reference: 'optional', environment_variable: 'optional', credits: 'not-needed' },
    steps: [
      // F0, F1 and F7 are built (S3, #75), so their status is existing. The Solution Explorer is their no-sign-in practice.
      { id: 'F0', title: 'The Power Platform world in one picture', kind: 'foundation', level: 100, lab: 'foundations-map', minutes: 15, release: 'must', status: 'existing', with: [{ page: '/solution-explorer/', title: 'Solution Explorer', kind: 'practice', minutes: 10 }] },
      { id: 'F1', title: 'Environments: where to build, and why not Default', kind: 'foundation', level: 100, lab: 'foundations-environments', minutes: 8, release: 'must', status: 'existing' },
      { id: 'F2', title: 'Make your own publisher and prefix', kind: 'foundation', level: 200, lab: 'foundations-publisher', minutes: 15, release: 'must', status: 'existing' },
      { id: 'F3', title: 'Create a solution and make it your preferred one', kind: 'foundation', level: 200, lab: 'foundations-solution', minutes: 15, release: 'must', status: 'existing' },
      { id: 'F4', title: 'Connections and connection references', kind: 'foundation', level: 200, lab: 'foundations-connection-references', minutes: 20, release: 'must', status: 'existing' },
      { id: 'F5', title: 'Environment variables', kind: 'foundation', level: 200, lab: 'foundations-environment-variables', minutes: 25, release: 'must', status: 'existing' },
      { id: 'F6', title: 'Managed or unmanaged: ship it to test', kind: 'foundation', level: 300, lab: 'foundations-managed-unmanaged', minutes: 40, release: 'must', status: 'existing' },
      { id: 'F7', title: 'Export and import: dev to test in plain words', kind: 'foundation', level: 200, lab: 'foundations-export-import', minutes: 8, release: 'must', status: 'existing' },
      { id: 'F8', title: 'Why a connector can be blocked', kind: 'foundation', level: 200, lab: 'foundations-data-policies', minutes: 20, release: 'should', status: 'existing' },
      { id: 'F9', title: 'Publish, share and secure it', kind: 'foundation', level: 200, lab: 'foundations-publish-share-secure', minutes: 20, release: 'must', status: 'existing' },
      { id: 'F10', title: 'Test it and see where credits go', kind: 'foundation', level: 200, lab: 'foundations-credits', minutes: 30, release: 'must', status: 'existing' },
      { id: 'F11', title: 'Pipelines, service principals and a release gate', kind: 'foundation', level: 300, lab: 'foundations-pipelines', minutes: 45, release: 'should', status: 'existing' },
      { id: 'F12', title: 'The solution health check', kind: 'foundation', level: 300, lab: 'foundations-solution-health', minutes: 15, release: 'must', status: 'existing' },
    ],
    next: [],
    meanwhile: [
      { page: '/safety/', title: 'Safety rails', kind: 'read', minutes: 5 },
      { page: '/glossary/', title: 'Glossary', kind: 'read', minutes: 5 },
    ],
  },
];
