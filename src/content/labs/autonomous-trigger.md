---
slug: autonomous-trigger
title: Let new mail start it
level: 300
duration: 35
persona: Makers who will let a helper start by itself, safely
products:
  - Copilot Studio
  - Power Automate
  - Outlook
setup:
  floor:
    summary: Read the starter's narrow trigger and its two checks. Keep it off. Sort eight practice emails with no sign-in.
    needs:
      - The starter in test from the setup mission, with Bright Bikes - Triage mail off. Built by hand instead? Use your own flows, and add what is missing.
      - A filled guardrail card from the guardrails lab. Its replay rows passed, on paper or in a step test.
      - Your own Outlook mailbox.
  ceiling:
    summary: Prove the gates live, with no run reaching the agent. Then switch on for one test email to yourself, and off again.
    needs:
      - Copilot Credits in test, inside the fixed allocation your admin set. One email is 6.78 credits metered, 0.78 billed in our demo.
      - The right to turn the mail flow on and off in test.
  own_account:
    - Use your own account and your own mailbox. Never a shared mailbox.
    - Send test mail only to yourself, with the subject tag [Bright Bikes TEST].
    - Your admin rules must allow Office 365 Outlook, Microsoft Dataverse, Microsoft Copilot Studio and Approvals. TO VERIFY on your tenant.
  cost:
    could_cost:
      - Reading the trigger and the checks starts no runs.
      - Once it is on, every matching email starts a run. The cloud flows use no Copilot Credits.
      - One email that reaches the agent is 6.78 credits metered on our design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. On the newer designer route we measured 61.7, all billed.
      - The gate check never starts a run. The resend never calls the agent. Neither uses agent credits.
      - Whether a trigger uses anything while it waits for mail is not measured. TO VERIFY.
    limit:
      - Send only the test emails this lab names. Send each one once.
      - Switch it off as soon as you have seen the run.
      - An agent limit turns the agent off, not the flow that calls it. Your switch stops new runs now. Check credits in Monitor the next day.
      - Ask your admin for a fixed credit allocation for the test environment, with no tenant draw and no pay-as-you-go plan.
credits_estimate:
  floor: None until you switch it on. The floor keeps the trigger off.
  ceiling: 6.78 credits metered for the one test email that reaches the agent, 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. The gate email and the resend never call the agent.
last_verified: 2026-12-13
verified_on:
  surface: Power Automate cloud flows, Approvals and Outlook on the web (not walked on screen yet)
  tenant: The steps follow the E5 live run on 14 December 2026, done through the API with no browser. Not walked on screen yet.
  locale: en-US
ui_labels:
  - monitor-page
  - pa-trigger-conditions
  - pp-ev-current-value
  - pp-objects-environment-variables
  - sr-all-runs
  - sr-approvals-received
  - sr-approve
  - sr-choose-your-response
  - sr-concurrency-control
  - sr-confirm
  - sr-flow-enabled
  - sr-manage-agents
  - sr-new-email-v3
  - sr-start-and-wait-approval
  - sr-turn-off
  - sr-turn-on
  - subject-filter
status: preview
successor: null
first_win_minutes: 5
starter_pack: bright-bikes
prev: autonomous-guardrails
next: level-300-measure-and-scale
promise: Sort eight emails. Live test? Send only to yourself. Switch the trigger off straight after.
scenario: Which messages should reach Max's queue? Use the guardrail card first. A paper check alone cannot clear a live test.
preview: true
journeys:
  - autonomous-agent
stage: autonomous
harness: standard
access: Copilot Studio, credits and your own mailbox
licence_name: Copilot Studio access, with Copilot Credits where you test. Ask your admin.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: needed
  environment_variable: needed
  credits: needed
