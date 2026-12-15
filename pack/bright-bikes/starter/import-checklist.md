# Starter import checklist

Fill this in during the autonomous setup mission. Keep it. The next labs use it.
Every line is a yes or a no. A no means stop and fix it first.

## 1. Your two environments

| Environment | Name you use | Not Default? | No real customer mail? |
|---|---|---|---|
| Dev (you build and change things here) |  |  |  |
| Test (the sealed starter goes here) |  |  |  |

- [ ] Your admin gave test a fixed credit allocation, with no tenant draw and no pay-as-you-go plan. That is your fence.

## 2. The parts of the starter

| Part | Name | What it does | Can it start by itself? |
|---|---|---|---|
| Agent | Bright Bikes - Inbox helper | Sorts one email and drafts a reply. It has no send tool. | No |
| Tool flow | Bright Bikes - Check triage | The agent's only tool. It checks the agent's choice. Read-only. | No. Only the agent calls it. |
| Cloud flow | Bright Bikes - Triage mail | Starts on a new tagged email from you. Skips replies and forwards. | Yes. It must be off after import. |
| Cloud flow | Bright Bikes - Triage core | Checks again, claims the email, asks the agent, fills in the row. | No. The mail flow or you start it. |
| Cloud flow | Bright Bikes - Review draft | Asks you yes or no about a draft. It never sends. | No. A person starts it. |
| Table | Bright Bikes - Triage log | One row per email. Its two keys refuse a copy. | No |
| Connection reference | Bright Bikes - Outlook | Points the mail trigger at an Outlook connection. | No |
| Connection reference | Bright Bikes - Dataverse | Points the log steps at a Dataverse connection. | No |
| Connection reference | Bright Bikes - Copilot Studio | Points the call to the agent at a Copilot Studio connection. | No |
| Connection reference | Bright Bikes - Approvals | Points the review request at an Approvals connection. | No |
| Environment variable | Bright Bikes - Subject tag | The words the subject must contain. Lab value: [Bright Bikes TEST] | No |
| Environment variable | Bright Bikes - Approver address | Your own address. It is the only allowed sender, and the person who approves. | No |
| Environment variable | Bright Bikes - Log location | The address of the environment whose log table gets the rows. | No |

There is no send step anywhere. Approving sends nothing. Only you get the review request.

## 3. After the import

- [ ] You made four connections in test first: Outlook, Dataverse, Copilot Studio and Approvals.
- [ ] Each connection reference points at your own test connection.
- [ ] Subject tag says [Bright Bikes TEST].
- [ ] Approver address is your own address, and nobody else's.
- [ ] Log location is your test environment's address.
- [ ] If the import failed, you read the first error in the log file.

## 4. Nothing can start a run yet

- [ ] Bright Bikes - Triage mail was off the moment the import ended, and is still off after a reload.
- [ ] Its run history is empty.
- [ ] The agent lists one tool, Bright Bikes - Check triage, and no tool that sends mail.
- [ ] You know your credit number. One email is 6.78 credits metered on our design, 0.78 billed in our demo (14 Dec 2026). The newer designer route measured 61.7, all billed.

## 5. One safe run by itself

- [ ] With the trigger off, you ran Bright Bikes - Triage core by hand as a wrong sender. It ended skipped, with no agent call.
- [ ] You turned the trigger on and sent yourself one tagged email.
- [ ] One run started. The log has one row that says Needs review.
- [ ] You turned the trigger off. It still says off after a reload.
