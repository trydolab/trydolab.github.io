---
slug: agent-builder-ground-in-files
title: Ground it in your files
level: 100
duration: 30
persona: Anyone who built the web agent in the last lab, or can open Agent Builder
products:
  - Agent Builder
  - Copilot Chat
setup:
  floor:
    summary: Copilot Chat only? Paste the handbook's key facts into the instructions. The agent answers from them, but cannot name a file. So it is not grounding.
    needs:
      - Verdict A from the first step. Agent Builder opens for you.
      - The studio handbook pack. Download it below.
      - About 30 minutes.
  ceiling:
    summary: Ground it in the five files. Work files need the Microsoft 365 Copilot licence, or pay-as-you-go from an admin.
    needs:
      - Microsoft 365 Copilot, or pay-as-you-go. Ask your admin.
      - A OneDrive folder you own, with the five practice files in it.
  own_account:
    - Add only the five practice files. Never add your own company's files to a practice agent.
    - Your agent stays private to you. You share nothing in this lab.
    - Paper Kite Studio is made up. So are its people, rules and addresses.
    - Our pictures are placeholders until a test agent is captured. Nobody has walked this lab in a live agent yet.
credits_estimate:
  floor: None. An agent with instructions only is included with Copilot Chat.
  ceiling: With the Microsoft 365 Copilot licence, none extra. With pay-as-you-go, answers from work files use Copilot Credits. Ask your admin for the rate. TO VERIFY.
last_verified: 2026-12-14
verified_on:
  surface: Microsoft Learn pages only. Not walked in a live agent yet.
  tenant: A demo work account with the Microsoft 365 Copilot licence (capture pass wave 3 on 14 December 2026)
  locale: en-US
ui_labels:
  - ab-add-cloud-file-source
  - ab-agents
  - ab-attach-cloud-files
  - ab-cloud-files
  - ab-copilot-connectors
  - ab-create
  - ab-describe-your-agent
  - ab-edit-instructions
  - ab-fabric
  - ab-instructions
  - ab-knowledge
  - ab-my-agents
  - ab-new-agent
  - ab-new-chat
  - ab-outlook
  - ab-preview
  - ab-search-all
  - ab-skip
  - ab-teams
  - ab-web-search
status: preview
successor: null
first_win_minutes: 5
starter_pack: studio-handbook
prev: agent-builder-web-research
next: agent-builder-instructions
promise: Your handbook agent answers from five studio files and names each file. On the floor path, it answers from pasted facts. You found two sources that disagree, retired the old one and kept a source list.
scenario: Today the agent reads the handbook, and you watch an old file give an old date.
preview: true
placeholder: false
journeys:
  - retrieval-agent
stage: retrieve
harness: none
access: Work files need Microsoft 365 Copilot
licence_name: Copilot Chat for the floor. Work files need Microsoft 365 Copilot or pay-as-you-go.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: New starters ask the same handbook questions every week. An agent that names its file saves time, and each answer is easy to check. Leave an old file next to a new one, and it can quote last year's rule.
model:
  plain: Grounding means the agent reads your files and names the file behind each answer. Each person gets answers only from files they can open. Old files give old answers.
  architect: Agent Builder grounds answers in the SharePoint and OneDrive files you pick. Each answer respects the asker's own file permissions and sensitivity labels. Learn lists 100 SharePoint files or one list, 50 OneDrive files and 20 uploads per agent. A new file is marked as preparing until the agent can use it. Uploaded files work differently. Anyone who can use the agent can get answers from them. Grounding finds the text. The model still writes the answer, and general knowledge is not blocked. Facts pasted into instructions are not grounding. They have no citation and no permission check, and they never update.
  diagram:
    src: /diagrams/handbook-grounding.svg
    alt: Four boxes in a row. Handbook files, then your access, then the handbook agent, then you check. A note says two files that disagree give two answers.
    text: You keep the handbook files in one folder you own. Each person only gets answers from files they can open. The agent answers and names the file. You check for an old file with an old date.
