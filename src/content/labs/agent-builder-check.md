---
slug: agent-builder-check
title: What you need, and what a retrieval agent is
level: 100
duration: 10
persona: Anyone with a work or school account who was asked for an agent
products:
  - Agent Builder
  - Copilot Chat
setup:
  floor:
    summary: You need only your work or school account and a computer. You build nothing in this step.
    needs:
      - A work or school account that can open Copilot Chat.
      - A web browser on a computer, or Teams on a computer. Not a phone.
  own_account:
    - Agent Builder shows only when your admin turns agents on. Admins choose who can use agents.
    - Admins can also turn off web search in Copilot. Then web pages cannot be agent knowledge.
    - Web pages work with Copilot Chat. Work files need a Microsoft 365 Copilot licence, or pay-as-you-go that an admin turns on.
    - Licence rules can differ between organisations. Your own screen settles what you can build.
    - Our pictures come from an account with Microsoft 365 Copilot. With Copilot Chat only, you may see fewer sources.
credits_estimate:
  floor: None. Looking costs nothing.
last_verified: 2026-12-14
verified_on:
  surface: Agent Builder on the web, and Microsoft Learn pages
  tenant: A demo work account with the Microsoft 365 Copilot licence (real-tenant run 4, and capture pass wave 1 on 14 December 2026)
  locale: en-US
ui_labels:
  - ab-agents
  - ab-agents-and-skills
  - ab-suggested-prompts
  - ab-cloud-files
  - ab-configure
  - ab-copilot-connectors
  - ab-create
  - ab-create-documents-charts-and-code
  - ab-create-images
  - ab-describe-your-agent
  - ab-draft-auto-saved
  - ab-fabric
  - ab-help-box
  - ab-instructions
  - ab-knowledge
  - ab-knowledge-settings
  - ab-my-agents
  - ab-new-agent
  - ab-outlook
  - ab-people-data
  - ab-search-all
  - ab-skip
  - ab-teams
  - ab-templates
  - ab-view-all
  - ab-web-search
  - copilot-chat
status: preview
successor: null
first_win_minutes: 3
prev: null
next: agent-builder-web-research
promise: Find out if Agent Builder opens for you. Give your manager a clear next step.
scenario: Check access before you promise answers from team files. A web page and a work file are two separate checks.
preview: true
placeholder: false
journeys:
  - retrieval-agent
stage: retrieve
harness: none
access: A work or school account
licence_name: A work or school account. Agent Builder must open for you.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: An agent can explain the leave rule without booking leave. Set that limit before you pick a source.
model:
  plain: A retrieval agent answers questions from sources you pick. It reads. It does not act.
  architect: An Agent Builder agent is a declarative agent in Microsoft Copilot. It is instructions plus knowledge, with no actions that call other systems. You do not need an environment or a solution for it. Admins manage it in the Microsoft 365 admin center. Once it must act or ask for approval, it belongs in Copilot Studio.
  diagram:
    src: /diagrams/retrieval-agent.svg
    alt: A retrieval agent in three boxes. Sources you pick, then the agent reads, then an answer with a link to its source. A dashed box says it does not act.
    text: Sources you pick go in. The agent reads them and follows your rules. An answer comes out, with a link to its source. It does not send, change or approve anything.
traps:
  - trap: Setting up an environment or a solution for a retrieval agent.
    type: mistake
    breaks: You build the wrong kind of agent in the wrong place. You lose days to setup it never needed.
    fix: Use Agent Builder with your work account. Move to Copilot Studio only when the agent must act.
  - trap: Promising your manager an agent for team files before you check.
    type: mistake
    breaks: Work files need more than Copilot Chat. You may promise something your account cannot build.
    fix: Check your verdict first. Start with public web pages. Ask IT about work files later.
  - trap: Not looking at what a new agent can read.
    type: skip
    breaks: A new agent may start with your files, mail and chats switched on. It could quote them to anyone you share it with.
    fix: Look at {{ui:ab-knowledge}} before you build. The next lab turns off what you do not need.
