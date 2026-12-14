// Made-up solutions for the tenant-free Solution Explorer (/solution-explorer/).
// Fictional names only. Addresses end in example.com. Nothing here is a real tenant, room or key.
import { GATE_CHECKS } from '../lib/solution-explorer.mjs';

// Naming follows the owner's convention: plain display names ("Request Desk - Log Request");
// schema names carry the prefix and an app segment ("rqd_RequestDesk_SpendingLimit").

const requestDesk = {
  id: 'request-desk',
  page: '/solution-explorer/',
  variantOf: null,
  scenario: {
    who: 'The request desk team handles staff requests for small purchases.',
    today: 'Requests come in by chat. Someone checks the limit by hand, then chases an approver.',
    build: 'A helper that logs each request, checks the limit and asks a person first.',
  },
  solution: { display: 'Request Desk Helper', name: 'RequestDeskHelper', version: '1.0.0.3' },
  publisher: { display: 'Request Desk Team', name: 'requestdeskteam', prefix: 'rqd', choiceValuePrefix: 51472 },
  file: 'RequestDeskHelper_1_0_0_3_managed.zip',
  parts: [
    { kind: 'Agent', display: 'Request Desk - Helper', schema: 'rqd_RequestDesk_Helper', what: 'Answers the person and decides what to do.' },
    { kind: 'Workflow', display: 'Request Desk - Log Request', schema: null, what: 'Writes one row per request to the log.' },
    { kind: 'Workflow', display: 'Request Desk - Ask Approver', schema: null, what: 'Asks a person before a big request.' },
  ],
  references: [
    { display: 'Request Desk - Excel - Request Log', schema: 'rqd_RequestDesk_Excel_RequestLog', connector: 'Excel Online (Business)', usedBy: 'Request Desk - Log Request' },
    { display: 'Request Desk - Approvals - Ask Approver', schema: 'rqd_RequestDesk_Approvals_AskApprover', connector: 'Approvals', usedBy: 'Request Desk - Ask Approver' },
  ],
  variables: [
    { display: 'Request Desk - Spending Limit', schema: 'rqd_RequestDesk_SpendingLimit', type: 'Decimal number', default: '500', means: 'Requests above this need a person.' },
    { display: 'Request Desk - Log File Location', schema: 'rqd_RequestDesk_LogFileLocation', type: 'Text', default: null, means: 'Which request log to write to.' },
    { display: 'Request Desk - Approver Address', schema: 'rqd_RequestDesk_ApproverAddress', type: 'Text', default: null, means: 'Who gets asked to approve.' },
  ],
  environments: [
    {
      id: 'dev', name: 'Request Desk - Dev', type: 'Sandbox', state: 'Unmanaged', editable: true,
      why: 'You build here. Small test numbers. Your own address.',
      keys: ['Your own account (dev)'], personalKey: 'Your own account (dev)',
      bound: { rqd_RequestDesk_Excel_RequestLog: 'Your own account (dev)', rqd_RequestDesk_Approvals_AskApprover: 'Your own account (dev)' },
      values: { rqd_RequestDesk_SpendingLimit: '50', rqd_RequestDesk_LogFileLocation: 'Request log - dev copy', rqd_RequestDesk_ApproverAddress: 'you@example.com' },
    },
    {
      id: 'test', name: 'Request Desk - Test', type: 'Sandbox', state: 'Managed', editable: false,
      why: 'You prove it works somewhere you did not build it.',
      keys: ['Request desk test account', 'Your own account (test)'], personalKey: 'Your own account (test)',
      bound: { rqd_RequestDesk_Excel_RequestLog: 'Request desk test account', rqd_RequestDesk_Approvals_AskApprover: 'Request desk test account' },
      values: { rqd_RequestDesk_SpendingLimit: null, rqd_RequestDesk_LogFileLocation: 'Request log - test copy', rqd_RequestDesk_ApproverAddress: 'you@example.com' },
    },
    {
      id: 'prod', name: 'Request Desk - Production', type: 'Production', state: 'Managed', editable: false,
      why: 'Real people use it. Nobody edits here.',
      keys: ['Request desk service account'], personalKey: null,
      bound: { rqd_RequestDesk_Excel_RequestLog: 'Request desk service account', rqd_RequestDesk_Approvals_AskApprover: 'Request desk service account' },
      values: { rqd_RequestDesk_SpendingLimit: '1000', rqd_RequestDesk_LogFileLocation: 'Request log', rqd_RequestDesk_ApproverAddress: 'request-approvers@example.com' },
    },
  ],
  // One component's layers in test, top first. Top wins.
  layers: {
    component: 'Request Desk - Helper (the agent)',
    stack: [
      { kind: 'Unmanaged', name: 'Active layer', note: 'Someone changed the agent straight in test.', says: 'Approve anything under 800.' },
      { kind: 'Managed', name: 'Base: Request Desk Helper 1.0.0.3, your managed solution', note: 'Brought in by the import.', says: 'Ask a person above the spending limit.' },
    ],
  },
  // The same three parts under the default publisher, for the prefix lesson (F2).
  defaultPublisherNames: ['cr8a1_requestDeskHelper', 'cr8a1_SpendingLimit', 'cr8a1_sharedexcelonlinebusiness_5f1a2'],
};

