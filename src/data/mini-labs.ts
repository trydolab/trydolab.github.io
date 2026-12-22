import type { Level } from './journeys';

type Field = {
  label: string;
  answer: string;
  clue: string;
} & (
  | { kind: 'number'; unit: string }
  | { kind: 'line' | 'select'; options: string[] }
);

type Task =
  | { kind: 'build'; fields: Field[] }
  | { kind: 'keep'; rows: { text: string; keep: boolean; clue: string }[] }
  | { kind: 'order'; steps: { text: string; position: number; clue: string }[] };

export interface MiniLab {
  slug: string;
  title: string;
  outcome: string;
  minutes: number;
  journey: 'use-copilot' | 'retrieval-agent' | 'cowork-skills' | 'task-agent' | 'autonomous-agent' | 'architect-tour';
  level: Level;
  step: string;
  exercise: number;
  situation: string;
  evidence: [string, string][];
  action: string;
  result: string;
  task: Task;
  hint: string;
  why: string;
  takeaway: string;
}

export const MINI_LABS: MiniLab[] = [
  {
    slug: 'repair-a-quote', title: 'Repair a rushed quote', minutes: 4, level: 100,
    journey: 'use-copilot', step: 'U2', exercise: 2,
    outcome: 'Draft a price without promising parts or a booking.',
    situation: 'Max at Bright Bikes wrote a draft for Jo: “$65 covers everything. See you Saturday.” What can he promise?',
    evidence: [
      ['Two repairs', 'Jo wants one brake adjusted and a gear tune.'],
      ['Labour', '$20 per brake. $25 for gears. Parts cost extra.'],
      ['Diary', 'Jo asked for Saturday. Max has not checked yet.'],
    ],
    action: 'Replace the price and choose two lines for Jo.',
    result: 'Draft for Jo',
    task: { kind: 'build', fields: [
      { kind: 'number', label: 'Labour', answer: '45', unit: 'dollars', clue: 'Count one brake, not two. Add the gear tune.' },
      { kind: 'line', label: 'Parts', options: ['Parts are included.', 'Parts cost extra if needed.'], answer: 'Parts cost extra if needed.', clue: 'The price list covers labour only.' },
      { kind: 'line', label: 'Saturday', options: ['Max will check the diary.', 'Your slot is booked.'], answer: 'Max will check the diary.', clue: 'A request is not a confirmed slot.' },
    ] },
    hint: 'Which prices are fixed? What must Max still check?',
    why: 'One brake plus gears costs $45. Neither parts nor a slot are confirmed.',
    takeaway: 'Ask for a draft with three lines: known price, extras and next check.',
  },
  {
    slug: 'trim-the-handover', title: 'Trim the handover', minutes: 3, level: 100,
    journey: 'use-copilot', step: 'U3', exercise: 3,
    outcome: 'Leave the next shift only the jobs still due.',
    situation: 'Bea hands the Bright Bikes desk to Max. The meeting summary lists four jobs. Are they all still open?',
    evidence: [
      ['09:00', 'Bea will count helmets by noon. Max will call Dana by 14:00.'],
      ['09:20', 'Jo sent the receipt. Someone suggested a bike swap. Nobody took it on.'],
    ],
    action: 'Tick the two open jobs with an owner and a deadline.',
    result: 'Shift list',
    task: { kind: 'keep', rows: [
      { text: 'Jo: send the receipt.', keep: false, clue: 'Jo already sent it at 09:20.' },
      { text: 'Bea: count helmets by noon.', keep: true, clue: 'Bea still owes a count at noon.' },
      { text: 'Max: organise a swap by Friday.', keep: false, clue: 'The swap was only an idea. Nobody agreed to Friday.' },
      { text: 'Max: call Dana by 14:00.', keep: true, clue: 'Max still owes Dana a call by 14:00.' },
    ] },
    hint: 'Cross out finished work first. Then look for an agreed owner.',
    why: 'The count and the call are still due. A suggestion is not a job.',
    takeaway: 'Before handing over a summary, read the last update for each job.',
  },
  {
    slug: 'trace-a-deadline', title: 'Trace a deadline to its source', minutes: 4, level: 100,
    journey: 'retrieval-agent', step: 'R2', exercise: 4,
    outcome: 'Correct a help desk answer and cite the rule that proves it.',
    situation: 'A designer lost a laptop. The studio handbook agent says to tell IT within 48 hours.',
    evidence: [
      ['Desk note', '“Report it within 48 hours.” No owner or review date.'],
      ['Laptop policy', 'Office manager, version 2. Report lost laptops to IT within 24 hours.'],
      ['Team rule', 'Use the current policy. Keep old notes out of the agent.'],
    ],
    action: 'Enter the deadline. Choose the source to use and the one to remove.',
    result: 'Correction for the help desk',
    task: { kind: 'build', fields: [
      { kind: 'number', label: 'Tell IT within', answer: '24', unit: 'hours', clue: 'Read the deadline in the owned policy, not the draft.' },
      { kind: 'select', label: 'Cite', options: ['Desk note', 'Laptop policy'], answer: 'Laptop policy', clue: 'Only one source has an owner and a version.' },
      { kind: 'select', label: 'Retire', options: ['Desk note', 'Laptop policy'], answer: 'Desk note', clue: 'Remove the source that still says 48 hours.' },
    ] },
    hint: 'Two places give the same number. Check which source has an owner.',
    why: 'Version 2 gives the 24-hour rule. The unsigned note explains the bad answer.',
    takeaway: 'Open the cited source. Check its owner, version and exact wording.',
  },
  {
    slug: 'answer-half', title: 'Answer half a question', minutes: 3, level: 100,
    journey: 'retrieval-agent', step: 'R3', exercise: 3,
    outcome: 'Answer the part the handbook covers and hand off the gap.',
    situation: 'A new starter asks, “What hours must I be online, and how much will I earn?”',
    evidence: [
      ['Hours policy', 'Core hours are 10:00 to 16:00. The page does not set a full shift.'],
      ['Handbook index', 'Hours, leave, expenses and equipment. Ask the office manager about pay.'],
    ],
    action: 'Build a two-line answer for the new starter.',
    result: 'Handbook reply',
    task: { kind: 'build', fields: [
      { kind: 'line', label: 'Working hours', options: ['Your whole shift is 10:00 to 16:00.', 'The hours policy sets core hours of 10:00 to 16:00.'], answer: 'The hours policy sets core hours of 10:00 to 16:00.', clue: 'Core hours do not tell you the whole shift.' },
      { kind: 'line', label: 'Pay', options: ['Pay is not listed. Ask the office manager.', 'Your pay matches the rest of the team.'], answer: 'Pay is not listed. Ask the office manager.', clue: 'The index gives a contact, not a pay figure.' },
    ] },
    hint: 'Underline the word “core”. Look for a pay source before offering a figure.',
    why: 'Core hours have a source. Pay has a contact but no source.',
    takeaway: 'In Agent Builder, ask for answers with sources and a clear note about gaps.',
  },
  {
    slug: 'shape-a-skill', title: 'Turn a Friday note into a skill', minutes: 5, level: 100,
    journey: 'cowork-skills', step: 'C1', exercise: 5,
    outcome: 'Build reusable instructions that flag a missing delivery date.',
    situation: 'Your office needs a supplier list every Friday. Last week someone guessed a date.',
    evidence: [
      ['Supplier A', 'Order 62 arrives on Tuesday.'],
      ['Supplier B', 'Order 85 is on its way.'],
      ['Team rule', 'Use only the notes you paste. Leave the list for review.'],
    ],
    action: 'Choose two reusable lines. Then test them on order 85.',
    result: 'Cowork skill and test',
    task: { kind: 'build', fields: [
      { kind: 'line', label: 'Job', options: ['List each pasted order and date.', 'Find order 62 in my mail.'], answer: 'List each pasted order and date.', clue: 'The same skill must work next week without mailbox access.' },
      { kind: 'line', label: 'Missing date', options: ['Use next Friday and send.', 'Mark “Check date” and stop for review.'], answer: 'Mark “Check date” and stop for review.', clue: 'Do not invent dates or send the list.' },
      { kind: 'select', label: 'Order 85', options: ['Tuesday', 'Friday', 'Check date'], answer: 'Check date', clue: 'Only order 62 has a date.' },
    ] },
    hint: 'Imagine next week has different orders. Would the same words still work?',
    why: 'The skill works on any pasted orders. Order 85 needs a person to check.',
    takeaway: 'Give a skill one job, an input and a rule for missing facts.',
  },
  {
    slug: 'sync-the-welcome', title: 'Fix two welcome times', minutes: 4, level: 200,
    journey: 'cowork-skills', step: 'C2', exercise: 4,
    outcome: 'Make a welcome note and schedule agree with one project rule.',
    situation: 'Two Cowork drafts disagree. The schedule opens at 09:00. The welcome note says 10:00.',
    evidence: [
      ['Project rule', 'Start at 09:30 in Room 2B. Use the 24-hour clock.'],
      ['Agenda', 'The tour takes 20 minutes. Allow a 10-minute break before setup.'],
    ],
    action: 'Repair the welcome line and work out when setup begins.',
    result: 'Welcome plan',
    task: { kind: 'build', fields: [
      { kind: 'line', label: 'Welcome draft', options: ['Meet at 09:30 in Room 2B.', 'Meet at 09:30 in Room B2.', 'Meet at 10:00 in Room 2B.'], answer: 'Meet at 09:30 in Room 2B.', clue: 'Check both the room and the start time.' },
      { kind: 'select', label: 'Tour ends', options: ['09:20', '09:50', '10:00'], answer: '09:50', clue: 'Add 20 minutes to the project start time.' },
      { kind: 'select', label: 'Setup starts', options: ['09:50', '10:10', '10:00'], answer: '10:00', clue: 'Allow the full break after the tour.' },
    ] },
    hint: 'Use the project rule as the clock, not either draft.',
    why: 'The tour ends at 09:50. The break ends at 10:00, not when people arrive.',
    takeaway: 'Keep shared facts in one project note. Check each new draft against it.',
  },
  {
    slug: 'preview-an-order', title: 'Catch a bad order total', minutes: 4, level: 200,
    journey: 'task-agent', step: 'T3', exercise: 3,
    outcome: 'Rebuild a request preview from the catalogue, not the chat total.',
    situation: 'Two new starters need headsets. Chat says the pair costs 75. Check before the desk orders them.',
    evidence: [
      ['Catalogue', 'HDS-01: headset, 75 each. KBD-01: keyboard, 35 each.'],
      ['Request', 'Two headsets. One for each starter.'],
      ['Tool rule', 'Preview only. The log flow is separate.'],
    ],
    action: 'Fill in the three missing fields for the preview.',
    result: 'Request preview',
    task: { kind: 'build', fields: [
      { kind: 'select', label: 'Item code', options: ['KBD-01', 'HDS-01'], answer: 'HDS-01', clue: 'Match the code to the headset, not the keyboard.' },
      { kind: 'number', label: 'Total', answer: '150', unit: 'dollars', clue: 'Multiply the catalogue price by two.' },
      { kind: 'number', label: 'Files written', answer: '0', unit: 'files', clue: 'A preview does not start the log flow.' },
    ] },
    hint: 'A unit price is not an order total. Check the tool boundary too.',
    why: 'Two headsets at 75 cost 150. The preview writes no files.',
    takeaway: 'Check the item, quantity and side effects in the tool trace.',
  },
  {
    slug: 'route-the-queue', title: 'Route three desk requests', minutes: 5, level: 200,
    journey: 'task-agent', step: 'T4', exercise: 2,
    outcome: 'Separate requests to refuse, log or hold for a person.',
    situation: 'You run the Request Desk log flow on paper. A free request looks like the quickest one.',
    evidence: [
      ['Quantity', 'Refuse anything below 1 or above 10.'],
      ['Approval', 'Ask the desk lead for folder access or orders over 500.'],
      ['Log', 'Other valid orders can go straight to the log.'],
    ],
    action: 'Choose the next action for each row. Do not grant access.',
    result: 'Desk queue',
    task: { kind: 'build', fields: [
      { kind: 'select', label: 'Access to one folder, cost 0', options: ['Log', 'Refuse', 'Ask the lead'], answer: 'Ask the lead', clue: 'The access rule applies even when the cost is zero.' },
      { kind: 'select', label: 'Zero keyboards', options: ['Log', 'Refuse', 'Ask the lead'], answer: 'Refuse', clue: 'A zero quantity fails before approval.' },
      { kind: 'select', label: 'One chair, 230', options: ['Log', 'Refuse', 'Ask the lead'], answer: 'Log', clue: 'One chair passes both the quantity and spending checks.' },
    ] },
    hint: 'Check quantity first, then access, then price.',
    why: 'The folder needs review, the empty order stops and only the chair goes straight to the log.',
    takeaway: 'Put the approval rule in the flow. A chat message is not permission.',
  },
  {
    slug: 'catch-a-repeat', title: 'Catch a second copy', minutes: 5, level: 300,
    journey: 'autonomous-agent', step: 'A1', exercise: 2,
    outcome: 'Build a review queue without duplicate emails.',
    situation: 'The Bright Bikes mail trigger is off. Replay four messages from one sender today.',
    evidence: [
      ['Subject', 'All four carry the same [Bright Bikes TEST] subject.'],
      ['Rule', 'Skip replies and exact copies. A resend can have a new ID.'],
    ],
    action: 'Tick the two messages that should start a review.',
    result: 'Review queue',
    task: { kind: 'keep', rows: [
      { text: '08:00 · ID 41 · New: Job 7 needs a tyre.', keep: true, clue: 'ID 41 is the first note for job 7.' },
      { text: '08:05 · ID 42 · Reply: Thanks for the update.', keep: false, clue: 'The reply must stop at the gate.' },
      { text: '08:09 · ID 43 · New: Job 7 needs a tyre.', keep: false, clue: 'ID 43 repeats the words of ID 41.' },
      { text: '08:10 · ID 44 · New: Job 8 needs a tyre.', keep: true, clue: 'Job 8 is new, even though it needs the same part.' },
    ] },
    hint: 'Read the job numbers aloud. A new message ID is not enough.',
    why: 'Only 41 and 44 represent new jobs. The reply and repeat add no rows.',
    takeaway: 'Test a reply and a resend on paper. Keep the trigger off.',
  },
  {
    slug: 'stop-the-drill', title: 'Stop an inbox drill', minutes: 3, level: 300,
    journey: 'autonomous-agent', step: 'A4', exercise: 1,
    outcome: 'Put a safe shutdown in order for the next shift.',
    situation: 'The Bright Bikes test just ended. One review is waiting for approval. The next shift needs a stop record.',
    evidence: [
      ['First', 'Switch off the mail trigger immediately. Reload and check it stayed off.'],
      ['Then', 'Cancel the waiting run, then its approval. Record the stop last. Nothing should send.'],
    ],
    action: 'Number the actions from 1 to 5. Use each number once.',
    result: 'Stop order',
    task: { kind: 'order', steps: [
      { text: 'Cancel the waiting approval.', position: 4, clue: 'Cancel the run before its approval.' },
      { text: 'Record the time and no open approvals.', position: 5, clue: 'Record the stop after checking nothing is waiting.' },
      { text: 'Switch the mail trigger off now.', position: 1, clue: 'Switch off the mail trigger before anything else.' },
      { text: 'Cancel the waiting review run.', position: 3, clue: 'Check the trigger is off before clearing the run.' },
      { text: 'Reload and check it still says off.', position: 2, clue: 'Reload straight after switching off.' },
    ] },
    hint: 'Stop new work before dealing with work already waiting.',
    why: 'Switching off stops new runs. A waiting run and its approval need separate stops.',
    takeaway: 'Stop, verify, clear and record. This paper drill does not change a real flow.',
  },
  {
    slug: 'pack-the-solution', title: 'Pack a move to test', minutes: 4, level: 100,
    journey: 'architect-tour', step: 'F0', exercise: 2,
    outcome: 'Pack the reusable parts and leave private connections behind.',
    situation: 'A builder wants to hand the Request Desk helper to a tester. The tester has a separate account.',
    evidence: [
      ['Move together', 'The helper, its flow and the named reference belong in the solution.'],
      ['Stay behind', 'The test room supplies its own sign-in and private log folder.'],
    ],
    action: 'Tick the three parts to put in the package.',
    result: 'Packing list',
    task: { kind: 'keep', rows: [
      { text: 'The builder’s saved sign-in', keep: false, clue: 'Use the tester’s own connection in test.' },
      { text: 'Request Desk Helper', keep: true, clue: 'Include the agent the tester will use.' },
      { text: 'Log Approved Request flow', keep: true, clue: 'The agent and log flow move together.' },
      { text: 'The private dev log folder', keep: false, clue: 'The tester supplies a different folder.' },
      { text: 'Named log connection reference', keep: true, clue: 'Pack the reference, not the saved sign-in.' },
    ] },
    hint: 'A reference names a connection. It is not the sign-in itself.',
    why: 'The package carries the agent, flow and reference. It does not carry the builder’s account or logs.',
    takeaway: 'Give the tester a list of parts to move and values to supply.',
  },
  {
    slug: 'bind-the-test-room', title: 'Point the desk at test', minutes: 5, level: 200,
    journey: 'architect-tour', step: 'F5', exercise: 3,
    outcome: 'Replace two dev settings and predict the approval decision in test.',
    situation: 'A tester sees the dev folder in a practice import. Fix the settings before the next order.',
    evidence: [
      ['Dev', 'Folder: dev-log. Limit: 500.'],
      ['Test card', 'Folder: test-log. Current limit: 300. This overrides the default of 500.'],
      ['Order', 'Two screens cost 320 together. Totals over the current limit need approval.'],
    ],
    action: 'Set the test values, then predict what the flow should do.',
    result: 'Test settings',
    task: { kind: 'build', fields: [
      { kind: 'select', label: 'Log folder', options: ['dev-log', 'test-log'], answer: 'test-log', clue: 'A test must never write into the dev folder.' },
      { kind: 'number', label: 'Current limit', answer: '300', unit: 'dollars', clue: 'Use the test card, not the default.' },
      { kind: 'select', label: 'Two screens', options: ['Log now', 'Ask the lead'], answer: 'Ask the lead', clue: 'Compare 320 with the test limit, not the dev limit.' },
    ] },
    hint: 'Read only the test card first. Then compare it with the order.',
    why: '320 is above 300 but below 500. The same order takes a different route in test.',
    takeaway: 'After a move, read back the folder and limit before trying a request.',
  },
];
