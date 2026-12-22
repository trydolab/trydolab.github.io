# Bright Bikes helper: governance checklist

Governance means the rules that keep a helper safe. It answers: who is in charge, what is written down, and how do we stop it?

Fill in one line for each row. If you do not know, write "Ask" and the name of who to ask. In Status, write Drafted, Approved or Tested. Drafted means written down. Approved means the owner said yes. Tested means you tried it and it worked.

| # | Question | Your answer | Status |
|---|---|---|---|
| 1 | **Owner.** Who is in charge of the helper? Name one person. | | |
| 2 | **Backup owner.** Who takes over when the owner is away? | | |
| 3 | **Who approves.** Who says yes before a reply is sent? | | |
| 4 | **Who approves changes.** Who says yes before the helper's rules change? | | |
| 5 | **Logging.** Where is each run written down? For example, the triage log. | | |
| 6 | **Audit.** Can your admin see who used the helper, and when? | | |
| 7 | **Data kept.** What data does the helper keep? Where? | | |
| 8 | **Data retention.** How long is it kept? Who deletes it? | | |
| 9 | **Kill switch.** How do you stop the helper in one minute? Write the steps. | | |
| 10 | **Test the kill switch.** When did you last try it? | | |
| 11 | **Credits.** Who watches the credit use? What is the most you may spend? Who says stop? | | |
| 12 | **Review date.** When will you look at the numbers again? | | |

## Hints for Bright Bikes

These hints match the Level 200 helper. Check each one on your own tenant.

- **Logging.** The helper tries to add a row to the triage log. Check for missing rows. Keep failed runs in your test notes.
- **Audit.** Microsoft Purview can record Copilot and agent use. Your admin turns it on and reads it.
- **Data retention.** Copilot Studio keeps agent conversation transcripts in Dataverse. By default a cleanup job deletes them after 30 days. An admin can change this.
- **Kill switch.** Turn the workflow off. It goes back to Draft. You can also take the agent off Teams and Microsoft 365 Copilot, or delete it.
- **Who approves.** A person checks every draft. Nothing goes out alone.

## Red flags

Stop and ask for help if any of these are true:

- Nobody can name the owner.
- Nobody knows how to turn it off.
- Replies can go out with no person checking.
- Real customer data is in a test.

## A filled list is not a yes to go live

This list is a plan. It does not prove the helper is safe.

- A row that says Drafted or Ask is still open.
- Before real use, the kill switch row should say Tested.
- A go-live yes needs more than this list. It needs the owner's approval and a test record.

## Cost planning sheet

Fill this in before a pilot. It is blank on purpose. We have not measured a full run. Write "Not measured yet" until you measure something.

| Question | Your answer |
|---|---|
| How many people will build or test? | |
| How many test runs will each person do? Add retries. | |
| How many times will you change the helper or app? | |
| Where do the credits come from? Shared capacity or pay as you go? | |
| Which price do you use, and where did you read it? | |
| What licences do you need already, or need to buy? | |
| How many hours does setup take, one time? | |
| How many hours a week does checking take? | |
| Credits used in one measured test run | Not measured yet |
| The most you may spend | |
| Who watches spending, and who says stop | |
| How spending is stopped. Is it a real limit or only an alert? | Not checked yet |

Microsoft Learn says each workflow step costs 0.13 credits, plus AI use. Tests cost credits. Failed runs still cost for the steps they finished.
