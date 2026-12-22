---
slug: autonomous-stop-and-rollback
title: "Stop it, roll it back and cap the cost"
level: 300
duration: 25
persona: Makers and owners who run a helper that starts by itself
products:
  - Copilot Studio
  - Power Automate
  - Power Apps
  - Power Platform admin center
setup:
  floor:
    summary: Stop the mail flow in a timed drill. Roll forward to a fixed version in test. Write the run book. One test email uses credits.
    needs:
      - A work account for Power Automate and Copilot Studio, in dev and in test.
      - The helper in test as a managed solution, from an earlier lab.
      - A fixed build, one version higher. The starter has BrightBikesTriage_1_0_0_1_managed.zip. Built your own? Keep its unmanaged source.
      - The Bright Bikes pack. You use starter/run-book.md and starter/replay-set.csv.
  ceiling:
    summary: Sit with your admin. Look at the backup stops, the credit fence and the helper's credit limit. Read about pipeline redeploy, but do not run it.
    needs:
      - An admin who can open the Power Platform admin center. No admin? Skip the admin steps.
      - The pipeline from the pipelines lab, if you want to see where redeploy lives. Optional.
  own_account:
    - Use your own account. Do not use a shared mailbox.
    - "Send the test email only to and from your own address. Put [Bright Bikes TEST] in the subject."
    - Replies stay drafts. Only you get the review request.
    - Ask who pays for credits in test before you send the test email.
  cost:
    could_cost:
      - Turning the mail flow off starts no new runs.
      - On our standard design the cloud flows use no Copilot Credits. A run stopped at a check, or refused as a copy, never calls the agent.
      - A run by hand that reaches the agent uses credits, like an email does.
      - One email is 6.78 credits metered on our standard design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. On the newer designer route we measured 61.7, all billed.
    limit:
      - Send one test email. Turn the mail flow off as soon as one run shows.
      - An agent limit turns the agent off, not the flows that call it. Your switch stops new runs now.
      - Ask your admin for a fixed credit allocation for the test environment, with no tenant draw and no pay-as-you-go plan.
      - A budget that only sends emails is not a limit.
credits_estimate:
  floor: The stop drill starts no runs. The run by hand and the one test email are 6.78 credits metered each, 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. Runs stopped at a check used 0.
  ceiling: The admin look starts no runs. TO VERIFY. This lab never runs a pipeline redeploy.
# A draft: nobody has walked this page yet. It shows "Not walked yet".
last_verified: 2026-12-13
verified_on:
  surface: Power Automate, Approvals, Copilot Studio, Power Apps solutions and the Power Platform admin center (not walked on screen yet)
  tenant: The steps follow the E5 live run on 14 December 2026, done through the API with no browser. Not walked on screen yet.
  locale: en-US
ui_labels:
  - cs-capacity-limit
  - cs-stop-usage
  - cs-stop-usage-box
  - monitor-page
  - pp-draw-from-tenant
  - pp-export-as
  - pp-import-solution
  - pp-version-number
  - sr-all-runs
  - sr-capacity-overages
  - sr-flow-enabled
  - sr-manage-agents
  - sr-manage-copilot-credits
  - sr-reestablish-connections
  - sr-reject
  - sr-run-flow
  - sr-turn-off
status: preview
successor: null
first_win_minutes: 5
starter_pack: bright-bikes
prev: foundations-pipelines
next: foundations-solution-health
promise: Time a stop. Restore the last good work as a higher version in test.
scenario: Stop the mail flow first. Who clears a waiting approval, and who can step in if you cannot reach the switch?
preview: true
journeys:
  - autonomous-agent
stage: autonomous
harness: standard
access: Copilot Studio, credits and your test environment
licence_name: Copilot Studio access, with Copilot Credits in test. Ask your admin.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: needed
  environment_variable: needed
  credits: needed
