---
slug: foundations-environment-variables
title: Environment variables
level: 200
duration: 25
persona: A maker or architect who wants the Request Desk Helper to move without edits
products:
  - Power Apps
  - Copilot Studio
  - Power Platform
setup:
  floor:
    summary: You make three settings in your solution and have the tool read the limit. You change a value and watch the answer change.
    needs:
      - The Preview Request tool and the log flow, from the last steps.
      - Your own work address, for the approver setting. Never anyone else's.
  ceiling:
    summary: Setting values while importing into a test room is the autonomous path's job. This page shows what that screen looks like.
    needs:
      - A second, non-default test environment. Not needed here.
  own_account:
    - Learn's menu path is New, then More, then Environment variable.
    - Learn shows variables in the dynamic content list of solution flows. Our route proof's agent flow read them too.
    - A flow keeps the old value until it is saved, or turned off and on. Learn says so for cloud flows. We expect agent flows to match. TO VERIFY.
    - A secret uses Azure Key Vault. This lab teaches the idea only. You make no secret.
credits_estimate:
  floor: None in test runs, per Learn. Not measured by us yet.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Power Apps solutions and Copilot Studio (web). Three pictures from the task route proof.
  tenant: Not walked as a lesson yet. The route proof ran in a demo tenant.
  locale: en-US
ui_labels:
  - cs-test-your-agent
  - pp-environment-variable
  - pp-ev-current-value
  - pp-ev-default-value
  - pp-ev-display-name
  - pp-ev-type-decimal-number
  - export-value
status: preview
successor: null
first_win_minutes: 5
prev: foundations-connection-references
next: studio-human-approval
promise: The limit, the log folder and the approver live in settings. Change a setting, and the answer changes.
scenario: The desk's limit is 500 today. Next month it may be 300, and the test room needs its own folder and approver.
preview: true
placeholder: true
journeys:
  - task-agent
  - architect-tour
stage: foundations
harness: standard
access: Power Apps and Copilot Studio in your environment
licence_name: Copilot Studio with a work account. A trial licence can build and test.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: not-needed
  environment_variable: needed
  credits: not-needed
why: Going live should be a settings change, not a rebuild. With settings in variables, test and production each set their own values. Nothing in the agent or the flows needs editing.
model:
  plain: An environment variable is a sticky note on the box. The note says spending limit. Each room writes its own number on it.
  architect: >-
    Environment variables are solution parts that hold settings, so a helper moves while only values change. The default value belongs to the definition. The current value is a separate record, and it wins when both exist. Both can travel in an export, so keep dev current values out of it. Check the export for values before every import, and read the values back after.

    Types include decimal number, text, JSON, two options, data source and secret. Our route proof found a trap. Adding a part with its required parts pulled a dev value back in. Then the import overwrote the test value. In a managed solution, the definition and its current value are read-only on that screen. Learn says the value is an unmanaged part. Change it in the Default Solution, or import again with a settings file. Change the current value, never the default, because an upgrade overwrites the default. A flow sees a changed value only after it is saved, or turned off and on. If a trigger condition reads the value, turn the flow off and on. A secret type points at Azure Key Vault and never holds the secret itself.
traps:
  - trap: Typing 500 into the flow or the instructions.
    type: mistake
    breaks: Each change means a new edit and a new publish, in every room.
    fix: Read the limit from the variable. Change the value, never the build.
  - trap: Exporting with a dev current value attached.
    type: skip
    breaks: Test quietly uses your dev folder and your own address.
    fix: Set Export value to No for each current value before export. Give each target its own values.
  - trap: Adding a part with its required parts, just before export.
    type: mistake
    breaks: In our route proof it pulled a dev value back into the box. The import overwrote the test value. A later upgrade deleted it, and a settings file did not put it back.
    fix: Open the export zip before every import. A file named environmentvariablevalues.json means a value is in it. Read each value back after.
  - trap: Putting a password or key in a text variable.
    type: mistake
    breaks: Anyone who can read the solution or a run log can read the secret.
    fix: Use the secret type, which points at Azure Key Vault. Ask your admin. This lab needs none.