const brightBikes = {
  id: 'bright-bikes',
  page: '/solution-explorer/bright-bikes/',
  variantOf: 'request-desk',
  scenario: {
    who: 'Bright Bikes is a small, made-up bike shop.',
    today: 'One person sorts every practice email by hand and writes each reply.',
    build: 'A helper that sorts new mail and drafts replies. A person checks every draft.',
  },
  solution: { display: 'Bright Bikes Inbox Triage', name: 'BrightBikesInboxTriage', version: '1.0.0.1' },
  publisher: { display: 'Bright Bikes', name: 'brightbikes', prefix: 'bb', choiceValuePrefix: 38214 },
  file: 'BrightBikesInboxTriage_1_0_0_1_managed.zip',
  parts: [
    { kind: 'Agent', display: 'Bright Bikes - Triage Helper', schema: 'bb_BrightBikes_TriageHelper', what: 'Sorts each email and drafts a reply.' },
    { kind: 'Workflow', display: 'Bright Bikes - Sort New Mail', schema: null, what: 'Starts the helper when a practice email arrives.' },
    { kind: 'Workflow', display: 'Bright Bikes - Log Triage', schema: null, what: 'Writes one row per email to the triage log.' },
  ],
  references: [
    { display: 'Bright Bikes - Outlook - Practice Mail', schema: 'bb_BrightBikes_Outlook_PracticeMail', connector: 'Office 365 Outlook', usedBy: 'Bright Bikes - Sort New Mail' },
    { display: 'Bright Bikes - Excel - Triage Log', schema: 'bb_BrightBikes_Excel_TriageLog', connector: 'Excel Online (Business)', usedBy: 'Bright Bikes - Log Triage' },
  ],
  variables: [
    { display: 'Bright Bikes - Subject Tag', schema: 'bb_BrightBikes_SubjectTag', type: 'Text', default: '[Bright Bikes]', means: 'Only mail with this tag is read.' },
    { display: 'Bright Bikes - Triage Log Location', schema: 'bb_BrightBikes_TriageLogLocation', type: 'Text', default: null, means: 'Which triage log to write to.' },
    { display: 'Bright Bikes - Draft Only', schema: 'bb_BrightBikes_DraftOnly', type: 'Two options', default: 'Yes', means: 'Yes means drafts only. Nothing is sent.', mustBe: 'Yes', mustBeWhy: 'Then the helper would send mail with no check. Keep it Yes: drafts only.' },
  ],
  environments: [
    {
      id: 'dev', name: 'Bright Bikes - Dev', type: 'Sandbox', state: 'Unmanaged', editable: true,
      why: 'You build here, with practice mail only.',
      keys: ['Your own account (dev)'], personalKey: 'Your own account (dev)',
      bound: { bb_BrightBikes_Outlook_PracticeMail: 'Your own account (dev)', bb_BrightBikes_Excel_TriageLog: 'Your own account (dev)' },
      values: { bb_BrightBikes_SubjectTag: '[Bright Bikes] BB-TEST', bb_BrightBikes_TriageLogLocation: 'Triage log - dev copy', bb_BrightBikes_DraftOnly: 'Yes' },
    },
    {
      id: 'test', name: 'Bright Bikes - Test', type: 'Sandbox', state: 'Managed', editable: false,
      why: 'You prove it works somewhere you did not build it.',
      keys: ['Bright Bikes test account', 'Your own account (test)'], personalKey: 'Your own account (test)',
      bound: { bb_BrightBikes_Outlook_PracticeMail: 'Bright Bikes test account', bb_BrightBikes_Excel_TriageLog: 'Bright Bikes test account' },
      values: { bb_BrightBikes_SubjectTag: null, bb_BrightBikes_TriageLogLocation: 'Triage log - test copy', bb_BrightBikes_DraftOnly: null },
    },
    {
      id: 'prod', name: 'Bright Bikes - Production', type: 'Production', state: 'Managed', editable: false,
      why: 'The real shop runs here. Nobody edits here.',
      keys: ['Bright Bikes service account'], personalKey: null,
      bound: { bb_BrightBikes_Outlook_PracticeMail: 'Bright Bikes service account', bb_BrightBikes_Excel_TriageLog: 'Bright Bikes service account' },
      values: { bb_BrightBikes_SubjectTag: null, bb_BrightBikes_TriageLogLocation: 'Triage log', bb_BrightBikes_DraftOnly: 'Yes' },
    },
  ],
  layers: {
    component: 'Bright Bikes - Triage Helper (the agent)',
    stack: [
      { kind: 'Unmanaged', name: 'Active layer', note: 'Someone changed the agent straight in test.', says: 'Send replies without a check.' },
      { kind: 'Managed', name: 'Base: Bright Bikes Inbox Triage 1.0.0.1, your managed solution', note: 'Brought in by the import.', says: 'Draft only. A person checks every reply.' },
    ],
  },
  defaultPublisherNames: ['cr8a1_triageHelper', 'cr8a1_SubjectTag', 'cr8a1_sharedoffice365_77c2e'],
};