why: Stopping new mail does not clear a waiting approval. A credit warning cannot do that job either. Practise both checks before the next shift.
model:
  plain: The switch is your brake. The last good build is your spare wheel. You fit the spare as a new, higher version, never an old one. Most spend alerts are a warning light, not a brake.
  architect: "Stop in this order. First, stop new runs. If the mail flow says On, open its \"...\" menu and switch {{ui:sr-flow-enabled}} off. Check it says off after a reload. Mail that arrives while it is off is never processed later. Next, find the runs in flight. Learn says they keep going until they end. Cancel a review run that waits, then cancel its approval. The approval stays open otherwise. Last, clean up and tell people. Admin backups from Learn: block a published agent in the Power Platform admin center inventory. A block can be undone. Or block it in the Microsoft 365 admin center. Recovery rolls forward. Import a managed build with a higher version, as an upgrade. In our live run, the trigger stayed off, and the values and references stayed. Run the core by hand with the trigger off. Then run one bounded self-mail test. A changed variable in the trigger filter needs the trigger off and on again. Pipeline redeploy of an old version is opt-in. It overwrites the newest version and its data. For spend, a fixed allocation with no tenant draw and no pay-as-you-go plan is the fence. {{ui:cs-stop-usage}} turns one agent off at its limit, not the flows that call it. Azure budgets only notify. Monitor shows credits a day late."
traps:
  - trap: Trusting an upgrade to keep your values
    type: mistake
    breaks: In our live test, an upgrade deleted a shipped variable value. The settings file did not bring it back.
    fix: Switch the trigger off before you upgrade. It stays off. Read every value back before you switch it on.
  - trap: A stop switch nobody has tested
    type: skip
    breaks: On a bad Monday nobody knows where the switch is. Odd drafts pile up while people look.
    fix: Run the stop drill. Time it. Write the time in the run book. Run it again after each release.
  - trap: Cancelling the run but not its approval
    type: skip
    breaks: In our live test, the approval stayed open after its run was cancelled. Someone could answer it later, and nothing would happen.
    fix: Cancel the waiting run. Then cancel its approval too.
  - trap: Expecting missed mail to run later
    type: mistake
    breaks: Mail that arrives while the trigger is off is never processed later. In real use, a customer could wait for an answer that never comes.
    fix: After any stop, check the inbox by hand. Deal with what came in yourself.
  - trap: No copy of the last good version
    type: skip
    breaks: You cannot rebuild what you did not keep. You cannot export the managed copy in test.
    fix: Keep the unmanaged source of every release. Write its version number in the run book.
  - trap: Taking a budget that only sends emails for a limit
    type: mistake
    breaks: The alert arrives. The runs keep going, and so does the bill.
    fix: Learn says budgets and alerts do not stop use. Keep the switch as your stop, and a fixed allocation as your fence.
  - trap: Importing an older zip over a newer one
    type: mistake
    breaks: Learn says an update needs a higher version. In our live test, the tools accepted an older zip and left a mixed state.
    fix: Roll forward. Rebuild the good source and export it with a higher number.
