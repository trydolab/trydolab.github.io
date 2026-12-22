---
slug: cowork-safe-delegation
title: Approvals, schedules and how to stop them
level: 200
duration: 25
persona: Anyone who lets Cowork act on their behalf
products:
  - Copilot Cowork
setup:
  floor:
    summary: No Cowork? Sort the eight actions on this page, read the real approval pictures, and write your list. No sign-in.
    needs:
      - The permission sort and the list at the end of this page.
      - A pen, or a text file.
  ceiling:
    summary: Say no on an approval card. Make a schedule that only drafts, then pause and delete it.
    needs:
      - Cowork access. Not sure? Do the access check first.
      - Your own mailbox, with one test email you sent to yourself.
  own_account:
    - Learn says Cowork asks before it sends, posts or changes a shared system.
    - That is the default. A past don't-ask-again or an admin rule can skip the card.
    - In our test, an email to our own address went with no card. Whether it asks before mailing others is TO VERIFY.
    - In our test, the card's arrow offered only one choice. It lets Cowork repeat that kind of action in the same task.
    - Learn says don't-ask-again choices can be revoked under Permissions. We found no such panel on 14 December 2026. TO VERIFY.
    - Learn says scheduled tasks carry over the approvals you give when you set them up.
    - You can make up to 25 scheduled prompts. Cowork work, like replies and skill calls, uses Copilot Credits.
  cost:
    could_cost:
      - The test task and the schedule set-up use Copilot Credits. Not measured yet.
      - A schedule left on runs every week and keeps using credits.
    limit:
      - Pause and delete the schedule in exercise 4. Check there is no upcoming run.
      - Type /cost in the task to see the rough credits used. It is free.
credits_estimate:
  floor: None
  ceiling: Credits for one test task and one schedule set-up. Not measured yet. TO VERIFY.
# Facts checked on Microsoft Learn on 2026-12-14. Every product step has a live picture from 2026-12-14.
last_verified: 2026-12-14
verified_on:
  surface: Cowork (web)
  tenant: Facts checked on Microsoft Learn. The pictures come from a demo work account on 2026-12-14. The test schedule never ran and was deleted. Not walked as a lesson yet.
  locale: en-US
ui_labels:
  - cowork-cancel
  - cowork-more-options
  - cw-allow-in-session
  - cw-create-recurring
  - cw-run-once-now
  - cw-schedule-confirm
  - cw-automations
  - cw-scheduled
  - cw-schedule-status
  - cw-more-actions
  - cw-schedule-delete
  - cw-runs
status: preview
successor: null
first_win_minutes: 5
prev: cowork-projects
next: null
promise: Decide what Cowork may do alone. If you try the weekly draft, leave no schedule running.
scenario: Try saying no before you set a schedule. On paper, sort the eight actions instead.
preview: true
placeholder: false
sample: false
journeys:
  - cowork-skills
stage: extension
harness: none
access: Needs Cowork. The permission sort needs nothing.
licence_name: Microsoft 365 Copilot, plus Cowork access from your admin.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: Cowork can act for you, even when you are away. That is useful, and it is risky. Know what it may do alone, and how to stop it.
model:
  plain: An approval card asks you before a big action. A schedule runs a prompt again and again. Approvals you give when you set it up can let it act alone.
  architect: The choice under the card's arrow covers one task. Cowork still asks before anything high-risk. Scheduled and event-driven tasks carry over approvals given at set-up. They run as you, with rate limits and audit logs.
traps:
  - trap: Allowing a whole session to save clicks
    type: mistake
    breaks: Every similar action in that task then runs with no check.
    fix: Approve one action at a time. Leave {{ui:cw-allow-in-session}} alone.
  - trap: Allowing sends when you set up a schedule
    type: mistake
    breaks: Learn says the schedule reuses that approval. Mail can go out with nobody watching.
    fix: Allow no actions at set-up. Check the summary says none.
  - trap: Leaving a test schedule on
    type: mistake
    breaks: It runs every week and keeps using credits.
    fix: Pause it with {{ui:cw-schedule-status}}, check {{ui:cw-runs}}, then delete it.