keep: "Two lines for your manager: what opens today and what a retrieval agent can answer. If blocked, keep the note for IT."
scenario_id: agent-for-team-documents
exercises:
  - verb: Find
    title: The button that starts an agent
    minutes: 4
    tool: Copilot Chat in a browser
    outcome: Find {{ui:ab-new-agent}}, or find out that it is not there for you.
    steps:
      - instruction: On a computer, open {{ui:copilot-chat}} at microsoft365.com/chat. Sign in with your work or school account. Find the chat box (1).
        help: Agent Builder is not on phone apps. Learn lists microsoft365.com/chat, office.com/chat and Teams on a computer. In our test, the address opened as copilot.cloud.microsoft. That is the same place.
        screenshot:
          light: /screenshots/agent-builder-check/r0-copilot-chat-home.light.webp
          dark: /screenshots/agent-builder-check/r0-copilot-chat-home.dark.webp
          alt: Copilot Chat open in a browser. The Message Copilot box, with Chat and Cowork, is outlined.
          captured: 2026-12-14
          caption: Copilot Chat in a browser, on a computer.
          highlight:
          - n: 1
            box: { x: 661, y: 453, width: 913, height: 145 }
      - instruction: In the left pane, select {{ui:ab-agents}}. Then select {{ui:ab-new-agent}} (1).
        help: The path can move while the product changes. Not there? Read the stuck box at the end of this exercise.
        screenshot:
          light: /screenshots/agent-builder-check/r0-agents-new-agent.light.webp
          dark: /screenshots/agent-builder-check/r0-agents-new-agent.dark.webp
          alt: The Copilot left pane with the Agents menu open. New agent is outlined, under the agent list.
          captured: 2026-12-14
          caption: New agent, under Agents in the left pane.
          highlight:
          - n: 1
            box: { x: 298, y: 556, width: 311, height: 53 }
      - instruction: Look for a box that asks {{ui:ab-help-box}} Then find {{ui:ab-skip}} (1). If you see both, you can build.
        help: Below them sit two tabs, {{ui:ab-templates}} and {{ui:ab-my-agents}}. See an error instead? Write down its exact words for exercise 3.
        screenshot:
          light: /screenshots/agent-builder-check/r0-new-agent-describe.light.webp
          dark: /screenshots/agent-builder-check/r0-new-agent-describe.dark.webp
          alt: The New agent page. It says Get support on everyday work, with the box What would you like help with. The Skip button is outlined.
          captured: 2026-12-13
          caption: The New agent page. Skip is outlined.
          highlight:
            - n: 1
              box: { x: 1148, y: 318, width: 124, height: 57 }
    result_check: You saw the box {{ui:ab-help-box}} and the {{ui:ab-skip}} button. Or you know that {{ui:ab-new-agent}} is not there for you.
    reveal: If the page opens, you can build an agent with web pages. Your admin can still block web search. Work files are a separate check.
    check:
      question: You only have your phone today. Can you build an agent?
      correct:
        answer: No. Use a browser or Teams on a computer.
        why: Learn says Agent Builder is not on phone apps. It runs on the web and in Teams on a computer.
      incorrect:
        answer: Yes. The phone app has it too.
        why: Not quite. Agent Builder is not on phone apps. Wait until you are at a computer.
    stuck:
      - problem: I cannot see {{ui:ab-agents}} or {{ui:ab-new-agent}}.
        fix: Refresh the page once. Check that you used your work account, not a personal one. Still missing? Agents may be off for you. Pick verdict B in exercise 3.
      - problem: I see an error when I select it.
        fix: Copy the exact words of the error. Put them in your message to IT in exercise 3.
  - verb: Look
    title: What it can and cannot do
    minutes: 3
    tool: Agent Builder
    outcome: See the few parts an agent is made of. Notice what is missing.
    steps:
      - instruction: Select {{ui:ab-skip}}. The {{ui:ab-configure}} view opens. Find the name (1), {{ui:ab-describe-your-agent}} (2) and {{ui:ab-instructions}} (3).
        help: These three say who the agent is and how it answers. That is most of an agent. Our picture shows our test agent, filled in. Yours starts empty.
        screenshot:
          light: /screenshots/agent-builder-check/r1-configure-name-instructions.light.webp
          dark: /screenshots/agent-builder-check/r1-configure-name-instructions.dark.webp
          alt: The Configure view of our test agent, Help desk agent. 1, the name. 2, the Describe your agent box. 3, the Instructions box.
          captured: 2026-12-14
          caption: Name, description and instructions, numbered 1 to 3.
          highlight:
          - n: 1
            box: { x: 918, y: 116, width: 308, height: 63 }
          - n: 2
            box: { x: 904, y: 175, width: 820, height: 78 }
          - n: 3
            box: { x: 849, y: 359, width: 944, height: 338 }
      - instruction: Scroll to {{ui:ab-knowledge}} (1). Which sources are on before you choose any?
        help: In our test, four sources started on. They were {{ui:ab-cloud-files}}, {{ui:ab-outlook}}, {{ui:ab-teams}} and {{ui:ab-web-search}}. Each said {{ui:ab-search-all}}. That means your files, mail and chats, as well as the web. {{ui:ab-fabric}} and {{ui:ab-copilot-connectors}} also show, switched off.
        screenshot:
          light: /screenshots/agent-builder-check/r0-knowledge-defaults.light.webp
          dark: /screenshots/agent-builder-check/r0-knowledge-defaults.dark.webp
          alt: The Knowledge section of a new agent, outlined. Cloud files, Outlook, Teams and Web search are on, each tagged Search all.
          captured: 2026-12-14
          caption: Knowledge. The sources it may read.
          highlight:
          - n: 1
            box: { x: 818, y: 115, width: 1006, height: 839 }
      - instruction: Select the gear next to {{ui:ab-knowledge}}. {{ui:ab-knowledge-settings}} (1) opens. Look for a way to add an action.
        help: It has three switches, {{ui:ab-people-data}}, {{ui:ab-create-documents-charts-and-code}} and {{ui:ab-create-images}}. The dialog mentions actions. Here that means making files or images. Nothing lets it change another system.
        screenshot:
          light: /screenshots/agent-builder-check/r1-knowledge-settings.light.webp
          dark: /screenshots/agent-builder-check/r1-knowledge-settings.dark.webp
          alt: The Knowledge settings dialog, with its title outlined. It has three switches. People data, Create documents, charts, and code, and Create images.
          captured: 2026-12-13
          caption: Knowledge settings. Three switches. None changes other systems.
          highlight:
            - n: 1
              box: { x: 25, y: 25, width: 900, height: 52 }
      - instruction: Close the dialog. Then close the agent with the X at the top right. Do not select {{ui:ab-create}} (1).
        help: Nothing in this step needs saving. You start fresh in the next lab. Agent Builder keeps a draft anyway. Its header says {{ui:ab-draft-auto-saved}}. You can delete the draft later, from {{ui:ab-view-all}} on the {{ui:ab-new-agent}} page.
        screenshot:
          light: /screenshots/agent-builder-check/r0-create-button.light.webp
          dark: /screenshots/agent-builder-check/r0-create-button.dark.webp
          alt: The top of the Configure view. The Create button at the top right is outlined, not selected.
          captured: 2026-12-14
          caption: Leave Create alone today.
          highlight:
          - n: 1
            box: { x: 1726, y: 4, width: 90, height: 52 }
    result_check: You can name the main parts. Name, description, instructions and knowledge. {{ui:ab-agents-and-skills}} and {{ui:ab-suggested-prompts}} may show too. Skip them today. You know it cannot change other systems.
    reveal: It can answer from sources you chose, and show where each answer came from. It cannot send, change or approve anything. It cannot fully block general knowledge either. Under the hood, a language model predicts likely words. So an answer can sound sure and still be wrong.
    check:
      question: Your manager wants the agent to update a team list when someone asks. Can an Agent Builder agent do that?
      correct:
        answer: No. It answers. It does not act. That job belongs in Copilot Studio.
        why: Learn says Agent Builder cannot make actions that call outside services. Acting is the next stage, the task path.
      incorrect:
        answer: Yes. Add the list as knowledge.
        why: Knowledge lets it read the list. It still cannot change the list.
    stuck:
      - problem: I could not open Agent Builder, so I cannot look.
        fix: Read along with the pictures. The parts are the same for everyone. Then go to exercise 3.
      - problem: I do not see {{ui:ab-skip}}.
        fix: Type one line in the box instead, such as "An agent for my team". Then look for {{ui:ab-configure}} at the top.
  - verb: Decide
    title: Your access verdict
    minutes: 3
    tool: Paper, or a note on your computer
    outcome: Pick one verdict and keep it. If you cannot build yet, you still get a next step today.
    steps:
      - instruction: Pick the verdict that fits. A means Agent Builder opens. B means it will not start for you yet.
        help: Saw the page with its box and button in exercise 1? That is verdict A. Saw an error, or no page? That is verdict B. The next lab checks web search.
        see:
          kind: page
          says: Two verdicts. A, Agent Builder opens for me. B, I cannot open Agent Builder yet.
      - instruction: Got verdict B? Copy the note below and add what you saw. Keep it as a draft for IT.
        prompt: |-
          Hello IT team. I would like to build a small agent in Microsoft Copilot with Agent Builder.
          It would answer questions from a few public Microsoft Learn pages.
          When I open Agent Builder, I see: [write what you saw].
          Can you check that agents are turned on for my account?
          Is web search allowed in Copilot for us?
          Later I may want work files as sources. Would that need a Microsoft 365 Copilot licence, or pay-as-you-go?
          Thank you.
        help: Nothing is sent for you. You choose whether to send it, and to whom.
        see:
          kind: page
          says: A short, polite message to IT. It asks if agents and web search are turned on. You add what you saw.
      - instruction: Write your verdict. On a second line, say what a retrieval agent reads and what it cannot do.
        help: "For example: Agent Builder opens for me. A retrieval agent answers from sources I pick. It reads, it does not act."
        see:
          kind: page
          says: Two lines you keep. Your verdict, and one sentence on what a retrieval agent does.
    result_check: You wrote your verdict and your one sentence. With verdict B, your message to IT is ready.
    reveal: Two lines are enough. You know what you have, and what you will build. Verdict B is not a dead end. The practice works today.
    check:
      question: What must you set up before you build an Agent Builder agent?
      correct:
        answer: Nothing extra. You build and share it in Microsoft Copilot with your work account.
        why: You do not need an environment or a solution. Those belong to the task path, in Copilot Studio.
      incorrect:
        answer: A solution, made before you start.
        why: Not for this path. You do not need a solution for an Agent Builder agent.
    stuck:
      - problem: I do not know if I have Microsoft 365 Copilot or only Copilot Chat.
        fix: You do not need it for the next lab. Web pages work with Copilot Chat. Ask IT later, when you want work files.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: Which of these can an Agent Builder agent do? Pick all that apply.
      options:
        - text: Answer questions from web pages you picked
          correct: true
          why: Yes. Public web pages are knowledge it can read, with Copilot Chat.
        - text: Show where an answer came from
          correct: true
          why: Yes. Answers can link to the source, so you can check them.
        - text: Send an email when someone asks it to
          correct: false
          why: No. Learn says Agent Builder cannot make actions that call outside services.
        - text: Block all general knowledge from its answers
          correct: false
          why: No. It puts your sources first, but nothing on screen blocks general knowledge.
    - type: single
      question: Where does an Agent Builder agent live?
      options:
        - text: In Microsoft Copilot, with your work account
          correct: true
          why: Yes. You build and share it there. Admins manage it in the Microsoft 365 admin center.
        - text: In a Power Platform environment that you pick
          correct: false
          why: No. You do not need an environment for it. That is Copilot Studio.
        - text: In a file on your computer
          correct: false
          why: No. It lives in Microsoft Copilot, not on your computer.
    - type: single
      question: What do you need to build this agent?
      options:
        - text: A work or school account where Agent Builder opens. For web pages, that is all.
          correct: true
          why: Yes. You build it in Microsoft Copilot, with nothing to set up first.
        - text: A Power Platform environment
          correct: false
          why: No. You do not need an environment. Copilot Studio agents live in one.
        - text: A solution to hold the agent
          correct: false
          why: No. You do not need a solution. The agent lives in Microsoft Copilot.
        - text: A publisher for your company
          correct: false
          why: No. You do not need a publisher. It only names who made a solution.
    - type: single
      question: Your agent must ask a manager to approve a request. Where does that job belong?
      options:
        - text: In Copilot Studio, on the task path
          correct: true
          why: Yes. Asking a person to approve is an action. Agent Builder agents only answer.
        - text: In Agent Builder, with better instructions
          correct: false
          why: No. Instructions shape answers. They cannot make the agent act.
        - text: In the agent's knowledge
          correct: false
          why: No. Knowledge is what it reads. Approving is something it would have to do.
finish:
  takeaways:
    - You know if you can build today, and what to ask IT if not.
    - A retrieval agent reads from sources you pick. It does not act.
    - You do not need an environment or a solution for it.
    - Move to Copilot Studio only when it must act, approve or follow formal release steps.
sources:
  - title: Agent Builder overview (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder
  - title: Build agents in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-build-agents
  - title: Agent capabilities and licensing models (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/prerequisites#agent-capabilities-and-licensing-models
  - title: Add knowledge sources in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-add-knowledge
  - title: Share and manage agents built in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-share-manage-agents
---
