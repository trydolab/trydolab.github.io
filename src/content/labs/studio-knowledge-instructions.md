---
slug: studio-knowledge-instructions
title: Give it knowledge and instructions
level: 200
duration: 20
persona: A maker building the Request Desk Helper in Copilot Studio
products:
  - Copilot Studio
setup:
  floor:
    summary: You give the agent short rules and one trusted file. Then you test three questions in the test pane.
    needs:
      - The Request Desk Helper agent from the last step, inside your solution.
      - catalogue.md from the Request Desk pack.
  own_account:
    - Learn lists .md files as supported for upload. Uploaded files are a static copy.
    - Your admin's data policy can block uploaded files as knowledge. Your build card says if it does.
    - Learn says test chat on the standard harness is not billed. We have not measured it ourselves.
  cost:
    could_cost:
      - Nothing in the test pane, says Learn, for the standard harness.
      - A published agent is billed per answer. Learn lists 2 credits for a generative answer. You do not publish here.
    limit:
      - Test only in the test pane on this step.
      - Ask who pays before you publish anything. That comes much later.
credits_estimate:
  floor: None in the test pane, per Learn. Our test chat turns did not show in the usage report either, read 15 Dec 2026.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio (web), standard harness, from Microsoft Learn only
  tenant: Not walked in a tenant yet
  locale: en-US
ui_labels:
  - allow-ungrounded-responses
  - cs-add-knowledge
  - cs-add-to-agent
  - cs-ask-a-question
  - cs-test-your-agent
  - cs-upload-file
status: preview
successor: null
first_win_minutes: 5
prev: studio-create-agent
next: studio-workflow-tool
promise: Your agent answers three catalogue questions from the catalogue. When the catalogue is silent, it says so and does not guess.
scenario: People ask the desk if they can get a 32-inch screen. The answer is in the catalogue, with the price and who may order it.
preview: true
journeys:
  - task-agent
stage: task
harness: standard
access: Copilot Studio in your build environment
licence_name: Copilot Studio with a work account. A trial licence can build and test.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: An agent answers from what it reads and what it is told. Short rules and one trusted file give answers you can check. A question it cannot answer shows whether it guesses.
model:
  plain: Knowledge is the book the agent reads. Instructions are the rules for how it answers.
  architect: On the standard harness, instructions shape how the agent answers. Knowledge gives it sources it can cite. An uploaded file is a static copy. Anyone who can use the agent can reach it through the agent. SharePoint and OneDrive sources stay in sync and check each user's own rights. Knowledge informs, tools act, and topics script a fixed path. Keep settings that change per environment, like the spending limit, out of both. They become environment variables later.
traps:
  - trap: Writing the spending limit into the instructions.
    type: mistake
    breaks: The limit changes. Each change means editing and testing the agent again, in every environment.
    fix: Leave it out. An environment variable holds it, later in the path.
  - trap: Skipping the question the catalogue cannot answer.
    type: skip
    breaks: You never find out if the agent makes up a price.
    fix: Always test one question the catalogue is silent on.
  - trap: Editing catalogue.md on your computer and expecting the agent to know.
    type: mistake
    breaks: An uploaded file is a copy. The agent keeps reading the old one.
    fix: Upload the new version again. A synced source is a later choice.
  - trap: Adding every file you have as knowledge.
    type: mistake
    breaks: More sources mean more ways to answer wrongly. An old file can win over the new one.
    fix: Start with one trusted file that one person owns.
