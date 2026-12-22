---
slug: agent-builder-share
title: Share it safely
level: 100
duration: 20
persona: Anyone with an agent to share. The handbook agent is our example.
products:
  - Agent Builder
  - Copilot Chat
setup:
  floor:
    summary: A dry run. You look at the share dialog and review who can open each file. Then you write a share note. You add nobody, and no invitation is sent.
    needs:
      - Any agent you own. We use the Studio handbook agent. The help desk agent works too.
      - Your scored sheet from Test it and catch made-up answers. Use the sheet for your agent.
      - About 20 minutes.
  own_account:
    - You share nothing in this lab. Your agent stays private to you.
    - The same steps work for any agent you own, the help desk agent included.
    - Paper Kite Studio is made up. So are its people, rules and addresses.
    - Your admin may limit sharing. Then some options look grey. That is fine for a dry run.
    - Pictures show our test agent. Your screen may differ.
credits_estimate:
  floor: None. A dry run shares nothing and uses no credits.
last_verified: 2026-12-14
verified_on:
  surface: Agent Builder on the web, and Microsoft Learn pages
  tenant: A demo work account with the Microsoft 365 Copilot licence (capture pass wave 3 on 14 December 2026, a dry run with nothing shared)
  locale: en-US
ui_labels:
  - ab-add-name-box
  - ab-agents
  - ab-can-chat
  - ab-can-edit
  - ab-configure
  - ab-copy-chat-link
  - ab-edit
  - ab-more
  - ab-my-agents
  - ab-new-agent
  - ab-org-wide-sharing
  - ab-send-notification
  - ab-share
  - ab-update
  - ab-view-all
status: preview
successor: null
first_win_minutes: 5
starter_pack: studio-handbook
prev: agent-builder-test-answers
next: do-i-need-copilot-studio
promise: Plan access to the handbook agent and its files. Show how to undo both. Check that you sent no invitation.
scenario: Suppose a new starter can open the agent. Can they read the leave policy too? Check both lists without changing either.
preview: true
placeholder: false
journeys:
  - retrieval-agent
stage: retrieve
harness: none
access: Work account with Copilot Chat
licence_name: Copilot Chat with a work or school account. Each user needs what the agent uses.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: The agent and its linked files have separate access lists. A chat link alone does not tell you what a new starter can read.
model:
  plain: Two locks. One lets people chat with the agent. The other lets them read each file. Give and take back each one on its own.
  architect: Agent Builder sharing has two roles. {{ui:ab-can-chat}} users use the agent. {{ui:ab-can-edit}} users are owners, with equal rights. A group can only chat. Answers from SharePoint and OneDrive respect each user's own permissions and sensitivity labels. The share dialog can also share selected SharePoint files and folders, if you may share them. Removing someone from the agent does not remove that file access. Uploaded files are embedded, so anyone who can use the agent can get answers from them. Org-wide sharing and the org catalog are separate paths, and admins control both. People see edits only after an update.
  diagram:
    src: /diagrams/two-locks.svg
    alt: Agent access and file access both feed what a person gets. Then a share note. A note says two locks, give and take back each one on its own.
    text: Agent access says who can chat with the agent. File access says who can read each file. A person gets answers from both together. The share note says who, what, and how to stop.
traps:
  - trap: Thinking agent access opens the files.
    type: mistake
    breaks: Staff can chat with the agent but get no answers from files they cannot open. Or you share the whole folder in a hurry.
    fix: Do the permission review first. Keep files where the people who ask can already read them.
  - trap: Removing someone from the agent and stopping there.
    type: mistake
    breaks: They keep any file access you gave them when you shared.
    fix: Take back both. The agent in the share dialog, the files in SharePoint or OneDrive.
  - trap: Uploading files instead of linking them.
    type: mistake
    breaks: Anyone who can use the agent can get answers from an uploaded file, whoever owns it.
    fix: Link files from OneDrive or SharePoint. Upload only what every user may read.
  - trap: Turning on org-wide sharing to save time.
    type: mistake
    breaks: Everyone in the organisation can chat with it. Nobody has checked the files or the test sheet yet.
    fix: Start with a named group. Ask your admin about org-wide sharing and the org catalog.
  - trap: Sharing before you test.
    type: skip
    breaks: Colleagues find the made-up answers before you do.
    fix: Run the ten-question test sheet first. Share only if you can live with the misses left.