keep: Three settings in your solution and a tool that reads the limit. No dev values travel.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Make
    title: Three settings
    minutes: 8
    tool: Power Apps solutions
    outcome: Make the spending limit, the log folder and the approver address in your solution.
    steps:
      - instruction: In your solution, select the new button, then more, then {{ui:pp-environment-variable}} (1).
        screenshot:
          light: /screenshots/foundations-environment-variables/f5-new-environment-variable.light.webp
          dark: /screenshots/foundations-environment-variables/f5-new-environment-variable.dark.webp
          alt: The solution's New menu with More open. Environment variable is outlined.
          captured: 2026-12-14
          caption: Environment variable, in the new menu.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 609
                  y: 605
                  width: 237
                  height: 58
      - instruction: Type Request Desk - Spending Limit in {{ui:pp-ev-display-name}}. Pick {{ui:pp-ev-type-decimal-number}}. Set {{ui:pp-ev-default-value}} to 500 (1). Leave the current value empty. Save.
        help: The schema name gets your prefix, like rqd_RequestDesk_SpendingLimit.
        screenshot:
          light: /screenshots/foundations-environment-variables/f5-default-value.light.webp
          dark: /screenshots/foundations-environment-variables/f5-default-value.dark.webp
          alt: The New environment variable pane. Request Desk - Spending Limit, Decimal number. Default Value 500 is outlined.
          captured: 2026-12-14
          caption: A default of 500. No current value.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1505
                  y: 605
                  width: 396
                  height: 51
      - instruction: Make Request Desk - Log Folder and Request Desk - Approver Address, both as text, with no default.
        prompt: |-
          Log Folder, current value in dev: /Request Desk Lab/log
          Approver Address, current value in dev: your own work address
        help: Your own address only. Never a team or another person. No default means a new room must choose.
        see:
          kind: page
          says: Three notes. One has a safe default. Two must be set in every room.
    result_check: Three settings are listed in your solution. The limit has a default of 500. The other two have dev values only.
    reveal: The definitions travel. The values are what each room writes on the notes.
    check:
      question: Why leave the approver's default empty?
      correct:
        answer: So every room must choose its own approver on purpose.
        why: An empty default fails closed. A wrong default sends approvals to the wrong person.
      incorrect:
        answer: To save typing.
        why: Not the reason. It stops a room using someone else's address by accident.
    stuck:
      - problem: I cannot find {{ui:pp-environment-variable}} in the menu.
        fix: Open your solution first, then look under the new button's more menu.
  - verb: Use
    title: The limit in the tool
    minutes: 6
    tool: Copilot Studio agent flow designer
    outcome: The Preview Request tool says needs approval when a request is big.
    steps:
      - instruction: Open Preview Request. Pick the limit and the log folder from the environment variables list. Add them to the reply.
        help: The reply then shows which values were really used. Our route proof read them this way.
        see:
          kind: page
          says: Showing the values in the reply makes the effective value easy to check.
      - instruction: Add a compose step named Limit, after Decide. Then add needs_approval to the reply. Both fail closed.
        prompt: |-
          Limit = float(if(empty(string(limit)), '0', string(limit)))
          needs_approval = or(lessOrEquals(outputs('Limit'), 0), greater(total, outputs('Limit')), startsWith(item_code, 'ACC-'))
          Replace limit with the Request Desk - Spending Limit variable from the list.
        help: An empty limit becomes 0, so the answer is yes, not an error. We have not run this exact expression in a tenant yet.
        see:
          kind: page
          says: Yes when the total is over the limit. Yes when the limit is missing. Yes for any access request.
      - instruction: Publish. In {{ui:cs-test-your-agent}}, ask for four laptops. Read the answer (1). Then ask for two 24-inch screens.
        prompt: We need four laptops for new starters.
        help: Four laptops come to 3,400. That is over the 500 limit, so they need approval. Two screens is 320, so needs approval says no. Observed 2026-12-14 on the finished starter, four laptops at 3,400, desk-lead approval required, nothing logged. The flow now runs Prices, Check request, Decide, Limit, then the reply.
        screenshot:
          light: /screenshots/foundations-environment-variables/f5-test-four-laptops.light.webp
          dark: /screenshots/foundations-environment-variables/f5-test-four-laptops.dark.webp
          alt: 'Laptop request preview: quantity 4, total $3,400.00, desk-lead approval Required, nothing logged. The answer is outlined. The trace shows limit 500, needs_approval true.'
          captured: 2026-12-14
          caption: Four laptops need approval. 3,400 is over 500.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1316
                  y: 539
                  width: 475
                  height: 169
    result_check: Q06 says needs approval. Q05 does not. The number 500 appears nowhere in the flow.
    reveal: The tool reads a note, not a number. Each room can write a different number on it.
    check:
      question: The limit is empty in a new room. What should the tool do?
      correct:
        answer: Say every request needs approval.
        why: Fail closed. A person checks when the setting is missing.
      incorrect:
        answer: Treat every request as small, because there is no limit.
        why: Oh no. A missing setting would let every big request through.
    stuck:
      - problem: The variables are not in the dynamic content list.
        fix: Reopen the flow after making them. Still missing? Use Report a problem on this page. Read along.
  - verb: Check
    title: The value it really uses
    minutes: 6
    tool: Copilot Studio and Power Apps
    outcome: Read the effective values in the tool's trace, then keep dev values out of any export.
    steps:
      - instruction: Ask any request in the test pane. Open the tool's trace. Read the limit (1) and the log folder (2). Read the summary (3).
        help: Our picture is from the test room, where the limit was 750. Yours shows 500 or your current value.
        screenshot:
          light: /screenshots/foundations-environment-variables/f5-tool-effective-values.light.webp
          dark: /screenshots/foundations-environment-variables/f5-tool-effective-values.dark.webp
          alt: The Test your agent trace for the tool. Outlined 1 to 3. The limit output of 750, the logfolder output with a test folder, and the execution summary.
          captured: 2026-12-13
          caption: The values the tool really used, in its own trace.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=limit (Number)"
              - n: 2
                selector: "text=logfolder (String)"
              - n: 3
                selector: "text=Execution summary"
      - instruction: Set the limit's {{ui:pp-ev-current-value}} to 300. Open Preview Request, then save and publish it. Ask for two screens again. Now it needs approval.
        help: The current value wins over the default. A flow keeps the old value until it is saved, or turned off and on. Learn says so.
        see:
          kind: page
          says: Default is the fallback. Current is what this room uses.
      - instruction: Edit each setting. Under Advanced, set {{ui:export-value}} to No (1). Do it for all three settings.
        help: Seen on 2026-12-14. There is no remove button for a current value. Export value No leaves it out of the export. It stays in this dev room.
        screenshot:
          light: /screenshots/foundations-environment-variables/f5-export-value-off.light.webp
          dark: /screenshots/foundations-environment-variables/f5-export-value-off.dark.webp
          alt: "Edit the Spending Limit setting, Advanced. Export value No is outlined: the current value is removed from the export."
          captured: 2026-12-14
          caption: "Export value off: the current value stays behind."
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1496
                  y: 492
                  width: 400
                  height: 151
    result_check: The trace showed the values the tool used. With 300, two screens needed approval. No dev value is left in the solution.
    reveal: You proved the effective value, then made sure your dev folder and your address stay home.
    check:
      question: You set Export value to No. Is the current value gone from dev?
      correct:
        answer: No. It stays in dev. It just no longer travels.
        why: Export value No keeps it out of the box, not out of the room.
      incorrect:
        answer: Yes. Dev now uses the default.
        why: Not so. Dev keeps its value. Only the export changes.
    stuck:
      - problem: The answer did not change after I set 300.
        fix: Open Preview Request, save it and publish it again. A flow keeps the old value until it is saved. Still the same? Start a new test chat.
  - verb: Look
    title: What the test room will show
    minutes: 5
    tool: This page
    outcome: Know the two screens test will show, and the one check to do before every import.
    steps:
      - instruction: Read our test import's variables step. It listed every setting (1), even the one with a default. We typed test values (2) (3), then imported (4).
        help: The default 500 was filled in. Changing it showed a Reset link. Learn says the import skips a setting that only has a default. Our run listed it anyway. Check the step, then read every value back.
        screenshot:
          light: /screenshots/foundations-environment-variables/f5-import-variables.light.webp
          dark: /screenshots/foundations-environment-variables/f5-import-variables.dark.webp
          alt: The Import a solution Environment Variables step. Outlined 1 to 4. Three updates needed, a test log folder, a spending limit of 750 with Reset, and Import.
          captured: 2026-12-13
          caption: Our test import. Every setting listed, with test values typed.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=updates needed"
              - n: 2
                selector: "text=Log Folder"
              - n: 3
                selector: "text=Spending Limit"
              - n: 4
                selector: "role=button[name='Import']"
      - instruction: Read the same setting after the import. The managed notice (1), the default (2) and the current value (3) are read-only.
        help: The notice says the definition cannot be edited because it is in a managed solution. Learn says the value is an unmanaged part. Change it in the Default Solution, or import again with a settings file.
        screenshot:
          light: /screenshots/foundations-environment-variables/f5-default-vs-current.light.webp
          dark: /screenshots/foundations-environment-variables/f5-default-vs-current.dark.webp
          alt: The Spending Limit variable in the test room. Outlined 1 to 3. The managed solution notice, Default Value 500 and Current Value 750, both greyed out.
          captured: 2026-12-13
          caption: Default 500, current 750, both read-only in managed.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=This environment variable definition cannot be"
              - n: 2
                selector: "text=Default Value"
              - n: 3
                selector: "text=Current Value"
      - instruction: Write the rule on your build card. Check the zip before every import. Read every value back after.
        see:
          kind: page
          says: A file named environmentvariablevalues.json in the zip means a dev value is travelling. Stop and fix it first.
    result_check: You can say what test's import will ask for. You know the one check that catches a dev value.
    reveal: The screen will not warn you about a dev value. The file in the zip is the warning.
    check:
      question: Your export zip holds environmentvariablevalues.json. What do you do?
      correct:
        answer: Stop. Set Export value to No for each dev value, then export again.
        why: Our route proof saw that file overwrite a test value on import.
      incorrect:
        answer: Import it. The test values will win.
        why: Not in our proof. The import overwrote the test value with the dev one.
    stuck:
      - problem: I do not know how to look inside an export.
        fix: An export is a zip file. Open it like any zip and read the file names. The autonomous path walks an export.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: A variable has a default of 500 and a current value of 300. Which does the tool use?
      options:
        - text: 300, the current value
          correct: true
          why: When both exist, the current value wins.
        - text: 500, the default
          correct: false
          why: The default is only the fallback when there is no current value.
    - type: multiple
      question: Before you import into test, what do you do? Pick all that apply.
      options:
        - text: Check the export holds no environmentvariablevalues.json
          correct: true
          why: That file means a dev value is travelling.
        - text: Have test values ready for every setting
          correct: true
          why: Learn says a setting with only a default is not asked for. Our run asked anyway. Be ready for both.
        - text: Delete the variables, so nothing can go wrong
          correct: false
          why: Then the flows have nothing to read in test.
        - text: Trust the defaults, and skip reading the values back
          correct: false
          why: Do not trust it. A dev value can travel and overwrite the test value. Read every value back.
    - type: single
      question: Where does a password belong?
      options:
        - text: In Azure Key Vault, pointed at by a secret-type variable
          correct: true
          why: The variable holds a reference, not the secret.
        - text: In a text variable, with a clear name
          correct: false
          why: Anyone who reads the solution or a run log could read it.