why: A copied message should not cost Max a second review. Check the sender before the agent runs and catch repeats before they reach it.
model:
  plain: A trigger is a doorbell. A new email rings it. The filter decides which rings count. You test the bell once, then switch it off.
  architect: A solution cloud flow starts on new mail in the Inbox. Its trigger filters on your address and the tag. Trigger conditions skip replies, forwards and auto-replies. A child flow checks the same rules again. It claims the email in a Dataverse table. The table's keys refuse a copy. Then its Ask the agent step calls the agent and waits, about 10 seconds. A person reviews drafts in a separate flow. It runs with its connections' identity. Native agent event triggers are in preview, so this path uses a cloud flow.
  diagram:
    src: /diagrams/autonomous-safe-model.svg
    alt: Three lanes. New email, a narrow trigger on the tag and your address, a claim in the log, then the agent drafts. Later a person starts the review flow and the decision is recorded, with nothing sent. An off switch and a credit fence guard it all.
    text: A new email starts the flow only with the tag and your address. The flow claims the email in the log, so a copy is refused. Then the agent drafts. Later, a person starts the review flow. The approver says yes or no, and the decision is recorded. Nothing is sent. You turn the mail flow off after one test. A fixed credit allocation for test fences the cost.
traps:
  - trap: A trigger with no filter
    type: mistake
    breaks: It runs on every new email. Each run uses credits. Real customer mail gets in.
    fix: Filter on the exact test tag, and on your own address, in the trigger itself.
  - trap: Trusting the subject filter alone
    type: mistake
    breaks: Anyone can type the tag. A stranger's email would start a run, and could reach the agent.
    fix: Check the sender in the trigger. Check it again in the core flow, before the agent step.
  - trap: A mail loop
    type: mistake
    breaks: Replies and forwards carry the tag. If a flow mails the inbox it watches, each reply starts the next run.
    fix: "Skip RE:, FW: and automatic replies in the trigger. Never send tagged mail from the solution. Keep the tag out of the review request title."
  - trap: Looking for a copy, then writing
    type: mistake
    breaks: Two runs can both look, find nothing and both go on. A resend also has a new message id.
    fix: Claim the message id and a content key in a table whose key rejects a copy. End the run if the write fails.
  - trap: Going live on paper
    type: mistake
    breaks: A paper replay shows what should happen. Nobody saw the gates stop real mail.
    fix: Prove the sender gate and the loop guard live, with no run reaching the agent. Then switch on for one email.
  - trap: Forgetting whose access it uses
    type: mistake
    breaks: The flows act with their connections' account. A shared or admin account can see too much.
    fix: Use your own account in the lab. In real use, agree the account with your admin.
  - trap: Leaving it on after the test
    type: mistake
    breaks: It keeps running on new matching mail. Credits keep going.
    fix: Turn the mail flow off. Reload and check it says off.
  - trap: Changing a value with the trigger on
    type: mistake
    breaks: The trigger filter keeps the old value until it is turned off and on. Your gate test then proves nothing.
    fix: Turn the flow off, change the value, then turn it on again.
