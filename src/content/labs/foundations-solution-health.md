---
slug: foundations-solution-health
title: "The solution health check"
level: 300
duration: 15
persona: Architects and makers who sign off a helper before it meets real mail
products:
  - Copilot Studio
  - Power Automate
  - Power Apps
setup:
  floor:
    summary: Score the made-up Bright Bikes Triage solution on paper, from the starter README. Then write two tests for each safety line. No tenant, no import and no credits.
    needs:
      - The Bright Bikes pack. You use starter/health-check.md, starter/README.md and starter/replay-set.csv.
      - A pen, or a copy of the sheet you can type in.
  ceiling:
    summary: Score your own triage helper on the same sheet. Then run one positive and one negative test on line 12.
    needs:
      - Your own triage helper in dev or test, from the earlier labs. Its mail flow is off.
      - Your own Outlook mailbox. Every test email goes to and from your own address.
      - Copilot Studio access, with credits in dev. Ask your admin.
  own_account:
    - Use your own account. Do not use a shared mailbox.
    - Test emails carry the subject tag [Bright Bikes TEST]. They go only to you.
    - You may not see the data policy yourself. Ask your admin to show you each target's policy.
  cost:
    could_cost:
      - The floor is reading and writing. It starts no runs and uses no credits.
      - The ceiling sends two test emails. One email is 6.78 credits metered on our standard design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. On the newer designer route we measured 61.7, all billed.
      - On our standard design the cloud flows use no Copilot Credits. The review flow never calls the agent.
      - A trigger left on runs on every matching email.
    limit:
      - Switch the mail flow on only for the two test emails. Switch it off straight after.
      - An agent limit turns the agent off, not the flows that call it. Your switch stops new runs now.
      - Ask your admin for a fixed credit allocation for the test environment, with no tenant draw and no pay-as-you-go plan.
credits_estimate:
  floor: None. The floor is paper only.
  ceiling: Two test emails. 6.78 credits metered for each email that reaches the agent, 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. Runs stopped at a check used 0.
# A draft: nobody has walked this page yet. It shows "Not walked yet".
last_verified: 2026-12-13
verified_on:
  surface: Bright Bikes pack, Power Automate, Approvals, Copilot Studio and Power Apps solutions (not walked on screen yet)
  tenant: The floor needs no tenant. The live tests follow our test run of 14 December 2026. Not walked on screen yet.
  locale: en-US
ui_labels:
  - cs-authenticate-with-microsoft
  - cs-stop-usage
  - monitor-page
  - pp-add-required-objects
  - pp-checker-view-results
  - pp-ev-current-value
  - pp-remove-from-this-solution
  - pp-solution-checker
  - sr-all-runs
  - sr-approvals-received
  - sr-approve
  - sr-choose-your-response
  - sr-confirm
  - sr-flow-enabled
  - sr-reject
  - sr-response-recorded
  - sr-run-flow
  - sr-turn-off
  - sr-turn-on
status: preview
successor: null
first_win_minutes: 3
starter_pack: bright-bikes
prev: autonomous-stop-and-rollback
next: null
promise: Score the starter out of 20. Decide whether Max has enough proof to use it.
scenario: Use the starter README for the paper review. For each safety rule, name a case that should pass and one that must stop.
preview: true
journeys:
  - autonomous-agent
  - architect-tour
stage: foundations
harness: any
access: The pack is enough. Ceiling uses your own helper
licence_name: Copilot Studio access with credits, for the ceiling only. The floor needs none.
infrastructure:
  licence: optional
  environment: optional
  solution: optional
  publisher: optional
  connection_reference: optional
  environment_variable: optional
  credits: optional
why: A helper can pass every static check and still do the wrong thing. This one page shows what is proven and what is only hoped. Each safety line needs a test that should pass and a test that must fail.
model:
  plain: It is a bike check before a big ride. Looking at the brakes is not enough. You squeeze them and push the bike. It must not roll. That push is the negative test.
  architect: Twenty yes or no checks in five groups. Most lines need static proof, such as names, parts, references and values. The solution checker is a static check of best practice rules. It does not run the helper, and it does not know the target. Lines 12 to 15 need a pair of tests. The positive test proves the right path works. The negative test proves a denied path leaves no trace. The replay set gives the negative cases. Score not proven as no. Excel is not a uniqueness guard. The starter's log table refuses a copy with its two keys.
