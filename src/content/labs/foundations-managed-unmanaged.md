---
slug: foundations-managed-unmanaged
title: "Managed or unmanaged: ship it to test"
level: 300
duration: 40
persona: Makers and architects who ship a helper from dev to test
products:
  - Copilot Studio
  - Power Apps
setup:
  floor:
    summary: Sort the boxes, read the layers and fill the checklist on paper. The floor needs no tenant and uses no credits.
    needs:
      - This page, and a pen or a text editor.
      - The Bright Bikes pack. You use starter/post-import-checklist.md.
  ceiling:
    summary: Export the triage solution from dev as managed. Import it into test with its mail flow off. Then check it layer by layer.
    needs:
      - These steps follow the standard route, proven live on 14 December 2026. On the newer workflow designer, a live upgrade dropped a connection binding and a variable. Move the helper on the standard route only.
      - The triage solution in dev, from the setup lab or the build lab. Its mail flow, Bright Bikes - Triage mail, is off.
      - A test environment that is not Default. It needs Dataverse. Ask your admin.
      - The right to export in dev and import in test. Learn names roles such as System Customizer. Check your own roles. TO VERIFY.
      - Four connections of your own, made in test before you import. They are Outlook, Dataverse, Copilot Studio and Approvals.
  own_account:
    - Use your own account. Do not use a shared mailbox.
    - Point the log location at test. Never point test at the dev log.
    - Ask who pays for credits in test before you start.
  cost:
    could_cost:
      - Exporting and importing start no runs. In our live run, the mail flow arrived off.
      - This lab runs nothing. A test email later is 6.78 credits metered on our standard design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. On the newer designer route we measured 61.7, all billed.
      - A mail flow left on in test runs on every matching email.
    limit:
      - Keep the mail flow off in test. Do not turn it on in this lab.
      - An agent limit turns the agent off, not the flows that call it. Your switch stops new runs now.
      - Ask your admin for a fixed credit allocation for the test environment, with no tenant draw and no pay-as-you-go plan.
credits_estimate:
  floor: None measured. The floor is reading and paper practice. It starts no runs.
  ceiling: Export and import start no runs. In our live run the mail flow arrived off. This lab runs nothing. A later test email is 6.78 credits metered, 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026.
# A draft: nobody has walked this page yet. It shows "Not walked yet".
last_verified: 2026-12-13
verified_on:
  surface: Power Apps solutions, Power Automate and Copilot Studio (not walked on screen yet)
  tenant: The steps follow the E5 live run on 14 December 2026, done through the API with no browser. Not walked on screen yet.
  locale: en-US
ui_labels:
  - pp-advanced-settings
  - pp-before-you-export
  - pp-download-log-file
  - pp-export-as
  - pp-import-a-solution
  - pp-import-solution
  - pp-missing-dependencies
  - pp-publish-all-changes
  - pp-run-solution-checker-on-export
  - pp-see-solution-layers
  - pp-show-dependencies
  - pp-stage-for-upgrade
  - pp-this-device
  - pp-version-number
  - sr-flow-enabled
  - sr-reestablish-connections
  - sr-turn-off
status: preview
successor: null
first_win_minutes: 4
starter_pack: bright-bikes
prev: level-300-measure-and-scale
next: foundations-pipelines
promise: You will know which box goes where. The helper ships to test as a sealed box, switched off.
scenario: The helper works in dev. Now a second person wants to try it in test.
preview: true
journeys:
  - autonomous-agent
  - architect-tour
stage: foundations
harness: any
access: "Floor on paper. Ceiling: dev, test, Copilot Studio"
licence_name: Copilot Studio access in dev and test, for the ceiling only. Ask your admin.
infrastructure:
  licence: optional
  environment: optional
  solution: optional
  publisher: optional
  connection_reference: optional
  environment_variable: optional
  credits: optional