keep: A draft share note and a file review for the office manager. Flag the gap before anyone gets access.
scenario_id: studio-handbook-helper
exercises:
  - verb: Look
    title: The share dialog, without sharing
    minutes: 5
    tool: Agent Builder, the share dialog
    outcome: Open the share dialog. See who has access, the org-wide switch and the chat link. Close it without adding anyone.
    steps:
      - instruction: Select {{ui:ab-agents}}, then {{ui:ab-new-agent}}. Scroll down, then select {{ui:ab-view-all}}. Select {{ui:ab-edit}} on your Studio handbook agent's row. At the top right, select {{ui:ab-more}}, then {{ui:ab-share}} (1).
        help: Nothing is shared until you add a person and confirm. We will not. There is no Share button in the header. It is the first item in {{ui:ab-more}}.
        screenshot:
          light: /screenshots/agent-builder-share/r5-share-menu.light.webp
          dark: /screenshots/agent-builder-share/r5-share-menu.dark.webp
          alt: The agent's More menu at the top right is open. Share, the first item, is outlined.
          captured: 2026-12-14
          caption: Share is in the More menu.
          highlight:
          - n: 1
            box: { x: 1600, y: 95, width: 256, height: 63 }
      - instruction: Read the list of people with access (1). Right now, it should be only you.
        help: Learn says the dialog lists everyone with access and their role. Your row says (You) and {{ui:ab-can-edit}}.
        screenshot:
          light: /screenshots/agent-builder-share/r5-people-list.light.webp
          dark: /screenshots/agent-builder-share/r5-people-list.dark.webp
          alt: The Share dialog for Studio handbook agent. One person row, the owner, marked You and Can edit, is outlined. The name is blacked out.
          captured: 2026-12-14
          caption: One person with access. You.
          highlight:
          - n: 1
            box: { x: 615, y: 535, width: 686, height: 68 }
      - instruction: Find the {{ui:ab-org-wide-sharing}} switch (1) and {{ui:ab-copy-chat-link}} (2). Leave both alone.
        help: The switch gives chat access to everyone in your organisation. Your admin may grey it out. The chat link is for people you add later.
        screenshot:
          light: /screenshots/agent-builder-share/r5-org-switch-chat-link.light.webp
          dark: /screenshots/agent-builder-share/r5-org-switch-chat-link.dark.webp
          alt: The Share dialog. 1, Org-wide sharing for chat access, switched off, is outlined. 2, the Copy chat link button, is outlined.
          captured: 2026-12-14
          caption: The org-wide switch 1 and the chat link 2.
          highlight:
          - n: 1
            box: { x: 962, y: 472, width: 351, height: 68 }
          - n: 2
            box: { x: 1085, y: 627, width: 182, height: 53 }
      - instruction: Close the dialog. Do not type a name into {{ui:ab-add-name-box}} (1).
        help: Adding a person shows {{ui:ab-send-notification}}, which emails them. A dry run never gets that far.
        screenshot:
          light: /screenshots/agent-builder-share/r5-name-box-empty.light.webp
          dark: /screenshots/agent-builder-share/r5-name-box-empty.dark.webp
          alt: The Share dialog. The empty box Add a name, group, or email is outlined.
          captured: 2026-12-14
          caption: The name box stays empty. Then close.
          highlight:
          - n: 1
            box: { x: 623, y: 421, width: 669, height: 53 }
    result_check: You saw who has access, the org-wide switch and the chat link. The list still shows only you.
    reveal: The dialog is short. The decisions behind it are not. Next, who gets which role.
    check:
      question: You opened the share dialog and closed it. Who can use the agent now?
      correct:
        answer: Only you. Nobody was added.
        why: Opening the dialog shares nothing. Only adding a person does.
      incorrect:
        answer: Everyone who has the chat link.
        why: Not quite. You did not copy it, and you added nobody.
    stuck:
      - problem: The org-wide switch is grey.
        fix: Your admin turned it off. That is fine. You can still share with named people later.
      - problem: I cannot find {{ui:ab-share}}.
        fix: Look in the menu next to your agent's name. Still missing? Your admin may limit sharing.
  - verb: Choose
    title: Who gets which role
    minutes: 5
    tool: This page, and your notes
    outcome: Pick a role for each kind of person. Check that their licence covers what the agent uses.
    steps:
      - instruction: Read the two roles below.
        prompt: |-
          Can chat: uses the agent. Cannot see or change its setup.
          Can edit: an owner. Can change, share and delete it. Owners have equal rights.
          A group can only be Can chat.
        help: These come from Learn's share page. They are not seen on screen yet.
        see:
          kind: page
          says: Two roles. A group can only chat.
      - instruction: Write one role for staff and one for the person who covers for the owner.
        prompt: |-
          Roles: Studio handbook agent
          All staff (a group): Can chat
          A back-up owner (one named person): Can edit
          Everyone else: no access yet
        help: Two owners mean the agent survives a holiday. A group cannot be an owner, so name one person.
        see:
          kind: page
          says: The staff group chats. One named person co-owns.
      - instruction: Check what each user needs. Your agent reads work files, so each user needs that cover too.
        help: Learn says a person can add a shared agent only if their licence covers it. Work files need Microsoft 365 Copilot, or pay-as-you-go. If your agent uses only pasted facts or public websites, Copilot Chat is enough.
        see:
          kind: page
          says: The users need the same cover as the files the agent reads.
    result_check: You wrote a role for the staff group and one back-up owner. You know what licence the users need.
    reveal: Roles answer who can chat and who can change it. They do not say who can read the files. That is the next exercise.
    check:
      question: What can a chat user do?
      correct:
        answer: Chat with the agent. They cannot change or share it.
        why: Chat users only use the agent. Owners can edit it.
      incorrect:
        answer: Change its instructions.
        why: Not quite. Only owners can change it.
    stuck:
      - problem: I want a group as the back-up owner.
        fix: Learn says a group can only chat. Name one person instead.
  - verb: Review
    title: Who can open each file
    minutes: 5
    tool: Your handbook folder, and the permission review
    outcome: List who can open each handbook file today. Find the gap. Write both ways to take access back.
    steps:
      - instruction: Copy the permission review below. Fill in one row per file.
        prompt: |-
          Permission review: Studio handbook agent
          File | Where it lives | Who can open it now | Who will ask the agent | Gap?
          01-leave-policy.txt |  |  | All staff |
          02-expenses-policy.txt |  |  | All staff |
          03-laptops-and-equipment.txt |  |  | All staff |
          04-hours-and-home-working.txt |  |  | All staff |
        help: You retired the old FAQ in the files lab, so it has no row. Your agent reads only public web pages, like the help desk agent? File access does not apply. Write none, and go to the next exercise.
        see:
          kind: page
          says: One row per file. Who can open it, who will ask, and the gap.
      - instruction: In OneDrive, open the handbook folder's sharing. See who has access. Type no names. Note any gap in the review.
        help: Select the folder, then choose to share it. The window lists who has access. Close it without sharing. If only you can open the files, staff cannot get answers from them. Using pasted facts or web pages? Practise with the pack on paper. Note that your agent has no linked handbook files.
        see:
          kind: file
          file: 01-leave-policy.txt
          start: 5
          lines: 1
          says: Every file is practice only. Your folder holds made-up files.
      - instruction: Write how you would close the gap for real. Then write both ways to take access back.
        prompt: |-
          To close the gap: keep the handbook where all staff can already read it. Ask the folder's owner.
          To take access back: remove the person in the share dialog. Then remove their file access in SharePoint or OneDrive.
        help: Learn says the share dialog can also share selected SharePoint files and folders. Whether it can share a OneDrive folder is TO VERIFY. Learn also says removing someone from the agent does not remove that file access.
        see:
          kind: page
          says: Two locks. Take back each one on its own.
    result_check: Each file has a row, with who can open it now. You named the gap, and both ways to take access back.
    reveal: Agent access and file access have different lives. You give and take back each one on its own.
    check:
      question: You remove a person from the agent. Can they still open files you shared with them?
      correct:
        answer: Yes. File access is separate. Remove it in SharePoint or OneDrive too.
        why: Learn says removing agent access does not affect access to shared files.
      incorrect:
        answer: No. Removing them from the agent removes everything.
        why: Not quite. The two locks are separate.
    stuck:
      - problem: I do not know who the folder is shared with.
        fix: Look at the folder's sharing in OneDrive. If you are not sure, write only me and check later.
  - verb: Write
    title: The share note, then stop
    minutes: 5
    tool: Your share note, then Agent Builder
    outcome: Write a share note. Make one small edit and update the agent. Stop before you add anyone, and keep the checklist for later.
    steps:
      - instruction: Fill in the share note below. Name the owner and who should use the agent.
        prompt: |-
          Share note: Studio handbook agent
          What it does: answers new starters' questions from four handbook files.
          Owner and back-up owner:
          Who gets it, and which role:
          Sources: the handbook folder. Who can open it:
          Limits: it can be wrong. It does not cover pay or contracts. Off-topic answers can slip through.
          Test result: [passes] of 10 on [date]. Misses left:
          Report a wrong answer to: [owner], with the question and the answer.
          How to stop: remove people in the share dialog, then their file access.
        help: Take the result from the test lab, run with the handbook test set. That lab is Test it and catch made-up answers. Its ten questions are in test-set.csv in the pack. A web agent uses that lab's web sheet.
        see:
          kind: file
          file: test-set.csv
          says: Ten questions for the handbook agent. Write the expected answers yourself.
          lines: 5
      - instruction: In {{ui:ab-configure}}, change one word in the description under the agent's name. Select {{ui:ab-update}} (1).
        help: Learn says edits save as you go, but people see them only after an update. That can take several minutes. With SharePoint files, Learn says to share again with the same people after an update.
        screenshot:
          light: /screenshots/agent-builder-share/r5-update-button.light.webp
          dark: /screenshots/agent-builder-share/r5-update-button.dark.webp
          alt: The top of the Configure view after a one-word change. The Update button is outlined.
          captured: 2026-12-14
          caption: Update makes an edit reach people.
          highlight:
          - n: 1
            box: { x: 1720, y: 4, width: 96, height: 52 }
      - instruction: Stop here. Keep the note with your agent card. Share for real only when the office manager agrees.
        help: A dry run is a real result. You know who, what and how to stop.
        see:
          kind: page
          says: The note is ready. Nobody has been added.
      - instruction: Later, when the office manager agrees, share for real with the checklist below. Not today.
        prompt: |-
          Share for real: a checklist for later
          1. Testing is done and the manager agrees. Staff can open each file.
          2. Open your agent and its share dialog.
          3. Type the staff group into the name box. Give it chat access.
          4. Type your one back-up owner. Give them edit access.
          5. Keep the email notice on, or turn it off. Then confirm.
          6. Copy the chat link. Send it with your share note.
          7. To take it back, remove the person. Then remove their file access.
        help: The buttons are the ones you found in the first exercise. The same steps work for any agent you own, the help desk agent included. A web-only agent has no file access to take back.
        see:
          kind: page
          says: Seven lines to keep with your share note. Nothing happens today.
    result_check: Your share note has every line filled in, and the checklist sits with it for later. You updated the agent once. Nobody was added, and no invitation was sent.
    reveal: The note answers the questions people ask after something goes wrong. You answered them first.
    check:
      question: You fix an instruction after sharing. When do people see the fix?
      correct:
        answer: After you update the agent. That can take several minutes.
        why: Learn says changes save as you go, but reach people only after an update.
      incorrect:
        answer: At once, as you type.
        why: Not quite. Your edits save, but people keep the old version until you update.
    stuck:
      - problem: I have no test result yet.
        fix: Write not tested yet. Then run the test sheet before you share for real.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: What can a person with chat access do?
      options:
        - text: Chat with the agent. They cannot change or share it.
          correct: true
          why: Yes. Only owners can change or share it.
        - text: Edit its instructions
          correct: false
          why: No. That needs owner access.
        - text: Delete the agent
          correct: false
          why: No. Only an owner can delete it.
    - type: multiple
      question: Which jobs does sharing leave to you? Pick all that apply.
      options:
        - text: Give people access to every file behind it
          correct: true
          why: Yes. Each person's own file access still applies. You can share selected SharePoint files too, but only if you choose them.
        - text: Take away file access when you remove someone
          correct: true
          why: Yes. You take back file access on its own.
        - text: Let people chat with the agent
          correct: false
          why: No. That is exactly what sharing does.
    - type: single
      question: You fix an instruction after sharing. When do people see the fix?
      options:
        - text: After you update the agent. That can take several minutes.
          correct: true
          why: Yes. Edits save as you go, but reach people only after an update.
        - text: At once, as you type.
          correct: false
          why: No. People keep the old version until you update.
        - text: Only after you share it again with everyone.
          correct: false
          why: No. An update is enough for the agent. With SharePoint files, share again to keep file access the same.
    - type: single
      question: Which knowledge can every agent user get answers from, whatever their own file access?
      options:
        - text: Files you uploaded to the agent
          correct: true
          why: Yes. Uploaded files are embedded. Upload only what everyone may read.
        - text: Files in your OneDrive folder
          correct: false
          why: No. Each person's own OneDrive access applies.
        - text: Files on a SharePoint site
          correct: false
          why: No. Each person's own SharePoint access applies.
finish:
  takeaways:
    - Two locks. Agent access and file access. Give and take back each one on its own.
    - Chat for most people. One named back-up owner.
    - Uploaded files reach every agent user. Link files instead.
    - Write the share note before you add anyone. Test first.
  cleanup:
    - You shared nothing, so there is nothing to take back.
    - Keep the share note and the permission review with your agent card.
    - "Done with the agent? Open {{ui:ab-new-agent}}, then the {{ui:ab-my-agents}} tab. Use the menu next to your agent to delete it."
sources:
  - title: Share and manage agents built in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-share-manage-agents
  - title: Add knowledge sources in Agent Builder, embedded files (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-add-knowledge
  - title: Agent capabilities and licensing models (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/prerequisites#agent-capabilities-and-licensing-models
---