keep: A run book for the next shift. Include the stop time, the fixed version, who covers for you and which limits only warn.
scenario_id: bb-triage-stop
exercises:
  - verb: Stop
    title: The fire drill, in five minutes
    minutes: 5
    tool: Power Automate and Approvals
    outcome: Turn the mail flow off, prove it stayed off, and clear any work still waiting.
    steps:
      - instruction: Start a timer. In test, open the Bright Bikes Triage solution. Then open Bright Bikes - Triage mail (1).
        help: Stop it where it runs. After the setup lab, that is test. Not there yet? Do the drill in dev.
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/ag-mail-flow-off-in-solution.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/ag-mail-flow-off-in-solution.dark.webp
          alt: Test solution Bright Bikes Triage, Cloud flows. The Bright Bikes - Triage mail row, status Off, is outlined.
          captured: 2026-12-14
          caption: Open the mail flow where it runs.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 394
                  y: 476
                  width: 1487
                  height: 68
      - instruction: "Check Status. If it says On, open the \"...\" menu at the top. Select the word {{ui:sr-flow-enabled}}. If it says Off, leave it. Our picture shows the older {{ui:sr-turn-off}} button (1)."
        help: "Already off? Good. Do not select {{ui:sr-flow-enabled}}, or you switch it on. Note how fast you reached the switch. You test it live in exercise 2. Learn puts {{ui:sr-turn-off}} on the flow's menu and on its details page. Our picture shows an older screen with that button in the bar. Newer screens put the switch in the \"...\" menu. Select the word {{ui:sr-flow-enabled}}, not just its switch. Status changes only after a reload."
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-mail-turn-off.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-mail-turn-off.dark.webp
          alt: Bright Bikes - Triage mail details. Status says On. {{ui:sr-turn-off}} is outlined.
          captured: 2026-12-14
          caption: "{{ui:sr-turn-off}} stops new runs."
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 828
                  y: 49
                  width: 134
                  height: 77
      - instruction: Reload the page. Check the status says off (1). Stop the timer.
        help: Still on? Turn it off again and tell your admin. In our live test, mail that came while it was off was never processed later. That keeps a stopped helper safe. In real use it is also a gap. After any stop, check the inbox by hand.
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-mail-status-off.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-mail-status-off.dark.webp
          alt: Bright Bikes - Triage mail details. Status Off is outlined.
          captured: 2026-12-14
          caption: Off after a reload means new runs are stopped.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 849
                  y: 254
                  width: 416
                  height: 90
      - instruction: Open Bright Bikes - Review draft. In {{ui:sr-all-runs}}, find a run still running or waiting (1). Cancel it, then cancel its approval too.
        help: Learn says runs already going keep going until they end. A core run ends in seconds. A review run can wait 10 minutes. Do not approve an odd draft. In our live test, a cancelled run left its approval open. Cancel the approval from the Sent list in Approvals.
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-review-waiting-run.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-review-waiting-run.dark.webp
          alt: Review draft run history. The run still Running, waiting on its approval, is outlined.
          captured: 2026-12-14
          caption: A waiting review run needs its own stop.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 103
                  y: 521
                  width: 1119
                  height: 67
      - instruction: Record the stop time and any waiting runs in parts 1 and 2. Note what the owner needs to know. If no runs waited, write none.
        see:
          kind: file
          file: starter/run-book.md
          says: Part 1 is the drill, in order. Part 2 is the work still in flight.
          start: 6
          lines: 28
    result_check: The mail flow says off after a reload. Any waiting run, and its approval, is cancelled. Your time is in the run book.
    reveal: Off stops new runs. It does not end the runs already going. That is why the drill has three parts. Stop new runs, clear the waiting work, then tell people.
    check:
      question: You turned the mail flow off. Is a run waiting for a person gone too?
      correct:
        answer: No. Cancel the run, and cancel its approval too.
        why: Learn says runs already going keep going until they end. In our test, a cancelled run left its approval open.
      incorrect:
        answer: Yes. Off means everything stops at once.
        why: Whoops, a wobbly wheel! Off stops new runs. Waiting work needs its own check.
    stuck:
      - problem: I cannot find the switch.
        fix: Open the Bright Bikes Triage solution, then the mail flow. If Status says On, open its "..." menu at the top. Select the word {{ui:sr-flow-enabled}}.
      - problem: It still says it is on after a reload.
        fix: Turn it off again. Reload once more. Still on? Tell your admin now, and write it in the run book.
      - problem: A review request for an odd draft is waiting.
        fix: Do not approve it. Cancel its run, then the request itself. While the run still waits, a {{ui:sr-reject}} also works. The row then says Rejected.
  - verb: Recover
    title: Roll forward to a fixed version in test
    minutes: 9
    tool: Power Apps solutions, Power Automate and Copilot Studio
    outcome: Put the fixed build into test as a new, higher version. Prove it with one test email.
    steps:
      - instruction: Find the last good version and its source. Record both in part 5 before you make the fix.
        help: Using the starter? Test runs 1.0.0.0, and the pack's 1.0.0.1 zip is the fixed build. In the run book story, test runs 1.0.0.2 and the last good build was 1.0.0.1. No saved source? That is the trap. Keep every release.
        see:
          kind: file
          file: starter/run-book.md
          says: Four rows. The new version is always one higher than the one in test.
          start: 52
          lines: 8
      - instruction: In dev, put the last good build back from its source. Export it as managed, with {{ui:pp-version-number}} one higher than test (1).
        help: Using the starter? Skip this. Its 1.0.0.1 zip is already managed and one higher. No saved build? Stop and ask your admin. Our picture goes from 1.0.0.1 to 1.0.0.2. Test runs 1.0.0.2? Use 1.0.0.3. Under {{ui:pp-export-as}}, pick managed. Never reuse a number. Export with the mail flow off. A first import keeps the flow's exported state.
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-export-version.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-export-version.dark.webp
          alt: Export this solution. {{ui:pp-version-number}} says 1.0.0.2, one above the current 1.0.0.1. It is outlined.
          captured: 2026-12-14
          caption: The new number must be higher than test's.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1499
                  y: 91
                  width: 407
                  height: 118
      - instruction: In test, select {{ui:pp-import-solution}} (1). Pick the new zip. Bind your test connections and values, if it asks.
        help: Using the starter? Pick BrightBikesTriage_1_0_0_1_managed.zip. It upgrades 1.0.0.0. Learn says the default action is an upgrade. Keep it. Never import an older zip over a newer one. At {{ui:sr-reestablish-connections}}, check each reference uses your test connection.
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asi-import-solution.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asi-import-solution.dark.webp
          alt: The test Solutions page. {{ui:pp-import-solution}} in the command bar is outlined.
          captured: 2026-12-14
          caption: Import the new, higher version into test.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 460
                  y: 54
                  width: 183
                  height: 67
      - instruction: Open Bright Bikes - Triage mail. Check it still says off (1). Then run Bright Bikes - Triage core by hand, with row R6 of the replay set.
        help: In our live roll-forward, the trigger stayed off. The values and the references did not change. Read them back anyway. The import also published the agent by itself. Start the core with {{ui:sr-run-flow}} and fill four boxes. Message ID, type replay-r6. From, your own address. Subject, copy row R6 from starter/replay-set.csv. Body, type Hello. Expect one row that says Needs review. In the log table, Status hides under +23 more. The run reaches the agent, so it uses credits. Use R6, not R1. An R1 run now would make your R1 email in the next step a duplicate.
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-mail-status-off.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-mail-status-off.dark.webp
          alt: Bright Bikes - Triage mail details. Status Off is outlined.
          captured: 2026-12-14
          caption: Off after a reload means new runs are stopped.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 849
                  y: 254
                  width: 416
                  height: 90
      - instruction: "Switch the mail flow on: open the \"...\" menu, then select the word {{ui:sr-flow-enabled}}. Email yourself with row R1's subject. Wait until one run shows. Our picture shows the older {{ui:sr-turn-off}} button (1), for switching it off. Switch it off again straight after the test. A flow left on keeps watching your inbox, even overnight."
        caution: credits
        help: "Type any short body, such as Hello. In our live test, mail that came while it was off was never processed later. Only new mail starts a run. Changed the tag or your address since the last run? Turn the flow off and on again first, or the trigger keeps the old filter. One email is 6.78 credits metered on our standard design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. On the newer designer route we measured 61.7, all billed. Our picture shows an older screen with the {{ui:sr-turn-off}} button in the bar. Newer screens put the switch in the \"...\" menu. Select the word {{ui:sr-flow-enabled}}, not just its switch. Status changes only after a reload."
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-mail-turn-off.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-mail-turn-off.dark.webp
          alt: Bright Bikes - Triage mail details. Status says On. {{ui:sr-turn-off}} is outlined.
          captured: 2026-12-14
          caption: "{{ui:sr-turn-off}} stops new runs."
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 828
                  y: 49
                  width: 134
                  height: 77
    result_check: Test shows the new, higher version. One test email made one run. The mail flow says off again.
    reveal: You did not go back in time. You went forward, to a copy of the good build. Test only takes a higher number, so the history stays honest.
    check:
      question: Test runs 1.0.0.2. Why not import last week's 1.0.0.1 zip?
      correct:
        answer: An update must have a higher version than the one in test.
        why: Learn says so. Rebuild the good source and give it 1.0.0.3.
      incorrect:
        answer: It is fine. An older zip simply replaces the newer one.
        why: Oops, a slipped chain! An older zip is not a way back. Roll forward instead.
    stuck:
      - problem: The import says the version is not higher.
        fix: Export again from dev with a higher number. Check part 5 of your run book.
      - problem: I have no source for the last good build.
        fix: Using the starter? Use its 1.0.0.1 zip. If not, rebuild it in dev from your notes and your guardrail card. From now on, keep the source of every release.
      - problem: The mail flow came in switched on.
        fix: Turn it off now. Reload and check it says off. In our live roll-forward it stayed off, so write down what you saw.
      - problem: The test email ended as a duplicate.
        fix: You sent the same words earlier today. The content key refused it, before the agent. That is the guard working. Change a few words and send one more.
  - verb: Scope
    title: The spend controls, and what each one really does
    minutes: 5
    tool: Copilot Studio and the Power Platform admin center
    outcome: Know which controls stop spend, which only warn, and what each one covers.
    steps:
      - instruction: Read part 6 of the run book. Mark each control as stop or warn.
        see:
          kind: file
          file: starter/run-book.md
          says: The switch and the fixed allocation can stop spend. The agent limit stops only part, late. The rest warn or report.
          start: 70
          lines: 18
      - instruction: With your admin, open {{ui:sr-manage-copilot-credits}}. Find the test environment's allocation (1). Check {{ui:pp-draw-from-tenant}} is clear.
        help: This is your fence. Select the test environment's name to open its panel. In our live run, test got 2,000 credits, with no tenant draw and no pay-as-you-go plan. We read it back after. After 3 test runs it showed 2.34 used. That is 3 times 0.78, the billed part of each run in our demo. When the allocation runs out, building and testing can stop too. The tenant draw box sits in each environment's own panel. Learn puts it under {{ui:sr-capacity-overages}}. We did not open that panel, so it is TO VERIFY on screen.
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-manage-copilot-credits.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-manage-copilot-credits.dark.webp
          alt: The admin center Manage capacity panel. The BB-TEST Task Test row, Within capacity, allocated 2000, is outlined. Other environment names and their credit figures are blacked out.
          captured: 2026-12-14
          caption: Test has 2,000 credits of its own.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 782
                  y: 563
                  width: 1128
                  height: 48
      - instruction: "Under {{ui:sr-manage-agents}}, pick the helper. Type its {{ui:cs-capacity-limit}} first. Then, under {{ui:cs-stop-usage}}, tick {{ui:cs-stop-usage-box}} (1)."
        help: "Ask your admin what number to type. It is a box to tick, not a switch. It stays greyed until a limit is typed. Then save. The list shows only agents with billed use, so a new helper may not be there yet. Our picture shows another demo agent, with its name blacked out (15 December 2026). Learn says the limit turns that agent off, a little late. It does not stop the cloud flows. So the mail flow still starts runs. The core would fail at its Ask the agent step, and leave a row that says Processing. Not tested live."
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-stop-usage.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-stop-usage.dark.webp
          alt: "The agent limit panel in the Power Platform admin center. Stop Usage, Turn off agent when consumption reaches 100%, is outlined. The box is greyed until a limit is set. The credit figures are blacked out."
          captured: 2026-12-15
          caption: "Stop Usage turns the agent off at its limit."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 14, y: 516, width: 777, height: 98 }
      - instruction: Open the agent's {{ui:monitor-page}}. Find the credits (1) and the date range (2). Are today's credits there yet?
        help: Probably not. Credits show the next day. Our picture shows 0 credits on the day of five runs. Look again tomorrow, and write the number in part 6. Monitor shows billed credits only. Your admin also sees credits per agent under {{ui:sr-manage-agents}}. A number that arrives late cannot be your stop switch.
        screenshot:
          light: /screenshots/autonomous-stop-and-rollback/asr-monitor-credits.light.webp
          dark: /screenshots/autonomous-stop-and-rollback/asr-monitor-credits.dark.webp
          alt: "The agent {{ui:monitor-page}} page. Outlined: 1, Billing, Copilot credits 0. 2, Last 7 days."
          captured: 2026-12-14
          caption: Credits show the next day, not straight away.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 628
                  y: 262
                  width: 303
                  height: 140
              - n: 2
                box:
                  x: 82
                  y: 66
                  width: 339
                  height: 65
      - instruction: Write where credits come from, and who watches them, in part 6 of the run book.
        help: Ask your admin. Prepaid, pay-as-you-go, or both? Does test have a fixed allocation, with no tenant draw? That is your fence. Learn says Azure budgets send alerts but do not stop use.
        see:
          kind: file
          file: starter/run-book.md
          says: Three rows. A budget that only sends emails is a warning, not a limit.
          start: 89
          lines: 7
    result_check: Every control in part 6 is marked stop or warn. You know who sets each one, and what it covers.
    reveal: The switch stops new runs now. A fixed allocation fences a forgotten switch. A limit stops one agent, later, and not the flows that call it. An alert stops nothing.
    check:
      question: An Azure budget alert fires. What happens to the runs?
      correct:
        answer: They keep going. The alert only sends a message.
        why: Learn says budgets and alerts do not stop use. You turn the mail flow off yourself.
      incorrect:
        answer: They stop until next month.
        why: Not quite, a flat pedal! An alert warns. Only a stop stops.
    stuck:
      - problem: I cannot open the admin center.
        fix: That is normal. Ask your admin to show you the allocation and the helper's limit. Write what you learn in part 6.
      - problem: Monitor shows no credits.
        fix: That is expected on the same day. Check again tomorrow. Write down the day you looked.
  - verb: Write
    title: The run book, then test it on a teammate
    minutes: 6
    tool: The Bright Bikes pack
    outcome: Write a one-page run book and see if a teammate can stop the flow without help.
    steps:
      - instruction: Fill in part 1. Write who stops it, who covers for them, and where it runs.
        see:
          kind: file
          file: starter/run-book.md
          says: Four rows. Use a name, not a team.
          start: 15
          lines: 6
      - instruction: Fill in part 3. Write who is told, and why.
        see:
          kind: file
          file: starter/run-book.md
          says: The owner, the approver, your admin and whoever pays for credits.
          start: 35
          lines: 8
      - instruction: Read part 4 with your admin. Write who can block the agent if the switch is out of reach.
        help: Learn says an admin can block a published agent in the Power Platform admin center. They can unblock it later. Makers can still test it. The Microsoft 365 admin center can block an agent for everyone. Neither is tried on screen yet. TO VERIFY.
        see:
          kind: file
          file: starter/run-book.md
          says: Blocking is a backup, not the first stop. Turn the mail flow off as well.
          start: 44
          lines: 7
      - instruction: Give a teammate only the run book. Watch where they pause in part 1. Do not coach them.
        help: No teammate? Read it aloud tomorrow, as if you never saw it. Every question is a missing line.
        see:
          kind: file
          file: starter/run-book.md
          says: These four lines are all they get.
          start: 8
          lines: 6
      - instruction: Write the date, their time and what was missing in the drill log. Book the next drill.
        see:
          kind: file
          file: starter/run-book.md
          says: One row per drill. The last column is what to fix on the page.
          start: 97
          lines: 6
    result_check: Every box in the run book has an answer. A teammate walked part 1 without asking you.
    reveal: A run book proves nothing until someone else uses it. The gaps your teammate found are the ones a bad Monday would find.
    check:
      question: How do you know your run book works?
      correct:
        answer: Someone else walked the stop drill using only the page.
        why: A drill is the proof. A filled page is only a plan.
      incorrect:
        answer: Every box is filled in.
        why: Hold the brakes! A filled page is a plan, not a test.
    stuck:
      - problem: I do not know who my admin is.
        fix: Ask the person who gave you the test environment. Write their name in part 3.
      - problem: Nobody owns the credit bill.
        fix: That is a red flag. Write Ask in the box, with the name of who to ask. Keep the helper off until someone owns it.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: The helper drafts odd replies on Monday. What do you do first?
      options:
        - text: Turn the mail flow off, and check it still says off after a reload
          correct: true
          why: It is the fastest stop you have tested. Then clear the waiting work.
        - text: Lower the budget alert
          correct: false
          why: Hold the brakes! An alert only warns. The runs keep going.
        - text: Import last month's zip over the top
          correct: false
          why: Oops, a slipped chain! An older zip is not a way back, and it is not a stop.
        - text: Wait for Monitor to show the cost
          correct: false
          why: Not quite, a flat pedal! Monitor can be a day late. Stop it first.
    - type: single
      question: What must you keep so you can recover?
      options:
        - text: The unmanaged source of the last good build, and its version number
          correct: true
          why: You rebuild from it and export a higher version.
        - text: Only the managed copy in test
          correct: false
          why: Whoops, a wobbly wheel! You cannot export or edit a managed copy.
        - text: Nothing. A pipeline keeps every version safe.
          correct: false
          why: Hold the brakes! Pipeline redeploy is opt-in, and it can lose data for good.
    - type: multiple
      question: Which of these can stop spend? Pick all that apply.
      options:
        - text: Turning the mail flow off
          correct: true
          why: It stops new runs straight away.
        - text: A fixed credit allocation for test, with no tenant draw and no pay-as-you-go
          correct: true
          why: When its credits run out, new runs can stop. That is the fence for a forgotten switch.
        - text: An Azure budget alert
          correct: false
          why: Not quite, a flat pedal! Learn says budgets and alerts send messages but do not stop use.
        - text: The credits on the agent's Monitor page
          correct: false
          why: Oops, a loose spoke! They arrive a day late. They report. They stop nothing.
    - type: single
      question: Test runs 1.0.0.2. The last good build was 1.0.0.1. What do you import into test?
      options:
        - text: 1.0.0.3, rebuilt from the 1.0.0.1 source
          correct: true
          why: An update needs a higher version. You roll forward to the good build.
        - text: The old 1.0.0.1 zip
          correct: false
          why: Whoops, a wobbly wheel! An older zip is not a way back.
        - text: 1.0.0.2 again
          correct: false
          why: Not quite, a flat pedal! That is the version that drafts odd replies.
