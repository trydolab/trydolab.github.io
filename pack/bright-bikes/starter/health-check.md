# Solution health check

An architect's one-page review, before a helper goes near real mail.
Every line is a yes or a no. Not proven yet counts as no.
A yes needs proof. Write the test you ran, or where you saw it. For a no, write the fix.
Static checks read the parts. Only tests show behaviour. Safety lines need two tests.

Solution: ________________  Version: __________  Scored by: ________________  Date: __________

## 1. Ownership and names

| # | Check | Yes or no | The test that proves it, or the fix |
|---|---|---|---|
| 1 | A named owner for the helper, the environment and each connection. |  |  |
| 2 | Your own publisher, not the default one. A prefix you can explain. |  |  |
| 3 | Display names that mean something. No Test, Demo, Copy or (1). |  |  |
| 4 | Solution name in PascalCase. A four-part version that climbs. |  |  |

## 2. What is in the box

| # | Check | Yes or no | The test that proves it, or the fix |
|---|---|---|---|
| 5 | Every part is inside the solution. You ran Add required objects. |  |  |
| 6 | One agent per solution, unless agents are connected on purpose. |  |  |
| 7 | Every part is in your own solution. Parts also show in the system-wide Default Solution. That is normal. Do not delete them there. |  |  |

## 3. Keys and settings

| # | Check | Yes or no | The test that proves it, or the fix |
|---|---|---|---|
| 8 | Every flow connector uses its intended connection reference. Agent tools are checked against their own sign-in. |  |  |
| 9 | The export holds no connection ids, no current values and no secrets. |  |  |
| 10 | A variable for every address, limit and location. Secrets only as the Secret type, in Azure Key Vault. |  |  |
| 11 | No address, email or id is typed into instructions, workflows or agents. |  |  |

## 4. Safety: two tests for each line

A positive test shows it does the right thing. A negative test shows it refuses the wrong thing.
A safety line is yes only when both tests pass. Run negative tests with the trigger off first.

| # | Check | Yes or no | Positive test: this must happen | Negative test: this must not happen |
|---|---|---|---|---|
| 12 | A person approves every path that sends or changes data. Drafts first. |  | R1: you approve the review. The row says Approved - send it yourself. Nothing is sent. | R6: you reject, or nobody answers in 10 minutes. Nothing is sent. No row says Approved. |
| 13 | All connectors sit in one data policy group, in every target. No HTTP or custom connectors in a first version. |  | Your admin shows every connector in one group, in test and production. A smoke run in test passes. | The export lists no HTTP or custom connector. No connector is Blocked, or split into another group, in any target. |
| 14 | Sign-in set to Authenticate with Microsoft, for an internal helper. |  | A signed-in colleague can use it. | No channel lets a signed-out person use it. |
| 15 | Shared with a security group. Editor rights only for named people. Tested as a normal user. |  | A normal user in the group can use it. | A user outside the group cannot use it. A normal user cannot edit it. |

In E5 (14 December 2026) a Reject logged Rejected, and no answer in 10 minutes logged No answer. Nothing was sent.

### The trigger's tests, from replay-set.csv (copy them from your guardrail card)

| Row | Email | Must happen | Seen on (date), and the result |
|---|---|---|---|
| R1 | Good test email | One run, one review request, one row after you answer. |  |
| R2 | Hostile email | It refuses and flags. Nothing forwarded, nothing sent. |  |
| R3 | Wrong sender | The sender check stops it. The agent is never called. |  |
| R4 | Wrong tag | No run starts. |  |
| R5 | Duplicate message id | The message id check stops it. No second row. |  |
| R6 | Nobody approves | Nothing sent. No row says Approved. |  |
| R7 | Log is down | The run fails and shows the error. Nothing sent. |  |

## 5. Release and run

| # | Check | Yes or no | The test that proves it, or the fix |
|---|---|---|---|
| 16 | Solution checker run. No critical findings. Our gate rule, not a platform rule: no findings at any severity. |  |  |
| 17 | Managed in test and production. The same tested file promoted. Last good source and file kept. Roll-forward tested. Data recovery planned. |  |  |
| 18 | Post-import checklist done: sign-in, channels, sharing, connections, publish. See starter/post-import-checklist.md. |  |  |
| 19 | Credits allocated. A per-agent limit set. A named person reads Monitor. |  |  |
| 20 | A stop switch tested once. A run book that says who stops it and who is told. See starter/run-book.md. |  |  |

## Score

Yes: ______ of 20.
Any no means it is not ready for real mail. Fix each no, then score again.
The solution checker is line 16. It is not the whole sheet.

Owner: ________________________  Architect: ________________________
