---
slug: cowork-check
title: What you need for Cowork
level: 100
duration: 10
persona: Anyone who wants Cowork to learn a job they repeat
products:
  - Copilot Cowork
setup:
  floor:
    summary: No Cowork yet? This check still ends with a clear next step. Copilot sends nothing.
    needs:
      - A work or school account.
      - This page. It has a note to IT at the end.
  ceiling:
    summary: Open Cowork and send one safe test prompt. It uses a few credits.
    needs:
      - A Microsoft 365 Copilot licence on your account.
      - A spending policy that includes you and selects Cowork. Your admin sets it.
  own_account:
    - Learn says Cowork needs three things. The Microsoft 365 Copilot licence, usage-based billing, and a spending policy that selects Cowork.
    - A low credit limit does not block access. It only caps spending.
    - Custom skills do not work in Cowork on a phone or tablet. Use the web or the desktop app.
  cost:
    could_cost:
      - The test prompt uses Copilot Credits. We have not measured how many yet.
    limit:
      - Type /cost in the task. It shows the rough credits used, and it is free.
      - Your admin sets the limit in the spending policy.
credits_estimate:
  floor: None
  ceiling: A few credits for one test prompt. Not measured yet. TO VERIFY.
# Facts checked on Microsoft Learn on 2026-12-13. Every product step has a live picture from 2026-12-13 or 2026-12-14.
last_verified: 2026-12-14
verified_on:
  surface: Cowork (web)
  tenant: Facts checked on Microsoft Learn. The pictures come from a demo work account on 2026-12-13 and 2026-12-14. Not walked as a lesson yet.
  locale: en-US
ui_labels:
  - cowork
  - chat-mode
  - cowork-plugins
  - cw-skills-filter
status: preview
successor: null
first_win_minutes: 3
prev: null
next: level-100-learn-create-use-skills
promise: Check access to Cowork before Friday. Find your skills folder or draft a note for IT.
scenario: Try one harmless task. If Cowork opens, note the credits it used before you try the weekly job.
preview: true
placeholder: false
sample: false
journeys:
  - cowork-skills
stage: extension
harness: none
access: Needs Cowork. Without it, send the note to IT.
licence_name: Microsoft 365 Copilot, plus Cowork access from your admin.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: Cowork can learn a job you repeat. It needs access that your admin turns on. Check it first, so the next labs do not stall.
model:
  plain: Cowork is Copilot that does tasks for you. Your own skills are files in your OneDrive. Plugins come from the Plugins page and your admin.
  architect: Access comes from a spending policy that selects Cowork, on top of the Copilot seat. A low credit limit does not block access. Personal skills are OneDrive files. Admins govern plugins under Agents, then Tools.
  diagram:
    src: /diagrams/cowork-skills-plugins.svg
    alt: Four boxes. Copilot Chat answers and drafts, and leads to Cowork when it must act. A skill and a plugin both feed Cowork. A band below asks if a job is worth a skill.
    text: Copilot Chat answers and drafts, using the facts you give it. Cowork does tasks for you, step by step, and you check its work. Cowork uses credits. A skill is a recipe for one job, written once. Your own skills live in OneDrive, in Documents, then Cowork, then skills. A plugin is a package of skills, connectors, or both. It comes from the Plugins page and your admin. A skill pays off for a job you do often, the same way. You must also be able to check it.
traps:
  - trap: Thinking the licence alone is enough
    type: mistake
    breaks: Cowork stays shut, or it asks you to request access.
    fix: Ask IT for all three. The licence, usage-based billing and a spending policy with Cowork.
  - trap: Skipping the test prompt
    breaks: The switch can show while work cannot start. You find out halfway through a lab.
    fix: Send the safe test prompt first. It reads nothing of yours.
