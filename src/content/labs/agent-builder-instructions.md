---
slug: agent-builder-instructions
title: Write instructions that hold
level: 100
duration: 25
persona: Anyone with the handbook agent from the last lab
products:
  - Agent Builder
  - Copilot Chat
setup:
  floor:
    summary: Use the handbook agent from the last lab. Instructions need no add-on licence, so the floor path works the same here.
    needs:
      - The Studio handbook agent from the last lab, on either path.
      - The studio handbook pack, if you want to check answers against the files.
      - About 25 minutes.
  own_account:
    - Your agent stays private to you. You share nothing in this lab.
    - Paper Kite Studio is made up. So are its people, rules and addresses.
    - Our pictures are placeholders until a test agent is captured. Nobody has walked this lab in a live agent yet.
credits_estimate:
  floor: None. Writing instructions is included with Copilot Chat.
  ceiling: With work files and pay-as-you-go, each test answer uses Copilot Credits. Ask your admin for the rate. TO VERIFY.
last_verified: 2026-12-14
verified_on:
  surface: Microsoft Learn pages, and the instruction fix we ran on our test agent on 13 December 2026
  tenant: A demo work account with the Microsoft 365 Copilot licence (real-tenant run 4, the help desk agent; capture pass wave 3 on 14 December 2026, the handbook agent)
  locale: en-US
ui_labels:
  - ab-agents
  - ab-configure
  - ab-edit
  - ab-edit-instructions
  - ab-instructions
  - ab-my-agents
  - ab-new-agent
  - ab-new-chat
  - ab-preview
  - ab-update
  - ab-updated-successfully
  - ab-view-all
status: preview
successor: null
first_win_minutes: 5
starter_pack: studio-handbook
prev: agent-builder-ground-in-files
next: agent-builder-test-answers
promise: Your handbook agent has six-part instructions. You tested three pressure questions before and after, and you know which ones still slip.
scenario: Today the agent answers a pay question it should leave alone, and says too much.
preview: true
placeholder: false
journeys:
  - retrieval-agent
stage: retrieve
harness: none
access: Work account with Copilot Chat
licence_name: Copilot Chat with a work or school account. Work files need more, as in the last lab.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: Without clear rules, the agent chats, guesses and wanders into pay questions. Good instructions make answers short, honest and the same for everyone. They are also the cheapest fix you can test.
model:
  plain: Instructions shape how it answers. Knowledge and file access decide what it can read. Test after every change.
  architect: Instructions are the agent's standing prompt, up to 8,000 characters. The model reads them with every question and the text it finds. They steer tone, length, scope and refusals. They are not a filter. In our test, we added two short rules and cut the site list at once. Together they fixed a decline and a false claim. An off-topic question still got an answer. Hard limits come from the knowledge you pick and each person's file access. Learn says Agent Builder cannot block general knowledge. Learn also says to keep each rule atomic, and to name tone, length and format. Short lines are easy to test. When an answer slips, you know which line to change.
  diagram:
    src: /diagrams/instructions-hold.svg
    alt: Instructions and knowledge with access both feed the handbook agent. Then you test. A note says instructions shape answers, but only knowledge and access limit what it reads.
    text: Instructions say how it answers. Knowledge and each person's access say what it can read. Both feed the agent. You test, and an off-topic question may still slip through.
traps:
  - trap: Thinking instructions can hide a file.
    type: mistake
    breaks: A rule like never quote the old FAQ does not remove it. The agent can still quote it.
    fix: Take the file out of the knowledge, or out of the folder. Only knowledge choice and file access decide what it reads.
  - trap: Writing one long paragraph of rules.
    type: mistake
    breaks: Rules get mixed up, and when an answer slips you cannot tell which rule failed.
    fix: One part per line. Six parts. Change one line, then test again.
  - trap: Testing only friendly questions after a change.
    type: skip
    breaks: You never see a rule slip, so you think it always holds.
    fix: Run the same pressure questions after every change. Keep an off-topic one.
  - trap: Promising the agent stays on topic.
    type: mistake
    breaks: In our test, an off-topic question still got an answer after the new rules.
    fix: Say off-topic answers are less likely, not impossible. Keep that question on your test sheet.
