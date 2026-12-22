---
slug: autonomous-setup-import
title: "Setup mission: dev and test, and import the starter"
level: 200
duration: 38
persona: Makers and architects who will run a helper that starts by itself
products:
  - Copilot Studio
  - Power Apps
  - Power Automate
setup:
  floor:
    summary: Read the credits warning, name your two environments and check the starter's parts. The floor needs no import and uses no credits.
    needs:
      - A work account that can open Copilot Studio.
      - A dev and a test environment that are not Default. Both need Dataverse. Ask your admin.
      - The Bright Bikes pack. You use starter/import-checklist.md.
  ceiling:
    summary: Import the sealed starter into test with its trigger off. Prove nothing can start a run. Then watch one safe run by itself, and switch it off.
    needs:
      - The right to import a solution into your test environment. Learn names roles such as System Customizer. Check your own roles. TO VERIFY.
      - The starter, pack/bright-bikes/starter/BrightBikesTriage_1_0_0_0_managed.zip. It was proved live on the standard route on 14 December 2026.
      - Four connections in test, made before the import. Office 365 Outlook, Microsoft Dataverse, Microsoft Copilot Studio and Approvals. Use your own account.
      - Your own Outlook mailbox, for one test email to yourself.
  own_account:
    - Use your own account. Do not use a shared mailbox.
    - Your admin rules must allow Office 365 Outlook, Microsoft Dataverse, Microsoft Copilot Studio and Approvals. TO VERIFY on your tenant.
    - Ask who pays for credits in these environments before you start.
  cost:
    could_cost:
      - Reading, naming and importing start no runs. Our test run saw none.
      - The cloud flows use no Copilot Credits. A run stopped at a check never calls the agent.
      - One email is 6.78 credits metered on our standard design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026.
      - On the newer designer route we measured 61.7 an email, all billed. Yours will vary.
      - At the pay-as-you-go list price of $0.01 a credit, one email is about $0.07 to $0.62. Your agreement may differ.
      - The whole path is about 160 to 1,500 credits of test runs if you do every ceiling. Building with AI is not measured.
      - A Microsoft 365 Copilot licence does not cover runs that start by themselves.
      - A trigger left on runs on every matching email.
    limit:
      - Agree a credit limit for this path with your admin before you start.
      - Keep the mail flow off, except for the short test in exercise 5.
      - An agent limit turns the agent off, not the workflow that calls it. Your switch stops new runs now.
      - Ask your admin for a fixed credit allocation for the test environment, with no tenant draw and no pay-as-you-go plan. That is your fence if you forget the switch.
credits_estimate:
  floor: None. The floor starts no runs.
  ceiling: Importing starts no runs. The one safe run in exercise 5 is 6.78 credits metered, 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. About 62 if it costs what the newer designer route did.
# A draft: nobody has walked this page yet. It shows "Not walked yet".
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio, Power Apps solutions and Power Automate (not walked on screen yet)
  tenant: The steps follow the E5 live run on 14 December 2026, done through the API with no browser. Not walked on screen yet.
  locale: en-US
ui_labels:
  - copilot-studio
  - pp-download-log-file
  - pp-draw-from-tenant
  - pp-import-a-solution
  - pp-import-solution
  - pp-objects-cloud-flows
  - pp-show-dependencies
  - pp-this-device
  - sr-all-runs
  - sr-flow-enabled
  - sr-manage-copilot-credits
  - sr-reestablish-connections
  - sr-run-flow
  - sr-turn-off
  - sr-turn-on
  - tools
status: preview
successor: null
first_win_minutes: 5
starter_pack: bright-bikes
prev: null
next: level-200-build-a-helper
promise: Name dev and test. If you try one live run in test, switch the mail flow off straight away.
scenario: Find the part that watches the inbox. You can check the list without importing the starter or using credits.
preview: true
journeys:
  - autonomous-agent
stage: autonomous
harness: standard
access: Copilot Studio, credits and a test environment
licence_name: Copilot Studio access, with Copilot Credits in your environment. Ask your admin.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: optional
  connection_reference: needed
  environment_variable: needed
  credits: needed