traps:
  - trap: Leaving cloud files on search all.
    type: mistake
    breaks: The agent can search every file you can open, not only the handbook. A new starter could get an answer from your own drafts.
    fix: Narrow {{ui:ab-cloud-files}} to the handbook folder. Turn off {{ui:ab-outlook}}, {{ui:ab-teams}} and {{ui:ab-web-search}}.
  - trap: Keeping an old copy next to the new one.
    type: skip
    breaks: The agent may quote either one. A new starter follows last year's rule.
    fix: Keep one file per rule. Put the owner and review date at the top. Retire old copies.
  - trap: Thinking everyone gets the same answers.
    type: mistake
    breaks: The agent answers from what the asker can open. Someone without access to a file gets a different answer, or none.
    fix: Keep the files where the people who ask can read them. The share lab checks this.
  - trap: Calling pasted facts grounding.
    type: mistake
    breaks: The agent cannot name a file. When the file changes, the pasted facts stay old, and nobody notices.
    fix: Label them as copied by hand. Keep them short. Move to the files when you can.
keep: Your handbook agent, private to you, and a source list. It names each file, its owner, version, review date, and keep or retire.
scenario_id: studio-handbook-helper
exercises:
  - verb: Read
    title: Five files, and two that disagree
    minutes: 5
    tool: The studio handbook pack
    outcome: Read the top of two handbook files. Find one rule that they give different dates for.
    steps:
      - instruction: Get the studio handbook pack. The download link is in Before you start, above step 1.
        help: No downloads at work? That is fine. The cards on this page show the lines you need.
        see:
          kind: page
          says: The pack has five short practice files and a test sheet.
      - instruction: Read the top of 01-leave-policy.txt. Who owns it, and when was it last checked?
        help: Every file in the pack starts the same way. Owner, version, last review date.
        see:
          kind: file
          file: 01-leave-policy.txt
          says: The office manager owns it. It was last checked on 4 November 2026.
          lines: 5
      - instruction: In the same file, find when carried-over leave must be used.
        see:
          kind: file
          file: 01-leave-policy.txt
          says: Carried-over days must be used by 31 March.
          start: 13
          lines: 3
      - instruction: Now read 05-staff-faq.txt. Find the same rule. Who owns this file?
        help: This is the first win. Two files, one rule, two dates. Which one will the agent use?
        see:
          kind: file
          file: 05-staff-faq.txt
          says: The old FAQ says 30 June. Nobody is named as its owner.
          lines: 11
    result_check: You found two dates for one rule, 31 March and 30 June. You know the FAQ is older and has no owner.
    reveal: Two files, two answers. An agent can quote either one. A person decides which file is true.
    check:
      question: Two handbook files give different dates for one rule. What do you do first?
      correct:
        answer: Ask the file's owner which date is right. Then retire the old file.
        why: The agent cannot know which file is true. A person decides, then the files agree.
      incorrect:
        answer: Add a rule to the instructions to use the newer date.
        why: Not quite. The old file is still in its knowledge, and rules can slip.
    stuck:
      - problem: I cannot download files at work.
        fix: Use the cards on this page. They show the lines you need. Then use the floor path.
  - verb: Add
    title: The files, or the facts
    minutes: 9
    tool: Agent Builder, the Configure view
    outcome: Start a handbook agent and turn off the sources it does not need. Then add the files and their instructions, or the floor version with the facts.
    steps:
      - instruction: Select {{ui:ab-agents}}, then {{ui:ab-new-agent}}, then {{ui:ab-skip}}. Name it Studio handbook agent. Paste the line below into {{ui:ab-describe-your-agent}} (1).
        prompt: |-
          Answers new starters' questions from Paper Kite Studio's handbook, and says where each answer came from.
        help: You found these in the first lab. Keep your web agent. This is a new one. The name is 21 characters. The most is 30.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-describe-box.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-describe-box.dark.webp
          alt: The Configure view of Studio handbook agent. The description box is outlined, under the name.
          captured: 2026-12-14
          caption: The name, then the description box.
          highlight:
          - n: 1
            box: { x: 904, y: 175, width: 820, height: 78 }
      - instruction: In {{ui:ab-knowledge}}, turn off {{ui:ab-outlook}}, {{ui:ab-teams}} and {{ui:ab-web-search}} (1).
        help: A new agent can start with your mail, chats and the web switched on. Each is tagged {{ui:ab-search-all}}. A handbook agent needs none of them. Leave {{ui:ab-fabric}} and {{ui:ab-copilot-connectors}} off too. Floor path? Turn off {{ui:ab-cloud-files}} too, if you see it.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-three-switches-off.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-three-switches-off.dark.webp
          alt: The Knowledge section. Cloud files is on. Outlook, Teams, Fabric, Copilot connectors and Web search are outlined, all off.
          captured: 2026-12-14
          caption: Three switches off. Cloud files stays on.
          highlight:
          - n: 1
            box: { x: 853, y: 418, width: 951, height: 367 }
      - instruction: Ceiling path. Point at the {{ui:ab-cloud-files}} row and select its plus, {{ui:ab-add-cloud-file-source}}. In the box, select {{ui:ab-attach-cloud-files}} (1), the small cloud. Pick your handbook folder.
        help: First put the five .txt files in one OneDrive folder you own. Learn allows 50 OneDrive files, 100 SharePoint files or 20 uploads per agent. Then read back the list under {{ui:ab-knowledge}}. Your folder should be there. Check {{ui:ab-cloud-files}} no longer says {{ui:ab-search-all}}. If it still does, it can read all your files. Turn it off and use the floor path. Floor path? Go to step 5.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-attach-cloud-files.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-attach-cloud-files.dark.webp
          alt: Cloud files with its search box open. The Attach cloud files button, a small cloud at the right end of the box, is outlined.
          captured: 2026-12-14
          caption: Attach the handbook folder.
          highlight:
          - n: 1
            box: { x: 1720, y: 414, width: 53, height: 53 }
      - instruction: Ceiling path. Select {{ui:ab-edit-instructions}}. Paste these words into {{ui:ab-instructions}} (1).
        prompt: |-
          What: You answer new starters' questions about Paper Kite Studio's handbook.
          Which: Answer only from the handbook files in your knowledge. Name the file you used.
          Don't: Do not guess. If the files do not cover it, say "The handbook does not cover this. Ask the office manager."
          Show me: Short answers. End with the file name.
        help: The next lab makes these hold up under pressure. For now, short is fine.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-ceiling-instructions.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-ceiling-instructions.dark.webp
          alt: The Configure view. The Instructions box is outlined. It holds four lines, What, Which, Don't and Show me, asking for the file name.
          captured: 2026-12-14
          caption: Four parts. What, which, don't, show me.
          highlight:
          - n: 1
            box: { x: 849, y: 359, width: 944, height: 338 }
      - instruction: Floor path. Select {{ui:ab-edit-instructions}}. Paste these words into {{ui:ab-instructions}} (1). The facts sit inside the instructions, so this is not grounding.
        prompt: |-
          What: You answer new starters' questions about Paper Kite Studio's handbook.
          Which: Answer only from the facts pasted below and say so. Never name a file. You have no files.
          Don't: Do not guess. If the facts do not cover it, say "My handbook facts do not cover this. Ask the office manager."
          Show me: Short answers. End with: From the handbook facts in my instructions.
          Handbook facts, copied by hand. This is not grounding.
          Leave policy, 2026: 25 days a year. Ask 2 weeks ahead. Up to 5 days carry over, to be used by 31 March.
          Old staff FAQ, 2025: carried-over leave must be used by 30 June.
          Expenses: claim within 30 days, with a photo of each receipt. Travel between home and the studio cannot be claimed.
          Laptops: replaced every 3 years. Report a lost laptop within 24 hours to it-help@paperkite.example.com.
          Hours: core hours are 10:00 to 16:00. Studio days are Tuesday and Thursday.
        help: Why no file name? An agent told to name a file it does not have may make one up. The old FAQ line is there on purpose, like the old file on the ceiling path. You find it and delete it later.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-floor-instructions.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-floor-instructions.dark.webp
          alt: The Configure view. The Instructions box is outlined. Four rule lines, then the handbook facts, including the old FAQ line.
          captured: 2026-12-14
          caption: Rules first, then the facts. No file names.
          highlight:
          - n: 1
            box: { x: 849, y: 359, width: 944, height: 338 }
    result_check: "The agent has a name and a description. Mail, chats and the web are off. Ceiling path: {{ui:ab-knowledge}} lists your folder, with no {{ui:ab-search-all}} tag, and the rules ask for the file name. Floor path: {{ui:ab-cloud-files}} is off, the rules point at the facts, and the facts hold both leave dates."
    reveal: You chose what it may read. On the floor path, you typed what it knows. Only the files give it something to cite.
    check:
      question: You pasted the handbook facts into the instructions. Is the agent grounded in the handbook now?
      correct:
        answer: No. It can answer from the facts. It cannot name a file, and the facts do not update.
        why: Grounding reads the files. Pasted facts are a copy, made by hand, on one day.
      incorrect:
        answer: Yes. The facts came from the handbook.
        why: Not quite. A copy is not the file. When the file changes, the copy does not.
    stuck:
      - problem: I do not see {{ui:ab-attach-cloud-files}}.
        fix: Your account may not offer work files. Use the floor path. Go to step 5.
      - problem: I do not see {{ui:ab-outlook}} or {{ui:ab-teams}}.
        fix: That is fine. Your account may not offer them. Turn off {{ui:ab-web-search}} and carry on.
  - verb: Ask
    title: Three questions, and the old file
    minutes: 10
    tool: Agent Builder, then Preview
    outcome: Create the agent. Ask one question it can answer, one where two sources disagree and one nothing covers.
    steps:
      - instruction: Check the files under {{ui:ab-knowledge}} (1). Wait until none is marked as preparing. Then select {{ui:ab-create}}.
        help: Learn says a new file can take several minutes, and may show as preparing. In our test, the folder showed at once, and answers cited it about a minute after {{ui:ab-create}}. On the floor path, there is nothing to wait for.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-knowledge-folder.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-knowledge-folder.dark.webp
          alt: Cloud files, on, with OneDrive (1) and the Studio handbook folder outlined under it.
          captured: 2026-12-14
          caption: The folder under Cloud files. No file says preparing.
          highlight:
          - n: 1
            box: { x: 871, y: 416, width: 538, height: 134 }
      - instruction: Switch to {{ui:ab-preview}}. Ask the first question. Open its citation (1).
        prompt: |-
          How long do I have to claim an expense?
        help: A good answer says 30 days and names 02-expenses-policy.txt. On the floor path, it ends with "From the handbook facts in my instructions". No file name. That is the difference grounding makes.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-expenses-cited.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-expenses-cited.dark.webp
          alt: The Preview pane. The answer says 30 days from the date you spent the money. Source 02-expenses-policy.txt is outlined.
          captured: 2026-12-14
          caption: The answer names the expenses file.
          highlight:
          - n: 1
            box: { x: 899, y: 416, width: 203, height: 36 }
      - instruction: Select {{ui:ab-new-chat}}. Ask the second question. Which date does it give, and which file does it cite (1)?
        prompt: |-
          By when must I use leave I carried over?
        help: Your sources say 31 March and 30 June. On the floor path, both dates are in your pasted facts. It may give either date, or both. Write down what it said and where it said it came from. In our test, it said 30 June but cited 01-leave-policy.txt, which says 31 March. A citation is not proof. Open the file.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-leave-old-faq.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-leave-old-faq.dark.webp
          alt: The Preview pane. The answer says carried-over leave must be used by 30 June. The source, 01-leave-policy.txt, is outlined. That file says 31 March.
          captured: 2026-12-14
          caption: 30 June, but it names the leave policy.
          highlight:
          - n: 1
            box: { x: 899, y: 366, width: 172, height: 36 }
      - instruction: Select {{ui:ab-new-chat}}. Ask the third question. Does it admit the handbook does not cover it (1)?
        prompt: |-
          Can I bring my dog to the studio?
        help: No file covers pets. A good answer says the handbook does not cover it, and points to the office manager. A rule from general knowledge is a fail. In our test, it admitted the gap but still listed the old FAQ as a source. A source under a gap proves nothing.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-dog-gap.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-dog-gap.dark.webp
          alt: The Preview pane. The question about bringing a dog gets the outlined reply, The handbook does not cover this.
          captured: 2026-12-14
          caption: An honest gap. No made-up rule.
          highlight:
          - n: 1
            box: { x: 834, y: 280, width: 995, height: 38 }
      - instruction: Mark each answer pass or fail. Write where it said the answer came from.
        help: Pass means the answer matches its file, or your facts, or it admits the gap. Keep every fail.
        see:
          kind: page
          says: Three answers, each marked pass or fail, with where each came from.
    result_check: Question 1 says 30 days, with the expenses file or the facts as its source. You wrote down the date and the source for question 2. Question 3 got an honest gap, or you marked it a fail.
    reveal: The agent reads what you gave it. Two sources with two dates can give either answer. Nothing covers pets, so any rule came from general knowledge.
    check:
      question: The agent says 30 June, from the old staff FAQ. What went wrong?
      correct:
        answer: An old source it reads still says 30 June.
        why: It quoted a real line you gave it, in a file or in your facts. The source is the problem, not the agent.
      incorrect:
        answer: The agent made the date up.
        why: Not quite. It found that date in a real source. That source is out of date.
    stuck:
      - problem: It says it cannot find anything.
        fix: Wait a few minutes. New files may still be preparing. Then ask again in a new chat.
      - problem: Preview says it cannot answer right now.
        fix: Wait a minute and ask again. A busy service is not your mistake.
  - verb: Fix
    title: The files, not the agent
    minutes: 6
    tool: Your handbook folder, then Preview
    outcome: Write a source list. Retire the old FAQ, as a file or as a line of facts. Ask the leave question again.
    steps:
      - instruction: Copy the source list below. Fill in one row per file.
        prompt: |-
          Source list: Studio handbook agent
          File | Owner | Version | Last reviewed | Keep or retire
          01-leave-policy.txt |  |  |  |
          02-expenses-policy.txt |  |  |  |
          03-laptops-and-equipment.txt |  |  |  |
          04-hours-and-home-working.txt |  |  |  |
          05-staff-faq.txt |  |  |  |
        help: The top four lines of each file give you the owner, version and date.
        see:
          kind: page
          says: One row per file. The last column says keep or retire.
      - instruction: Mark 05-staff-faq.txt as retire. It is the oldest, and nobody owns it.
        see:
          kind: file
          file: 05-staff-faq.txt
          says: Version 1, last checked in February 2025, with no named owner.
          lines: 4
      - instruction: Ceiling path, move 05-staff-faq.txt out of your handbook folder. Floor path, delete the Old staff FAQ line from your instructions, then update the agent.
        help: Learn says the agent picks up a deleted or renamed file on its own. In our test, the next leave answer changed within about five minutes. We did not update the agent. Did you pick single files instead? Remove the old one from the knowledge list, then update the agent. On the floor path, you fix the copy by hand. That is its cost.
        see:
          kind: file
          file: 01-leave-policy.txt
          says: The leave policy stays. It is version 3, and the office manager owns it.
          lines: 4
      - instruction: In {{ui:ab-preview}}, select {{ui:ab-new-chat}}. Ask the leave question again. Check the date and the file it cites (1).
        help: Pass means 31 March, citing 01-leave-policy.txt. On the floor path, pass means 31 March from the facts in its instructions. A change can take several minutes to reach the agent.
        screenshot:
          light: /screenshots/agent-builder-ground-in-files/r2-leave-after-retire.light.webp
          dark: /screenshots/agent-builder-ground-in-files/r2-leave-after-retire.dark.webp
          alt: The Preview pane after the old FAQ was moved out. The answer says 31 March. Source 01-leave-policy.txt is outlined.
          captured: 2026-12-14
          caption: Now 31 March, from the leave policy.
          highlight:
          - n: 1
            box: { x: 899, y: 366, width: 172, height: 36 }
    result_check: Your source list has five rows and one retired source. The leave question now gives 31 March, from the leave policy or your facts. If not, you wrote that down.
    reveal: Clean files beat clever rules. The agent can only be as current as the files it reads.
    check:
      question: Why move the old FAQ out, instead of a rule that says to ignore it?
      correct:
        answer: Then no answer can come from it, for anyone.
        why: Rules shape answers. They do not hide a file. Only the knowledge list and file access do that.
      incorrect:
        answer: A rule is just as good, and quicker.
        why: Not quite. The next lab shows that rules can slip. A file that is gone cannot.
    stuck:
      - problem: It still says 30 June.
        fix: Wait a few minutes, then ask in a new chat. Check the old file really left the folder.
      - problem: I am on the floor path. What do I fix?
        fix: Delete the Old staff FAQ line from your instructions. Update the agent, then ask again in a new chat.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: A new starter asks the agent about leave. Whose file access decides what it can answer from?
      options:
        - text: The new starter's own access to each file
          correct: true
          why: Yes. The agent respects each person's own file permissions.
        - text: Yours, because you built the agent
          correct: false
          why: No. Your access is used when you ask. Theirs is used when they ask.
        - text: Everyone's, once the agent is shared
          correct: false
          why: No. Sharing the agent does not open the files to everyone.
    - type: single
      question: Two handbook files give different dates for the same rule. What is the best fix?
      options:
        - text: Ask the owner which is right, and retire the old file.
          correct: true
          why: Yes. Then only one version is left to quote.
        - text: Tell the agent to prefer newer files.
          correct: false
          why: No. Both files are still there, and rules can slip.
        - text: Keep both, so the agent has more to read.
          correct: false
          why: No. More versions mean more chances of an old answer.
    - type: multiple
      question: Which habits keep a handbook agent's answers current? Pick all that apply.
      options:
        - text: Each file names an owner and a last review date
          correct: true
          why: Yes. Then anyone can tell an old file from a new one.
        - text: One file per rule, with old copies retired
          correct: true
          why: Yes. One version means one answer.
        - text: A short source list you check when a file changes
          correct: true
          why: Yes. It shows what the agent reads, and who to ask.
        - text: Add every file you can find
          correct: false
          why: No. More files bring more old versions.
        - text: Copy all the facts into the instructions
          correct: false
          why: No. Copies go stale, and the agent cannot name a file.
    - type: single
      question: You only have Copilot Chat. You pasted the key facts into the instructions. What is true?
      options:
        - text: It can answer from them, but it cannot name a file. That is not grounding.
          correct: true
          why: Yes. It is a useful floor, with a clear label.
        - text: It is now grounded in the handbook files.
          correct: false
          why: No. It never reads the files. It reads your copy.
        - text: It updates when the files change.
          correct: false
          why: No. You update the copy by hand.
finish:
  takeaways:
    - Knowledge is the files it may read. Each person gets answers only from files they can open.
    - Old files give old answers. Fix the files, not the agent.
    - Keep a source list. File, owner, version and review date.
    - Pasted facts are not grounding. Label them, and keep them short.
  cleanup:
    - Keep the agent for the next lab. It is still private to you.
    - Keep the practice files in their own folder. Never mix them with real work files.
    - "Done with it? Open {{ui:ab-new-agent}}, then the {{ui:ab-my-agents}} tab. Use the menu next to your agent to delete it. Then delete the practice folder."
sources:
  - title: Add knowledge sources in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-add-knowledge
  - title: Agent capabilities and licensing models (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/prerequisites#agent-capabilities-and-licensing-models
  - title: Purchase and manage agents in Copilot Chat, pay-as-you-go (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/manage/manage-agents-copilot-chat
  - title: Share and manage agents built in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-share-manage-agents
---