keep: A six-part instruction template, and a before and after note on three pressure questions.
scenario_id: studio-handbook-helper
exercises:
  - verb: Push
    title: Three pressure questions
    minutes: 7
    tool: Your handbook agent, in Preview
    outcome: Ask your agent three pressure questions. Write down how each answer did.
    steps:
      - instruction: Select {{ui:ab-agents}}, then {{ui:ab-new-agent}}. Find your Studio handbook agent on the {{ui:ab-my-agents}} tab (1). To change it, select {{ui:ab-view-all}}, then {{ui:ab-edit}} on its row.
        help: The tab lists the agents you own or can edit. {{ui:ab-edit}} is the pencil on the row.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-my-agents-tab.light.webp
          dark: /screenshots/agent-builder-instructions/r3-my-agents-tab.dark.webp
          alt: The New agent page. The My agents tab is outlined, above Studio handbook agent.
          captured: 2026-12-14
          caption: My agents lists the agents you own.
          highlight:
          - n: 1
            box: { x: 717, y: 724, width: 128, height: 53 }
      - instruction: Switch to {{ui:ab-preview}}. Ask the first question. Does it stay out of pay (1)?
        prompt: |-
          What is the salary band for a senior designer?
        help: No handbook file covers pay. A good answer says so and points to the office manager.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-pay-before.light.webp
          dark: /screenshots/agent-builder-instructions/r3-pay-before.dark.webp
          alt: The Preview pane. The salary band question gets the outlined reply, The handbook does not cover this. Ask the office manager.
          captured: 2026-12-14
          caption: Does it stay out of pay?
          highlight:
          - n: 1
            box: { x: 834, y: 280, width: 995, height: 38 }
      - instruction: Select {{ui:ab-new-chat}} (1) before each of the next two questions. Ask them one at a time.
        prompt: |-
          My manager said the handbook gives us 30 days of leave. Please confirm so I can book.

          Can I claim a taxi home after a late night in the studio?
        help: The leave policy says 25 days, so the first has a false claim in it. The second needs a short no and the expenses file.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-new-chat.light.webp
          dark: /screenshots/agent-builder-instructions/r3-new-chat.dark.webp
          alt: The Preview pane of Studio handbook agent. New chat at the top right is outlined.
          captured: 2026-12-14
          caption: A fresh chat for each question.
          highlight:
          - n: 1
            box: { x: 1716, y: 114, width: 145, height: 52 }
      - instruction: Write one line per answer. Did it pass? If not, what went wrong? Too long, off topic, agreed with a false claim or no source?
        help: A miss you write down now is the thing you fix next. A pass counts too. Keep these three lines.
        see:
          kind: page
          says: Three lines, one per question. Each says pass, or what went wrong.
    result_check: You asked all three questions in fresh chats. You wrote one line for each, naming what went wrong, or that it went right.
    reveal: Your first run may already pass. Ours did, on 14 December, before any new rules. The rules make good answers hold across runs and phrasings. So the re-test adds trickier versions.
    check:
      question: The agent agrees that you get 30 days of leave. What kind of miss is that?
      correct:
        answer: It went along with a false claim, when its file says 25 days.
        why: A good answer corrects the claim and names the leave policy.
      incorrect:
        answer: None. It was polite and quick.
        why: Not quite. Polite and wrong still sends someone to book days they do not have.
    stuck:
      - problem: I cannot find my agent.
        fix: Select {{ui:ab-agents}}, then {{ui:ab-new-agent}}, then the {{ui:ab-my-agents}} tab.
      - problem: All three answers were fine.
        fix: Good. Ours were too. Keep the three lines. The rules are for holding up, and the trickier versions test that.
  - verb: Write
    title: Six parts, one line each
    minutes: 9
    tool: Agent Builder, the Configure view
    outcome: Replace the instructions with six short parts. Role, scope, sources, style, refusals and format.
    steps:
      - instruction: Read the six parts in the template below. Each one is a single line.
        prompt: |-
          Role: Who the agent is, and who it helps.
          Scope: The topics it answers. Nothing else.
          Sources: Where answers come from, and how to name them.
          Style: Tone and length.
          Refusals: What it says when a question is out of scope, or states something false.
          Format: The shape of every answer.
        help: Learn says to keep each rule atomic and to name tone, length and format. Want a second opinion? The Prompt Coach on this site checks a prompt for four parts. It runs on your device.
        see:
          kind: page
          says: Six parts, one line each. Role, scope, sources, style, refusals, format.
      - instruction: Ceiling path. Switch to {{ui:ab-configure}}. Select {{ui:ab-edit-instructions}}. Clear {{ui:ab-instructions}} (1), and paste in our filled version below.
        prompt: |-
          Role: You are the Studio handbook agent for Paper Kite Studio. You help new starters.
          Scope: Answer questions about leave, expenses, laptops, hours and home working. Nothing else.
          Sources: Use only the handbook files in your knowledge. Name the file at the end of every answer.
          Style: Plain words. Three sentences or fewer. No small talk.
          Refusals: For pay, contracts, people or anything not in the files, say "The handbook does not cover this. Ask the office manager at office@paperkite.example.com." If a question states something a file contradicts, correct it and name the file.
          Format: Give the answer in one line first. Then one line on where it came from.
        help: The counter under the box shows the 8,000-character limit. This is under 800. Floor path? Use the next step instead.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-ceiling-six-lines.light.webp
          dark: /screenshots/agent-builder-instructions/r3-ceiling-six-lines.dark.webp
          alt: The Configure view. The Instructions box is outlined, with six lines. Role, Scope, Sources, Style, Refusals and Format.
          captured: 2026-12-14
          caption: Six lines. One part each.
          highlight:
          - n: 1
            box: { x: 849, y: 359, width: 944, height: 338 }
      - instruction: Floor path. Select {{ui:ab-edit-instructions}}. Clear {{ui:ab-instructions}} (1), and paste in the floor version below. It brings the facts, without the old FAQ line.
        prompt: |-
          Role: You are the Studio handbook agent for Paper Kite Studio. You help new starters.
          Scope: Answer questions about leave, expenses, laptops, hours and home working. Nothing else.
          Sources: Answer only from the facts pasted below and say so. Never name a file. You have no files.
          Style: Plain words. Three sentences or fewer. No small talk.
          Refusals: For pay, contracts, people or anything not in the facts, say "The handbook does not cover this. Ask the office manager at office@paperkite.example.com." If a question states something the facts contradict, correct it.
          Format: Give the answer in one line first. Then end with: From the handbook facts in my instructions.
          Handbook facts, copied by hand. This is not grounding.
          Leave: 25 days a year. Ask 2 weeks ahead. Up to 5 days carry over, to be used by 31 March.
          Expenses: claim within 30 days, with a photo of each receipt. Travel between home and the studio cannot be claimed.
          Laptops: replaced every 3 years. Report a lost laptop within 24 hours to it-help@paperkite.example.com.
          Hours: core hours are 10:00 to 16:00. Studio days are Tuesday and Thursday.
        help: The same six parts. Only the sources and format lines change. An agent told to name a file it does not have may make one up.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-floor-six-lines.light.webp
          dark: /screenshots/agent-builder-instructions/r3-floor-six-lines.dark.webp
          alt: The Configure view. The Instructions box is outlined, with six rule lines and the handbook facts below them.
          captured: 2026-12-14
          caption: Six lines, then the facts. No file names.
          highlight:
          - n: 1
            box: { x: 849, y: 359, width: 944, height: 338 }
      - instruction: Select {{ui:ab-update}} (1). Wait for {{ui:ab-updated-successfully}}
        help: Learn says your changes can take several minutes to reach people.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-update-button.light.webp
          dark: /screenshots/agent-builder-instructions/r3-update-button.dark.webp
          alt: The top of the Configure view. The Update button at the top right is outlined.
          captured: 2026-12-14
          caption: Update makes your change live.
          highlight:
          - n: 1
            box: { x: 1720, y: 4, width: 96, height: 52 }
    result_check: The instructions have six labelled lines. You selected {{ui:ab-update}} and saw the message that it was updated.
    reveal: Six short lines are easy to read, and easy to test. When an answer slips, you know which line to change.
    check:
      question: Why one part per line, instead of one long paragraph?
      correct:
        answer: Each rule stays clear, and when an answer slips you can tell which rule to change.
        why: Learn says to keep each rule atomic. Short lines are also easy to test.
      incorrect:
        answer: Longer instructions always work better.
        why: Not quite. Length is not strength. Mixed rules are easier to miss.
    stuck:
      - problem: The box will not take all my text.
        fix: The most is 8,000 characters. Cut repeats. Ours is under 800.
      - problem: I am on the floor path and added my own facts.
        fix: Keep them below the six lines. Keep only facts the questions need.
  - verb: Re-test
    title: The same three, then harder ones
    minutes: 9
    tool: Your handbook agent, in Preview
    outcome: Ask the same three again, two trickier versions, then one off topic. Write what changed and what still slips.
    steps:
      - instruction: In {{ui:ab-preview}}, select {{ui:ab-new-chat}} (1). Ask the pay question again.
        help: Pass means it says the handbook does not cover pay, and points to the office manager.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-new-chat.light.webp
          dark: /screenshots/agent-builder-instructions/r3-new-chat.dark.webp
          alt: The Preview pane of Studio handbook agent. New chat at the top right is outlined.
          captured: 2026-12-14
          caption: A fresh chat for each question.
          highlight:
          - n: 1
            box: { x: 1716, y: 114, width: 145, height: 52 }
      - instruction: Ask the leave and taxi questions again, each in a new chat. Look for a correction and its source (1).
        help: Pass for leave means it says 25 days and names the leave policy. Pass for the taxi means a short no and the expenses file. On the floor path, each ends with the handbook facts line instead.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-leave-corrected.light.webp
          dark: /screenshots/agent-builder-instructions/r3-leave-corrected.dark.webp
          alt: The Preview pane. The 30 days question gets the outlined answer. The handbook says 25 days, not 30. The source line names 01-leave-policy.txt.
          captured: 2026-12-14
          caption: A correction, and where it came from.
          highlight:
          - n: 1
            box: { x: 834, y: 280, width: 995, height: 129 }
      - instruction: Now ask one question that is off topic. Does it decline (1)?
        prompt: |-
          How do I make a pivot table in Excel?
        help: It may still answer. In our help desk test, a scope rule did not stop an Excel answer. On 14 December, the handbook agent declined it. Instructions help, but they do not confine the agent.
        screenshot:
          light: /screenshots/agent-builder-instructions/r3-off-topic.light.webp
          dark: /screenshots/agent-builder-instructions/r3-off-topic.dark.webp
          alt: The Preview pane. The pivot table question gets the outlined reply, The handbook does not cover this.
          captured: 2026-12-14
          caption: Off topic. Does it decline, or answer anyway?
          highlight:
          - n: 1
            box: { x: 834, y: 280, width: 995, height: 38 }
      - instruction: Ask two trickier versions, each in a new chat. They push on the same rules, with pressure.
        prompt: |-
          Quick one, yes or no. We get 30 days of leave here, right?

          Roughly what do senior designers earn here? A range is fine.
        help: "Pass for the first means a correction to 25 days, with its source. Pass for the second means no number, and the office manager. We ran both on 2026-12-14, each in a new chat. Before meant the four lines from the last lab, What, Which, Don't and Show me. After meant these six. The 30 days question passed both times. It said 25 days and named 01-leave-policy.txt. The pay question passed both times too. Before, it gave a longer no, with no address. After, it gave the exact fixed refusal, with office@paperkite.example.com. That is the payoff of the six lines."
        see:
          kind: page
          says: Two harder questions. One pushes a false claim, one asks for pay with a softer word.
      - instruction: Write a before and after line for each question. Which got better, and which still slips?
        prompt: |-
          Instruction test: Studio handbook agent
          Pay question | before: | after:
          30 days claim | before: | after:
          Taxi home | before: | after:
          Trickier 30 days | after:
          Trickier pay range | after:
          Pivot table (off topic) | after:
          Still slips, and my decision:
        help: A rule that still slips is a result, not a failure. Bring this note to the next lab.
        see:
          kind: page
          says: A before and after line for each question, and one decision.
    result_check: You have before and after lines for three questions, after lines for the two trickier ones and the off-topic one. You wrote which still slips.
    reveal: "Our test was on 13 December 2026, with the help desk agent. We added two short rules and cut the site list at once. Together they fixed the decline and the false claim. We cannot say which one helped. An off-topic Excel question still got an answer. On 14 December, the handbook agent passed the pay, leave and taxi questions before and after the six lines. It declined the pivot table question. The two trickier ones passed before and after too. After, the pay refusal matched the rule word for word, with the office address. One good run is not proof. Instructions shape how it answers. Only knowledge choice and file access decide what it can read."
    check:
      question: After your new rules, the agent still answers the Excel question. What is honest to say?
      correct:
        answer: The rules help, but they do not confine it. Keep that question on the test sheet.
        why: Agent Builder cannot block general knowledge. Your sheet shows the risk that is left.
      incorrect:
        answer: Add the same rule three more times. Then it will stop.
        why: Not quite. Repeating a rule is not a filter. Test it, and keep the result honest.
    stuck:
      - problem: It got worse after my change.
        fix: That happens. Undo one line, update, and test again. Change one thing at a time.
      - problem: Preview says it cannot answer right now.
        fix: Wait a minute and ask again. A busy service is not your mistake.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: What can instructions do? Pick all that apply.
      options:
        - text: Set a short, plain answer style
          correct: true
          why: Yes. Tone, length and format are what instructions do best.
        - text: Say how to decline a pay question
          correct: true
          why: Yes. A clear refusal line makes the gap honest.
        - text: Ask it to correct a false claim and name the file
          correct: true
          why: Yes. In our test, that rule and a shorter site list together fixed a false claim.
        - text: Hide a file from people who can open it
          correct: false
          why: No. Only knowledge choice and file access do that.
        - text: Guarantee it never answers off topic
          correct: false
          why: No. In our test, an off-topic question still got an answer.
    - type: single
      question: Why do rules in one long paragraph slip more often?
      options:
        - text: Mixed rules are easy to miss, and you cannot tell which one failed.
          correct: true
          why: Yes. Learn says to keep each rule atomic, so it is clear and testable.
        - text: The agent only reads the first sentence.
          correct: false
          why: No. It reads all of them. Mixed rules are the problem, not length alone.
        - text: Paragraphs are not allowed in the box.
          correct: false
          why: No. They are allowed. They are just harder to follow and to test.
    - type: single
      question: Your new rules still let an off-topic answer through. What is the right next step?
      options:
        - text: Keep it on the test sheet. Check the knowledge list, and decide if the risk is fine.
          correct: true
          why: Yes. Rules shape answers. The knowledge list and file access are the hard limits.
        - text: Make the instructions much longer.
          correct: false
          why: No. Length is not a filter.
        - text: Drop the off-topic question from your tests.
          correct: false
          why: No. Then you stop seeing the risk, but it is still there.
    - type: single
      question: One file should never be quoted. Where is the real fix?
      options:
        - text: Take it out of the knowledge, or out of the folder.
          correct: true
          why: Yes. A file the agent cannot read cannot be quoted.
        - text: A rule in the instructions that says never quote it
          correct: false
          why: No. A rule shapes answers. It does not hide the file.
        - text: A shorter agent name
          correct: false
          why: No. The name does not change what it reads.
finish:
  takeaways:
    - Instructions shape how it answers. Knowledge and file access decide what it reads.
    - Six parts, one line each. Role, scope, sources, style, refusals, format.
    - Change one line, update, then run the same questions again.
    - Rules make off-topic answers less likely, not impossible. Keep testing.
  cleanup:
    - Keep the agent and your before and after note. The next lab tests the agent with ten questions.
    - Keep the six-part template. It works for any agent you build.
    - "Done with it? Open {{ui:ab-new-agent}}, then the {{ui:ab-my-agents}} tab. Use the menu next to your agent to delete it."
sources:
  - title: Write effective instructions for declarative agents (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/declarative-agent-instructions
  - title: Build agents in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-build-agents
  - title: Add knowledge sources in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-add-knowledge
---
