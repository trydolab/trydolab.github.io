---
slug: cowork-projects
title: Give Cowork standing rules with a project
level: 200
duration: 35
persona: A team lead who gives Cowork the same rules again and again
products:
  - Copilot Cowork
setup:
  floor:
    summary: No Cowork? Write the rules once on paper. Then do both tasks by hand from the fact table. Copilot sends nothing.
    needs:
      - A text file or a sheet of paper.
      - The fact table and the rules at the end of this page.
  ceiling:
    summary: Make a private practice project in Cowork. Add a rules file, and run two tasks in it.
    needs:
      - Cowork access. Not sure? Do the access check first.
  own_account:
    - Learn says projects work in Cowork and in Chat. They are private to the person who made them.
    - Learn describes project instructions. Our test account showed no box for them on 14 December 2026. So this lab puts the rules in a file under Project context.
    - Learn says files a project makes cannot be removed yet. Use only made-up facts.
  cost:
    could_cost:
      - Two tasks in Cowork use Copilot Credits. Not measured yet.
    limit:
      - Type /cost in each task to see the rough credits used. It is free.
credits_estimate:
  floor: None
  ceiling: Credits for two short tasks. Not measured yet. TO VERIFY.
# Facts checked on Microsoft Learn on 2026-12-14. Every product step has a live picture from 2026-12-14.
last_verified: 2026-12-14
verified_on:
  surface: Cowork (web)
  tenant: Facts checked on Microsoft Learn. The pictures come from a demo work account on 2026-12-14. Both tasks there followed the rules file. Not walked as a lesson yet.
  locale: en-US
ui_labels:
  - cw-projects
  - cw-project-create
  - cw-outputs
  - cw-project-context
  - cw-add-to-project-context
status: preview
successor: null
first_win_minutes: 5
prev: cowork-plugins-share
next: cowork-safe-delegation
promise: Make a two-day schedule and a welcome draft from one set of rules. Check both against the same facts.
scenario: The first session starts at 09:30 in Room 2B. Will the second task get that right without a reminder?
preview: true
placeholder: false
sample: false
journeys:
  - cowork-skills
stage: extension
harness: none
access: Needs Cowork. Paper works for the floor.
licence_name: Microsoft 365 Copilot, plus Cowork access from your admin.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: Rules you repeat in every prompt get forgotten or typed wrong. A project holds them once. New tasks there start with them, but still check each answer.
model:
  plain: A project is a folder for tasks that belong together. A rules file in it guides the tasks you start there. Only you can see it.
  architect: Projects exist in Cowork and Chat. Learn describes project instructions that win over your general instructions. On 14 December 2026 our account showed none, and Edit project held only the name and colour. Project context holds files, and a listed file is not always used. Output files cannot be removed yet.
traps:
  - trap: Putting the rules in one chat, not in the project
    type: mistake
    breaks: The next task does not get them.
    fix: Put rules for every task in a file under {{ui:cw-project-context}}.
  - trap: Trusting a file because its name says final
    type: mistake
    breaks: A file name is not a sign-off. A wrong time still goes out.
    fix: Check every fact against the fact table. A person says yes.
  - trap: Using real names or private details in practice
    type: mistake
    breaks: Learn says project output files cannot be removed yet.
    fix: Use only the made-up facts on this page.
