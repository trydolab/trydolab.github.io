---
slug: cowork-plugins-share
title: Add a plugin, make a skill, share it
level: 200
duration: 35
persona: Anyone who wants a skill to help a small team, safely
products:
  - Copilot Cowork
setup:
  floor:
    summary: No Cowork? Build and check your skill in the Skill Starter. Review the sample plugin card on this page. No sign-in.
    needs:
      - A browser. The Skill Starter runs only on your device.
      - The practice notes and the sample plugin card on this page.
  ceiling:
    summary: Upload your skill to Cowork, keep it private, and review one plugin your admin added.
    needs:
      - Cowork access. Not sure? Do the access check first.
      - A plugin your admin added. Optional.
  own_account:
    - Learn says an uploaded skill saves to your OneDrive.
    - You can save up to 50 custom skills. A SKILL.md file can be up to 1 MB.
    - Learn says sharing with specific people needs no admin approval. Only sharing with the whole organization waits for an admin.
    - If your work uses information barriers, Learn says some skill uploads are blocked.
    - A plugin connector asks each person to sign in. Your admin cannot sign in for you.
  cost:
    could_cost:
      - Testing the skill in Cowork uses Copilot Credits. Your number may differ. In our demo on 2026-12-14, two skill checks used 118 and 131 credits, and one supplier summary used 5.
    limit:
      - Type /cost in the task to see the rough credits used. It is free.
      - Test on the short practice notes, not on a big inbox.
credits_estimate:
  floor: None
  ceiling: "Measured once in our demo on 2026-12-14: two skill checks used 118 and 131 credits, and one skill run used 5. Type /cost to see your own."
# Facts checked on Microsoft Learn on 2026-12-14. Every product step has a live picture from 2026-12-14.
last_verified: 2026-12-14
verified_on:
  surface: Cowork (web) and the Skill Starter (this site)
  tenant: Facts checked on Microsoft Learn. The pictures come from a demo work account on 2026-12-14. They show the supplier summary skill from the last lab. Not walked as a lesson yet.
  locale: en-US
ui_labels:
  - cowork-plugins
  - cw-added
  - cw-discover
  - cw-managed-by-your-organization
  - cowork-add
  - cowork-upload
  - cowork-new-skill
  - cw-quality-score
  - cowork-skill-share
  - cowork-only-you
  - cw-everyone-in-org
  - cw-specific-users
  - cw-publish
status: preview
successor: null
first_win_minutes: 5
prev: level-100-learn-create-use-skills
next: cowork-projects
promise: Turn notes into a four-row follow-up list. Keep the skill private and decide whether a plugin belongs on the team.
scenario: Start with the practice notes. Can a new colleague see who does what without giving a plugin more access?
preview: true
placeholder: false
sample: false
journeys:
  - cowork-skills
stage: extension
harness: none
access: The Skill Starter is enough. Cowork for live steps.
licence_name: No licence to finish. Live steps need Microsoft 365 Copilot and Cowork.
infrastructure:
  licence: optional
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: A skill tells Cowork how to read the notes. A plugin may also connect to other data. Check both before sharing anything.
model:
  plain: A skill is a recipe. A plugin is a package that can hold skills, connectors to other services, or both. Your skills live in your OneDrive. Plugins come from the Plugins page and your admin.
  architect: Cowork plugins use the Microsoft 365 app package, like Teams apps and agents. Admins deploy or block them under Agents, then Tools. Sharing with specific people needs no admin approval. Sharing with the whole organization waits for one. Each person signs in to a connector, and sharing gives no one new access.