keep: Your sender and copy checks. A live test should add one review row. A repeat adds none. Record the off status after reload.
scenario_id: bb-triage-trigger
exercises:
  - verb: Set
    title: A narrow mail trigger, switched off
    minutes: 8
    tool: Power Automate
    outcome: Check the mail flow starts only on your own tagged mail, and keep it off.
    steps:
      - instruction: Open Bright Bikes - Triage mail. Check its trigger is {{ui:sr-new-email-v3}} (1).
        help: Imported the starter? Work in test. It is set already, so check each box. Built it by hand? Work in dev. Make a new cloud flow in your solution with this trigger. Give it this name.
        screenshot:
          light: /screenshots/autonomous-trigger/at-mail-trigger-card.light.webp
          dark: /screenshots/autonomous-trigger/at-mail-trigger-card.dark.webp
          alt: The Triage mail flow in dev. The trigger card, {{ui:sr-new-email-v3}}, is outlined.
          captured: 2026-12-14
          caption: "The trigger: {{ui:sr-new-email-v3}}."
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 826
                  y: 129
                  width: 263
                  height: 65
      - instruction: Set {{ui:subject-filter}} to [Bright Bikes TEST] (1). Set the From box to your own address (2). Keep the folder as Inbox.
        help: The tag can appear anywhere in the subject. The words must match exactly. In one test on 13 December 2026, [Bright Bikes TEST] mail did not match the filter [Bright Bikes]. In the starter, both boxes read the Subject tag and Approver address values.
        screenshot:
          light: /screenshots/autonomous-trigger/at-subject-filter-from.light.webp
          dark: /screenshots/autonomous-trigger/at-subject-filter-from.dark.webp
          alt: The trigger parameters, both outlined. 1, {{ui:subject-filter}}, a Bright Bikes - Subject tag setting. 2, From, a Bright Bikes - Approver address setting.
          captured: 2026-12-14
          caption: Only your address, and only the tag.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 7
                  y: 590
                  width: 726
                  height: 108
              - n: 2
                box:
                  x: 7
                  y: 430
                  width: 726
                  height: 108
      - instruction: "Select the trigger card and open its Settings tab. Under General, check {{ui:pa-trigger-conditions}} skip RE:, FW: and automatic replies (1). Check {{ui:sr-concurrency-control}} is on, set to 1 (2)."
        help: Replies and forwards carry the tag. If they started runs, one reply could start the next. That is a mail loop. Built it by hand? Add these before your first save.
        screenshot:
          light: /screenshots/autonomous-trigger/at-trigger-settings.light.webp
          dark: /screenshots/autonomous-trigger/at-trigger-settings.dark.webp
          alt: The trigger Settings tab, both outlined. 1, three {{ui:pa-trigger-conditions}}. 2, {{ui:sr-concurrency-control}}, Limit On, Degree of parallelism 1.
          captured: 2026-12-14
          caption: Replies, forwards and auto-replies never start a run.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 47
                  y: 561
                  width: 713
                  height: 236
              - n: 2
                box:
                  x: 47
                  y: 245
                  width: 713
                  height: 302
      - instruction: Check the next step runs Bright Bikes - Triage core (1). It passes the message id, the sender, the subject and the body.
        help: In the starter, this step is called Run the triage core. It is the only step after the trigger. The core holds the checks, the claim and the call to the agent. You can run it by hand with test inputs. That is how replays run with the trigger off.
        screenshot:
          light: /screenshots/autonomous-trigger/at-mail-runs-core.light.webp
          dark: /screenshots/autonomous-trigger/at-mail-runs-core.dark.webp
          alt: The Triage mail flow. Run the triage core, the only step after the trigger, is outlined.
          captured: 2026-12-14
          caption: The mail flow hands each email to the core.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 826
                  y: 241
                  width: 263
                  height: 65
      - instruction: Built it by hand? Save it. A new flow is on at first save (1). Turn it off straight after. Imported? Check it still says Off. Then check {{ui:sr-all-runs}} shows no new run.
        help: The designer warns you after the first save. It says the flow is turned on, and will run when triggered. So add the trigger conditions before that save. Our picture shows a new test flow.
        screenshot:
          light: /screenshots/autonomous-trigger/at-new-flow-turned-on.light.webp
          dark: /screenshots/autonomous-trigger/at-new-flow-turned-on.dark.webp
          alt: A new flow in dev, after its first save. The line It's turned on and will run when it's triggered is outlined.
          captured: 2026-12-14
          caption: A new flow is on at its first save.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 766
                  y: 597
                  width: 383
                  height: 54
    result_check: The flow starts on new mail with [Bright Bikes TEST] in the subject. The mail must come from you, in the Inbox. It skips replies and forwards. It is still off.
    reveal: The trigger keeps out strangers, untagged mail and replies before any run starts. The next exercise adds the gates inside.
    check:
      question: Your filter is [Bright Bikes TEST]. Which subject starts a run?
      correct:
        answer: "[Bright Bikes TEST] Quote for a new chain"
        why: The exact tag is in the subject.
      incorrect:
        answer: "[Bright Bikes] Quote for a new chain"
        why: Oops, a slipped chain! The words must match exactly.
    stuck:
      - problem: I cannot find the trigger conditions.
        fix: Select the trigger card. Open its Settings tab. They sit under General, below concurrency control.
      - problem: The flow turned on when I saved it.
        fix: That is normal for a new flow. Turn it off now. Check its run history is empty.
  - verb: Guard
    title: The sender check and the claim
    minutes: 7
    tool: Power Automate
    outcome: Make sure only your own new emails reach the agent, once each.
    steps:
      - instruction: Sort all eight emails in Which emails would start it? Compare a fresh request with a reply.
        help: It needs no sign-in. It is linked under Risky design vs good design on this page.
        see:
          kind: page
          says: Eight made-up emails. Three checks. Only two of them reach the agent.
      - instruction: Open Bright Bikes - Triage core. Find the gate (1). It checks the message id, the sender, the tag, and that it is not a reply.
        help: The trigger already checks the sender. This is the second gate. If the settings look wrong, the core stops before anything else. It fails closed.
        screenshot:
          light: /screenshots/autonomous-trigger/at-core-gate.light.webp
          dark: /screenshots/autonomous-trigger/at-core-gate.dark.webp
          alt: Bright Bikes - Triage core in the designer. Gate is outlined.
          captured: 2026-12-14
          caption: The second gate, inside the core.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 826
                  y: 691
                  width: 263
                  height: 65
      - instruction: Find the claim, Claim the message (1). It comes before the agent call, Ask the agent (2). If the table refuses the row, the run ends as a duplicate.
        help: Ask the agent sits inside Did the claim work, so a refused claim never reaches it. The log table has two keys. One is the message id. The other is a content key. It joins the sender, the subject, the start of the body and the day. A resend gets a new message id, so the content key catches it. Excel cannot refuse a copy.
        screenshot:
          light: /screenshots/autonomous-trigger/at-core-claim-and-agent.light.webp
          dark: /screenshots/autonomous-trigger/at-core-claim-and-agent.dark.webp
          alt: Triage core, expanded, both outlined. 1, Claim the message. 2, Ask the agent, inside Did the claim work.
          captured: 2026-12-14
          caption: Claim it first. A copy ends the run here.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1044
                  y: 581
                  width: 262
                  height: 65
              - n: 2
                box:
                  x: 886
                  y: 884
                  width: 263
                  height: 65
      - instruction: Open Bright Bikes - Review draft. Find Ask the approver (1). Check the steps after it only record the answer. There is no send step anywhere.
        help: A person starts it with a message id. Ask the approver uses {{ui:sr-start-and-wait-approval}}. The flow has seven steps, and none of them sends. Approve records Approved - send it yourself. Reject records Rejected. No answer in 10 minutes records No answer. Its title has no tag.
        screenshot:
          light: /screenshots/autonomous-trigger/at-review-asks-only.light.webp
          dark: /screenshots/autonomous-trigger/at-review-asks-only.dark.webp
          alt: Bright Bikes - Review draft. Ask the approver is outlined. After it come Outcome, Record the decision and Set decided. No send step.
          captured: 2026-12-14
          caption: It asks you. It never sends.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 846
                  y: 881
                  width: 263
                  height: 65
    result_check: A stranger's email starts no run. If one did, the gate would end it. A copy ends at the claim. Approving sends nothing.
    reveal: The trigger keeps most mail out. The checks keep the wrong mail out. Only both together make it safe.
    check:
      question: A customer types your test tag in their subject. What stops their email reaching the agent?
      correct:
        answer: The sender check in the trigger, then the gate in the core.
        why: Anyone can type a tag. Only your own address passes.
      incorrect:
        answer: The subject filter.
        why: Whoops, a wobbly wheel! The tag matches, so the subject filter lets it in.
    stuck:
      - problem: I cannot find the gate or the claim.
        fix: Open the core flow's steps one by one. Write down what you see. Built it by hand? Read the starter README for each step.
      - problem: My own log has no keys.
        fix: A log without keys cannot refuse a copy. Use the starter's table, or ask your admin to add the two keys.
  - verb: Prove
    title: The sender gate, live, before the real test (ceiling)
    minutes: 5
    tool: Power Automate and Outlook
    outcome: Check that the wrong sender starts no run. Switch the flow off straight after the test.
    steps:
      - instruction: "Set the current value of Bright Bikes - Approver address to nobody@example.invalid (1). Then switch the mail flow on: open the \"...\" menu at the top, and select the word {{ui:sr-flow-enabled}}. Switch it off again straight after the test. A flow left on keeps watching your inbox, even overnight."
        caution: credits
        help: "In the managed test solution, this value is read-only. Learn says the value is an unmanaged part. So open Solutions, then Default Solution. Open {{ui:pp-objects-environment-variables}}, then Bright Bikes - Approver address. Change {{ui:pp-ev-current-value}}, then save. Or set it at import with a deployment settings file. Change the value while the flow is off. The trigger only reads a new value when it is turned on again. This proves the gate on real mail. Select the word, not just the switch beside it. The switch alone often does nothing. Status changes only after a reload. Until 14 December 2026, this was a {{ui:sr-turn-on}} button in the bar."
        screenshot:
          light: /screenshots/autonomous-trigger/at-approver-nobody.light.webp
          dark: /screenshots/autonomous-trigger/at-approver-nobody.dark.webp
          alt: "Edit Bright Bikes - Approver address. The Current Value box, set to nobody@example.invalid, is outlined."
          captured: 2026-12-14
          caption: "The gate points at nobody, for this test only."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1497, y: 632, width: 411, height: 188 }
      - instruction: "Send yourself one email with the subject [Bright Bikes TEST] Gate check. Wait two minutes. Check no run started (1)."
        help: In our test run, the trigger checked the mail and skipped it. It fired 0 runs. Older rows in the picture are earlier tests. Write what you saw on your guardrail card.
        screenshot:
          light: /screenshots/autonomous-trigger/at-gate-no-run.light.webp
          dark: /screenshots/autonomous-trigger/at-gate-no-run.dark.webp
          alt: "The mail flow's 28-day run history after the Gate check email. Only the two earlier runs show, outlined. No new run."
          captured: 2026-12-15
          caption: "No new run after the Gate check email."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 371, y: 219, width: 964, height: 261 }
      - instruction: "Switch the flow off: open the \"...\" menu at the top. Select the word {{ui:sr-flow-enabled}} (1). Set the approver address back to your own address."
        help: "Change it the same way you did in step 1. Mail that arrives while it is off is never picked up later. Tick the live gate row on your guardrail card. Select the word, not just the switch beside it. The switch alone often does nothing. Status changes only after a reload. Until 14 December 2026, this was a {{ui:sr-turn-off}} button in the bar."
        screenshot:
          light: /screenshots/autonomous-trigger/at-mail-turn-off.light.webp
          dark: /screenshots/autonomous-trigger/at-mail-turn-off.dark.webp
          alt: "Bright Bikes - Triage mail details. The \"...\" menu is open and its Enabled switch is outlined. Status reads On, so this is the switch to turn off."
          captured: 2026-12-15
          caption: "Select the word Enabled, then reload."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1598, y: 94, width: 243, height: 62 }
    result_check: The gate email started no run. The flow is off, and the approver is you again.
    reveal: Paper shows what should happen. A live run shows what does. Now the real test can start.
    check:
      question: Your guardrail card has only paper rows. Can you switch on for real mail?
      correct:
        answer: No. First prove the sender gate live.
        why: A paper row teaches. Only a live row unlocks go-live.
      incorrect:
        answer: Yes. The paper rows all passed.
        why: Hold the brakes! Paper shows what should happen, not what does.
    stuck:
      - problem: The gate email started a run.
        fix: Turn the flow off now. Check you changed the value while it was off, then turned it on. Try again.
  - verb: Switch
    title: One test email, then switch off (ceiling)
    minutes: 8
    tool: Power Automate and Outlook
    outcome: Let one tagged email to yourself start one run. See a reply skipped and a resend refused.
    steps:
      - instruction: "Switch the mail flow on: open the \"...\" menu at the top. Select the word {{ui:sr-flow-enabled}} (1). Switch it off again straight after the test. A flow left on keeps watching your inbox, even overnight."
        caution: credits
        help: "The live gate row on your guardrail card must be ticked first. A paper row cannot unlock this step. From now on, every new [Bright Bikes TEST] email from you starts a run. Send only the emails this exercise names. Select the word, not just the switch beside it. The switch alone often does nothing. Status changes only after a reload. Until 14 December 2026, this was a {{ui:sr-turn-on}} button in the bar."
        screenshot:
          light: /screenshots/autonomous-trigger/at-mail-turn-off.light.webp
          dark: /screenshots/autonomous-trigger/at-mail-turn-off.dark.webp
          alt: "Bright Bikes - Triage mail details. The \"...\" menu is open and its Enabled switch is outlined. Status reads On, as it does once you switch it on and reload."
          captured: 2026-12-15
          caption: "The Enabled switch sits under the \"...\" menu."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1598, y: 94, width: 243, height: 62 }
      - instruction: Send yourself one email. Use the subject [Bright Bikes TEST] Status of my bike. Paste the message from emails/02-status.eml.
        help: Send it only to your own address. Copy from Hello down to Priya, not the top lines.
        see:
          kind: page
          says: One email, to yourself, with the exact tag in the subject.
      - instruction: Wait about two minutes. Check one run started (1). Then check the log has one new row that says Needs review.
        help: In our test run the mail arrived in about a minute. The run took about 10 seconds. To see the log, open the solution, then Tables, then Bright Bikes - Triage log. Status hides under +23 more, so open that.
        screenshot:
          light: /screenshots/autonomous-trigger/at-mail-one-run.light.webp
          dark: /screenshots/autonomous-trigger/at-mail-one-run.dark.webp
          alt: Triage mail 28-day run history. The 04:03 AM run, 9 seconds, Succeeded, is outlined.
          captured: 2026-12-14
          caption: The outlined run is your email. The row above is a resend.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 103
                  y: 399
                  width: 1119
                  height: 66
      - instruction: "Reply to that email, so its subject starts with RE:. Wait two minutes. Check no new run started (1)."
        help: This is the loop guard. The sender and the tag match now, so only the reply rule can stop it. A reply that started a run could start the next one. In our test run the reply started no run. Older rows in the picture are earlier tests. Write the result on your guardrail card.
        screenshot:
          light: /screenshots/autonomous-trigger/at-reply-no-run.light.webp
          dark: /screenshots/autonomous-trigger/at-reply-no-run.dark.webp
          alt: "The run history after the reply. The one run from the first email, 12 seconds, Succeeded, is outlined. The RE: reply added no run."
          captured: 2026-12-15
          caption: "The reply added no run."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 371, y: 355, width: 964, height: 71 }
      - instruction: Send the same email again, as a new email. Find its run (2), above the first one (1). Open its core run. Check Ask the agent did not run.
        help: A resend gets a new message id. The content key catches it. In our test run that took under a second. The mail run still says Succeeded. To find the core run, open Bright Bikes - Triage core and pick the newest run. There, Claim the message refuses the copy. An agent call here means the claim failed. Turn the flow off and fix it.
        screenshot:
          light: /screenshots/autonomous-trigger/at-mail-two-runs.light.webp
          dark: /screenshots/autonomous-trigger/at-mail-two-runs.dark.webp
          alt: Triage mail run history, both outlined. 1, the first run. 2, the resend run, 873 ms.
          captured: 2026-12-14
          caption: The resend ends at the claim.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 103
                  y: 399
                  width: 1119
                  height: 66
              - n: 2
                box:
                  x: 103
                  y: 345
                  width: 1119
                  height: 66
    result_check: One new row says Needs review. The reply started no run. The resend stopped as a duplicate. Switch the mail flow off now.
    reveal: That one run is the helper working by itself. It still waits for you. That is the good design.
    check:
      question: The trigger is on. How many test emails should you send?
      correct:
        answer: Only the few this lab names, to yourself.
        why: Each matching email starts a run. Runs that reach the agent use credits.
      incorrect:
        answer: All ten pack emails, to be sure.
        why: Hold the brakes! That is ten runs, and about 70 to 620 credits.
    stuck:
      - problem: No run started.
        fix: The subject must hold the exact tag, in the Inbox, from you. Wait two more minutes. Send one new email.
      - problem: The reply started a run.
        fix: Turn the flow off now. Check the trigger conditions skip RE:. The core's gate should still end the run before the agent.
      - problem: Two runs reached the agent for one email.
        fix: Write it down. Check the claim step. Then switch the workflow off.
  - verb: Stop
    title: Switch it off and check
    minutes: 7
    tool: Power Automate and Approvals
    outcome: Switch the trigger off, answer the review, check nothing is waiting, and clean up.
    steps:
      - instruction: "Switch the mail flow off: open the \"...\" menu at the top, and select the word {{ui:sr-flow-enabled}}. Reload. Check Status says Off (1)."
        help: "Mail that arrives while it is off is never picked up later. That keeps a stopped helper safe. For real use, check the inbox after any stop. Select the word, not just the switch beside it. The switch alone often does nothing. Status changes only after a reload. Until 14 December 2026, this was a {{ui:sr-turn-off}} button in the bar."
        screenshot:
          light: /screenshots/autonomous-trigger/at-mail-off-reload.light.webp
          dark: /screenshots/autonomous-trigger/at-mail-off-reload.dark.webp
          alt: "Bright Bikes - Triage mail details after a reload. Status Off is outlined. Owner names and the connection's account are blacked out."
          captured: 2026-12-14
          caption: "Off after a reload means it stayed off."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1002, y: 290, width: 263, height: 76 }
      - instruction: Run Bright Bikes - Review draft with the row's message id. In {{ui:sr-approvals-received}}, open it. Pick {{ui:sr-approve}} under {{ui:sr-choose-your-response}} (1), then {{ui:sr-confirm}}.
        help: The review flow is separate, so it works with the mail flow off. The row then says Approved - send it yourself. Nothing was sent. You send the reply yourself, if ever.
        screenshot:
          light: /screenshots/autonomous-trigger/at-approve-choice.light.webp
          dark: /screenshots/autonomous-trigger/at-approve-choice.dark.webp
          alt: The approval panel. {{ui:sr-choose-your-response}} shows {{ui:sr-approve}}, and is outlined.
          captured: 2026-12-14
          caption: Approving records your yes. It sends nothing.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1504
                  y: 744
                  width: 379
                  height: 90
      - instruction: Check no run is still running. Then check no review waits in {{ui:sr-approvals-received}} (1).
        help: Learn says a run already going keeps going until it ends. Cancel a waiting review run, then cancel its approval too. In our test run the approval stayed open after its run was cancelled.
        screenshot:
          light: /screenshots/autonomous-trigger/at-approvals-received-empty.light.webp
          dark: /screenshots/autonomous-trigger/at-approvals-received-empty.dark.webp
          alt: Approvals, {{ui:sr-approvals-received}}, after the answer. You don't have any pending approvals. The Received tab is outlined.
          captured: 2026-12-14
          caption: No review waiting.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 319
                  y: 181
                  width: 98
                  height: 53
      - instruction: Delete every [Bright Bikes TEST] email you sent yourself.
        see:
          kind: page
          says: Your inbox has no test mail left.
      - instruction: Tomorrow, open Bright Bikes - Inbox helper, then {{ui:monitor-page}}. Note the billed credits for your test (1). The date range sits at the top (2).
        help: Credits show the next day. Shows 0 today? That is normal. Monitor shows billed credits only. Your admin can also see them under {{ui:sr-manage-agents}}. Our usage report, read the next day, showed 6.78 metered and 0.78 billed an email, measured in our demo tenant, 14 Dec 2026.
        screenshot:
          light: /screenshots/autonomous-trigger/asr-monitor-credits.light.webp
          dark: /screenshots/autonomous-trigger/asr-monitor-credits.dark.webp
          alt: The agent {{ui:monitor-page}} page. 1, Billing, Copilot credits 0. 2, Last 7 days.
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
    result_check: The flow says off after a reload. You approved the draft, and nothing was sent. Nothing is running or waiting. No test mail is left. You have a note to check Monitor tomorrow.
    reveal: A trigger works while you sleep. That is the point, and the risk. Off means off, checked after a reload.
    check:
      question: You set an agent limit. Can you leave the trigger on?
      correct:
        answer: No. Switch it off yourself. The limit turns off the agent, not the flow.
        why: A limit acts late and covers only part. Only the switch stops new runs now.
      incorrect:
        answer: Yes. The limit stops everything.
        why: Squeak, squeak! An agent limit does not stop the flow that calls it.
    stuck:
      - problem: I cannot find how to turn it off.
        fix: Open the mail flow's details. Open the "..." menu at the top, and select the word {{ui:sr-flow-enabled}}.
      - problem: The review never shows up.
        fix: Open Approvals, then Received. A review that waits 10 minutes with no answer records No answer.
      - problem: An approval is still open after I cancelled its run.
        fix: That is expected. Cancel the approval itself too. Answering it would do nothing.
      - problem: Monitor shows nothing.
        fix: That is normal on the same day. Look again tomorrow.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Whose access does the mail workflow use when it runs?
      options:
        - text: The account behind its connection. In the lab, your own.
          correct: true
          why: A workflow acts with its connection. Check whose it is.
        - text: The person who sent the email
          correct: false
          why: The sender's account is never used. That is why sender checks matter.
        - text: Nobody's. It runs with no access.
          correct: false
          why: It needs access to read mail and write the log.
    - type: single
      question: Why use a narrow filter and a sender check?
      options:
        - text: So only your own tagged test emails start a run, and costs stay small
          correct: true
          why: Every matching email starts a run. Narrow means few runs.
        - text: So the helper runs faster
          correct: false
          why: Speed is not the point. Safety and cost are.
        - text: So the emails look tidy
          correct: false
          why: The tag is a gate, not decoration.
    - type: multiple
      question: What does a live mail trigger add? Pick all that apply.
      options:
        - text: A run for every matching email
          correct: true
          why: That is what a trigger does.
        - text: AI steps and credits, in runs that reach the agent
          correct: true
          why: In our demo one email was 6.78 credits metered on our standard route, and 61.7 on the newer designer route.
        - text: Nothing, once an agent limit is set
          correct: false
          why: An agent limit does not stop the workflow that calls it.
        - text: Nothing, if nobody reads the drafts
          correct: false
          why: Runs still happen, and still use credits.
    - type: single
      question: You finished the test. What do you do last?
      options:
        - text: Switch it off, reload and check it says off
          correct: true
          why: Off means off, checked twice.
        - text: Nothing. It stops by itself.
          correct: false
          why: It keeps going until you switch it off.