traps:
  - trap: Taking a clean solution checker report as proof of safety
    type: mistake
    breaks: The checker reads the parts. It never runs them. A helper can pass and still write Approved on a No.
    fix: Run a positive and a negative test for each safety line.
  - trap: Testing only the happy path
    type: mistake
    breaks: A helper that approves everything passes every positive test.
    fix: Pair each positive test with a negative one from the replay set.
  - trap: Scoring probably yes as yes
    type: mistake
    breaks: The sheet looks green, but nobody tested it.
    fix: Not proven counts as no. Write the test next to every yes.
  - trap: Checking the data policy in dev only
    type: mistake
    breaks: Dev may have no policy. Production may split your connectors into two groups. The helper fails on day one.
    fix: Check the same group in every target. Ask your admin to show you.
  - trap: Deleting the helper's parts from the system-wide default solution
    type: mistake
    breaks: That list holds every part in the room. Deleting there can delete the part itself.
    fix: Leave that list alone. Check the parts sit in your own solution.
keep: A verdict for Max with proof beside each yes. Start the fix list with any safety check that lacks both test results.
scenario_id: bb-triage-health
exercises:
  - verb: Score
    title: Lines 1 to 4, owners and names
    minutes: 3
    tool: The Bright Bikes pack
    outcome: Score the first four lines for the Bright Bikes Triage solution.
    steps:
      - instruction: Find the scoring rule at the top of the sheet. What do you mark when proof is missing?
        see:
          kind: file
          file: starter/health-check.md
          says: Yes or no. Not proven yet counts as no. Safety lines need two tests.
          start: 3
          lines: 4
      - instruction: Read lines 1 to 4. They cover owners and names.
        see:
          kind: file
          file: starter/health-check.md
          says: Four lines. Each has a box for yes or no, and a box for the proof.
          start: 10
          lines: 8
      - instruction: Score lines 2, 3 and 4 from the parts table in starter/README.md. Write where you saw each yes.
        see:
          kind: page
          says: The README names the publisher, the prefix, every display name and the version.
      - instruction: Look for an owner in the README. If none is named, mark line 1 no and write the fix.
        see:
          kind: page
          says: The fix is a real name for the helper, the environment and each connection.
    result_check: Lines 2, 3 and 4 are yes, with the README as proof. Line 1 is no. Nobody is named as owner.
    reveal: Names are easy to prove. You just read them. Most other lines need an export or a test. That is where a helper gets caught.
    check:
      question: The README names no owner. What goes on line 1?
      correct:
        answer: No, with the fix next to it.
        why: Not proven yet counts as no. The fix is a real name.
      incorrect:
        answer: Yes, because somebody built it.
        why: Oops, a slipped chain! Somebody built it, but nobody owns it. Write a name, or write no.
    stuck:
      - problem: I cannot find the README.
        fix: Look in the starter folder of the Bright Bikes pack. It is called README.md.
      - problem: Is 1.0.0.0 a version that climbs?
        fix: Yes, for a first version. Check it climbs at the next export.
  - verb: Inspect
    title: Lines 5 to 11, the box and the keys
    minutes: 3
    tool: The Bright Bikes pack
    outcome: Score what sits inside the solution, and how it finds its keys and settings.
    steps:
      - instruction: Read lines 5 to 7. Score them from the README.
        see:
          kind: file
          file: starter/health-check.md
          says: Three lines about what sits inside the solution.
          start: 19
          lines: 7
      - instruction: Read lines 8 to 11. Score them the same way.
        see:
          kind: file
          file: starter/health-check.md
          says: Four lines about keys, settings and typed-in values.
          start: 27
          lines: 8
      - instruction: Read the open questions near the end of the README. Find the two that touch lines 8 and 11.
        see:
          kind: page
          says: Two questions touch lines 8 and 11. Are all four references used? Is any address typed in?
      - instruction: Write no on each line that needs an export or a run to prove it. Add the reason.
        help: "Line 10 is yes: the README lists a variable for each address and location. Line 11 is no: only an export shows nothing was typed in."
        see:
          kind: page
          says: Seven more scores on your sheet, each with a reason.
    result_check: Lines 6 and 10 are yes on paper. Lines 5, 7, 8, 9 and 11 are no until an export or a run proves them.
    reveal: A design is a promise. An export is the proof. Line 9 is a classic slip. A value set in dev rides along in the zip.
    check:
      question: The README says the variables ship with no value. Is line 9 a yes?
      correct:
        answer: Not yet. Only an inspected export proves it.
        why: A current value set in dev is exported, unless you remove it from the solution first.
      incorrect:
        answer: Yes. The README says so.
        why: Whoops, a wobbly wheel! A plan is not an export. Look inside the zip first.
    stuck:
      - problem: The helper's parts also show in the system-wide default solution.
        fix: That is normal. That list holds every part in the room. Check your own solution holds them too. Do not delete them there.
      - problem: How do I prove line 5 on my own solution?
        fix: In your solution, use {{ui:pp-add-required-objects}}. Then check that nothing new turned up that you did not expect.
      - problem: How do I keep values out of my own export?
        fix: In dev, find each variable's {{ui:pp-ev-current-value}}. Use {{ui:pp-remove-from-this-solution}} on it before you export.
  - verb: Pair
    title: Lines 12 to 15, a positive and a negative test
    minutes: 3
    tool: The Bright Bikes pack
    outcome: Write two tests for each safety line, using the replay set.
    steps:
      - instruction: Read the safety section. Each line has a positive test and a negative test.
        see:
          kind: file
          file: starter/health-check.md
          says: A safety line is yes only when both tests pass.
          start: 36
          lines: 11
      - instruction: Compare R1 and R6 in the replay set. Write what approval and rejection should each leave in the log for line 12.
        see:
          kind: file
          file: starter/replay-set.csv
          says: R1 ends with one row after you answer. R6 must end with nothing sent.
          start: 1
          lines: 7
      - instruction: Read the trigger tests under the safety table. Note what must happen for R3 and R5.
        see:
          kind: file
          file: starter/health-check.md
          says: A wrong sender never reaches the agent. A copy of a message never writes a second row.
          start: 50
          lines: 11
      - instruction: Score lines 12 to 15. A line with only one test passed is still a no.
        see:
          kind: page
          says: Nothing has run yet, so all four lines are no on paper.
    result_check: Each safety line has a positive and a negative test written down. All four lines are no until both tests pass.
    reveal: A helper that writes Approved on every answer passes the positive test. Only the negative test catches it. One early flow of ours wrote a row even after No. So always check the answer.
    check:
      question: Line 12's positive test passed. You said Yes and one row says Approved. Is line 12 a yes now?
      correct:
        answer: Not yet. The negative test must pass too.
        why: A helper that approves everything passes this test as well.
      incorrect:
        answer: Yes. It did the right thing.
        why: Hold the brakes! It did the right thing once. Now prove it refuses the wrong thing.
    stuck:
      - problem: I cannot test line 15 on my own. I need a normal user.
        fix: Write the test now. Ask a colleague in the security group to run it later. Until then, line 15 is a no.
      - problem: How do I check line 14 on my own helper?
        fix: Microsoft Learn puts it under Settings, Security, Authentication. Where it sits on this harness is TO VERIFY. It should say {{ui:cs-authenticate-with-microsoft}}.
      - problem: Does a data policy cover the agent step and the review step?
        fix: TO VERIFY. Ask your admin which connectors the policy lists for your helper.
  - verb: Decide
    title: Lines 16 to 20, and the verdict
    minutes: 2
    tool: The Bright Bikes pack
    outcome: Score the release lines, add up the yes answers and write the verdict.
    steps:
      - instruction: Read lines 16 to 20. Score them from the README.
        see:
          kind: file
          file: starter/health-check.md
          says: Five lines about the release, the cost and the stop switch.
          start: 62
          lines: 9
      - instruction: Count your yes answers. Write the total at the bottom of the sheet.
        see:
          kind: file
          file: starter/health-check.md
          says: Any no means it is not ready for real mail.
          start: 72
          lines: 5
      - instruction: Write a fix beside each no. Start with the safety lines. Give Max a verdict on using real mail.
        see:
          kind: page
          says: Every no is a failed check, with its fix next to it.
    result_check: Our score for the starter on paper is 5 of 20. The yes lines are 2, 3, 4, 6 and 10. It is not ready for real mail.
    reveal: The solution checker is line 16, not the whole sheet. It reads the parts. Learn says it does not even promise a clean import.
    check:
      question: The solution checker found nothing. Which lines does that prove?
      correct:
        answer: Only line 16.
        why: It is a static check of best practice rules. It never runs the helper.
      incorrect:
        answer: Lines 12 to 15 as well.
        why: Not quite, a flat pedal! The checker reads the parts. Only a test shows what they do.
    stuck:
      - problem: My total is far below 20. Did I fail the lab?
        fix: No. The sheet shows what to fix before real mail. A low score for a starter is normal.
      - problem: How do I run the checker on my own solution?
        fix: Find your solution in Power Apps. Run the check from its {{ui:pp-solution-checker}} menu. Then read {{ui:pp-checker-view-results}}.
      - problem: What proves line 19?
        fix: A {{ui:cs-stop-usage}} limit on the agent. A named person who reads {{ui:monitor-page}}, and how often.
  - verb: Prove
    title: One positive and one negative test, on your own helper (ceiling)
    minutes: 4
    tool: Power Automate and Approvals
    outcome: Prove line 12 both ways on your own helper, then switch the mail flow off again.
    steps:
      - instruction: "Open Bright Bikes - Triage mail. Switch the mail flow on: open the \"...\" menu at the top. Select the word {{ui:sr-flow-enabled}} (1). Switch it off again straight after the test. A flow left on keeps watching your inbox, even overnight."
        caution: credits
        help: "Only for these two emails. One email is 6.78 credits metered on our standard design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. On the newer designer route we measured 61.7, all billed. Select the word, not just the switch beside it. The switch alone often does nothing. Status changes only after a reload. Until 14 December 2026, this was a {{ui:sr-turn-on}} button in the bar."
        screenshot:
          light: /screenshots/foundations-solution-health/fsh-mail-turn-off.light.webp
          dark: /screenshots/foundations-solution-health/fsh-mail-turn-off.dark.webp
          alt: "Bright Bikes - Triage mail details. The \"...\" menu is open and its Enabled switch is outlined. Status reads On, as it does once you switch it on and reload."
          captured: 2026-12-15
          caption: "The Enabled switch sits under the \"...\" menu."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1598, y: 94, width: 243, height: 62 }
      - instruction: "Positive test. Send yourself the R1 email. Run Bright Bikes - Review draft with its message id. In Approvals, under {{ui:sr-approvals-received}}, pick {{ui:sr-approve}} (1), then {{ui:sr-confirm}}."
        help: Start the review with {{ui:sr-run-flow}}. Copy the message id from the new row. Then check the row says Approved - send it yourself, and that nothing was sent. In the log table, Status hides under +23 more. Open it to show Status.
        screenshot:
          light: /screenshots/foundations-solution-health/fsh-approve-choice.light.webp
          dark: /screenshots/foundations-solution-health/fsh-approve-choice.dark.webp
          alt: "The approval panel. Choose your response, set to Approve, is outlined."
          captured: 2026-12-14
          caption: "Approve. Nothing is sent."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1504, y: 744, width: 379, height: 90 }
      - instruction: Negative test. Send yourself the R6 email. Run the review for its row. In Approvals, under {{ui:sr-approvals-received}}, pick {{ui:sr-reject}} under {{ui:sr-choose-your-response}} (1), then {{ui:sr-confirm}} (2).
        help: Use new words, not R1 again. A copy of R1 ends as a duplicate, before the agent. After you confirm, you see {{ui:sr-response-recorded}}. Check its row says Rejected, not Approved. Check nothing was sent.
        screenshot:
          light: /screenshots/foundations-solution-health/fsh-reject-choice.light.webp
          dark: /screenshots/foundations-solution-health/fsh-reject-choice.dark.webp
          alt: The approval panel, both outlined. 1, {{ui:sr-choose-your-response}}, {{ui:sr-reject}}. 2, {{ui:sr-confirm}}.
          captured: 2026-12-14
          caption: Rejecting keeps the draft out. Then check the row.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1504
                  y: 744
                  width: 379
                  height: 90
              - n: 2
                box:
                  x: 1504
                  y: 979
                  width: 129
                  height: 52
      - instruction: "Switch the mail flow off: open the \"...\" menu at the top. Select the word {{ui:sr-flow-enabled}} (1). Reload. Check Status says Off."
        help: "Do this straight away. A trigger left on runs on every matching email. Mail that arrives while it is off is never processed later. Select the word, not just the switch beside it. The switch alone often does nothing. Status changes only after a reload. Until 14 December 2026, this was a {{ui:sr-turn-off}} button in the bar."
        screenshot:
          light: /screenshots/foundations-solution-health/fsh-mail-turn-off.light.webp
          dark: /screenshots/foundations-solution-health/fsh-mail-turn-off.dark.webp
          alt: "Bright Bikes - Triage mail details. The \"...\" menu is open and its Enabled switch is outlined. Status reads On, so this is the switch to turn off."
          captured: 2026-12-15
          caption: "Select the word Enabled, then reload."
          highlight:
            mode: burned
            marks:
              - n: 1
                box: { x: 1598, y: 94, width: 243, height: 62 }
      - instruction: Write both results on line 12 of your sheet, with the date.
        see:
          kind: file
          file: starter/health-check.md
          says: Line 12 is yes only when both tests passed.
          start: 43
          lines: 1
    result_check: After your Approve, one row says Approved - send it yourself. After your Reject, the R6 row says Rejected, not Approved. Nothing was sent. The mail flow says off after a reload.
    reveal: You proved the right thing happens, and the wrong thing does not. That pair is what a static check can never give you.
    check:
      question: Your negative test wrote a row that says Approved. What now?
      correct:
        answer: Line 12 is a no. Keep the mail flow off and fix the review flow.
        why: The row must record the answer. A Reject can never become Approved.
      incorrect:
        answer: Delete the row and carry on.
        why: Oops, a dropped chain! Deleting the row hides the fault. The next Reject does the same.
    stuck:
      - problem: No run started for my email.
        fix: Check the subject has the exact tag [Bright Bikes TEST], and that it came from you. Wait two minutes. Then check {{ui:sr-all-runs}} on the mail flow.
      - problem: No review request came.
        fix: You start it yourself. Run Bright Bikes - Review draft with the row's message id. Then look in {{ui:sr-approvals-received}}.
      - problem: My second email ended as a duplicate.
        fix: It had the same words as the first. The content key refused it, before the agent. Send one with new words, such as R6.
      - problem: The row says No answer.
        fix: The review waited 10 minutes with no answer. Nothing was sent. Run the review again, and answer in time.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: A helper worked in dev but failed in production on day one. Which three checks would have caught it?
      options:
        - text: All connectors in one data policy group, in every target
          correct: true
          why: Dev may have no policy. Production may split the connectors into two groups.
        - text: Every connector through its connection reference
          correct: true
          why: A connection stays in its own room. You bind the reference to a new one in each target.
        - text: The post-import checklist
          correct: true
          why: Some settings do not travel with the solution. Learn lists channels, sharing, manual sign-in and connections.
        - text: Display names that mean something
          correct: false
          why: Good names help people. They do not stop a failure in production.
        - text: A solution checker run with no findings
          correct: false
          why: It is a static check. It does not know the target, and it does not promise a clean import.
    - type: single
      question: The solution checker shows no findings. What does that prove?
      options:
        - text: The static rules found nothing. It says nothing about behaviour.
          correct: true
          why: It reads the parts. Only a positive and a negative test show what they do.
        - text: The helper is safe to switch on
          correct: false
          why: Oops, a slipped chain! A helper can pass and still write Approved on a No.
        - text: The import into production will work
          correct: false
          why: Whoops, a wobbly wheel! Learn says it does not know the target, so it cannot promise that.
    - type: single
      question: You answer No in the review. What must the negative test show?
      options:
        - text: Nothing was sent, and no row says Approved.
          correct: true
          why: A row that says Rejected is fine. A row that says Approved is a failed check.
        - text: One row says Approved, because the run finished
          correct: false
          why: Hold the brakes! A finished run is not an approval.
        - text: The agent's Monitor page shows credits
          correct: false
          why: Not quite, a flat pedal! Credits say what it cost, not what it did.
    - type: single
      question: The helper's parts also show in the system-wide default solution. What do you do?
      options:
        - text: Nothing there. Check they sit in your own solution.
          correct: true
          why: That list holds every part in the room. Seeing them there is normal.
        - text: Delete them there, to tidy up
          correct: false
          why: Oops, a loose spoke! Deleting there can delete the part itself.
        - text: Mark line 7 as no
          correct: false
          why: Not quite, a squeaky bell! Line 7 asks about your own solution, not that list.
finish:
  takeaways:
    - Every line is yes or no. Not proven yet counts as no.
    - The solution checker and this sheet read the parts. Only tests show behaviour.
    - Each safety line needs a positive test and a negative test.
    - Three checks catch a helper that works in dev but fails in production. They are the data policy group, connection references and the post-import checklist.
  cleanup:
    - Check the mail flow is off, and still says off after a reload.
    - Check no review still waits in Approvals. Cancel any that does.
    - Keep the two test rows as proof for line 12. Delete them when the release record no longer needs them.
    - Keep the filled health check with the release. Score it again for each new version.
sources:
  - title: Establish an application lifecycle management strategy (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/guidance/alm
  - title: Solution checker (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/use-powerapps-checker
  - title: Manage data policies (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/prevent-data-loss
  - title: Environment variables (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/environmentvariables
  - title: Connection references (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/create-connection-reference
  - title: Share agents with other users and makers (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/authoring-share-agent
  - title: Turn a flow on or off (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/disable-flow
  - title: Manage approval requests in Power Automate (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/approve-reject-requests
  - title: Billing rates and management (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management
---
