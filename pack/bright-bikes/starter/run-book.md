# Run book: Bright Bikes - Triage mail

Fill this in during the stop and roll back lab. Keep it next to your guardrail card.
This is the page you read on a bad Monday. A blank line means the drill is not done.

## 1. Stop it

Do these in this order. Time yourself from "stop it" to off.

1. Stop new runs. Open Bright Bikes - Triage mail in the solution or in Power Automate. Turn it off.
2. Reload the page. The status must say off. Mail that arrives while it is off is never picked up later.
3. Check the work still in flight (part 2).
4. Then clean up and tell people (part 3).

| Question | Your answer |
|---|---|
| Who stops it? |  |
| Who stops it when they are away? |  |
| Which environment does it run in? |  |
| How long did your last drill take? |  |

## 2. Work still in flight

Turning the mail flow off stops new runs. Learn says a run already going keeps going until it ends.

- Open the run history of each flow. Look for runs that are still running or waiting.
- A run of Bright Bikes - Review draft may wait on its approval. Do not approve an odd draft.
- Cancel that run. Then cancel its approval too: in our test run the approval stayed open after its run was cancelled.
- A Reject records Rejected and sends nothing. No answer in 10 minutes records No answer.

| Run time | Waiting on | What you did |
|---|---|---|
|  |  |  |

## 3. Who is told

| Who | Why they need to know | Name or address |
|---|---|---|
| The owner | They decide when it goes back on. |  |
| The approver | Open review requests may still sit in their list. |  |
| Your admin | They hold the backup stops in part 4. |  |
| Whoever pays for credits | They watch the bill. |  |

## 4. If you cannot reach the switch

Ask an admin. Microsoft Learn describes these. Nobody has tried them on screen for this lab yet. TO VERIFY.

- Power Platform admin center: block the published agent in the inventory. It can be unblocked later. Makers can still test it.
- Microsoft 365 admin center: block the agent for everyone.
- Blocking the agent does not stop the cloud flows. Turn the mail flow off as well.

## 5. Recover: roll forward, never back

| Question | Your answer |
|---|---|
| Last good version (example: 1.0.0.1) |  |
| Where its unmanaged source lives |  |
| Version now in test (example: 1.0.0.2) |  |
| New version, one higher (example: 1.0.0.3) |  |

1. In dev, put the last good build back from its source.
2. Export it as managed, with the new, higher version.
3. Import it into test as an upgrade. In our test run the trigger stayed off and the values stayed.
4. Check the mail flow is still off. Run Bright Bikes - Triage core by hand once, with the trigger off.
5. Switch it on for one [Bright Bikes TEST] email to yourself. Then switch it off.

Never import an older zip over a newer one. An update needs a higher version.
A pipeline can redeploy an older version. It is opt-in. It overwrites the newest version and its data, and it cannot be undone.

## 6. Spend controls: what each one really does

| Control | Who sets it | What it really does | Stops spend? |
|---|---|---|---|
| Turning the mail flow off | You | Stops new runs now. Mail that comes while it is off is never picked up. | Yes, for new runs |
| Agent monthly limit, with Stop usage on | Admin | Turns that one agent off at its limit, a little late. It does not stop the cloud flows that call the agent. Learn says so. On screen TO VERIFY. | That agent only, late, and not the flows |
| The warning on the agent limit | Admin | Sends a message when use nears the limit. | No |
| Environment credit allocation, with "Draw from the available capacity in my tenant" cleared and no pay-as-you-go plan | Admin | The test environment can use only its own credits. When they run out, new runs, building and testing stop. Learn allows a little overage first. | Yes. This is the fence for a forgotten switch. |
| Azure budgets and alerts | Finance | Send a message. Runs keep going. | No |
| Monitor and admin reports | You | Show real use, but late. Our Monitor showed 0 runs on the day of the runs. | No |
| Our measured number, 6.78 credits an email metered, 0.78 billed | You | Measured in our demo tenant, 14 Dec 2026. Your licences decide what is billed. | No |

A limit acts late and covers only part. Your stop switch is turning the mail flow off. Your fence is the fixed allocation.
Learn: [what an agent limit stops](https://learn.microsoft.com/power-platform/admin/manage-copilot-studio-copilot-credits-capacity#manage-capacity),
[overage options](https://learn.microsoft.com/power-platform/admin/manage-copilot-studio-copilot-credits-capacity#overage-management).
A Microsoft 365 Copilot licence does not cover runs that start by themselves
([billing rates](https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management)).
At the pay-as-you-go list price of $0.01 a credit, one email is about $0.07 to $0.62. Your agreement may differ.

Our numbers: 6.78 credits an email metered on our standard design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. The cloud flows use none. On the newer designer route we measured 61.7, all billed. Yours will vary.

| Your numbers | Your answer |
|---|---|
| Credits for one email, from Monitor the next day |  |
| Where credits come from: prepaid, pay-as-you-go or both |  |
| Who watches the bill, and how often |  |

## 7. Drill log

| Date | Who ran it | Time to off | Waiting runs found | What was missing from this page |
|---|---|---|---|---|
|  |  |  |  |  |
|  |  |  |  |  |