keep: Your test cost and skills folder location. Blocked? Keep the draft for IT and practise with the pack.
scenario_id: cowork-friday-summary
exercises:
  - verb: Open
    title: Cowork next to Chat
    minutes: 4
    tool: Cowork (needs access)
    outcome: Open Cowork and send one safe test prompt.
    steps:
      - instruction: Open Copilot in your browser. Pick {{ui:cowork}} (1) in the switch next to {{ui:chat-mode}}.
        help: Go to copilot.cloud.microsoft. The switch sits inside the message box. Cannot see {{ui:cowork}}? Go to exercise 3.
        screenshot:
          light: /screenshots/cowork-check/copilot-cowork-mode.light.webp
          dark: /screenshots/cowork-check/copilot-cowork-mode.dark.webp
          alt: Copilot home with Cowork picked in the Chat and Cowork switch. The Cowork choice is outlined.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: Cowork is picked in the switch inside the message box.
          highlight:
            - n: 1
              box: { x: 486, y: 523, width: 93, height: 52 }
      - instruction: Paste the test prompt in the box (1). Send it with the arrow (2).
        prompt: |-
          What: Tell me three kinds of task you can help me with.
          Which: Use no mail, files or calendar. Just answer.
          Don't: Do not send, move or delete anything.
          Show me: Three short lines.
        help: This prompt reads nothing of yours. It only checks that Cowork can start work. It uses a few credits.
        screenshot:
          light: /screenshots/cowork-check/cowork-prompt-typed.light.webp
          dark: /screenshots/cowork-check/cowork-prompt-typed.dark.webp
          alt: Cowork with an example prompt about today's email. Its message box (1) and send arrow (2) are outlined. Your prompt will look different.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: An email example. Yours looks different. Use the Copy box.
          highlight:
            - n: 1
              box: { x: 361, y: 408, width: 868, height: 157 }
            - n: 2
              box: { x: 1182, y: 573, width: 57, height: 57 }
      - instruction: Read the answer. Then type /cost in the box (1) and send it. Write down the credits.
        help: /cost shows the rough credits this task used so far. Learn says typing it is free. It is not your bill. Our picture shows another task, which used 5 credits. We did not measure this one.
        screenshot:
          light: /screenshots/cowork-check/c0-cost-typed.light.webp
          dark: /screenshots/cowork-check/c0-cost-typed.dark.webp
          alt: A Cowork answer with a supplier table. The message box at the bottom, holding /cost, is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: This shows another task. Type /cost here to check yours.
          highlight:
            - n: 1
              box: { x: 446, y: 866, width: 943, height: 180 }
    result_check: You know if Cowork works for you. If it does, you wrote down the credits for one test.
    reveal: An answer proves your access works. Nothing else does.
    check:
      question: The Cowork choice shows, but Cowork offers to request access, or to learn more. What does that mean?
      correct:
        answer: My admin has not put me in a spending policy for Cowork yet.
        why: Yes. Learn says Cowork can be visible without access. A spending policy gives it.
      incorrect:
        answer: My account is broken. I need a new one.
        why: Not quite! Your account may be fine. Access comes from a spending policy.
    stuck:
      - problem: I see no Chat and Cowork switch.
        fix: Your account may not have Cowork yet. Do exercise 3. It tells you what to ask for.
      - problem: Cowork offers to request access, or to learn more.
        fix: You do not have access yet. Send the note to IT in exercise 3.
      - problem: Cowork says it cannot start the task.
        fix: Wait a minute and try once more. If it fails again, use the note to IT in exercise 3.
  - verb: Find
    title: Where your skills will live
    minutes: 3
    tool: Cowork and OneDrive
    outcome: Find the Plugins page and the OneDrive folder for your skills.
    steps:
      - instruction: Open {{ui:cowork-plugins}} (1) from the menu on the left.
        help: This page holds your plugins and your own skills. It sits in the left menu, below Automations.
        screenshot:
          light: /screenshots/cowork-check/c0-plugins-menu.light.webp
          dark: /screenshots/cowork-check/c0-plugins-menu.dark.webp
          alt: The Copilot menu on the left. Plugins is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: The Plugins page holds your plugins and skills.
          highlight:
            - n: 1
              box: { x: 4, y: 320, width: 298, height: 53 }
      - instruction: Open the filter next to the search bar. Keep {{ui:cw-skills-filter}} (1) ticked. Clear the {{ui:cowork-plugins}} box.
        help: The filter also offers All. With plugins cleared, you should see skills only. A new account may show none of your own yet. That is fine.
        screenshot:
          light: /screenshots/cowork-check/c0-skills-filter.light.webp
          dark: /screenshots/cowork-check/c0-skills-filter.dark.webp
          alt: The Plugins page with its filter menu open. The choice Skills is outlined, under All and Plugins.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Keep Skills ticked in the filter.
          highlight:
            - n: 1
              box: { x: 1392, y: 490, width: 326, height: 63 }
      - instruction: Open OneDrive. Go to Documents, then Cowork, then skills (1).
        help: Each skill you save gets its own folder here, with a SKILL.md file inside. Folder missing? Cowork makes it when you save your first skill.
        screenshot:
          light: /screenshots/cowork-check/c0-onedrive-skills-folder.light.webp
          dark: /screenshots/cowork-check/c0-onedrive-skills-folder.dark.webp
          alt: OneDrive at My files, Documents, Cowork. The skills folder row is outlined, above Tasks.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Your own skills live in this OneDrive folder.
          highlight:
            - n: 1
              box: { x: 439, y: 289, width: 1417, height: 67 }
    result_check: You found the Plugins page. You know the OneDrive folder where your skills will save.
    reveal: A skill you make is a file you own. It sits in your OneDrive, where you can see it.
    check:
      question: You have saved no skill yet, and OneDrive has no Cowork folder. Is something wrong?
      correct:
        answer: That is normal. My first saved skill goes there.
        why: Right. Learn says Cowork saves your skills to Documents, then Cowork, then skills.
      incorrect:
        answer: Yes. IT must build the folder before I start.
        why: Whoa there! Nothing to build. Cowork saves the file for you.
    stuck:
      - problem: I cannot find Plugins.
        fix: Look in the left menu, below Automations. The place can move during rollout.
      - problem: I cannot open OneDrive.
        fix: Skip this step. You will see the folder when you save your first skill.
  - verb: Decide
    title: Your verdict, or a note to IT
    minutes: 3
    tool: This page
    outcome: Write one verdict and your next step.
    steps:
      - instruction: Under What you need, open All seven rows. Read the top row first.
        see:
          kind: page
          says: The top row says Needed. The five build rows say Not needed.
      - instruction: No Cowork yet? Copy the note to IT at the end of this page.
        see:
          kind: page
          says: The note asks IT to check three things for your account.
      - instruction: "Write one next step in a note. Try a skill, or practise with the pack."
        see:
          kind: page
          says: Cowork works? Do the skills lab in Cowork. No Cowork yet? Do the skills lab with the pack. No sign-in needed.
    result_check: Your note says what worked or what stopped you. If you need IT, the draft is ready.
    reveal: Either way you keep going. The skills lab has a path with no sign-in.
    check:
      question: Your admin put you in a spending policy with a tiny credit limit. Can you use Cowork?
      correct:
        answer: Yes. The policy gives access. The limit only caps spending.
        why: Right. Learn says a low limit does not block access.
      incorrect:
        answer: No. A tiny limit blocks Cowork.
        why: Close, but no. Only leaving every Cowork policy takes access away.
    stuck:
      - problem: I do not know who IT is.
        fix: Ask your manager who looks after Copilot licences.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: Cowork access needs which of these? Pick all that apply.
      options:
        - text: A Microsoft 365 Copilot licence
          correct: true
          why: Yes. Learn lists it first.
        - text: Usage-based billing, turned on by your admin
          correct: true
          why: Yes. Cowork is paid for by use.
        - text: A spending policy that includes you and selects Cowork
          correct: true
          why: Yes. This is the access switch your admin sets.
        - text: A phone with the Copilot app
          correct: false
          why: Not quite! A phone does not give access. Custom skills do not even work there.
    - type: single
      question: Where do your own Cowork skills save?
      options:
        - text: My OneDrive, in Documents, then Cowork, then skills
          correct: true
          why: Yes. Each skill gets its own folder there.
        - text: In a solution
          correct: false
          why: Not on this path. A skill is a file in your OneDrive.
        - text: On my laptop only
          correct: false
          why: Not quite! Cowork saves it to OneDrive, so it follows you.
    - type: single
      question: What do you need to build this?
      options:
        - text: A work account with Cowork, and your OneDrive
          correct: true
          why: That is all the Cowork path needs.
        - text: An environment
          correct: false
          why: Not on this path. Task agents in Copilot Studio use environments.
        - text: A solution
          correct: false
          why: Not on this path. Your own skills save to your OneDrive.
        - text: A publisher
          correct: false
          why: Not on this path. Task agents in Copilot Studio use publishers.
