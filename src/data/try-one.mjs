// The one-email first win. Fictional Bright Bikes mail only. Nothing is saved or sent.
// The email is the first Monday Inbox email, so the two practices tell one story.
import { MONDAY } from './monday.mjs';

export const EMAIL = MONDAY[0].emails[0];

export const FIRST_MOVE = [
  {
    id: 'promise',
    label: 'Reply now: "Yes, it is ready."',
    right: false,
    why: 'Wait. You have not checked yet. Look at the job list before you promise anything.',
  },
  {
    id: 'draft',
    label: 'Ask Copilot for a short draft. Then check it.',
    right: true,
    why: 'This is the safe first move. A draft is quick, and you still check the job list before anything goes out.',
  },
];

export const JOB_LIST = 'Blue town bike. Owner: Priya Raman. New tyre: fitted. Brake check: waiting. Expected: Tuesday.';

export const DRAFT = [
  { id: 's1', text: 'Hi Priya, thank you for your message.', wrong: false, why: 'This one is fine. It only says thank you. Try another.' },
  { id: 's2', text: 'Your bike is ready, so come in after work today.', wrong: true, why: 'This one promises too much. The brake check is still waiting. Tuesday is the expected date, not a promise.' },
  { id: 's3', text: 'Thank you for choosing Bright Bikes.', wrong: false, why: 'This one is fine. It makes no promise. Try another.' },
];

export const SAFE_FIX = 'Your new tyre is fitted. We still need to check the brakes. We expect it to be ready on Tuesday.';

// The ending. The learner caused the change, so the ending names what they did, then shows it.
export const FINISH = {
  head: 'You caught the promise.',
  body: "Your draft now tells Priya what's ready and what still needs a check.",
  practice: 'Practice only. Nothing was sent.',
};

// The wrong sentence, piece by piece, beside what replaced it. Text labels carry the meaning, not colour.
// Joined up, the "out" parts make the old sentence and the "in" parts make SAFE_FIX. A unit test checks this.
export const REPAIR = [
  { out: 'Your bike is ready,', in: 'Your new tyre is fitted. We still need to check the brakes.', why: 'Only the tyre is done.' },
  { out: 'so come in after work today.', in: 'We expect it to be ready on Tuesday.', why: 'Tuesday is a guess, not a promise.' },
];

// A two-line shop receipt the learner can print. No score, no date, no name.
export const RECEIPT = {
  title: 'Shop receipt',
  saidLabel: 'What the draft said',
  supportsLabel: 'What the job list supports',
};

// One rule to take away. Plain text, so it can be copied. Nothing is saved.
export const CHECK_RULE = 'Before I promise a date, I check the job list.\nIf a job is still waiting, I say so.\nAn expected date is a guess, not a promise.';

export const START_RULE = {
  short: 'New or short on time? Try one email.',
  long: 'Want the full sorting lesson? Start Level 100.',
  shortAsk: 'New or short on time?',
  shortDo: 'Try one email',
  longAsk: 'Want the full sorting lesson?',
  longDo: 'Start Level 100',
};