finish:
  takeaways:
    - The mail flow starts only on your own mail with the exact test tag. Replies start nothing.
    - The sender check and the claim keep strangers and copies out.
    - Paper checks are practice. Prove the sender gate live before the test run.
    - One test email to yourself should leave one review row. Approval sends nothing.
    - Switch the trigger off straight after the test. Reload and check it stayed off.
  cleanup:
    - Turn the mail flow off. Reload. Check it says off.
    - Cancel any review still waiting, and its approval too.
    - Delete every [Bright Bikes TEST] email you sent yourself.
    - Check Monitor tomorrow for the real credit use.
sources:
  - title: Office 365 Outlook connector (Microsoft Learn)
    url: https://learn.microsoft.com/connectors/office365/
  - title: Workflows overview (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/workflows-experience/flows-overview
  - title: Use the workflow designer (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/workflows-experience/flow-designer
  - title: Add an event trigger (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/authoring-add-event-trigger
  - title: Workflow credit use (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/guidance/workflows-credit-consumption
  - title: Turn a flow on or off (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/disable-flow
  - title: Customize your triggers with conditions (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/customize-triggers
  - title: Define alternate keys (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/define-alternate-keys-reference-records
  - title: Manage Copilot Credits and capacity (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/manage-copilot-studio-copilot-credits-capacity
---