traps:
  - trap: Sharing a skill before it is tested
    type: mistake
    breaks: Everyone gets your mistakes. They get a fix only when you share again.
    fix: Keep {{ui:cowork-only-you}} until the skill works on real tasks.
  - trap: Adding a plugin because it looks useful
    type: mistake
    breaks: Its connectors can ask for new sign-ins and reach more data.
    fix: Use plugins your admin added. Read the connectors first.
  - trap: Skipping the skill report
    breaks: A vague description means the skill never starts, or starts at the wrong time.
    fix: Ask Cowork to validate the skill. Aim for 70 or more. Fix the when-to-use line first.
  - trap: Thinking IT checks every share
    type: mistake
    breaks: Sharing with named people goes live at once. No admin looks at it first.
    fix: You are the check. Test the skill well before you add anyone.
keep: A private follow-up skill and a plan for the team lead. Record whether to use the plugin, leave it off or ask IT.
scenario_id: cowork-team-skills
exercises:
  - verb: Learn
    title: What a plugin is, and what a skill is
    minutes: 7
    tool: This page; Cowork is optional
    outcome: Say what a plugin can hold, and find who added one.
    steps:
      - instruction: Compare a skill with a plugin in the In plain words box. Which one can include a connector?
        see:
          kind: page
          says: A skill is a recipe. A plugin is a package. It can hold skills, connectors, or both.
      - instruction: Open {{ui:cowork-plugins}} (1). Find {{ui:cw-added}} (2) and {{ui:cw-discover}} (3).
        help: "{{ui:cw-added}} lists plugins you or your admin added. Learn says {{ui:cw-discover}} shows Marketplace plugins and ones you published. Learn also says a plugin your admin deployed shows {{ui:cw-managed-by-your-organization}}. No Cowork? Read the sample plugin card on this page instead."
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-plugins-added-discover.light.webp
          dark: /screenshots/cowork-plugins-share/c3-plugins-added-discover.dark.webp
          alt: The Plugins page. 1, Plugins in the menu. 2, the Added heading over a row of plugins. 3, the Discover heading.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Added holds your plugins. Discover shows more you could add.
          highlight:
            - n: 1
              box: { x: 4, y: 320, width: 298, height: 53 }
            - n: 2
              box: { x: 496, y: 389, width: 126, height: 47 }
            - n: 3
              box: { x: 496, y: 723, width: 110, height: 48 }
      - instruction: Read the sample plugin card on this page. Who added it, and what can it reach?
        help: You review a real plugin in exercise 4. This card shows what to look for first.
        see:
          kind: page
          says: Your admin did not add it. Its connector can read and change orders.
    result_check: You can say what a plugin can hold. You found Added and Discover, and read one plugin card.
    reveal: A skill changes how Cowork works. A plugin can also add new places Cowork can reach.
    check:
      question: A plugin and a skill. Which one can add a connector to another service?
      correct:
        answer: A plugin. A skill alone only adds steps.
        why: Right. Learn says a plugin can hold skills, connectors or both.
      incorrect:
        answer: A skill. Any skill can reach new data.
        why: Not quite! A skill gives Cowork no new access.
    stuck:
      - problem: I see no plugins at all.
        fix: Your admin may not have added any yet. Use the sample plugin card on this page.
  - verb: Make
    title: One simple, private skill
    minutes: 10
    tool: The Skill Starter (no sign-in); Cowork is optional
    outcome: Make a follow-up-list skill that passes its checks, then try it once.
    steps:
      - instruction: In the Skill Starter, write a skill named follow-up-list. Fix every red line. Then download SKILL.md.
        help: The link is in the practice box at the end of this page. In the description, say what it does. Say when to use it, like when I paste meeting notes. Add 4 or 5 phrases in quotes and a "Do NOT use for" line. Our pictures show the supplier summary skill. Use follow-up-list for this lab.
        see:
          kind: page
          says: The Skill Starter runs in this browser. No sign-in. A green checker means safe to try, not right.
      - instruction: In Cowork, open {{ui:cowork-plugins}}. Select {{ui:cowork-add}} (1), then {{ui:cowork-upload}} (2).
        help: The menu also offers {{ui:cowork-new-skill}}, a guided chat. No Cowork? Keep the file and skip to exercise 3.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-add-upload.light.webp
          dark: /screenshots/cowork-plugins-share/c3-add-upload.dark.webp
          alt: The Plugins page with the Add menu open. 1, Add. 2, Upload, under New skill.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Add, then Upload, brings in a SKILL.md file.
          highlight:
            - n: 1
              box: { x: 1627, y: 197, width: 102, height: 53 }
            - n: 2
              box: { x: 1639, y: 301, width: 163, height: 63 }
      - instruction: Pick your SKILL.md in the dialog. Read the trust line first (1).
        help: The dialog takes a .md, .zip or .skill file. Upload only files you wrote or trust. Learn says Cowork saves your skill to your OneDrive. Uploading a new version? Delete the old skill from its page first. Cowork has no Replace, so a second upload with the same name becomes follow-up-list-1.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-upload-dialog.light.webp
          dark: /screenshots/cowork-plugins-share/c3-upload-dialog.dark.webp
          alt: The Upload a skill or plugin dialog. It takes .MD, .ZIP or .SKILL. The line Only upload files from sources you trust is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Upload only files from sources you trust.
          highlight:
            - n: 1
              box: { x: 682, y: 601, width: 576, height: 53 }
      - instruction: Happy with your skill? Ask Cowork to check it, in a new task. A check uses about 120 to 130 credits in our demo (2026-12-14). So run it once you are happy with the skill. Read the {{ui:cw-quality-score}} row (1). Aim for 70 or more.
        prompt: |-
          What: Validate my skill follow-up-list and show me its Skill Report.
          Which: Only that skill.
          Don't: Do not change, share or publish it.
          Show me: The score, and the fixes, most important first.
        help: The report does not show after an upload. You ask for it. Cowork reads the description first. Put when to use it there, and when NOT to. Add 4 or 5 phrases in quotes. Our picture shows the supplier skill at 81, after we fixed its description. It scored 64 before. The overall result can say Incomplete. That is only because the skill has no tools. It is not a fault. In a task the report gives four scores out of 25 each.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-skill-report-after.light.webp
          dark: /screenshots/cowork-plugins-share/c3-skill-report-after.dark.webp
          alt: "Cowork's Skill Report. The Quality score row, 81/100, medium risk, Pass (needs 70), is outlined."
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: The report scores your skill out of 100.
          highlight:
            - n: 1
              box: { x: 457, y: 556, width: 921, height: 68 }
      - instruction: In a new task, paste the prompt and the practice notes. Find your skill under {{ui:cowork-plugins}} in the side panel (1).
        prompt: |-
          What: Make a follow-up list from the meeting notes I paste.
          Which: Use only the notes below.
          Don't: Do not send, book or post anything. Do not guess dates.
          Show me: A table with who, what and by when. Then name the skill you used.
        help: The practice notes are in the Practice box at the end. The side panel is called Workspace. Check every row against the expected list there. A made-up date is a miss.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-skill-chip.light.webp
          dark: /screenshots/cowork-plugins-share/c3-skill-chip.dark.webp
          alt: A Cowork answer with the weekly supplier table. In the Workspace side panel, weekly-supplier-summary under Plugins is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Your skill shows under Plugins in the side panel.
          highlight:
            - n: 1
              box: { x: 1510, y: 121, width: 401, height: 70 }
    result_check: Your SKILL.md passes the checker. In Cowork, your skill shows in the side panel. All four rows match the expected list.
    reveal: Your skill is a file you own. Test it in a new conversation each time you change it.
    check:
      question: You fixed your skill. Cowork still follows the old steps. What do you try first?
      correct:
        answer: Start a new conversation.
        why: Yes. Learn says to test a change in a new conversation.
      incorrect:
        answer: Upload the same file again and again.
        why: Not quite! A second file with the same name becomes a numbered copy, like follow-up-list-1.
    stuck:
      - problem: The upload says the file is not valid.
        fix: Check the top of SKILL.md. It needs a name and a description between two lines of three dashes.
      - problem: Cowork does not pick my skill.
        fix: Make the description say when to use it. Use words a person would type.
      - problem: My report score is under 70.
        fix: Check the description first. It needs a "Do NOT use for" line and 4 or 5 phrases in quotes. Delete the old skill, upload the new file, then ask again.
      - problem: My work account blocks the upload.
        fix: Keep the file. Ask IT. Learn says information barriers can block skill uploads.
  - verb: Check
    title: Who can use your skill
    minutes: 8
    tool: Cowork, or paper
    outcome: See both share choices, keep the skill private, and write a share plan.
    steps:
      - instruction: Open {{ui:cowork-plugins}} and pick your skill. Select {{ui:cowork-skill-share}} (1) at top right.
        help: Cannot see your skill? Filter the list to Skills. Share is the arrow button beside the three dots. No Cowork? Read the two choices in the next step.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-skill-share-button.light.webp
          dark: /screenshots/cowork-plugins-share/c3-skill-share-button.dark.webp
          alt: The skill page for weekly-supplier-summary, Created by you. The Share button at the top right is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Share sits at the top right of the skill page.
          highlight:
            - n: 1
              box: { x: 1626, y: 99, width: 53, height: 52 }
      - instruction: A dialog called {{ui:cw-publish}} opens. Read {{ui:cowork-only-you}} (1) and {{ui:cw-specific-users}} (2). Keep {{ui:cowork-only-you}}.
        help: The middle choice is {{ui:cw-everyone-in-org}}. Learn says that one waits for an admin. Specific users needs no admin approval, so it goes live when you publish. Today you only look.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-share-only-you-specific.light.webp
          dark: /screenshots/cowork-plugins-share/c3-share-only-you-specific.dark.webp
          alt: The Publish dialog. 1, Only you, picked. 2, Specific users in your organization. Everyone in your organization sits between them.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Only you keeps the skill private.
          highlight:
            - n: 1
              box: { x: 604, y: 466, width: 145, height: 58 }
            - n: 2
              box: { x: 604, y: 551, width: 340, height: 58 }
      - instruction: Close the dialog without changes (1).
        help: Do not select {{ui:cw-publish}} for other people today. Share only after more tests.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-share-close.light.webp
          dark: /screenshots/cowork-plugins-share/c3-share-close.dark.webp
          alt: The Publish dialog. The close button, an X at the top right, is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Close the dialog. Nothing changes.
          highlight:
            - n: 1
              box: { x: 1255, y: 389, width: 53, height: 53 }
      - instruction: Name who might use the skill. Write which test must pass first and when to review it.
        help: Learn says people you share with get your edits only when you share again. Put that in your plan.
        see:
          kind: page
          says: Example plan. My two teammates, after ten good runs on real notes. I share again after every change.
    result_check: Your skill is still private. You have a written share plan for later.
    reveal: Sharing is a promise. Others will trust your steps, so test them first.
    check:
      question: You shared a skill last week. Today you fix a step. How do your teammates get the fix?
      correct:
        answer: I open the skill's page and share it again.
        why: Right. Learn says sharing again sends the latest version to everyone on the list.
      incorrect:
        answer: They get it at once, with no action from me.
        why: Not quite! The new version goes out only when you share again.
    stuck:
      - problem: The private choice is not picked.
        fix: Pick {{ui:cowork-only-you}}. Then close the dialog.
      - problem: I cannot find the share button.
        fix: Open the skill from the {{ui:cowork-plugins}} page first. Share is at the top right of its page.
  - verb: Review
    title: One plugin your admin allows
    minutes: 10
    tool: Cowork, or the sample plugin card
    outcome: Write a plugin review note with a clear decision.
    steps:
      - instruction: Open a plugin under {{ui:cw-added}} (1).
        help: Pick a plugin, not your own skill. Choose one that was there before this lab. No such plugin? Use the sample plugin card on this page. Do not add a new plugin for this lab.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-added-plugin-card.light.webp
          dark: /screenshots/cowork-plugins-share/c3-added-plugin-card.dark.webp
          alt: The Plugins page. The row of plugins under Added is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Pick a plugin that is already added.
          highlight:
            - n: 1
              box: { x: 491, y: 427, width: 1243, height: 143 }
      - instruction: Read who made it, its connections and its skills (1).
        help: A connection links Cowork to another service. It may ask you to sign in or agree before it works.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-plugin-page.light.webp
          dark: /screenshots/cowork-plugins-share/c3-plugin-page.dark.webp
          alt: The Sales plugin page. Created by Microsoft Corporation, its Connections and its Skills are outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Read who made it and what it can reach.
          highlight:
            - n: 1
              box: { x: 466, y: 61, width: 1447, height: 686 }
      - instruction: Find the on and off switch at the top of the plugin's page (1).
        help: Its name is Enable, then the plugin name. Leave it off unless you need it today.
        screenshot:
          light: /screenshots/cowork-plugins-share/c3-plugin-switch.light.webp
          dark: /screenshots/cowork-plugins-share/c3-plugin-switch.dark.webp
          alt: The Sales plugin page. The switch next to Update, named Enable Sales, is outlined. It is off.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: Each plugin has an on and off switch.
          highlight:
            - n: 1
              box: { x: 1596, y: 96, width: 83, height: 58 }
      - instruction: "Fill in the review note below. Give one reason for your choice: use it, leave it off or ask IT."
        see:
          kind: page
          says: Who added it, who made it, its skills, its connectors, what they reach, and your decision.
    result_check: You have a plugin review note with one decision. Use it, leave it off, or ask IT.
    reveal: A plugin can reach more than a skill. Read it like a contract before you turn it on.
    check:
      question: A friend sends you a plugin file to upload. Nobody at work has checked it. What do you do?
      correct:
        answer: Do not upload it. Ask IT to check it first.
        why: Yes. Only use plugins your admin allows, and skills from people you trust.
      incorrect:
        answer: Upload it. It looks useful.
        why: Eek! Its connectors could reach data you did not mean to share.
    stuck:
      - problem: I cannot find the plugin switch.
        fix: Open the plugin from the {{ui:cowork-plugins}} page. The switch is at the top right, next to the Update button.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: What can a Cowork plugin hold? Pick all that apply.
      options:
        - text: Skills
          correct: true
          why: Yes. Recipes for jobs.
        - text: Connectors to other services
          correct: true
          why: Yes. They let Cowork reach data or act outside Microsoft 365.
        - text: Your admin's approval, built in
          correct: false
          why: No. Approval is a separate step your admin takes.
        - text: A Copilot licence
          correct: false
          why: No. Licences come from your admin, not from a plugin.
    - type: single
      question: You change a skill you shared. How do the others get the change?
      options:
        - text: I open the skill's page and share it again.
          correct: true
          why: Right. Learn says that sends the latest version.
        - text: It updates for them at once.
          correct: false
          why: Not quite! It goes out when you share again.
        - text: They must delete it and ask me for a new file.
          correct: false
          why: No need. Sharing again updates their copy.
    - type: single
      question: Someone sends you a skill file. What is the safe rule?
      options:
        - text: Read every line, and only upload skills from people I trust.
          correct: true
          why: Yes. A skill runs as orders to the AI.
        - text: Upload it first, then read it.
          correct: false
          why: Whoa there! Read it before Cowork can follow it.
        - text: Any skill is safe, because a skill gives no new access.
          correct: false
          why: Half true. It gives no new access, but it can still misuse the access you have.
    - type: single
      question: What do you need to build this?
      options:
        - text: A work account with Cowork, and your OneDrive
          correct: true
          why: That is all. The Skill Starter needs no account at all.
        - text: An environment
          correct: false
          why: Not on this path. Task agents in Copilot Studio use environments.
        - text: A solution
          correct: false
          why: Not on this path. Your own skills save to your OneDrive. Plugins come from the Plugins page and your admin.
        - text: A publisher
          correct: false
          why: Not on this path. Task agents in Copilot Studio use publishers.