keep: One rules file or paper checklist. Compare the two tasks before the team lead approves a welcome message.
scenario_id: cowork-welcome-week
exercises:
  - verb: Create
    title: A private practice project
    minutes: 7
    tool: Cowork, or paper
    outcome: Make a project named Welcome week practice.
    steps:
      - instruction: Open Copilot on the Home tab. Select the plus sign next to {{ui:cw-projects}} (1).
        help: It sits in the left menu, below Workspaces. No Cowork? Write Welcome week practice at the top of your paper.
        screenshot:
          light: /screenshots/cowork-projects/c2-projects-plus.light.webp
          dark: /screenshots/cowork-projects/c2-projects-plus.dark.webp
          alt: The Copilot menu on the left. The Projects heading and its New project plus sign are outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: The plus sign next to Projects makes a new one.
          highlight:
            - n: 1
              box: { x: 7, y: 457, width: 303, height: 53 }
      - instruction: Name it Welcome week practice. Pick a colour. Select {{ui:cw-project-create}} (1).
        screenshot:
          light: /screenshots/cowork-projects/c2-new-project-create.light.webp
          dark: /screenshots/cowork-projects/c2-new-project-create.dark.webp
          alt: The New project dialog with Welcome week practice typed and a colour picked. Create is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: A name, a colour, then Create.
          highlight:
            - n: 1
              box: { x: 1138, y: 611, width: 90, height: 55 }
      - instruction: Look at the new project page. Find {{ui:cw-outputs}} (1).
        help: "{{ui:cw-outputs}} will list the files your tasks make. Learn says you cannot remove them yet. That is why you use made-up facts."
        screenshot:
          light: /screenshots/cowork-projects/c2-project-outputs.light.webp
          dark: /screenshots/cowork-projects/c2-project-outputs.dark.webp
          alt: The Welcome week practice project page. The Outputs tab is outlined, between Recent and Project context.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Outputs will hold the files your tasks make.
          highlight:
            - n: 1
              box: { x: 764, y: 393, width: 110, height: 55 }
    result_check: You have a private project named Welcome week practice.
    reveal: A project is a home for related tasks. Nothing in it is shared.
    check:
      question: Who can see your new project?
      correct:
        answer: Only me.
        why: Right. Learn says projects are private to the person who made them.
      incorrect:
        answer: My whole team, at once.
        why: Not quite! Nobody else sees it.
    stuck:
      - problem: I see no Projects heading.
        fix: Look below Workspaces in the left menu. Some accounts show a different layout.
  - verb: Write
    title: The standing rules
    minutes: 8
    tool: Cowork, or paper
    outcome: Put the rules and the facts in one file, and add it to the project.
    steps:
      - instruction: Make a plain text file named welcome-week-rules.txt. Paste these lines into it, and save it.
        prompt: |-
          These rules apply to every task in this project.
          Audience: five new starters on their first two days.
          Write times in 24-hour form, like 09:30.
          Use only the facts below. If a fact is missing, write TO CHECK. Do not guess.
          Never send, post, book or delete anything. Drafts only, for me.
          Sign every email: The welcome team.
          Facts: Day 1 and Day 2 start at 09:30 in Room 2B. Lunch is at 12:30 both days.
          Facts: Laptops are picked up on Day 1 at 10:00 from the IT desk.
          Facts: The safety walk is on Day 1 at 14:00. Questions go to welcome-desk@example.com.
        help: Any plain text app works. No Cowork? Copy the same lines onto your paper. You will use them twice.
        see:
          kind: page
          says: One small file holds the rules and the facts. Its name says what it is.
      - instruction: On the project page, open {{ui:cw-project-context}}. Select the plus sign (1) to add your file (2).
        help: The plus sign is called {{ui:cw-add-to-project-context}}. Upload the file, or attach it from OneDrive. Learn also describes project instructions, in the three-dot menu. Our account had none. If yours has them, paste the rules there too.
        screenshot:
          light: /screenshots/cowork-projects/c2-project-context-file.light.webp
          dark: /screenshots/cowork-projects/c2-project-context-file.dark.webp
          alt: The Project context tab. 1, the plus button. 2, welcome-week-rules.txt, added as a file.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: The rules go in as a file under Project context.
          highlight:
            - n: 1
              box: { x: 1499, y: 393, width: 55, height: 56 }
            - n: 2
              box: { x: 726, y: 466, width: 778, height: 38 }
      - instruction: Read the note below. Pick one fact to check in both tasks, such as the start time.
        see:
          kind: page
          says: Learn says a task does not always use a listed file. In our test, both tasks followed it. Check yours anyway.
    result_check: The project lists your rules file under Project context. You did not paste the rules into any task.
    reveal: Write the rules once, in the project. Then check each task follows them.
    check:
      question: You typed a rule in one chat, not in the project. What happens in the next task?
      correct:
        answer: The next task may not know it. Rules for every task go in the project's rules file.
        why: Right. New tasks start with the project's context. Still check each answer.
      incorrect:
        answer: Every task remembers every chat forever.
        why: Whoa there! A chat is one task. The project holds the standing rules.
    stuck:
      - problem: I cannot add the file.
        fix: Check it is a plain text file. Or save it to OneDrive and attach it from there.
  - verb: Run
    title: Task one, the schedule
    minutes: 10
    tool: Cowork, or paper
    outcome: Get a two-day schedule and check every row against the facts.
    steps:
      - instruction: On the project page, paste task one in the box (1). Send it.
        prompt: |-
          What: Make the two-day welcome schedule.
          Which: Use the project facts only.
          Don't: Do not book or send anything.
          Show me: A table with day, time, what and where.
        help: Check the switch in the box shows Cowork. The project gives the rules, so the prompt skips them. No Cowork? Write the table yourself from the facts.
        screenshot:
          light: /screenshots/cowork-projects/c2-task-one-box.light.webp
          dark: /screenshots/cowork-projects/c2-task-one-box.dark.webp
          alt: The project page. The Start a task box, holding task one, is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Start the task from the project page.
          highlight:
            - n: 1
              box: { x: 681, y: 218, width: 853, height: 153 }
      - instruction: Watch the task. It should only make a table.
        help: In our test, Cowork asked for nothing. If an approval card shows, cancel it. Saying no is always fine.
        see:
          kind: page
          says: No booking and no sending. Just a table for you to check.
      - instruction: Compare each row with the fact table below. Both days start at 09:30 in Room 2B.
        see:
          kind: page
          says: Day, time and room must match. A row that is not in the facts must say TO CHECK.
    result_check: Every time and room matches the fact table. Any gap says TO CHECK, not a guess.
    reveal: A rule like TO CHECK turns a guess into a question for a person.
    check:
      question: The schedule says lunch is at 13:00. The fact table says 12:30. What now?
      correct:
        answer: Fix the row, and ask Cowork to use only the project facts.
        why: Right. You are the checker. One wrong time can send five people to the wrong place.
      incorrect:
        answer: Leave it. Close enough.
        why: Careful! A wrong time is wrong, even if it looks close.
    stuck:
      - problem: The table ignores the 24-hour rule.
        fix: Check the rules file shows under Project context. Then start a new task on the project page.
  - verb: Reuse
    title: Task two, the welcome email
    minutes: 10
    tool: Cowork, or paper
    outcome: Get a welcome email draft that follows the rules you never repeated.
    steps:
      - instruction: Back on the project page, start a new task. Paste task two (1).
        help: To get back, pick Welcome week practice in the left menu. Check the switch shows Cowork.
        prompt: |-
          What: Draft a welcome email to the new starters.
          Which: Use the project facts.
          Don't: Do not send it.
          Show me: The draft only.
        screenshot:
          light: /screenshots/cowork-projects/c2-task-two-box.light.webp
          dark: /screenshots/cowork-projects/c2-task-two-box.dark.webp
          alt: The project page. The box, holding task two, the welcome email draft, is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: A second task, started from the same project.
          highlight:
            - n: 1
              box: { x: 681, y: 218, width: 853, height: 153 }
      - instruction: Check for 24-hour times and The welcome team at the end. Missing facts should say TO CHECK.
        see:
          kind: page
          says: Times like 09:30. Signed The welcome team. Any gap says TO CHECK.
      - instruction: Find the draft in the task, or your Outlook drafts. It should have no recipients.
        help: In our test, Cowork saved the draft in Outlook with no recipients, and said so. Nothing was sent. If a card asks to send, cancel it.
        see:
          kind: page
          says: A draft with no recipients cannot go anywhere. You decide what happens next.
    result_check: The draft uses 24-hour times, signs off as The welcome team and makes no guesses. It has no recipients.
    reveal: One set of rules, many tasks. That is what a project is for.
    check:
      question: The email skipped the sign-off rule. What do you try first?
      correct:
        answer: Check the rules file is in the project. Then start a new task in the project.
        why: Yes. Fix the rule in one place, and every new task gets it.
      incorrect:
        answer: Paste the rule into every task from now on.
        why: Not quite! That is the job the project does for you.
    stuck:
      - problem: The draft has a real-looking name I did not give.
        fix: That is a guess. Mark it wrong. Add a rule that says use only the facts.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: You give the same rules to every task in a project. Where do they go?
      options:
        - text: In a rules file under the project context
          correct: true
          why: Yes. New tasks start with the project's context. You still check each answer.
        - text: At the top of each prompt, every time
          correct: false
          why: It works, but you will forget one. The project holds them once.
        - text: In the file name
          correct: false
          why: No. A file name is not a rule.
    - type: single
      question: You list a file in the project context. Does every task now use it?
      options:
        - text: Not always. I check each answer against the rules.
          correct: true
          why: Right. Learn says a listed file is not always used. In our test, both tasks used it.
        - text: Yes. Every task reads every listed file.
          correct: false
          why: Not quite! Learn warns that is not always so.
        - text: Only if the file name says final.
          correct: false
          why: No. A file name changes nothing.
    - type: multiple
      question: A task made a file called welcome-FINAL. What comes before you use it? Pick all that apply.
      options:
        - text: Check each fact against the fact table
          correct: true
          why: Yes. Facts first.
        - text: A person reads it and says yes
          correct: true
          why: Yes. A person signs off, not a file name.
        - text: Trust the word FINAL in the name
          correct: false
          why: No. Anyone can type FINAL.
        - text: Send it now and fix it later
          correct: false
          why: Eek! Five people would get the wrong facts.
    - type: single
      question: What do you need to build this?
      options:
        - text: A work account with Cowork
          correct: true
          why: That is all. A project lives in Cowork, with your work account.
        - text: An environment
          correct: false
          why: Not on this path. Task agents in Copilot Studio use environments.
        - text: A solution
          correct: false
          why: Not on this path. A Cowork project is not a solution.
        - text: A publisher
          correct: false
          why: Not on this path. Task agents in Copilot Studio use publishers.