why: A helper that starts by itself needs a safe home first. A test environment keeps mistakes away from real mail. Importing with the trigger off means nothing runs before you check it.
model:
  plain: Dev is your workshop. Test is the practice track. The starter is a sealed box of parts. You put it on the track, check every part, and then let it run once.
  architect: Two non-default Dataverse environments. Import the managed starter into test. Bind four connection references to your own test connections and set three environment variables. A managed import keeps each flow's exported state, and the starter ships its mail trigger off. Read the state back anyway. The import also publishes the agent. A different publisher in your dev does not rename imported schema names.
traps:
  - trap: Importing into Default or a live environment
    type: mistake
    breaks: Mistakes reach real people and real mail. Default is a poor boundary for a lab.
    fix: Build in a named dev environment. Keep a separate test environment for later.
  - trap: Thinking an imported flow is off
    type: mistake
    breaks: A flow imports in the state it was exported in. A flow exported on arrives on, and can start runs at once.
    fix: Export with the trigger off. Read the mail flow's state the moment the import ends, and again after a reload.
  - trap: Editing a managed copy
    type: mistake
    breaks: You cannot change it or export it. Your fixes get stuck.
    fix: Make changes in the open copy in dev. The sealed starter stays in test.
  - trap: Skipping the credits warning
    breaks: A trigger left on runs on every matching email. Each run uses credits.
    fix: Read the warning at the top. Work out your own number with the credit calculator.