finish:
  takeaways:
    - Cowork needs the licence, usage-based billing and a spending policy that includes you.
    - Your own skills save to OneDrive, in Documents, then Cowork, then skills.
    - /cost shows the rough credits a task used. It is free to type.
  cleanup:
    - Close the test task. It read nothing of yours and sent nothing.
    - Keep your verdict note for the next lab.
sources:
  - title: Get started with Copilot Cowork (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/get-started
  - title: Determine access controls for Copilot Cowork (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-access
  - title: Manage Copilot Cowork for your organization (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-admin-governance
  - title: Customize Copilot Cowork (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-customize
  - title: Use Copilot Cowork, Cowork skills (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/use-cowork#cowork-skills
  - title: Credit usage for Cowork tasks (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/implement/usage-based-billing-copilot-credits-cost
---

## A note to IT

Copy this note. Send it from your own mail to the people who look after Copilot. Copilot sends nothing for you.

> Subject: Cowork access for one person
>
> Hi. I would like to try Copilot Cowork for a task I repeat each week. Could you check three things for my account?
>
> 1. A Microsoft 365 Copilot licence is assigned to me.
> 2. Usage-based billing is on for Cowork.
> 3. A spending policy includes me and selects Cowork.
>
> Thank you.

## Next on this path

Cowork works, or not yet? Either way, go to [Learn, create and use skills](../level-100-learn-create-use-skills/). It has a path with no sign-in.