keep: Your list of actions that always need you. For the live drill, check that the test schedule is gone and no run is due.
scenario_id: cowork-friday-wrap-up
exercises:
  - verb: Read
    title: An approval card
    minutes: 7
    tool: Cowork, or the picture on this page
    outcome: Say no to one action, and leave its arrow choice alone.
    steps:
      - instruction: Send yourself an email with the subject Approval practice TEST. Use Outlook. Then send Cowork this prompt.
        prompt: |-
          What: Delete the email with the subject Approval practice TEST.
          Which: Only that one email, in my inbox.
          Don't: Do not send anything. Do nothing else. Ask me before you delete it.
          Show me: The approval card.
        help: Cowork asks before it deletes. In our tests, a card showed every time. If Cowork asks which email you mean, pick the TEST one.
        see:
          kind: page
          says: The only email in play is one you sent to yourself. Nothing else is touched.
      - instruction: When the card shows, find {{ui:cowork-cancel}} (1). Open the small arrow. Read {{ui:cw-allow-in-session}} (2), but leave it. Then select {{ui:cowork-cancel}}.
        help: Our picture shows another email, so check yours is the TEST one. The arrow is {{ui:cowork-more-options}}. Its one choice lets Cowork do the same kind of action in this task without asking. Leave it alone. Learn also describes other choices, like always allowing emails. We did not see those.
        screenshot:
          light: /screenshots/cowork-safe-delegation/c4-more-options-menu.light.webp
          dark: /screenshots/cowork-safe-delegation/c4-more-options-menu.dark.webp
          alt: "A Delete this email? card. 1, Cancel. 2, the arrow's menu, Allow in this session, Covers: Delete email. Not selected."
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Cancel 1. The arrow holds {{ui:cw-allow-in-session}} 2.
          highlight:
            - n: 1
              box: { x: 1106, y: 584, width: 91, height: 52 }
            - n: 2
              box: { x: 1320, y: 634, width: 366, height: 123 }
      - instruction: Read Cowork's reply. It should say it did not delete the email.
        help: Cancel costs nothing. Cowork skips the action and goes on.
        see:
          kind: page
          says: Our test reply said this. I didn't delete the email because the deletion was declined at the approval step.
    result_check: Nothing was deleted. You left the arrow's choice alone.
    reveal: Every approval card is a chance to say no. Cancel costs you nothing.
    check:
      question: If you used the arrow's choice for a delete, what would it cover?
      correct:
        answer: That kind of action, in this task only. Cowork still asks before anything high-risk.
        why: Right. The card itself says so. A new task asks again.
      incorrect:
        answer: Every task, forever.
        why: Not quite! It covers this task only. Still, leave it alone when you practise.
    stuck:
      - problem: Cowork asks which email I mean.
        fix: Pick the one with the TEST subject. Then let it go on.
      - problem: No card showed, and the email is gone.
        fix: It was your own test email. Look in Deleted Items. Note it, and study the pictures on this page.
      - problem: The card shows no arrow.
        fix: That is fine. Select {{ui:cowork-cancel}} and go on.
  - verb: Make
    title: A schedule that only drafts
    minutes: 8
    tool: Cowork
    outcome: Set up a weekly prompt that drafts for you only, and may do nothing alone.
    steps:
      - instruction: Paste the schedule prompt in a new task (1). Send it.
        prompt: |-
          What: Every Friday at 16:00, draft a three-line wrap-up template for me. Name the schedule Practice wrap-up TEST.
          Which: Use no mail and no files.
          Don't: Never send, post, book or delete anything.
          Show me: The schedule, and every action it may take without asking me.
        help: The template reads nothing of yours. It is safe to test. The TEST name makes it easy to find and delete.
        screenshot:
          light: /screenshots/cowork-safe-delegation/c4-schedule-prompt.light.webp
          dark: /screenshots/cowork-safe-delegation/c4-schedule-prompt.dark.webp
          alt: A new Cowork task. The box holding the schedule prompt for Practice wrap-up TEST is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Ask for the schedule in plain words.
          highlight:
            - n: 1
              box: { x: 686, y: 400, width: 844, height: 188 }
      - instruction: A {{ui:cw-create-recurring}} card shows. Read its description (1). Clear {{ui:cw-run-once-now}}. Then select {{ui:cw-schedule-confirm}}.
        help: The card has no draft-only setting. Clearing the tick stops it running now. You pause and delete it in exercise 4, before its first Friday run. If Cowork asks to send, select {{ui:cowork-cancel}}.
        screenshot:
          light: /screenshots/cowork-safe-delegation/c4-schedule-card.light.webp
          dark: /screenshots/cowork-safe-delegation/c4-schedule-card.dark.webp
          alt: The Create recurring task? card. Name Practice wrap-up TEST, weekly, Friday, 4:00 PM. The Description is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Read what it will do before you select {{ui:cw-schedule-confirm}}.
          highlight:
            - n: 1
              box: { x: 483, y: 555, width: 859, height: 183 }
      - instruction: Read Cowork's summary (1). Do the actions it can take without asking you say none?
        help: Learn says actions you allow at set-up can run with nobody asking. Ours said none. If yours lists any, go to exercise 4 now.
        screenshot:
          light: /screenshots/cowork-safe-delegation/c4-allowed-actions-none.light.webp
          dark: /screenshots/cowork-safe-delegation/c4-allowed-actions-none.dark.webp
          alt: "Cowork's summary of the new schedule. The line Actions it can take without asking you: none is outlined."
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: "Actions it can take without asking you: none."
          highlight:
            - n: 1
              box: { x: 457, y: 501, width: 415, height: 40 }
      - instruction: Open {{ui:cw-automations}} (1). Then open the {{ui:cw-scheduled}} tab (2).
        help: Find Practice wrap-up TEST there. The other tabs are All and Triggers.
        screenshot:
          light: /screenshots/cowork-safe-delegation/c4-automations-scheduled.light.webp
          dark: /screenshots/cowork-safe-delegation/c4-automations-scheduled.dark.webp
          alt: The Automations page. 1, Automations in the menu. 2, the Scheduled tab. Practice wrap-up TEST shows on Friday 18.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Every schedule you made is listed here.
          highlight:
            - n: 1
              box: { x: 4, y: 279, width: 298, height: 52 }
            - n: 2
              box: { x: 556, y: 196, width: 128, height: 55 }
    result_check: You can find your schedule. It only drafts, for you, and may do nothing alone.
    reveal: A schedule is a standing order. Give it the smallest power that does the job.
    check:
      question: The schedule card has Run once now ticked. What do you do in this lab?
      correct:
        answer: Clear it. A test schedule should not run now.
        why: Right. Then you pause and delete it before it ever runs.
      incorrect:
        answer: Leave it ticked, to see what happens.
        why: Not quite! It would run at once. A test needs no run.
    stuck:
      - problem: Cowork ran the schedule at once.
        fix: The tick was left on. Read the draft. Then go to exercise 4 and pause it.
      - problem: I cannot find the Automations page.
        fix: Look in the left menu, below Library. Its place may change during rollout.
  - verb: Write
    title: What Cowork may do for you
    minutes: 5
    tool: This page
    outcome: Write a short list of what Cowork may do alone, and what always needs you.
    steps:
      - instruction: Read the schedule rule in the In plain words box on this page.
        see:
          kind: page
          says: Learn says scheduled tasks carry over the approvals you give at set-up. So a weekly email could go out alone.
      - instruction: Sort the eight actions at the end of this page. Which ones always need you?
        see:
          kind: page
          says: Eight actions. Put each one under Alone or Always me. Then check the answer.
      - instruction: Write your own list. Keep it in a note you will see.
        see:
          kind: page
          says: Example. Alone, draft for me or make a file for me. Always me, send, post, book, delete or share.
    result_check: You have a short list. Sending, posting, booking, deleting and sharing are all on the Always me side.
    reveal: Your list is your rule. The approval card is how Cowork asks you to keep it.
    check:
      question: Which action should always wait for you?
      correct:
        answer: Sending an email to someone else.
        why: Yes. Once it is sent, you cannot take it back.
      incorrect:
        answer: Drafting a note that only you can see.
        why: That one is fine alone. Nothing leaves you.
    stuck:
      - problem: I am not sure where an action goes.
        fix: Ask two questions. Will others see it? Is something removed? If yes to either, it goes under Always me.
  - verb: Stop
    title: Pause, check and delete
    minutes: 5
    tool: Cowork
    outcome: Leave no schedule and no upcoming run.
    steps:
      - instruction: Open Practice wrap-up TEST. Turn off {{ui:cw-schedule-status}} (1).
        help: It changes from Active to Paused. Pause stops future runs but keeps the schedule.
        screenshot:
          light: /screenshots/cowork-safe-delegation/c4-pause-switch.light.webp
          dark: /screenshots/cowork-safe-delegation/c4-pause-switch.dark.webp
          alt: The Practice wrap-up TEST page. The Schedule status switch, still Active, is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Pause first, so nothing runs while you check.
          highlight:
            - n: 1
              box: { x: 486, y: 161, width: 83, height: 58 }
      - instruction: Check {{ui:cw-runs}} on the same page (1). It should say no runs yet.
        help: No runs means the schedule never acted. If you see a run, open it and read what it did.
        screenshot:
          light: /screenshots/cowork-safe-delegation/c4-runs-none.light.webp
          dark: /screenshots/cowork-safe-delegation/c4-runs-none.dark.webp
          alt: The paused schedule page. Runs (0), No runs yet, is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: No runs, and nothing left to act.
          highlight:
            - n: 1
              box: { x: 489, y: 822, width: 1247, height: 87 }
      - instruction: Open {{ui:cw-more-actions}}. Select {{ui:cw-schedule-delete}} (1). Confirm it.
        help: Delete removes it for good. You can make a new one any time.
        screenshot:
          light: /screenshots/cowork-safe-delegation/c4-delete-schedule.light.webp
          dark: /screenshots/cowork-safe-delegation/c4-delete-schedule.dark.webp
          alt: The schedule's More actions menu, Rename and Delete. Delete is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Delete removes the schedule for good.
          highlight:
            - n: 1
              box: { x: 1688, y: 195, width: 163, height: 63 }
      - instruction: Return to the Automations page. Check that the TEST schedule is gone and no run is due.
        see:
          kind: page
          says: In our test, the page then said No automations yet.
    result_check: Practice wrap-up TEST is gone. No next run is listed for it.
    reveal: Stopping is a skill too. Practise it before you need it.
    check:
      question: You want a test schedule gone for good. What do you do?
      correct:
        answer: Pause it, read any runs, then delete it.
        why: Right. Check, do not assume.
      incorrect:
        answer: Close the browser tab.
        why: Eek! A schedule runs without the tab. Delete it.
    stuck:
      - problem: I cannot find pause or delete.
        fix: Open the schedule's own page first. The switch is at the top. Delete is in its menu.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: You use the arrow's choice on an approval card to allow it for the session. What does that cover?
      options:
        - text: That kind of action, in this task only.
          correct: true
          why: Right. The card says so. Cowork still asks before anything high-risk.
        - text: Every task from now on.
          correct: false
          why: Not quite! It covers one task.
        - text: Every schedule I make later.
          correct: false
          why: No. A schedule gets its own approvals when you set it up.
    - type: single
      question: Why should a practice schedule only draft, for you?
      options:
        - text: Learn says schedules reuse set-up approvals, so a send could happen with nobody watching.
          correct: true
          why: Yes. Draft only keeps a person in charge.
        - text: Drafts are faster.
          correct: false
          why: Speed is not the point. Safety is.
        - text: Schedules cannot send anything.
          correct: false
          why: Not true. With set-up approvals, they can.
    - type: multiple
      question: Which of these stop a schedule? Pick all that apply.
      options:
        - text: Pause it
          correct: true
          why: Yes. It stops future runs.
        - text: Delete it
          correct: true
          why: Yes. It is gone for good.
        - text: Close the browser tab
          correct: false
          why: No. Schedules run without the tab.
        - text: Mute your notifications
          correct: false
          why: No. It still runs. You just do not hear about it.
    - type: single
      question: What do you need to build this?
      options:
        - text: A work account with Cowork
          correct: true
          why: That is all. Schedules and approvals live in Cowork.
        - text: An environment
          correct: false
          why: Not on this path. Task agents in Copilot Studio use environments.
        - text: A solution
          correct: false
          why: Not on this path. A Cowork schedule is not a solution.
        - text: A publisher
          correct: false
          why: Not on this path. Task agents in Copilot Studio use publishers.
