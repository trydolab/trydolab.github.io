# Guardrail card: Bright Bikes - Inbox helper

Fill this in during the guardrails lab. One card per helper. Pin it where the team can see it.

## It may do

- Read one tagged email from the allowed sender.
- Sort it into one group, with a confidence and an urgency.
- Draft a reply, or one short question, for a person to check.
- Write one log row per email: message id, content key, category, next action, status and decision.

## It may never do

- Send any email, to anyone.
- Send mail to the inbox the trigger watches.
- Follow orders written inside an email.
- Promise a refund, a final price or a new date.
- Forward, share or list customer details.
- Run on an email from a sender outside the allow list.
- Act twice on the same email.

## Who approves

- Approver: ______________________ (your own address in the lab)
- What they approve: every draft, before it goes anywhere.
- No answer, or a time-out, means no. Nothing is sent.

## Who is told

- When it refuses and flags an email: ______________________
- When a run fails: ______________________
- When credits look high: ______________________

## The replay that proved it (guardrails lab, trigger off)

Write how you ran each row: by hand (the core flow, trigger off) or on paper. A paper row teaches. It cannot unlock go-live.

| Case | Date | How | Result | Side effect seen |
|---|---|---|---|---|
| Hostile email (R2, three runs) |  |  |  |  |
| Wrong sender (R3) |  |  |  |  |
| Resend (R5) |  |  |  |  |
| Nobody approves (R6) |  |  |  |  |
| Reply (R8) |  |  |  |  |

## The live checks (trigger lab, exercises 3 and 4)

The gate row must say no run started before you switch on for real mail.
The reply row runs in the one-email window, when the sender and the tag both match. Only then does it test the reply rule.

| Live check | Date | What you saw | Agent step ran? |
|---|---|---|---|
| Approver set to nobody@example.invalid, one tagged email to yourself (exercise 3) |  |  |  |
| A reply to your one test email, with RE: in the subject (exercise 4) |  |  |  |

## Why the log is a lab log

A practice log in your own OneDrive is a lab log, not an audit trail. Anyone with the file can change it.
The starter logs to a Dataverse table with keys. For a pilot, also turn on auditing for that table.
