# Gate sample: one export of Bright Bikes Triage

Practice data only. This is a made-up export summary. No zip comes with it.
Run starter/gate-checklist.md on it. Find the failed checks. There are three.

## Request

- Solution: Bright Bikes Triage (BrightBikesTriage)
- Version: 1.0.0.1. The last release was 1.0.0.0.
- Stage: from dev to test
- Asked for by: maker@brightbikes.example.com
- Type: managed. The pipeline exported it once. The same file moves to every stage.

## Publisher

- Publisher: the default publisher of the dev environment
- Prefix: new

## Parts

| Part | Display name | Internal name |
|---|---|---|
| Agent | Bright Bikes - Inbox helper | new_BrightBikes_Agent |
| Cloud flow | Bright Bikes - Triage mail | (a cloud flow has no internal name) |
| Connection references | Bright Bikes - Outlook, Bright Bikes - Copilot Studio, Bright Bikes - Approvals | new_BrightBikes_Outlook, new_BrightBikes_CopilotStudio, new_BrightBikes_Approvals |
| Environment variable | Bright Bikes - Subject tag | new_BrightBikes_SubjectTag |
| Environment variable | Bright Bikes - Approver address | new_BrightBikes_ApproverAddress |
| Environment variable | Bright Bikes - Log location | new_BrightBikes_LogLocation |

Missing parts the solution needs: none found.

## Environment variables

| Variable | Default value | Current value |
|---|---|---|
| Bright Bikes - Subject tag | (empty) | (empty) |
| Bright Bikes - Approver address | (empty) | (empty) |
| Bright Bikes - Log location | (empty) | (empty) |

## Connectors

| Connector | Used in steps | Through |
|---|---|---|
| Office 365 Outlook, Copilot Studio and Approvals | 1, 4 and 5 | Connection references: Bright Bikes - Outlook, Bright Bikes - Copilot Studio and Bright Bikes - Approvals |
| Microsoft Dataverse | 3 and 6 | A direct connection. No connection reference. A connection id is in the export. |

## Cloud flow: Bright Bikes - Triage mail (ships off)

| Step | What it does | Values it uses |
|---|---|---|
| 1. When a new email arrives V3 | Starts on a new email in the Inbox. | Subject Filter: the Subject tag variable |
| 2. Check the sender | Stops unless the sender is the approver. | The Approver address variable |
| 3. Claim the email | Writes the message id to the log first. The table refuses a copy. | The Log location variable |
| 4. Call the agent | Calls Bright Bikes - Inbox helper. Waits for its answer. Read-only. | None |
| 5. Start and wait for an approval | Asks a person to approve the draft. | Assigned to: manager@brightbikes.example.com, typed in |
| 6. Update a row | Writes the decision into the log row. | The Log location variable |

There is no send step. Replies stay drafts.

## Scan results

- Passwords, keys or tokens found: none
- Agents in the solution: 1
- Display names with Test, Demo, Copy or (1): none
- Connectors not on the allow list: none

For the real thing, see the starter in pack/bright-bikes/starter. It was proved live on 14 December 2026.