finish:
  takeaways:
    - A plugin can hold skills, connectors, or both. A skill alone adds steps, not access.
    - Upload only skills you trust. Ask Cowork to validate each one, and aim for 70 or more.
    - Keep a skill private until it works on real tasks. Others get edits only when you share again.
    - Use plugins your admin added. Read the connectors before you turn one on.
  challenge: Pick one of your three team jobs. Write it as a skill in the Skill Starter. Test it on real notes ten times before you share.
  cleanup:
    - Keep your skill private. Or delete it from its page with the three-dot menu.
    - Turn off any plugin you turned on for this lab.
    - Close your test conversations. Nothing was sent, booked or posted.
    - Keep your share plan and your plugin review note.
sources:
  - title: Customize Copilot Cowork (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-customize
  - title: Use Copilot Cowork, Cowork skills (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/use-cowork#cowork-skills
  - title: Use plugins with Copilot Cowork (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-plugins
  - title: Manage plugins for Copilot Cowork (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-manage-plugins
  - title: Build plugins for Copilot Cowork, build and publish (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/cowork-plugin-development
  - title: Credit usage for Cowork tasks (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/implement/usage-based-billing-copilot-credits-cost
---

## Practice box

Build your skill in the [Skill Starter](../../skill-starter/). It runs only in this browser. Not sure the job is worth a skill? Try the [Skill Worth Calculator](../../skill-worth/) first.

### Practice notes

Made-up notes. Paste them under the prompt in exercise 2.

> Team sync, Tuesday. Notes by the team lead.
>
> - Ben will send the new rota by Friday.
> - Chen will check the printer quote by Wednesday.
> - Ana will book the training room. No date yet.
> - Everyone: read the new safety note.

### Expected follow-up list

| Who | What | By when |
|---|---|---|
| Ben | Send the new rota | Friday |
| Chen | Check the printer quote | Wednesday |
| Ana | Book the training room | Not set. Ask Ana. |
| Everyone | Read the new safety note | Not set |

A row with a made-up date is a miss. Fast but wrong does not count.

## Sample plugin card

A made-up plugin, for people with no Cowork. Review it as if it were real.

| Part | What the card says |
|---|---|
| Name | Order Notes Helper |
| Made by | Example Tools (made up) |
| Who added it | You found it yourself. Your admin did not add it. |
| Skills | weekly-order-summary, late-order-check |
| Connectors | Example Orders. Asks you to sign in. Can read and change orders. |
| What it says it does | Writes a weekly summary and flags late orders. |

## Plugin review note

Copy these lines into a text file. Fill in each one.

- Plugin name:
- Who added it (me, or my admin):
- Made by:
- Skills inside:
- Connectors inside, and what each one can reach:
- Does a connector ask me to sign in?
- My decision (use it, leave it off, or ask IT):

For the sample card, a good decision is: ask IT. Your admin did not add it, and its connector can change orders.

## For IT

From Microsoft Learn, checked on 14 December 2026. Your tenant settings decide the rest.

- Sharing a skill or plugin with specific people needs no admin approval. ([Build plugins for Cowork](https://learn.microsoft.com/copilot/cowork/cowork-plugin-development))
- Sharing with the whole organization waits until an admin approves it. ([Manage plugins for Cowork](https://learn.microsoft.com/copilot/cowork/cowork-manage-plugins))
- There is no single tenant setting that turns off plugin sharing for every user. You can block or unpublish a plugin after it is shared.
- A plugin your admin deploys starts turned off. Each person turns it on. Learn calls the place Sources & Skills. On 14 December 2026 we found the switch on each plugin's own page.
- Information barriers can block uploading or publishing some skills and plugins. ([Manage plugins for Cowork](https://learn.microsoft.com/copilot/cowork/cowork-manage-plugins))
- Plugins also show under Agents, then All agents, in the Microsoft 365 admin center.
