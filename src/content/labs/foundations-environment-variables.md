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
      - The Preview Request tool and the log flow from the connection references lab.
      - Your own work address, for the approver setting. Never anyone else's.
  ceiling:
    summary: Setting values while importing into a test room is the autonomous path's job. This page shows what that screen looks like.
    needs:
      - A second, non-default test environment. Not needed here.
  own_account:
    - Learn's menu path is New, then More, then Environment variable.
    - Learn shows variables in the dynamic content list of solution flows. Our test agent flow read them too.
    - A flow keeps the old value until it is saved, or turned off and on. Learn says so for cloud flows. We expect agent flows to match. TO VERIFY.
    - A secret uses Azure Key Vault. This lab teaches the idea only. You make no secret.
credits_estimate:
  floor: None in test runs, per Learn. Not measured by us yet.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Power Apps solutions and Copilot Studio (web). Three pictures from our test run.
  tenant: Not walked as a lesson yet. The pictures come from a demo tenant.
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
promise: Change a limit, not the flow's rules. See when two screens need approval.
scenario: Two screens cost 320. The desk wants to lower its limit from 500 to 300. Predict the answer at each limit.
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

    Types include decimal number, text, JSON, two options, data source and secret. Our test run found a trap. Adding a part with its required parts pulled a dev value back in. Then the import overwrote the test value. In a managed solution, the definition and its current value are read-only on that screen. Learn says the value is an unmanaged part. Change it in the Default Solution, or import again with a settings file. Change the current value, never the default, because an upgrade overwrites the default. A flow sees a changed value only after it is saved, or turned off and on. If a trigger condition reads the value, turn the flow off and on. A secret type points at Azure Key Vault and never holds the secret itself.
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
    breaks: In our test it pulled a dev value back into the box. The import overwrote the test value. A later upgrade deleted it, and a settings file did not put it back.
    fix: Open the export zip before every import. A file named environmentvariablevalues.json means a value is in it. Read each value back after.
  - trap: Putting a password or key in a text variable.
    type: mistake
    breaks: Anyone who can read the solution or a run log can read the secret.
    fix: Use the secret type, which points at Azure Key Vault. Ask your admin. This lab needs none.
keep: Three settings and the two screen checks. For the approval drill, put the limit back to 500 and check it in the trace.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Make
    title: Three settings
    minutes: 8
    tool: Power Apps solutions
    outcome: Make the spending limit, the log folder and the approver address in your solution.
    steps:
      - instruction: In your solution, select New, then More, then {{ui:pp-environment-variable}} (1).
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
        help: The Name box fills itself in. After rqd_, type RequestDesk_SpendingLimit. The starter uses that name.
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
        help: Under {{ui:pp-ev-current-value}}, select New value and type it. Your own address only, never a team.
        see:
          kind: page
          says: Three notes. One has a safe default. Two must be set in every room.
    result_check: Three settings are listed in your solution. The limit has a default of 500. The other two have dev values only.
    reveal: The definitions travel. The values are what each room writes on the notes.
    check:
      question: Why leave the approver's default empty?
      correct:
        answer: So every room must choose its own approver on purpose.
        why: Each room must choose. A wrong default sends approvals to the wrong person.
      incorrect:
        answer: To save typing.
        why: Not the reason. It stops a room using someone else's address by accident.
    stuck:
      - problem: I cannot find {{ui:pp-environment-variable}} in the menu.
        fix: Open your solution first. Then look under New, then More.
  - verb: Use
    title: The limit in the tool
    minutes: 6
    tool: Copilot Studio agent flow designer
    outcome: Compare four laptops with two screens in Preview Request. Check which needs approval.
    steps:
      - instruction: Open Preview Request. Pick the limit and the log folder from the environment variables list. Add them to the reply.
        help: The reply then shows which values were really used.
        see:
          kind: page
          says: Showing the values in the reply makes the effective value easy to check.
      - instruction: Add a compose step named Limit after Decide. Add a yes or no output, needs_approval. When unsure, say yes.
        prompt: |-
          Limit = float(if(empty(string(limit)), '0', string(limit)))
          needs_approval = or(lessOrEquals(outputs('Limit'), 0), greater(outputs('Decide')?['total'], outputs('Limit')), startsWith(outputs('Check_request')?['item_code'], 'ACC-'))
          Replace limit with the Request Desk - Spending Limit variable from the list.
        help: An empty limit becomes 0, so the answer is yes, not an error. We have not run this exact expression in a tenant yet.
        see:
          kind: page
          says: Yes when the total is over the limit. Yes when the limit is missing. Yes for any access request.
      - instruction: Publish. In {{ui:cs-test-your-agent}}, ask for four laptops. Read the answer (1). Then ask for two 24-inch screens.
        prompt: We need four laptops for new starters.
        help: Four laptops come to 3,400. That is over 500, so they need approval. Two screens is 320, so they do not.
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
    result_check: Four laptops need approval. Two screens do not. The number 500 appears nowhere in the flow.
    reveal: The tool reads a note, not a number. Each room can write a different number on it.
    check:
      question: The limit is empty in a new room. What should the tool do?
      correct:
        answer: Say every request needs approval.
        why: When unsure, a person checks. That is called failing closed.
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
        help: Our picture is from the test room, where the limit was 750. Its message is from an older rule, 1 to 20.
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
        help: Under {{ui:pp-ev-current-value}}, select New value and type it. It wins over the default. A flow keeps the old value until it is saved, or turned off and on. Learn says so.
        see:
          kind: page
          says: Default is the fallback. Current is what this room uses.
      - instruction: Edit each setting. Under Advanced, set {{ui:export-value}} to No (1). Do it for all three settings.
        help: Export value No keeps the value out of the export. It stays in this dev room. Do not remove the value from this environment.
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
    result_check: At 500, the two screens needed no approval. At 300, they did. The trace shows the limit. Dev values stay out of the export.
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
      - instruction: Add two checks to your build card. Inspect the zip before import. Read back each value after.
        see:
          kind: page
          says: A file named environmentvariablevalues.json in the zip means a dev value is travelling. Stop and fix it first.
    result_check: You can say what test's import will ask for. You know the one check that catches a dev value.
    reveal: The screen will not warn you about a dev value. The file in the zip is the warning.
    check:
      question: Your export zip holds environmentvariablevalues.json. What do you do?
      correct:
        answer: Stop. Set Export value to No for each dev value, then export again.
        why: Our test saw that file overwrite a test value on import.
      incorrect:
        answer: Import it. The test values will win.
        why: Not in our test. The import overwrote the test value with the dev one.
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
    - For the approval drill, set the current limit back to 500. Save and publish Preview Request again. Check that two screens now need no approval.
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
- A value used in a trigger condition needs the flow turned off and on.
- A good release check reads the values in the package. It fails dev values.

## Practise it without a tenant

The [Solution Explorer](../../solution-explorer/) shows one solution in dev and in test, with different values on the same notes. Say which value each room really uses.
