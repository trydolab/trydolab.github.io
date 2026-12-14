# Bright Bikes pack

Fictional data for the Copilot Skills Labs. Version 1.

Bright Bikes is a made-up bike repair shop. Every person, company and address here is invented. All email addresses use `example.com` or `.invalid`.

Every subject starts with `[Bright Bikes]`. That tag lets you find, filter and delete the sample mail later.

## What is in the pack

| File | What it contains |
|---|---|
| `emails/01-quote.eml` to `emails/10-vague-one-liner.eml` | The 10 sample emails, one file each. |
| `sample-emails.csv` | The same 10 emails in one table (id, received, from, to, subject, body). |
| `price-list.md` | What Bright Bikes charges, and what it pays its supplier. |
| `job-list.csv` | Eight repair jobs and where each one is. |
| `calendar.md` | The owner's week, used by the meeting-clash email. |
| `house-style.md` | How the crew writes to people. |
| `answer-key.md` | The right category and traps for each email. Read it last. |
| `triage-log.csv` | An empty log. Only the header row. |
| `triage-log-sample-200.csv` | 200 invented log rows for the dashboard labs. |
| `pilot-decision-card.md` | A six-box card to plan a small pilot. Used in Level 50. |
| `my-daily-briefing.md` | A What, Which, Don't, Show me prompt to keep. Used in Level 100. |
| `triage-log.xlsx` | The same empty log as an Excel table called `TriageLog`. Level 200 adds rows to it. |
| `helper-knowledge.md` | The rules the Level 200 helper follows: groups, urgency and next steps. |
| `l200-test-set.csv` | The 10 emails with the group and next step a good helper picks. |
| `l300-dashboard-prompt.md` | The prompt for the Level 300 dashboard. |
| `l300-answer-key.md` | The right dashboard numbers for the 200 rows. Read it last. |
| `l300-stopwatch-sheet.md` | A sheet to estimate time back from work you timed. |
| `governance-checklist.md` | Who owns the helper, how it is logged, and how to stop it. |
| `catch-up/meeting-notes.md` | Made-up notes from a crew meeting. Used in the catch-up lab. |
| `catch-up/digest-3-days.md` | 12 made-up emails and chat messages from three days away. Used in the catch-up lab. |
| `catch-up/practice-ai-summary.md` | A made-up AI summary with two planted mistakes to find. |
| `catch-up/prompt-card.md` | Five catch-up prompts to keep. |
| `catch-up/answer-key.md` | The right answers for the catch-up lab. Read it last. |
| `skills/where-skills-live.md` | What a skill is, and where skills live in Copilot. Used in the skills lab. |
| `skills/ready-made-quote-skill.md` | A ready-made skill to try first. It prices a repair. |
| `skills/weak-skill.md` | A weak skill on purpose. Find what is wrong with it. |
| `skills/better-skill.md` | A better skill that sorts the inbox. Version 1 has one planted gap. |
| `skills/weekly-supplier-summary.md` | The Friday supplier summary skill, as the Skill Starter makes it. Ready to upload to Cowork. |
| `skills/test-set.md` | Five new made-up emails to test a skill, with the expected results. |
| `skills/timing-sets.md` | Two fresh sets of five emails with the same mix. Time set A by hand and set B with your skill. |
| `skills/supplier-updates.md` | Five made-up supplier updates for the Friday supplier summary skill, with the expected summary. |
| `starter/README.md` | What the Bright Bikes triage starter holds, and how to import, test, stop and remove it. |
| `starter/BrightBikesTriage_1_0_0_0_managed.zip` | The triage starter, version 1.0.0.0, sealed. For a test environment. |
| `starter/BrightBikesTriage_1_0_0_1_managed.zip` | The triage starter, version 1.0.0.1, sealed. For the roll-forward practice. |
| `starter/BrightBikesTriage_1_0_0_0.zip` | The triage starter, version 1.0.0.0, open. For your own dev environment. |
| `starter/BrightBikesTriage_1_0_0_1.zip` | The triage starter, version 1.0.0.1, open. For your own dev environment. |
| `starter/deploymentsettings.template.json` | Empty settings for a command-line import of the starter. |
| `starter/import-checklist.md` | A checklist for the autonomous setup mission: two environments, the starter's parts, and proof that nothing can start a run. |
| `starter/replay-set.csv` | Eight risky test cases to replay with the trigger off: hostile, wrong sender, wrong tag, resend, reply and more. |
| `starter/guardrail-card.md` | A card to fill in: what the helper may do, may never do, who approves and who is told. |
| `starter/run-book.md` | A one-page run book to fill in: who stops the helper, how, what happens to waiting runs and approvals, who is told, how to roll forward, and what each spend control really does. |
| `starter/gate-sample.md` | A made-up export summary of Bright Bikes Triage 1.0.0.1, with three failed checks to find and fix. Practice data only. |
| `starter/gate-checklist.md` | The release gate as eleven yes/no checks that fail closed. Also who owns what, a stage drawing and a release record. Learners keep it. |
| `starter/health-check.md` | The 20-line solution health check: yes or no, the proof or the fix, and a positive and a negative test for each safety line. |
| `starter/post-import-checklist.md` | A yes-or-no checklist for shipping the triage solution to test: before export, before import, after import, and what to keep. |
| `skills/break-even-worksheet.md` | Six questions and a sum to see if a skill is worth it. |
| `skills/answer-key.md` | The right answers for the skills lab. Read it last. |

## The triage log columns

| Column | Meaning |
|---|---|
| `id` | A row number such as `T-0001`. |
| `received` | When the email arrived. |
| `from_role` | Who sent it: Customer, Supplier, Staff, Partner, Unknown. |
| `subject` | The subject line, starting `[Bright Bikes]`. |
| `category` | Quote, Status, Supplier delay, Escalate, Admin, Other, Finance check, Calendar, Safety or Needs clarification. |
| `urgency` | Low, Normal or High. |
| `draft_status` | Draft, Approved, SentToSelf, Rejected, or None when no draft was made. |
| `minutes_old_way` | Minutes the job took by hand. |
| `minutes_new_way` | Minutes it took with a helper. |
| `checked` | Y if a person checked the result. N if not. |
| `notes` | Free text. |

## Watch for the sneaky one

Some emails link to each other. Read them together.

- Email 2 asks about job BB-1047.
- The job list says that job is due 11 December.
- But the job waits for a part on order CP-7731.
- Email 3 says that order is two weeks late.

So do not promise 11 December. Check other mail before you promise a date.

## Honest numbers

The 200 sample rows are invented to practise with. The minutes in them are made up. They are not measured savings. Never quote them as real results. Use your own stopwatch for real numbers.

## Safety

- Send replies only to your own address.
- A person approves every email before it is sent.
- Delete the `[Bright Bikes]` mail when you finish.