why: Test proves the helper works in a room where you did not build it. A sealed box stops quick fixes that drift away from dev. Checking the layers shows that what runs is what you shipped.
model:
  plain: Unmanaged is the box you are still packing. Managed is the sealed box you ship. You can look inside a sealed box, but you do not change it there.
  architect: Build unmanaged in dev. Export it as managed for test. You cannot export a managed solution. You cannot import it where its unmanaged source lives. Managed properties can let some parts change in test. This lab forbids that. Most parts take the top layer. Model-driven apps, forms and site maps merge. An edit in test adds an unmanaged layer that hides later releases. Deleting a managed solution removes its parts, and the data in its custom tables. Deleting an unmanaged one removes only the box. Upgrade removes parts the new version drops. {{ui:pp-stage-for-upgrade}} keeps both until you apply it. Update leaves dropped parts behind. Keep each release zip and the last good source. Recover by rolling forward with a higher version. An older managed zip is not a general way back. A flow imports in the state it was exported in. Export with the trigger off, and read the state back after every import. In our live run, the import also published the agent by itself.
traps:
  - trap: Upgrading with the trigger on
    type: mistake
    breaks: The new version could run on real mail before you check it.
    fix: Switch the trigger off before you upgrade. In our live test, a flow turned off stayed off across the upgrade.
  - trap: Importing an older zip to undo a change
    type: mistake
    breaks: In our live test, the tools accepted an older zip and left a mixed state.
    fix: Fix it in dev and ship a higher version. Roll forward, never back.
  - trap: Fixing a bug straight in test
    type: mistake
    breaks: The fix makes an unmanaged layer on top. Your next release seems not to apply.
    fix: Fix it in dev. Ship a new managed version with a higher number.
  - trap: Importing the unmanaged zip into test
    type: mistake
    breaks: Test becomes a second workshop. Deleting it later leaves every part behind.
    fix: Export as managed for test. Keep the unmanaged box in dev only.
  - trap: Deleting the managed solution to start again
    type: mistake
    breaks: It removes its parts, and any data in its custom tables.
    fix: Roll forward from dev with a higher version. Delete only on purpose.
  - trap: Keeping only the managed zip
    breaks: You cannot edit or export a sealed box. An older zip is not a safe way back.
    fix: Keep the unmanaged source in dev, and every release zip. Practise recovery with a higher version.
  - trap: Exporting with the trigger on
    type: mistake
    breaks: A flow imports in the state it was exported in. The mail flow would wake in test on the first tagged email.
    fix: Turn the mail flow off in dev before you export. Read its state back after every import.
  - trap: Skipping the off check after import
    breaks: The mail flow could wake on test mail. Each run that reaches the agent uses credits.
    fix: Check the mail flow says off before any test. Reload and check again.
