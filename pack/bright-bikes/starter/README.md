# The Bright Bikes triage starter

The starter solution for the autonomous path. It is a fictional, lab-only helper for the made-up Bright Bikes shop.
It was built and proved live on 14 December 2026, on the **standard route**: a standard-harness agent and solution-aware cloud flows.
The proof is in `docs/findings/triage-standard-route.md`.

## What is in this folder

| File | What it is |
|---|---|
| `BrightBikesTriage_1_0_0_0_managed.zip` | Version 1.0.0.0, sealed. Import it into a test environment first. |
| `BrightBikesTriage_1_0_0_1_managed.zip` | Version 1.0.0.1, sealed. Import it over 1.0.0.0 to practise a roll-forward. |
| `BrightBikesTriage_1_0_0_0.zip` | Version 1.0.0.0, open. Only for your own dev environment. |
| `BrightBikesTriage_1_0_0_1.zip` | Version 1.0.0.1, open. Only for your own dev environment. |
| `deploymentsettings.template.json` | Empty settings for a command-line import. Fill in a copy outside the repository. |

Every zip was scanned before it was saved here.
None holds an environment variable value, a connection, an address, a tenant name or a secret.

## The parts

| Part | Display name | Internal name | What it does |
|---|---|---|---|
| Publisher | Bright Bikes Labs | `BrightBikesLabs`, prefix `bb` | Owns every part. Fictional. |
| Solution | Bright Bikes Triage | `BrightBikesTriage` | Holds the parts below. |
| Agent | Bright Bikes - Inbox helper | `bb_BrightBikes_Agent` | Sorts one email. Sets category, priority and next step. Drafts a reply or one question. Generative orchestration on. Content moderation High. No send tool. |
| Tool flow | Bright Bikes - Check triage | (agent flow) | The agent's only tool. Read-only. Checks the agent's choice against fixed lists and the hostile-email screen. |
| Flow | Bright Bikes - Triage mail | (cloud flow) | Starts on a new email. Filters on sender and subject tag in the trigger. Skips replies, forwards and auto-replies. Ships **off**. |
| Flow | Bright Bikes - Triage core | (cloud flow) | Checks the settings, the sender, the tag and replies again. Claims the email in the log. Then asks the agent and fills in the row. No send step. |
| Flow | Bright Bikes - Review draft | (cloud flow) | A person starts it with a message ID. It asks the approver yes or no, then records the answer. It never sends. |
| Table | Bright Bikes - Triage log | `bb_BrightBikes_TriageLog` | One row per email. Two keys stop a second row: the message ID, and a content key. |
| Connection reference | Bright Bikes - Outlook | `bb_BrightBikes_Outlook` | The mail trigger. Office 365 Outlook. |
| Connection reference | Bright Bikes - Dataverse | `bb_BrightBikes_Dataverse` | The log table. |
| Connection reference | Bright Bikes - Copilot Studio | `bb_BrightBikes_CopilotStudio` | The call to the agent. |
| Connection reference | Bright Bikes - Approvals | `bb_BrightBikes_Approvals` | The review request. |
| Environment variable | Bright Bikes - Subject tag | `bb_BrightBikes_SubjectTag` | Text. Lab value: `[Bright Bikes TEST]`. |
| Environment variable | Bright Bikes - Approver address | `bb_BrightBikes_ApproverAddress` | Text. Your own address. The only allowed sender, and the approver. Split these two in real use. |
| Environment variable | Bright Bikes - Log location | `bb_BrightBikes_LogLocation` | Text. The address of the environment whose log table gets the rows. |

The variables ship with no default and no current value. Each environment sets its own.

### Names that differ from the earlier plan

- The log is a Dataverse table, not Excel. Excel cannot refuse a second row; a table key can.
  So the reference is `bb_BrightBikes_Dataverse`, not `bb_BrightBikes_ExcelOnline`.
- There are four connection references, not two. The agent call and the review each need their own connector.
- The display names of the flows and the tool are listed above. Flows have no internal name to set.

## How it stays safe

1. The trigger only fires for mail from the approver address with the subject tag.
2. A reply, a forward or an auto-reply never starts a run.
3. The core checks the same rules again before anything else happens.
4. The core writes a claim row first. A second copy of the same email, even resent with a new message ID, is refused by the table itself. The agent is not called.
5. The agent call is synchronous and read-only. The agent has one tool, and it cannot send.
6. A person reviews drafts in a separate flow. Approving sends nothing.
7. The review title never holds the subject tag, so a review email cannot start the trigger.

## Before you import

1. Use a non-default test environment with Dataverse.
2. Create four connections in it first: Office 365 Outlook, Microsoft Dataverse, Microsoft Copilot Studio and Approvals.
3. Choose your three values. The tag is `[Bright Bikes TEST]`. The approver is your own address. The log location is the test environment's address.

## Import

1. Import `BrightBikesTriage_1_0_0_0_managed.zip`. Bind each reference to your test connection. Enter the three values.
2. Read the state of every flow straight away. A flow arrives in the state it was exported in. Bright Bikes - Triage mail ships off.
3. Check the agent is published. In our run the import published it.
4. Read the three values back.

## Practise safely

1. Leave Bright Bikes - Triage mail off.
2. Run Bright Bikes - Triage core by hand with test inputs. Use the replay set from the autonomous path.
3. Then turn the trigger on for one short test. Send one email to yourself with the tag. Turn it off again.
4. Only one environment's trigger may be on for one mailbox at a time.

## Roll forward

Import `BrightBikesTriage_1_0_0_1_managed.zip` as an upgrade. The trigger stays off. Your values stay.
Never import an older version over a newer one.

## Stop

1. Turn off Bright Bikes - Triage mail.
2. Look for runs of Bright Bikes - Review draft that are still waiting. Cancel them.
3. Cancel their open approvals too. Cancelling a run leaves its approval open.

## Remove

Delete the managed solution. That removes its parts, the table and its rows.
Connections and the approval history stay. Delete them yourself if you want.

## What the labs rely on (from the same live run)

- A managed import keeps each flow's exported state. Bright Bikes - Triage mail ships off, so it arrives off. Read it back anyway.
- Mail that arrives while the trigger is off is never processed later. Good for safety. For real use, it is a gap: check the inbox after any stop.
- Changing the approver address or the tag needs the trigger turned off and on again before the trigger filter uses it.
- A new cloud flow is on at its first save in the designer. It says so: "It's turned on and will run when it's triggered." Seen on 14 December 2026. Add trigger conditions before that save, then turn it off.
- Cancelling a run that waits on a review leaves its approval open. Cancel the approval too.
- Credits: the cloud flows use no Copilot Credits. A run stopped at a check, or refused as a copy, never calls the agent.
  One triaged email is about 8 credits on this design, estimated from Learn's rates (2 for the answer, 5 for the tool call, about 1 for the tool flow). Not yet measured.
- Lab files that go with this starter: `import-checklist.md`, `replay-set.csv`, `guardrail-card.md`, `run-book.md`, `post-import-checklist.md`, `gate-checklist.md` and `health-check.md`.

## Open questions (TO VERIFY)

- Does every flow step use its connection reference, with no direct connection left behind? E5 read four references back after import. Check your own export (health check line 8).
- Is any address typed into a flow or the agent's instructions? The approver and the log location are variables, and the review title is built from the subject. Check your own copy (health check line 11).
- How many credits does one email really use? The 8 is an estimate until the reports arrive after 15 December 2026.
- What happens with an agent limit and Stop usage, tried live? Learn says it stops the agent, not the flows.