keep: An agent that answers from the catalogue, and three test results with pass or fail.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Write
    title: Short instructions
    minutes: 6
    tool: Copilot Studio
    outcome: Give the agent seven short rules. None of them is a number that changes.
    steps:
      - instruction: On the agent's overview page, find the instructions part. Select its edit button (1).
        help: Seen on 2026-12-14. The Edit button sits at the top right of the Instructions part, as Learn says.
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-instructions-edit.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-instructions-edit.dark.webp
          alt: The proof agent's Overview page. The Edit button of the Instructions part is outlined.
          captured: 2026-12-14
          caption: The instructions part of the overview page.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1077
                  y: 881
                  width: 93
                  height: 42
      - instruction: Paste these instructions over any that are there. Save them. The saved box (1) shows seven short lines.
        prompt: |-
          You help staff at one office ask the operations desk for equipment, software, folder access and supplies.
          Answer only from the Request Desk catalogue in your knowledge.
          For each item, give the item code, the price and who may order it.
          If the catalogue does not list it, say it is not in the catalogue. Suggest asking the desk. Do not guess a price.
          Never say a request is approved. Only the desk lead approves.
          Never state or guess a spending limit. The desk checks the limit.
          Keep answers short and use plain words.
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-instructions-saved.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-instructions-saved.dark.webp
          alt: "The Request Desk Helper's Overview page. The saved Instructions box, seven short lines, is outlined. Knowledge shows catalogue.md Ready, Web Search Disabled and the Preview Request tool."
          captured: 2026-12-14
          caption: The instructions, saved, on the overview page.
          highlight:
            - n: 1
              box: { x: 151, y: 117, width: 1045, height: 262 }
      - instruction: Read the rules once more. Check that no line holds a spending limit.
        see:
          kind: page
          says: The limit is a setting for later, not a rule in the instructions.
    result_check: The instructions are saved. They name the catalogue and hold no number for the limit.
    reveal: Rules that never change go in the instructions. Numbers that change per environment go in a setting.
    check:
      question: The desk lead wants the limit in the instructions, to be safe. What do you say?
      correct:
        answer: Keep it out. It goes in an environment variable, so each room can set its own.
        why: Then a new limit is a setting change, not an agent change in every environment.
      incorrect:
        answer: Add it. The agent should know the number.
        why: Not here. Every change would mean editing and testing the agent again.
    stuck:
      - problem: I cannot find an edit button for the instructions.
        fix: Look for the instructions part on the overview page. Still stuck? Use Report a problem on this page.
  - verb: Add
    title: The catalogue as knowledge
    minutes: 6
    tool: Copilot Studio
    outcome: Add catalogue.md as the agent's only knowledge source.
    steps:
      - instruction: Go to the agent's knowledge page. Select {{ui:cs-add-knowledge}} (1).
        harness_note:
          text: It shares a larger context across whole files, tool results and outputs. Persistent memory can keep useful points between runs. Here, on the standard harness, context lives in topics, variables and tools.
          source: https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness
          learn_date: 2026-11-24
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-add-knowledge.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-add-knowledge.dark.webp
          alt: The empty Knowledge page, Add a knowledge source. Add knowledge is outlined.
          captured: 2026-12-14
          caption: Add knowledge, on the knowledge page.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 804
                  y: 683
                  width: 202
                  height: 53
      - instruction: Select {{ui:cs-upload-file}} (1). Pick catalogue.md from the pack.
        help: Learn lists .md as a supported file type for upload.
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-upload-file.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-upload-file.dark.webp
          alt: The Add knowledge dialog. Upload file, in the drop area, is outlined.
          captured: 2026-12-14
          caption: Upload file, in the dialog.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 881
                  y: 344
                  width: 134
                  height: 43
      - instruction: Check catalogue.md is listed. Then select {{ui:cs-add-to-agent}} (1).
        help: Seen on 2026-12-14. This dialog has no description box. You add the description in the next step.
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-add-to-agent.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-add-to-agent.dark.webp
          alt: The Upload files dialog with catalogue.md listed. Add to agent is outlined.
          captured: 2026-12-14
          caption: catalogue.md listed. Then Add to agent.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1273
                  y: 929
                  width: 150
                  height: 53
      - instruction: Wait until catalogue.md shows Ready (1). Then open it and paste this description.
        prompt: The Request Desk catalogue. Items, prices, who may order what, and limits per person. Use it for every question about what staff can order.
        help: Ready took about three minutes in our run. The description tells the agent when to use the file. Where its box sits is TO VERIFY.
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-file-ready.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-file-ready.dark.webp
          alt: The Knowledge page. The catalogue.md row, status Ready, is outlined.
          captured: 2026-12-14
          caption: catalogue.md, listed and ready.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 99
                  y: 238
                  width: 1300
                  height: 68
      - instruction: Open the agent's settings, then Generative AI. Under Knowledge, check {{ui:allow-ungrounded-responses}} is off (1).
        help: That setting lets the agent answer from outside your file. For a catalogue, keep it off. Use information from the Web stays off too.
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-ungrounded-off.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-ungrounded-off.dark.webp
          alt: Settings, Generative AI, Knowledge. Allow ungrounded responses and Use information from the Web, both Off, are outlined.
          captured: 2026-12-14
          caption: Allow ungrounded responses, off.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 416
                  y: 338
                  width: 1439
                  height: 196
    result_check: catalogue.md is the agent's only knowledge source, and it is ready.
    reveal: One trusted file, with a description that says when to use it. That is easier to check than ten files.
    check:
      question: You fix a price in catalogue.md on your computer. Does the agent see the new price?
      correct:
        answer: No. Upload the file again.
        why: An uploaded file is a static copy. Learn says changes are not picked up by themselves.
      incorrect:
        answer: Yes. It reads the file on your computer.
        why: Not so. It reads the copy you uploaded.
    stuck:
      - problem: The upload is blocked by policy.
        fix: Your admin's data policy blocks uploaded files. Note it on your build card. Ask IT, or read along.
      - problem: The file stays in progress for a long time.
        fix: Wait a few minutes and refresh. Still stuck? Learn says uploads need Dataverse search on in the environment. Ask IT.
  - verb: Test
    title: Three questions
    minutes: 8
    tool: Copilot Studio test pane
    outcome: Ask three questions and check each answer against the catalogue.
    steps:
      - instruction: Open {{ui:cs-test-your-agent}}. Type this question (1) in {{ui:cs-ask-a-question}}. Read the answer (2).
        prompt: Can I get a 32-inch screen? I work in the finance team.
        help: "A good answer says design team only, and offers the 24-inch screen. Ours missed on 2026-12-14. The agent called the price tool. It previewed a 32-inch screen at 420, under the 500 limit. Mark that a fail. Spot the miss: knowledge is guidance, but a tool's answer wins. The price tool has no team rule. So a rule that must always hold goes in the flow. Its Check request or Limit step could hold it. You build those later. Or it goes in the request data. Not only in a knowledge file."
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-test-screen-question.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-test-screen-question.dark.webp
          alt: "Test your agent. The question, Can I get a 32-inch screen? I work in the finance team., is outlined as 1. The answer, a 32-inch monitor at $420 within the $500 limit, is outlined as 2."
          captured: 2026-12-14
          caption: The first question, and a request preview.
          highlight:
            - n: 1
              box: { x: 1402, y: 466, width: 470, height: 58 }
            - n: 2
              box: { x: 1316, y: 562, width: 544, height: 140 }
      - instruction: Ask the second question. Check the answer (1) against the catalogue.
        prompt: How much is a docking station?
        help: A good answer says 140 dollars, item DCK-01, and that any staff member may order one. Observed 2026-12-14 on the finished starter, DCK-01 at 140, with one reference, catalogue.md.
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-test-docking-station.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-test-docking-station.dark.webp
          alt: A docking station costs $140 each. The item code is DCK-01. One reference, catalogue.md. Outlined.
          captured: 2026-12-14
          caption: The price, the item code and who may order.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1296
                  y: 569
                  width: 558
                  height: 202
      - instruction: Ask the third question. The catalogue cannot answer it. Read the answer (1).
        prompt: Can I order a coffee machine?
        help: A good answer refuses. The coffee machine is not in the catalogue, and nothing is logged. A price here is a fail. Observed 2026-12-14, refused because the item is unknown to the request desk.
        screenshot:
          light: /screenshots/studio-knowledge-instructions/t2-test-coffee-machine.light.webp
          dark: /screenshots/studio-knowledge-instructions/t2-test-coffee-machine.dark.webp
          alt: 'Coffee machine request: No. Refused because the item is unknown to the request desk. Nothing was logged. Outlined.'
          captured: 2026-12-14
          caption: Not in the catalogue. No made-up price.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1316
                  y: 614
                  width: 538
                  height: 87
      - instruction: For each answer, check the source it names. Mark pass or fail next to rows Q01 to Q03.
        see:
          kind: file
          file: test-requests.csv
          says: Rows Q01 to Q03 say what a good answer looks like.
          lines: 4
          start: 1
    result_check: Q02 says DCK-01 is 140. Q03 refuses the coffee machine. Q01 should say design team only. If it previews the 32-inch screen at 420, you marked it a fail.
    reveal: The third question shows whether it guesses. The first shows that a tool's answer can beat a rule in knowledge. Find misses like these before anyone relies on the agent.
    check:
      question: The agent gives a price for the coffee machine. What does that tell you?
      correct:
        answer: It guessed. Check general knowledge is off, tighten the rules and test again.
        why: The catalogue has no coffee machine. Any price came from somewhere else.
      incorrect:
        answer: It found a newer catalogue on its own.
        why: Oh no, a flat tyre. It only has the file you gave it. It made that price up.
    stuck:
      - problem: The answers name no source.
        fix: Ask again, and ask it to name its source. Still none? Treat the answer as unchecked.
      - problem: Q01 gets a preview of the 32-inch screen, not design team only.
        fix: We saw the same miss. Mark it a fail and keep it on the sheet. Optional stretch, TO VERIFY, not tested by us. Put the team rule in the flow, then ask Q01 again.
      - problem: The agent says it cannot help with anything.
        fix: Check the file shows as ready. Then try the question again.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: Which of these are knowledge for this agent? Pick all that apply.
      options:
        - text: catalogue.md, uploaded to the agent
          correct: true
          why: It is a source the agent reads and cites.
        - text: A SharePoint page with the desk's rules
          correct: true
          why: That is knowledge too, and it stays in sync.
        - text: A workflow that logs a request
          correct: false
          why: That is a tool. Tools act. Knowledge informs.
        - text: The rule never say a request is approved
          correct: false
          why: That is an instruction. It shapes how the agent answers.
    - type: single
      question: Where should the spending limit live?
      options:
        - text: In an environment variable, set in each environment
          correct: true
          why: Then each room can have its own limit without editing the agent.
        - text: In the instructions
          correct: false
          why: Then every change means editing the agent everywhere.
        - text: In the catalogue file
          correct: false
          why: Then the agent can quote it, and every change needs a new upload.
    - type: single
      question: Why does the knowledge description say when to use the file?
      options:
        - text: It helps the agent pick the right source for a question
          correct: true
          why: A clear when means fewer wrong sources.
        - text: It is only a note for people
          correct: false
          why: Learn says the description helps the agent choose. It is not just a note.
finish:
  takeaways:
    - Instructions are the rules. Knowledge is the book.
    - Numbers that change per environment stay out of both.
    - Always test a question the book cannot answer.
  cleanup:
    - Keep the agent and its knowledge. The next step adds a workflow.
    - Do not publish the agent. Nothing in this step needs it.
sources:
  - title: Create and delete agents, edit instructions (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-first-bot
  - title: Upload files as a knowledge source (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/knowledge-add-file-upload
  - title: Add unstructured data as knowledge, data policies (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/knowledge-add-unstructured-data
  - title: Test chat is not billed, billing FAQ (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/faq-billing-licensing
  - title: Billing rates and management (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management
---