export const SAMPLES = [requestDesk, brightBikes];
export const sampleById = (id) => SAMPLES.find((s) => s.id === id);

/** What travels inside the box, and what stays in each room. */
export const TRAVELS = [
  { thing: 'The agent and its workflows', why: 'They are the helper.' },
  { thing: 'Connection references', why: 'Labels that say which key to use. Not the key.' },
  { thing: 'Environment variable definitions', why: 'The sticky notes, and any default value.' },
];
export const STAYS = [
  { thing: 'Connections (the keys)', why: 'A key is a saved sign-in. It never travels.' },
  { thing: 'Current values, by good practice', why: 'Each room writes its own number on the note.' },
  { thing: 'Files, mail and business rows', why: 'A solution moves parts, not your data.' },
];

/**
 * The gate practice: one made-up export of the Request Desk Helper, version 1.0.0.3.
 * Three checks fail on purpose (8, 9 and 11). Every other field is set so its check passes.
 */
export const SAMPLE_EXPORT = {
  file: 'RequestDeskHelper_1_0_0_3_managed.zip',
  solution: { display: 'Request Desk Helper', name: 'RequestDeskHelper', version: '1.0.0.3', lastVersionInTest: '1.0.0.2', managed: true },
  publisher: { display: 'Request Desk Team', name: 'requestdeskteam', prefix: 'rqd' },
  owners: { helper: 'Request desk lead', environment: 'Platform team', connections: 'Request desk lead' },
  components: [
    { kind: 'Agent', display: 'Request Desk - Helper', schema: 'rqd_RequestDesk_Helper' },
    { kind: 'Workflow', display: 'Request Desk - Log Request', schema: 'Request Desk - Log Request' },
    { kind: 'Workflow', display: 'Request Desk - Ask Approver', schema: 'Request Desk - Ask Approver' },
    { kind: 'Connection reference', display: 'Request Desk - Excel - Request Log', schema: 'rqd_RequestDesk_Excel_RequestLog' },
    { kind: 'Connection reference', display: 'Request Desk - Approvals - Ask Approver', schema: 'rqd_RequestDesk_Approvals_AskApprover' },
    { kind: 'Environment variable', display: 'Request Desk - Spending Limit', schema: 'rqd_RequestDesk_SpendingLimit' },
    { kind: 'Environment variable', display: 'Request Desk - Log File Location', schema: 'rqd_RequestDesk_LogFileLocation' },
    { kind: 'Environment variable', display: 'Request Desk - Approver Address', schema: 'rqd_RequestDesk_ApproverAddress' },
  ],
  requiredObjectsAdded: true,
  missingDependencies: [],
  connectedAgents: false,
  dependencies: [
    { name: 'Request Desk - Helper', inSolution: true },
    { name: 'Request Desk - Log Request', inSolution: true },
    { name: 'Request Desk - Ask Approver', inSolution: true },
  ],
  // Failed check 8: the designer reused a default-named reference from another solution.
  steps: [
    { workflow: 'Request Desk - Log Request', step: 'Add a row to the request log', connector: 'Excel Online (Business)', reference: 'cr8a1_sharedexcelonlinebusiness_5f1a2' },
    { workflow: 'Request Desk - Ask Approver', step: 'Ask the approver', connector: 'Approvals', reference: 'rqd_RequestDesk_Approvals_AskApprover' },
  ],
  // Failed check 9: dev's current value for the spending limit rides along.
  carried: { connectionIds: [], currentValues: ['rqd_RequestDesk_SpendingLimit (50)'], secrets: [] },
  settings: [
    { setting: 'spending limit', variable: 'rqd_RequestDesk_SpendingLimit' },
    { setting: 'log location', variable: 'rqd_RequestDesk_LogFileLocation' },
    { setting: 'approver address', variable: 'rqd_RequestDesk_ApproverAddress' },
  ],
  secretInText: false,
  // Failed check 11: an address typed straight into a workflow step.
  hardCoded: [{ where: 'Request Desk - Ask Approver', value: 'approver@example.com' }],
  personApproves: true,
  dataPolicy: { oneGroupInEveryTarget: true, http: false, customConnector: false },
  signIn: 'microsoft',
  sharing: { securityGroup: true, editorsNamed: true, testedAsUser: true },
  checker: { ran: true, findings: 0 },
  release: { managedInTargets: true, sameArtifact: true, lastGoodKept: true },
  postImportChecklist: true,
  credits: { allocated: true, agentLimit: true, reader: 'Request desk lead' },
  stop: { switchTested: true, runbook: true },
};