finish:
  takeaways:
    - A project holds rules once, in a file under Project context.
    - A listed file is not always used. Check each answer against the rules.
    - A rule like TO CHECK turns a guess into a question for a person.
    - A file name is not a sign-off. Check the facts, then a person says yes.
  challenge: Think of three tasks you repeat for one goal. Write their shared rules on one card. That card is your first real project.
  cleanup:
    - Archive the practice project from its menu. You can restore it later.
    - Delete the welcome email draft from your Outlook drafts.
    - Close your test tasks. Nothing was sent, booked or posted.
    - The output files stay in the project. They hold only made-up facts.
sources:
  - title: Use projects in Copilot Cowork and Chat (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-projects
  - title: Customize Copilot Cowork, custom instructions (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-customize#custom-instructions-in-cowork
  - title: Use Copilot Cowork, approve actions (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/use-cowork#approve-actions
  - title: Credit usage for Cowork tasks (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/implement/usage-based-billing-copilot-credits-cost
---

## Fact table

Made-up facts for the welcome week. Check every row the tasks make against this table.

| Fact | Value |
|---|---|
| Start, both days | 09:30, Room 2B |
| Lunch, both days | 12:30 |
| Laptop pick-up | Day 1, 10:00, IT desk |
| Safety walk | Day 1, 14:00 |
| Questions | welcome-desk@example.com |
| Anything else | Not in the facts. It must say TO CHECK. |

## No Cowork? The paper version

1. Write the rules from exercise 2 on one card.
2. Make the schedule table from the facts. Follow the card.
3. Write the welcome email. Follow the same card. Do not copy the rules into the email notes.
4. Notice you used one card twice. A project does that for Cowork.

Have Copilot Chat? Paste the rules at the top of each new chat. Feel the extra paste. That is the job a project saves.