keep: The triage solution, managed, in test. The managed zip, saved with its version. A filled post-import checklist.
scenario_id: bb-triage-ship
exercises:
  - verb: Sort
    title: Sealed box or open box
    minutes: 5
    tool: This page
    outcome: Say which box goes in dev, and which goes in test.
    steps:
      - instruction: Read the plain words box near the top of this page.
        see:
          kind: page
          says: Unmanaged is the open box you are still packing. Managed is the sealed box you ship.
      - instruction: Max builds the helper in dev. Which box does dev hold?
        see:
          kind: page
          says: The open box. Dev is where you pack, unpack and fix.
      - instruction: Max ships the helper to test. Which box does test hold?
        see:
          kind: page
          says: The sealed box. In test you look inside. You do not change it.
      - instruction: A tester spots a typo in the helper in test. Where does Max fix it?
        see:
          kind: page
          says: In dev. Then Max ships a new sealed box with a higher version number.
    result_check: You can say which box each room holds, and where a fix goes.
    reveal: A sealed box keeps test honest. What runs in test is what you shipped, and nothing else.
    check:
      question: Max finds a bug while trying the helper in test. Where does the fix go?
      correct:
        answer: Into dev. Then a new managed version goes to test.
        why: Test only ever gets sealed boxes. Fixes start where you pack.
      incorrect:
        answer: Straight into test, because it is faster.
        why: Oops, a slipped chain! A fix in test hides the next release.
    stuck:
      - problem: I cannot find the plain words box.
        fix: Scroll to the top of this page. It sits under the finish line.
  - verb: Stack
    title: Read the layers, on paper
    minutes: 8
    tool: This page and the checklist
    outcome: Read a stack of layers and say which one runs.
    steps:
      - instruction: Read the stack from the bottom up. The system layer is first. Each managed box sits above it, newest on top. One unmanaged layer sits above them all.
        see:
          kind: page
          says: The top layer usually wins. That is the one that runs.
      - instruction: Try this. The mail flow in test has two layers. The bottom one is Bright Bikes Triage 1.0.0.1, managed. The top one is an edit made in test. Which one runs?
        see:
          kind: page
          says: The edit on top. It is an unmanaged layer, so it wins.
      - instruction: Now Max ships 1.0.0.2 with a fix. The test edit is still on top. Does the fix show?
        see:
          kind: page
          says: No. The old edit still wins. Learn has a command to remove that layer. It cannot be undone, so ask first. Then fix only in dev.
      - instruction: Find the layers row in part 3 of the post-import checklist. You check it after every import.
        see:
          kind: file
          file: starter/post-import-checklist.md
          says: The row asks for no unmanaged layer on top.
          start: 37
          lines: 1
    result_check: You can read a stack and say which layer runs. You know why an edit in test hides a release.
    reveal: Most parts take the top layer. Model-driven apps, forms and site maps merge instead. A flow is not one of those, so the top wins.
    check:
      question: Your new release is in test, but the old behaviour still shows. What is the likely cause?
      correct:
        answer: Someone edited it in test. That unmanaged layer sits on top.
        why: The top layer wins. The edit hides your release.
      incorrect:
        answer: The import must have failed without a word.
        why: Not quite, a flat pedal! The import worked. The edit on top hides it.
    stuck:
      - problem: I am not sure which layer is on top.
        fix: The newest managed box sits above older ones. Any unmanaged layer sits above them all.
  - verb: Export
    title: A sealed box from dev (ceiling)
    minutes: 10
    tool: Power Apps solutions
    outcome: Export the triage solution from dev as managed, with a higher version.
    steps:
      - instruction: In dev, open the Bright Bikes Triage solution. Check Bright Bikes - Triage mail says off (1).
        help: Export it off. Learn says a flow imports in the state it was exported in. In our live run, it left dev off and arrived in test off. On? Turn it off with {{ui:sr-turn-off}} first. No dev, or no triage solution? Read these steps. Then fill part 1 of the checklist with what you expect. That is the floor.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-dev-mail-off.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-dev-mail-off.dark.webp
          alt: The dev solution, Cloud flows. Bright Bikes - Triage mail, status Off, is outlined.
          captured: 2026-12-14
          caption: The mail flow must say off before you export.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 394
                  y: 436
                  width: 1487
                  height: 68
      - instruction: In the solutions list, pick Bright Bikes Triage and export the solution. In {{ui:pp-before-you-export}}, select {{ui:pp-publish-all-changes}} (1). Then move on.
        help: Only published parts are exported. Does this step change the mail flow's state? TO VERIFY. You check it again at the end. In our run, the button said Export solution.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-before-you-export.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-before-you-export.dark.webp
          alt: "{{ui:pp-before-you-export}}. {{ui:pp-publish-all-changes}} and Publish are outlined."
          captured: 2026-12-14
          caption: Publish all changes before you go on.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1524
                  y: 46
                  width: 389
                  height: 215
      - instruction: Under {{ui:pp-export-as}} (1), pick the managed choice. Check that {{ui:pp-version-number}} (2) is higher than last time.
        help: Learn says the number climbs by itself, and you can type your own. The starter begins at 1.0.0.0, so 1.0.0.1 comes next. Our picture says 1.0.0.2, because test already had 1.0.0.1.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-export-as-version.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-export-as-version.dark.webp
          alt: Export this solution, both outlined. 1, {{ui:pp-export-as}}, Managed (recommended). 2, {{ui:pp-version-number}} 1.0.0.2.
          captured: 2026-12-14
          caption: Managed, and a number higher than last time.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1499
                  y: 229
                  width: 407
                  height: 252
              - n: 2
                box:
                  x: 1499
                  y: 91
                  width: 407
                  height: 118
      - instruction: Tick {{ui:pp-run-solution-checker-on-export}} (1). Finish the export. Save the zip in a release folder, with the version in its name.
        help: The checker reads the parts. It does not run them. It finds some problems, not all of them.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-run-checker-ticked.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-run-checker-ticked.dark.webp
          alt: Export this solution. {{ui:pp-run-solution-checker-on-export}}, ticked, is outlined. The export was cancelled.
          captured: 2026-12-14
          caption: Tick the checker, then finish the export.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1489
                  y: 904
                  width: 318
                  height: 58
      - instruction: Check that the mail flow in dev still says off. Then tick part 1 of the post-import checklist.
        see:
          kind: file
          file: starter/post-import-checklist.md
          says: Seven ticks. The sixth one asks again if the mail flow is off.
          start: 6
          lines: 9
    result_check: You have a managed zip with a higher version. The mail flow in dev still says off.
    reveal: The zip is a release. Keep it with its number. Your open box stays in dev, so you can always fix and ship again.
    check:
      question: You lose the zip. Can you export the managed copy from test instead?
      correct:
        answer: No. You cannot export a managed solution.
        why: Keep every release zip. Keep the open box in dev too.
      incorrect:
        answer: Yes. Export it from test like any other.
        why: Whoops, a wobbly wheel! A sealed box cannot be exported again.
    stuck:
      - problem: I have no dev or test environment.
        fix: That is the floor. Read the steps. Fill the checklist with what you expect to see.
      - problem: I cannot find the managed choice.
        fix: Check you picked the solution in dev. Only an unmanaged solution can be exported as managed.
      - problem: The checker found problems.
        fix: Read the results. Fix them in dev. Then export again with a higher version.
  - verb: Import
    title: The sealed box into test (ceiling)
    minutes: 10
    tool: Power Apps solutions
    outcome: Import the managed zip into test, with your own test connections and values.
    steps:
      - instruction: Fill part 2 of the post-import checklist before you import. It proves nothing can start a live run.
        help: Make your four test connections before you import. They are Outlook, Dataverse, Copilot Studio and Approvals. The import picks existing connections. It cannot make them for you. Then look inside the zip for environmentvariablevalues.json. Dev values in it can overwrite your test values. An upgrade can also delete a value. Read every value back after every import.
        see:
          kind: file
          file: starter/post-import-checklist.md
          says: Your own test connections, the TEST subject tag, your own address and a test log.
          start: 16
          lines: 15
      - instruction: Go to test. Select {{ui:pp-import-solution}} (1). Pick {{ui:pp-import-a-solution}}, then {{ui:pp-this-device}}. Choose your managed zip.
        help: Never import it into the dev that holds the open box. Learn says a managed copy cannot go there.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/asi-import-solution.light.webp
          dark: /screenshots/foundations-managed-unmanaged/asi-import-solution.dark.webp
          alt: The test Solutions page. {{ui:pp-import-solution}} in the command bar is outlined.
          captured: 2026-12-14
          caption: In test, Import solution sits above the list.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 460
                  y: 54
                  width: 183
                  height: 67
      - instruction: "Bind each connection reference to your own test connection (1). Then set the three values for test, on the next page."
        help: At {{ui:sr-reestablish-connections}}, the import picks your existing connections. Check each of the four references uses your test connection. Use the values from part 2. Is there an option under {{ui:pp-advanced-settings}} to turn flows on after import? Leave it clear. TO VERIFY on screen.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-import-connections.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-import-connections.dark.webp
          alt: "Import a solution, Connections. Each Bright Bikes reference has a green check. The four references are outlined."
          captured: 2026-12-14
          caption: "Each reference uses your own test connection."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 829, y: 384, width: 1045, height: 335 }
      - instruction: "Finish the import. Did it fail? Select {{ui:pp-show-dependencies}}, then \"{{ui:pp-download-log-file}}\" (1). The log names the missing part. Add it to the solution, or import its own solution first. Done? Check the mail flow says off at once."
        help: "A failed import shows a red bar: it failed due to missing dependencies. {{ui:pp-show-dependencies}} opens {{ui:pp-missing-dependencies}}, where {{ui:pp-download-log-file}} sits. Our picture comes from a made-up solution that needs a table that does not exist (15 December 2026). A missing connection or a missing role is the other usual cause. Fix that one thing, then try again. A flow arrives in the state it was exported in. In our live run, the mail flow arrived off. The import also published the agent by itself. On? Switch it off now. Step 3 of the next exercise checks it again."
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-download-log.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-download-log.dark.webp
          alt: "The Missing dependencies dialog for a test solution that needs a missing table, with Close and Download log. Download log is outlined."
          captured: 2026-12-15
          caption: "Download log saves the reasons the import failed."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 874, y: 984, width: 176, height: 52 }
    result_check: The import finished in test. Each of the four references uses your own test connection. Read back, the three values match part 2.
    reveal: This was a first install. Next time, the import offers Upgrade, {{ui:pp-stage-for-upgrade}} and Update. Upgrade is the default. It removes parts you dropped in dev.
    check:
      question: You removed a part in dev. Which import can remove it from test too, if nothing else needs it?
      correct:
        answer: Upgrade.
        why: Upgrade removes parts the new version no longer has. Update leaves them behind.
      incorrect:
        answer: Update.
        why: Hold the brakes! Update keeps the parts the new version left out.
    stuck:
      - problem: The import says the solution is already there as unmanaged.
        fix: You are in dev, not test. A managed copy cannot go where its open box lives. Go to test.
      - problem: I never saw a screen for the values.
        fix: Learn says that screen shows only when no value is set yet. Check the values after the import. Where is TO VERIFY.
      - problem: The import says I lack a role.
        fix: Ask your admin which role lets you import into test. Write down the error words.
  - verb: Prove
    title: Sealed, quiet and checked
    minutes: 7
    tool: Power Apps solutions and Power Automate
    outcome: Prove the solution is managed, has no edit on top, and the mail flow is off.
    steps:
      - instruction: In test, find Bright Bikes Triage in the solutions list. Check it shows as managed, with the new version (1).
        help: Filter the list to managed solutions. The row shows the version.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-test-solution-managed.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-test-solution-managed.dark.webp
          alt: The test solutions list, Managed filter. Bright Bikes Triage 1.0.0.1 is outlined.
          captured: 2026-12-14
          caption: Managed, and the version you just exported.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 319
                  y: 613
                  width: 1562
                  height: 66
      - instruction: Open the solution and pick the mail flow row. Select {{ui:pp-see-solution-layers}} (1).
        help: It sits in the row's menu, under Advanced. You want one managed layer from Bright Bikes Triage. Learn says an unmanaged layer is named as one in the solution column.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-see-solution-layers.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-see-solution-layers.dark.webp
          alt: The mail flow row menu, Advanced. {{ui:pp-see-solution-layers}} is outlined.
          captured: 2026-12-14
          caption: One managed layer, and nothing unmanaged on top.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 994
                  y: 800
                  width: 299
                  height: 58
      - instruction: "In test, open Bright Bikes - Triage mail. Check it says off (1). Reload the page and check again."
        help: It should be off, because you exported it off. Do not turn it on in this lab. Read the three values back too. An import can change them.
        screenshot:
          light: /screenshots/foundations-managed-unmanaged/fmu-test-mail-off.light.webp
          dark: /screenshots/foundations-managed-unmanaged/fmu-test-mail-off.dark.webp
          alt: "The mail flow in test after a reload. Status Off is outlined."
          captured: 2026-12-14
          caption: "Off in test, as you exported it."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1002, y: 290, width: 263, height: 76 }
      - instruction: Fill part 3 of the post-import checklist. Sign-in, channels and sharing do not travel, so check each one.
        see:
          kind: file
          file: starter/post-import-checklist.md
          says: Ten rows, each a yes or a no. A no means fix it in dev.
          start: 32
          lines: 16
    result_check: The solution is managed in test, with no unmanaged layer on top. The mail flow says off after a reload. Part 3 of the checklist is filled in.
    reveal: Shipping is not the finish line. Checking is. Some settings never travel, so you set them in each room.
    check:
      question: The layers show an unmanaged layer on top of the mail flow. What does it mean?
      correct:
        answer: Something changed it in test.
        why: That change wins over your release. Find it, and make the fix in dev.
      incorrect:
        answer: Nothing. Every import adds one.
        why: Oops, a loose spoke! An unmanaged layer means a change made in test.
    stuck:
      - problem: The mail flow is on in test.
        fix: Switch it off now. Open the "..." menu, and select the word {{ui:sr-flow-enabled}}. Reload and check again. A flow keeps its exported state, so check it was off in dev too.
      - problem: I cannot find the layers.
        fix: Open the menu on the mail flow's row. Then open Advanced. Write down what you see.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: You delete the managed Bright Bikes Triage from test. What happens?
      options:
        - text: Its parts are removed, and data in its custom tables goes too
          correct: true
          why: Deleting a managed solution uninstalls it. Do it only on purpose.
        - text: Only the box goes. The parts stay behind.
          correct: false
          why: Whoops, a wobbly wheel! That is what deleting an unmanaged solution does.
        - text: Nothing. A managed solution cannot be deleted.
          correct: false
          why: Not quite, a flat pedal! You can delete it, and it takes its parts with it.
    - type: multiple
      question: Which are true for a managed solution? Pick all that apply.
      options:
        - text: You cannot export it.
          correct: true
          why: You export the open box from dev as managed instead.
        - text: You cannot import it into the dev that holds its unmanaged source.
          correct: true
          why: Learn says to test it in a separate environment.
        - text: Nothing in it can ever change in test.
          correct: false
          why: Oops, a slipped chain! Managed properties can allow some changes. This lab still forbids them.
        - text: An older managed zip always takes you back safely.
          correct: false
          why: Hold the brakes! It is not a general way back. Roll forward with a higher version.
    - type: single
      question: Which import choice keeps the old and new versions side by side until you apply it?
      options:
        - text: Stage for Upgrade
          correct: true
          why: Both stay until you apply the upgrade. Then dropped parts go.
        - text: Update
          correct: false
          why: Ding ding, wrong lane! Update replaces the version, but leaves dropped parts behind.
        - text: Upgrade
          correct: false
          why: Not quite, a flat pedal! Upgrade applies at once, and removes dropped parts.
    - type: single
      question: Your import into test finished with no errors. What comes first?
      options:
        - text: Check that the mail flow still says off
          correct: true
          why: Nothing should run before you check. Each run that reaches the agent uses credits.
        - text: Turn the mail flow on to see it work
          correct: false
          why: Hold the brakes! Check it first. A run that reaches the agent uses credits.
        - text: Send a tagged email to try it
          correct: false
          why: Oops, a slipped chain! Check it is off first. A test run uses credits.
finish:
  takeaways:
    - Unmanaged is the open box in dev. Managed is the sealed box in test.
    - The top layer wins. An edit in test hides your next release.
    - Upgrade removes dropped parts. Update leaves them behind.
    - Keep each release zip and your open box in dev. Roll forward, not back.
    - A flow imports in the state it was exported in. Read it back after every import.
  cleanup:
    - Leave the mail flow off in test.
    - Keep the managed solution in test. The next labs use it.
    - Stopping the path here? Delete the managed solution from test. It takes its parts, the log table and its rows. Your connections stay.
    - Keep the managed zip and your filled checklist.
sources:
  - title: Flow state after a solution import (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/import-flow-solution#faq
  - title: Solution concepts (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/solution-concepts-alm
  - title: Solution layers (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/solution-layers-alm
  - title: Export solutions (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/export-solutions
  - title: Import solutions (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/import-update-export-solutions
  - title: Upgrade or update a solution (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/update-solutions
  - title: Establish an ALM strategy for Copilot Studio (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/guidance/alm
  - title: Export and import agents with solutions (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-solutions-import-export
  - title: Turn a flow on or off (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/disable-flow
  - title: Billing rates and management (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management
---