finish:
  takeaways:
    - Settings that change per room go in environment variables.
    - The current value wins over the default.
    - Check the zip before every import. Read the values back after.
  cleanup:
    - Keep all three settings. The approval step reads them.
    - Set the limit's current value back to empty if you want the default of 500.
sources:
  - title: Environment variables overview (Microsoft Learn, page dated 2026-10-09)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/environmentvariables
  - title: Use environment variables in solution flows, and when a flow sees a new value (Microsoft Learn, page dated 2026-04-27, read 2026-12-14)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/environmentvariables-power-automate
  - title: Troubleshoot environment variables, default-only values at import (Microsoft Learn, read 2026-12-14)
    url: https://learn.microsoft.com/troubleshoot/power-platform/dataverse/working-with-solutions/dataverse-environment-variables
  - title: Update environment variables, current value not default (Microsoft Learn, read 2026-12-14)
    url: https://learn.microsoft.com/power-platform/guidance/coe/faq#update-environment-variables
  - title: Environment variables for Azure Key Vault secrets (Microsoft Learn, page dated 2026-01-09)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/environmentvariables-azure-key-vault-secrets
---

## Best practice

- Use a variable only for a setting that really differs between environments.
- Name it by meaning, not by stage. Request Desk - Spending Limit, never ProdLimit.
- Give it a safe default, or none. Export no current value.
- Fail closed. An empty or odd value means a person checks.
- Before every import, look in the zip for environmentvariablevalues.json. After it, read every value back.
- A value used in a trigger condition needs the flow turned off and on. Our evidence run saw this on the standard route.
- A release gate we use reads the values that travel with the package, and fails dev values.

## Practise it without a tenant

The [Solution Explorer](../../solution-explorer/) shows one solution in dev and in test, with different values on the same notes. Say which value each room really uses.
