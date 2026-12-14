# Post-import checklist: ship the triage helper to test

Fill this in when you ship Bright Bikes Triage from dev to test. Keep it.
Every line is a yes or a no. A no means stop. Fix it in dev, then ship again.

## 1. Before you export (in dev)

- [ ] Bright Bikes - Triage mail is off in dev. It says off.
- [ ] You published all changes before the export.
- [ ] You picked the managed choice.
- [ ] The version number climbed. Old: ________ New: ________
- [ ] The solution checker ran. You read its results.
- [ ] Bright Bikes - Triage mail is still off in dev after the export.
- [ ] The managed zip is in a release folder. Its name has the version.

## 2. Before you import (in test)

Prove that nothing can start a live run. Write your test values first.

| Check | Your test value | Yes or no |
|---|---|---|
| Test is not Default, and holds no real customer mail | Test name: |  |
| The zip is the managed one you just saved | Version: |  |
| Outlook and Dataverse connections: your own, made in test | Account: |  |
| Copilot Studio and Approvals connections: your own, made in test | Account: |  |
| Subject tag | [Bright Bikes TEST] |  |
| Approver address | Your own address only |  |
| Log location | The test environment's address, never dev |  |

Look inside the zip for environmentvariablevalues.json. If it is there, it carries dev values that can overwrite your test values. Send no tagged mail while you import. A flow arrives in the state it was exported in. Check the mail flow the moment the import ends.

## 3. After the import (in test)

| Check | What to look for | Yes or no |
|---|---|---|
| Solution type | Bright Bikes Triage shows as managed, with the new version. |  |
| Layers | The mail flow has no unmanaged layer on top. |  |
| Mail flow | Bright Bikes - Triage mail is off, and still off after a reload. |  |
| Connection bindings | Each connection reference uses your own test connection. |  |
| Variable values | The three values match part 2. Read each one back. |  |
| Sign-in settings | Set again in test if the agent uses manual sign-in. They do not travel. |  |
| Channels | No channel is set up in test yet. Channels do not travel. |  |
| Sharing | Only you can use the agent in test. Sharing does not travel. |  |
| Turning on | You did not turn the mail flow on in test. Turning it on starts runs. |  |
| No edits in test | You changed nothing in test. Every fix goes to dev. |  |

Monitoring settings (Application Insights) do not travel either. Set them in test only if you use them.

## 4. Keep

- [ ] The managed zip, with its version in the name.
- [ ] The unmanaged source, still in dev.
- [ ] This checklist, filled in.