finish:
  takeaways:
    - You turned the mail flow off and saw it still off after a reload.
    - You cancelled a waiting review run, and its approval too.
    - You rolled forward to a higher version, not back to an old zip.
    - You know which controls stop spend and which only warn.
    - Your run book says who stops it, how, and who is told.
  cleanup:
    - Leave the mail flow off.
    - Cancel any review run still waiting, and its approval too.
    - Check your inbox for tagged mail that came while it was off. Nothing will pick it up later.
    - "Delete your [Bright Bikes TEST] email from your inbox."
    - Keep the unmanaged source of the version now in test.
    - Keep run-book.md next to your guardrail card. Book the next drill.
sources:
  - title: Turn a flow on or off (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/disable-flow
  - title: What a trigger does when a flow is turned back on (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/guidance/coding-guidelines/optimize-power-automate-triggers#types-of-triggers
  - title: Cancel or resubmit flow runs in bulk (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/how-tos-bulk-resubmit
  - title: Create approval flows, and cancel an approval request (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/modern-approvals
  - title: Manage Copilot Credits and capacity (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/manage-copilot-studio-copilot-credits-capacity
  - title: Billing rates and management (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management
  - title: View an agent's billing consumption (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/analytics-consumption
  - title: Redeploy past solution versions (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/redeploy-past-solution-versions
  - title: Upgrade or update a solution (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/update-solutions
  - title: Power Platform inventory, block a published agent (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/power-platform-inventory
  - title: Block agents in the Microsoft 365 admin center (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-agent-365/admin/agent-actions
---