/** The fix choices for the three failed checks. One is right; the right one changes the export. */
export const GATE_FIXES = {
  8: {
    ask: 'The Excel step uses a reference from another solution. What do you do?',
    options: [
      { text: 'Point the step at Request Desk - Excel - Request Log. Remove the unused reference.', right: true, why: 'Now the step uses your own named label. Test can bind its own key to it.', patch: (x) => ({ ...x, steps: x.steps.map((s) => (s.connector === 'Excel Online (Business)' ? { ...s, reference: 'rqd_RequestDesk_Excel_RequestLog' } : s)) }) },
      { text: 'Add the other reference to this solution too.', right: false, why: 'It still has a random name and another owner. Two labels for one key confuse the next import.' },
      { text: 'Bind the step straight to your own key.', right: false, why: 'Then nothing in the box says which key to use. Test cannot plug in its own key.' },
    ],
  },
  9: {
    ask: 'The export carries dev\'s spending limit of 50. What do you do?',
    options: [
      { text: 'Keep it. Test can change it later.', right: false, why: 'Until someone does, test quietly uses 50. A current value beats the default.' },
      { text: 'Remove the dev current value from the solution. Export again.', right: true, why: 'The definition and its default still travel. Test sets its own value, or uses the default.', patch: (x) => ({ ...x, carried: { ...x.carried, currentValues: [] } }) },
      { text: 'Delete the default value as well.', right: false, why: 'Not for this check. Ship a default only if every room should use it. The dev current value is what must stay home.' },
    ],
  },
  11: {
    ask: 'An approver address is typed into the Ask Approver workflow. What do you do?',
    options: [
      { text: 'Type the production address there instead.', right: false, why: 'Then test asks production people. Each room needs its own value.' },
      { text: 'Move the address into the agent\'s instructions.', right: false, why: 'It is still typed in. It just hides in another place.' },
      { text: 'Read it from Request Desk - Approver Address.', right: true, why: 'Now each room writes its own address on the note. The workflow never changes.', patch: (x) => ({ ...x, hardCoded: [] }) },
    ],
  },
};

/** How real teams ship it: the owner's release practice, made general and fictional. */
export const SHIP_STEPS = [
  { title: 'Build in dev', text: 'Build inside your own solution, unmanaged, in a dev room.' },
  { title: 'Run the gate', text: 'Checks run on the export. Same file, same answer. No AI decides.' },
  { title: 'A person approves', text: 'A named person says yes. No answer, or a time-out, means no release.' },
  { title: 'The pipeline imports to test', text: 'By default it runs as the maker who asks. With delegated deployment, which is opt-in, it runs as a service principal. Then makers need no import rights in test. We recommend that setup.' },
  { title: 'The same file goes on', text: 'After test, the same tested file goes to production. Nobody edits it there.' },
];

/** Every learner-facing sentence in this file and the gate rules, for the readability audit. */
export const EXPLORER_TEXT = [
  ...SAMPLES.flatMap((s) => [s.scenario.who, s.scenario.today, s.scenario.build, ...s.parts.map((p) => p.what), ...s.variables.map((v) => v.means), ...s.variables.map((v) => v.mustBeWhy).filter(Boolean), ...s.environments.map((e) => e.why), ...s.layers.stack.map((l) => l.note)]),
  ...[...TRAVELS, ...STAYS].map((t) => `${t.thing}. ${t.why}`),
  ...Object.values(GATE_FIXES).flatMap((f) => [f.ask, ...f.options.flatMap((o) => [o.text, o.why])]),
  ...SHIP_STEPS.map((st) => `${st.title}. ${st.text}`),
  ...GATE_CHECKS.flatMap((c) => [`${c.title}.`, c.fix]),
].join('\n');
