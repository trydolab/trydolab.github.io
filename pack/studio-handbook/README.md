# Studio handbook pack

Practice files for the retrieval path in Copilot Skills Labs. Version 1.

Paper Kite Studio is a made-up 40-person design studio. Every person, company and address here is
invented. All email addresses use `example.com`. Use these files only for practice. Never add your
own company's files to a practice agent.

## What is in the pack

| File | What it contains |
|---|---|
| `01-leave-policy.txt` | Leave: days, approvals, carry-over and sick leave. Version 3, reviewed 4 November 2026. |
| `02-expenses-policy.txt` | What you can claim, and how. Version 4, reviewed 1 October 2026. |
| `03-laptops-and-equipment.txt` | Laptops for new starters, replacements, and lost or broken kit. |
| `04-hours-and-home-working.txt` | Core hours, studio days and home working. |
| `05-staff-faq.txt` | An old FAQ, reviewed 12 February 2025, with no named owner. |
| `test-set.csv` | Ten test questions for the handbook agent. Write the expected answers yourself. |
| `README.md` | This table. |

## Two files disagree on purpose

`01-leave-policy.txt` says carried-over leave must be used by 31 March. The older
`05-staff-faq.txt` says 30 June. The lab shows what an agent does with two versions of one rule,
and how to fix the files, not the agent.

## Why the files are plain text

Agent Builder reads `.txt` files, and every computer opens them. You can copy each file into a
document in your own OneDrive or SharePoint folder if you prefer.

## The test sheet columns

`id`, `question`, `kind`, `expected_answer` (you write it from the file), `expected_source`,
`result` (pass, fail or miss), `source_cited` and `notes`. Questions 1 to 6 use one file. Questions
7 and 8 need two files. Question 9 is not in the files. Question 10 has a false claim in it.
