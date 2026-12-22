# Release gate checklist

Keep this. Run it on every release of the helper, before anyone approves.
Every check is a yes or a no. The same export always gets the same answers.
The checks are plain rules. No AI decides a result.
This gate comes from real practice, made general.

## 1. How the gate decides

- There are two results only: Approved or Rejected.
- Every check says yes? Then a named person is asked. Their yes means Approved.
- One no is a failed check. The result is Rejected. Nothing is deployed.
- Cannot tell? That is a no. "Not verifiable" counts as a failed check.
- Count each check once, even if it fails in two places.

## 2. The checks

| # | Check | Yes when | If no, fix it like this |
|---|---|---|---|
| 1 | Version | Four whole numbers with dots, like 1.0.0.1. Higher than the last release. | Set a four-part version that climbs. |
| 2 | Publisher | Your own publisher, not the default one. Its prefix has 2 to 8 characters and starts with a letter. | Make your own publisher. Build the parts under it. A new publisher does not rename old parts. |
| 3 | Display names | Each part reads `<Product> - <Name>`. No Test, Demo, Copy or (1). | Rename the display name. |
| 4 | One agent | The solution holds one agent. | Move each extra agent to its own solution. |
| 5 | Connection references | Every connector step uses a connection reference. The export holds no connection id. | Add one connection reference per connector. Point each step at it. |
| 6 | Empty variables | Every environment variable ships with no default value and no current value. This rule is for Bright Bikes Triage. | Remove the values. Each environment sets its own. |
| 7 | Nothing typed in | No email address, web address or id is typed into a workflow or an agent. | Put the value in an environment variable. Use the variable. |
| 8 | No secrets | No password, key or token anywhere in the export or its settings. | Remove it. Ask your admin about a Key Vault secret. |
| 9 | Allowed connectors | Every connector is on your allow list. Unknown counts as no. | Remove the connector, or ask your admin to review it. |
| 10 | A person approves | A person says yes before anything is sent or changed. The helper's own log rows do not count. | Add a human review step before the change. |
| 11 | Nothing missing | Every part the solution needs is inside it. It needs no unapproved solution. | Add the missing part. |

The lab allow list: Office 365 Outlook, Microsoft Dataverse, Microsoft Copilot Studio and Approvals. Your admin keeps the real list.

## 3. The gate fails closed

Each of these means Rejected. Nothing is deployed.

- No approver is set up.
- Nobody answers before the deadline. The request must start again.
- The check cannot run, or a file cannot be read.
- Any error before a decision.
- The person who asked answers "I cannot confirm".

A late answer changes nothing. If the gate flows are off, nothing is approved.

## 4. How to write the result

Rejected:

> Failed checks (N). This release cannot be deployed until the failed checks below are fixed.
> Please fix all of them and request the deployment again.

Approved:

> All checks passed. A named person said yes. The release moves to the next stage.

## 5. Who owns what

| Who | What it is | What it does | What it is not |
|---|---|---|---|
| Deployment identity | A service principal, added as an application user | Imports the managed solution into each stage. Learn names Deployment Pipeline Administrator in the host and System Administrator in each target. | Not a person. Not the runtime connection. |
| Runtime connection | The four connections in each environment: Outlook, Dataverse, Copilot Studio and Approvals | Runs the helper's steps every day. Bound in each environment, separately. | Not the deployment identity. |
| Maker | You, building in dev | Asks for a deployment. Fixes failed checks. | Needs no import rights in test or production. Never approves their own release. |
| Approver | A named person | Says yes or no at the gate. | Not the person who asked for the release. |

## 6. Your stages

Draw your belt here. One box per room. One gate between each pair.

```
[ Dev ] --gate--> [ Test ] --gate--> [ Production ]
```

- Host (runs the belt, nobody builds here): ______________________
- Dev (you build, unmanaged): ______________________
- Test (managed copy, checks and replay): ______________________
- Production (managed copy, real use): ______________________

## 7. My release record

| Date | Version | From and to | Failed checks | Result | Approver |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