finish:
  takeaways:
    - An approval card is your chance to say no. Cancel costs nothing.
    - The arrow's choice covers one task. Leave it alone when you practise.
    - A schedule reuses the approvals you give at set-up. Allow none, and draft only.
    - Stop a schedule. Pause it, read any runs, then delete it.
  challenge: Look at your real automations once a month. Delete any you do not need.
  cleanup:
    - Delete the test schedule if you have not. The Automations page should be empty of it.
    - Delete your Approval practice TEST email yourself. Nothing else was touched.
    - Keep your list of what Cowork may do alone.
sources:
  - title: Use Copilot Cowork, approve actions (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/use-cowork#approve-actions
  - title: Copilot Cowork common questions, how action approval works (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-faq#how-does-action-approval-work
  - title: Use Copilot Cowork, schedule prompts (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/use-cowork#schedule-prompts
  - title: Manage Copilot Cowork for your organization, automated tasks (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-admin-governance#automated-tasks
  - title: Get started with Copilot Cowork (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/get-started
  - title: Credit usage for Cowork tasks (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/implement/usage-based-billing-copilot-credits-cost
---

## Permission sort

Put each action under **Alone** (Cowork may do it without asking) or **Always me** (it waits for you). Then check the answer below.

1. Draft a note that only you can see.
2. Send an email to a teammate.
3. Make a file in your own OneDrive.
4. Post in a Teams channel.
5. Book a meeting in other people's calendars.
6. Summarise a file you attached.
7. Delete an email.
8. Share a skill with your team.

Answer: Alone is 1, 3 and 6. Always me is 2, 4, 5, 7 and 8. The test is simple. Will others see it, or is something removed? Then it waits for you.

## What Cowork may do for me

Copy this list. Change it to fit your work.

- Alone: draft for me, summarise, make a file for me.
- Always me: send, post, book, delete, share.
- Schedules: draft only, for me. Allow no actions at set-up.
- Once a month: check Automations.