keep: The import checklist for the next reviewer. Ran the test? Record one Needs review row. Check the flow stayed off after reload.
scenario_id: bb-triage-setup
exercises:
  - verb: Name
    title: Your dev and test environments
    minutes: 6
    tool: Copilot Studio
    outcome: Write down a dev and a test environment that are not Default.
    steps:
      - instruction: Read the credits warning at the top of this page. Work out your own number with the credit calculator.
        see:
          kind: page
          says: One email was 6.78 credits metered on our standard route, and 61.7 on the newer designer route, in our demo. The warning says how to keep your test small.
      - instruction: Open {{ui:copilot-studio}}. Find the name of the environment you are in (1).
        help: Point at the environment button in the left rail to read it. Is it Default, or an environment with real customer mail? Stop. Ask your admin for a dev and a test environment. Both need Dataverse.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-environment-name.light.webp
          dark: /screenshots/autonomous-setup-import/asi-environment-name.dark.webp
          alt: "Copilot Studio home in test. The environment button, Switch environment (current: BB-TEST Task Test), is outlined."
          captured: 2026-12-14
          caption: Look for the environment name in the left rail.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 8
                  y: 887
                  width: 63
                  height: 63
      - instruction: Write your dev and test environment names in part 1 of the import checklist.
        see:
          kind: file
          file: starter/import-checklist.md
          says: Part 1 has a row for dev and a row for test. Tick both checks on each row.
          start: 6
          lines: 7
      - instruction: Ask your admin for a fixed credit allocation for the test environment (1). Ask them to clear {{ui:pp-draw-from-tenant}}, in the test environment's own panel. No pay-as-you-go plan either.
        help: Your admin sets it in the admin center, under {{ui:sr-manage-copilot-credits}}. The list shows each environment's allocation; {{ui:pp-draw-from-tenant}} is not in it. Then tick the fence line under part 1 of the import checklist. If you forget the switch, that allocation is your fence. When it runs out, building and testing can stop too. An agent limit turns off the agent, not the workflow that calls it.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-manage-copilot-credits.light.webp
          dark: /screenshots/autonomous-setup-import/asi-manage-copilot-credits.dark.webp
          alt: The admin center Manage capacity panel. The BB-TEST Task Test row, Within capacity, allocated 2000, is outlined. Other environment names and their credit figures are blacked out.
          captured: 2026-12-14
          caption: Test reads Within capacity, allocated 2000.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 782
                  y: 563
                  width: 1128
                  height: 48
    result_check: You have two named environments. Neither is Default, and neither holds real customer mail.
    reveal: Two rooms keep things calm. You build in one and try it in the other. Real mail never comes near either.
    check:
      question: Where does the sealed starter go?
      correct:
        answer: Into your test environment.
        why: Test has the credit fence. The open copy is only for changes in dev.
      incorrect:
        answer: Into Default, because it is already there.
        why: Oops, a slipped chain! Default is a poor boundary for a lab.
    stuck:
      - problem: I only have Default.
        fix: Stop here and read on. Ask your admin for a dev and a test environment with Dataverse.
      - problem: I cannot see the environment name.
        fix: Point at the environment button near the foot of the left rail. Its name shows. Write down what you see.
  - verb: Check
    title: The parts of the starter
    minutes: 6
    tool: The Bright Bikes pack
    outcome: Find the one part of the starter that can start a run on its own.
    steps:
      - instruction: Match the flows, agent and table to part 2 of the import checklist. Count four connection references and three variables.
        see:
          kind: file
          file: starter/import-checklist.md
          says: Thirteen rows. Only one part can start by itself.
          start: 15
          lines: 17
      - instruction: Find the one part that can start by itself. It is the mail flow, Bright Bikes - Triage mail.
        see:
          kind: file
          file: starter/import-checklist.md
          says: The mail flow row says yes, and that it must be off after import.
          start: 21
          lines: 1
      - instruction: Check the line under the table. The starter has no send step.
        see:
          kind: file
          file: starter/import-checklist.md
          says: Approving sends nothing. Only you get the review request.
          start: 33
          lines: 1
    result_check: You can name the parts. You know the mail flow is the one that starts by itself.
    reveal: A connection reference is a label on a key hook. The real key, your connection, stays in each room.
    check:
      question: Which part can start a run by itself?
      correct:
        answer: The mail flow that listens for new email.
        why: It wakes on new mail. That is why it must be off after import.
      incorrect:
        answer: A connection reference.
        why: Not that one, a loose spoke! A reference only points at a connection.
    stuck:
      - problem: I cannot find the checklist.
        fix: Download the Bright Bikes pack again. Look in the starter folder.
  - verb: Import
    title: The sealed starter into test, switched off (ceiling)
    minutes: 12
    tool: Power Apps solutions
    outcome: Import the starter into test, bind your own four connections and set the three values.
    steps:
      - instruction: Open Power Apps. Pick your test environment. Open Solutions, then select {{ui:pp-import-solution}} (1).
        help: Make your four test connections first. Outlook, Dataverse, Copilot Studio and Approvals. The import picks existing ones for you.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-import-solution.light.webp
          dark: /screenshots/autonomous-setup-import/asi-import-solution.dark.webp
          alt: The test Solutions page. {{ui:pp-import-solution}} in the command bar is outlined.
          captured: 2026-12-14
          caption: Look for {{ui:pp-import-solution}} above the list.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 460
                  y: 54
                  width: 183
                  height: 67
      - instruction: Pick BrightBikesTriage_1_0_0_0_managed.zip from {{ui:pp-this-device}}. Check the name, type and publisher (1).
        help: The name is BrightBikesTriage, Managed, by Bright Bikes Labs. Anything else? Stop and ask. You count the parts after the import. We checked the zip. It holds no variable values, no connections and no addresses. Our picture shows the next build, 1.0.0.1. Yours says 1.0.0.0.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-import-details.light.webp
          dark: /screenshots/autonomous-setup-import/asi-import-details.dark.webp
          alt: "{{ui:pp-import-a-solution}}, Details: BrightBikesTriage, Managed, Bright Bikes Labs, version 1.0.0.1. Outlined."
          captured: 2026-12-14
          caption: Check name, type and publisher before you import.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 804
                  y: 134
                  width: 1097
                  height: 485
      - instruction: At {{ui:sr-reestablish-connections}}, check each of the four references uses your own test connection (1).
        help: Each row should show your own account. The row menu only offers to switch account.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-import-connections.light.webp
          dark: /screenshots/autonomous-setup-import/asi-import-connections.dark.webp
          alt: "{{ui:pp-import-a-solution}}, Connections. The four Bright Bikes references, each with a green check, are outlined."
          captured: 2026-12-14
          caption: Your own connection on each row.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 829
                  y: 384
                  width: 1045
                  height: 335
      - instruction: On the next page, set the three values (1). Then finish the import.
        help: Set the subject tag to [Bright Bikes TEST]. Set the approver to your own address. Set the log location to your test environment's web address. It looks like https://yourorg.crm.dynamics.com. To find yours, open Power Apps in test. Select the gear at top right, then Session details, and copy Instance url. Did the import fail? Select {{ui:pp-show-dependencies}}, then {{ui:pp-download-log-file}}. The log names the missing part. A missing connection or a missing role is the usual cause. Fix that one thing, then try again. In our test run, the import took under three minutes.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-import-variables.light.webp
          dark: /screenshots/autonomous-setup-import/asi-import-variables.dark.webp
          alt: "{{ui:pp-import-a-solution}}, Environment Variables. The three value boxes are outlined. Two values are blacked out. The import was cancelled."
          captured: 2026-12-14
          caption: Three values, one for each setting.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 779
                  y: 225
                  width: 584
                  height: 539
      - instruction: Open the solution as soon as the import ends (1). Under {{ui:pp-objects-cloud-flows}}, read the status of Triage mail. If on, switch it off now. Then count the parts.
        help: Match the parts to part 2 of your checklist. A flow imports in the state it was exported in. The starter ships it off, and in our test run it arrived off. Read it anyway. On? Turn it off now. The import also published the agent. Parts keep their publisher's prefix, bb.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-solution-objects.light.webp
          dark: /screenshots/autonomous-setup-import/asi-solution-objects.dark.webp
          alt: "The solution objects list: Agents (1), Cloud flows (4), Connection references (4), Environment variables (3), Tables (1). Outlined."
          captured: 2026-12-14
          caption: Every part lives in one solution.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 54
                  y: 256
                  width: 312
                  height: 338
    result_check: The import finished. The mail flow was off at once. Each reference uses your own test connection. The three values match part 3 of your checklist.
    reveal: The zip brought no settings at all. You gave it yours. That is the whole point of references and variables.
    check:
      question: After the import, which values must you check?
      correct:
        answer: The subject tag, the approver address and the log location.
        why: They decide what starts a run, who says yes and where the rows go.
      incorrect:
        answer: None. The zip brings the right values.
        why: Whoops, a wobbly wheel! The zip brings no values. You set your own.
    stuck:
      - problem: The import says a connection is missing.
        fix: Make the four connections in test first. Then import again.
      - problem: The import says I lack a role.
        fix: Ask your admin which role lets you import into test. Write down the error words.
      - problem: I cannot import at all.
        fix: Read on, and build the helper by hand in the next lab instead.
  - verb: Prove
    title: Nothing can start a run yet
    minutes: 6
    tool: Power Automate and Copilot Studio
    outcome: Show the mail flow is off, with no runs. Show the agent has no send tool.
    steps:
      - instruction: Open Bright Bikes - Triage mail. Check its status is off (1). Open {{ui:sr-all-runs}} and check it is empty (2).
        help: Built it by hand instead? Check your own mail flow the same way. No mail flow yet? You make it later, in the trigger lab.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-mail-off-and-runs.light.webp
          dark: /screenshots/autonomous-setup-import/asi-mail-off-and-runs.dark.webp
          alt: "Bright Bikes - Triage mail details. Outlined: 1, Status Off. 2, {{ui:sr-all-runs}}."
          captured: 2026-12-14
          caption: Off. Our picture had test runs. Yours should have none.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 849
                  y: 254
                  width: 416
                  height: 90
              - n: 2
                box:
                  x: 1146
                  y: 997
                  width: 81
                  height: 48
      - instruction: "Reload the page. Check the status still says off (1)."
        help: Off after a reload means it stayed off. A changed screen can hide a stale state.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-mail-off-reload.light.webp
          dark: /screenshots/autonomous-setup-import/asi-mail-off-reload.dark.webp
          alt: "Bright Bikes - Triage mail details after a reload. Status Off is outlined. Owner names and the connection's account are blacked out."
          captured: 2026-12-14
          caption: "Off after a reload means it stayed off."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1002, y: 290, width: 263, height: 76 }
      - instruction: Open the agent Bright Bikes - Inbox helper. Check {{ui:tools}} lists one tool, Bright Bikes - Check triage, and nothing that sends mail (1).
        help: A tool that sends email does not belong here. Remove it. Replies stay drafts.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-agent-one-tool.light.webp
          dark: /screenshots/autonomous-setup-import/asi-agent-one-tool.dark.webp
          alt: The agent Overview, {{ui:tools}} part. Check triage, the only tool, is outlined.
          captured: 2026-12-14
          caption: One tool, and no tool that sends.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 154
                  y: 524
                  width: 1032
                  height: 170
      - instruction: Tick part 4 only if the flow stayed off, no runs appeared and no tool sends mail.
        see:
          kind: file
          file: starter/import-checklist.md
          says: Four ticks. The last one is your credit number.
          start: 44
          lines: 6
    result_check: The mail flow is off, still off after a reload, with no runs. The agent has one tool and no send tool.
    reveal: An import with no errors says nothing about behaviour. You proved the quiet state first. Next, one safe run.
    check:
      question: The import finished with no errors. Can you leave the trigger on all week?
      correct:
        answer: No. Turn it on for one test, then off again.
        why: A trigger runs on every matching email. One test is enough here.
      incorrect:
        answer: Yes. It imported without errors.
        why: Hold the brakes! An import with no errors says nothing about behaviour.
    stuck:
      - problem: The switch is on.
        fix: Turn it off now. Reload and check it says off. Then tell whoever exported it.
      - problem: The agent has a send tool.
        fix: Remove it. Write down where it came from. A starter must not send.
  - verb: Watch
    title: One safe run by itself (ceiling)
    minutes: 8
    tool: Power Automate and Outlook
    outcome: Replay a wrong sender with the trigger off. Then let one tagged email start one run, and switch it off.
    steps:
      - instruction: With the trigger still off, run Bright Bikes - Triage core by hand. Use a sender that is not you, such as sam.rivera@example.com. Check the run ends skipped (1).
        help: Open the core flow. Start it with {{ui:sr-run-flow}} and fill four boxes. Message ID, type replay-w1. From, sam.rivera@example.com. Subject, [Bright Bikes TEST] Status of job BB-1047. Body, type Hello. The run should end skipped, with no agent step. In our test run it took 0.39 seconds.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-core-skipped-wrong-sender.light.webp
          dark: /screenshots/autonomous-setup-import/asi-core-skipped-wrong-sender.dark.webp
          alt: "A Triage core run. Respond to the flow, Body: result skipped: wrong sender. Outlined."
          captured: 2026-12-14
          caption: A wrong sender is skipped. The agent is never called.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 613
                  y: 416
                  width: 670
                  height: 144
      - instruction: "Switch the mail flow on: open the \"...\" menu at the top. Select the word {{ui:sr-flow-enabled}} (1). Switch it off again straight after the test. A flow left on keeps watching your inbox, even overnight."
        caution: credits
        help: "From now on, every new [Bright Bikes TEST] email from you starts a run. Send only one. Select the word, not just the switch beside it. The switch alone often does nothing. Status changes only after a reload. Until 14 December 2026, this was a {{ui:sr-turn-on}} button in the bar."
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-mail-turn-off.light.webp
          dark: /screenshots/autonomous-setup-import/asi-mail-turn-off.dark.webp
          alt: "Bright Bikes - Triage mail details. The \"...\" menu is open and its Enabled switch is outlined. Status reads On, as it does once you switch it on and reload."
          captured: 2026-12-15
          caption: "The Enabled switch sits under the \"...\" menu."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1598, y: 94, width: 243, height: 62 }
      - instruction: Send yourself one email. Use the subject [Bright Bikes TEST] Status of job BB-1047. Paste the message from emails/02-status.eml.
        help: Send it only to your own address. Copy from Hello down to Priya, not the top lines. In our test run the mail arrived in about a minute. The run took about 10 seconds.
        see:
          kind: page
          says: One email, to yourself, with the exact tag in the subject.
      - instruction: "Wait two minutes. Check one run started (1). Then check the log has one row that says Needs review."
        help: To see the log, open the solution, then Tables, then Bright Bikes - Triage log. Status hides under +23 more, so open that. The run waits for nobody. A person reviews the draft later, in a separate flow. Nothing was sent.
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-mail-one-run.light.webp
          dark: /screenshots/autonomous-setup-import/asi-mail-one-run.dark.webp
          alt: "Triage mail 28-day run history with two runs. The run from one email is outlined."
          captured: 2026-12-14
          caption: "The outlined run is one email. You should see only one."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 103, y: 399, width: 1119, height: 66 }
      - instruction: "Switch the flow off: open the \"...\" menu at the top. Select the word {{ui:sr-flow-enabled}} (1). Reload. Check Status still says Off. Tick part 5 of the checklist."
        help: "Mail that arrives while it is off is never picked up later. That keeps a forgotten test safe. Select the word, not just the switch beside it. The switch alone often does nothing. Status changes only after a reload. Until 14 December 2026, this was a {{ui:sr-turn-off}} button in the bar."
        screenshot:
          light: /screenshots/autonomous-setup-import/asi-mail-turn-off.light.webp
          dark: /screenshots/autonomous-setup-import/asi-mail-turn-off.dark.webp
          alt: "Bright Bikes - Triage mail details. The \"...\" menu is open and its Enabled switch is outlined. Status reads On, so this is the switch to turn off."
          captured: 2026-12-15
          caption: "Select the word Enabled, then reload."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1598, y: 94, width: 243, height: 62 }
    result_check: The wrong sender was skipped with no agent call. One tagged email started one run and one Needs review row. The flow is off again.
    reveal: That was your helper working by itself, safely. The next labs show why each guard is there, and how to test them.
    check:
      question: You saw one good run. What do you do now?
      correct:
        answer: Turn the trigger off, reload and check it says off.
        why: Off means off, checked after a reload. Leave it off until the next lab.
      incorrect:
        answer: Leave it on, so it keeps working.
        why: Hold the brakes! Every matching email starts a run and uses credits.
    stuck:
      - problem: No run started.
        fix: The subject must hold the exact tag, and the mail must come from your own address. Wait two minutes more.
      - problem: The wrong-sender run reached the agent.
        fix: Turn everything off. Check the approver address value. Tell whoever gave you the starter.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Your dev uses your own publisher, with the prefix lab. You import the starter. What prefix do its parts keep?
      options:
        - text: bb, the prefix they were built with
          correct: true
          why: Importing does not rename schema names. Parts keep the publisher they came with.
        - text: lab, your own prefix
          correct: false
          why: No. A different publisher in your dev does not rename imported parts.
        - text: No prefix at all
          correct: false
          why: Every custom part has a prefix from its publisher.
    - type: multiple
      question: Which things do you re-check after the import? Pick all that apply.
      options:
        - text: The mail flow is still off
          correct: true
          why: A flow imports in the state it was exported in. Read it back.
        - text: Each connection reference uses your own connection
          correct: true
          why: The connection stays in each environment. You bind your own.
        - text: The approver address is your own
          correct: true
          why: Only you get the review request in the lab.
        - text: The size of the zip file
          correct: false
          why: Size tells you nothing about safety.
    - type: single
      question: What do you need for this path?
      options:
        - text: A dev and a test environment that are not Default, with Copilot Studio and credits
          correct: true
          why: That is the floor for an agent that starts by itself.
        - text: Only Copilot Chat
          correct: false
          why: Not on this path. Copilot Chat cannot run an email-started workflow.
        - text: The Default environment
          correct: false
          why: Default is a poor boundary for a lab. Use named environments.
    - type: single
      question: One email is about 7 credits metered on our standard route, and about 62 on the newer designer route, measured in our demo. About how many could 100 matching emails a day use?
      options:
        - text: About 700 to 6,200 credits a day, metered
          correct: true
          why: 100 times 7 to 62. That is why the trigger stays narrow and off between tests.
        - text: About 7 to 62 credits a day
          correct: false
          why: That is one email. Every matching email starts its own run.
        - text: None, if an agent limit is set
          correct: false
          why: An agent limit turns off the agent, not the workflow that calls it. You switch the workflow off.
finish:
  takeaways:
    - You have a dev and a test environment, and neither is Default.
    - You know the parts of the starter, and the one that starts by itself.
    - Importing into test? Check the mail flow is off before you inspect the other parts.
    - After the optional test, switch the flow off straight away. Reload and check again.
  cleanup:
    - Leave the mail flow off.
    - Delete the [Bright Bikes TEST] email you sent yourself.
    - Stopping here? Delete the managed starter from test. That removes its parts, the table and its rows. Your connections stay.
    - Keep import-checklist.md. The next labs use it.
sources:
  - title: Environments overview (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/environments-overview
  - title: Import solutions (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/import-update-export-solutions
  - title: Export and import agents with solutions (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-solutions-import-export
  - title: Connection references (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/create-connection-reference
  - title: Environment variables (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/environmentvariables
  - title: Workflow credit use (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/guidance/workflows-credit-consumption
  - title: Manage Copilot Credits and capacity (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/manage-copilot-studio-copilot-credits-capacity
  - title: Billing rates and management (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management
  - title: Pay-as-you-go meters (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/pay-as-you-go-meters
  - title: Turn a flow on or off (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/disable-flow
  - title: Flow state after a solution import (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/import-flow-solution#faq
---
