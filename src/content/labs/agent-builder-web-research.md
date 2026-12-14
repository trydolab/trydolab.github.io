---
slug: agent-builder-web-research
title: Build a web research agent
level: 100
duration: 30
persona: Anyone who can open Agent Builder. Web pages need no add-on licence.
products:
  - Agent Builder
  - Copilot Chat
setup:
  floor:
    summary: If Agent Builder opens for you, you can do this lab. Public web pages need no Microsoft 365 Copilot licence.
    needs:
      - Verdict A from the first step. Agent Builder opens for you.
      - A web browser on a computer.
      - About 30 minutes.
  own_account:
    - If your admin turns off web search in Copilot, web pages cannot be knowledge. You see no error. Ask IT first.
    - Your agent stays private to you. You share nothing in this lab.
    - Most pictures show our test agent, Help desk agent, built from this page on 14 December 2026. A few show an earlier test agent.
    - Our pictures come from an account with the Microsoft 365 Copilot licence. With Copilot Chat only, you may see fewer sources.
credits_estimate:
  floor: None. Agents that use only instructions and public web pages are included with Copilot Chat.
last_verified: 2026-12-14
verified_on:
  surface: Agent Builder on the web, and Microsoft Learn pages
  tenant: A demo work account with the Microsoft 365 Copilot licence (real-tenant run 4, and capture pass wave 1 on 14 December 2026)
  locale: en-US
ui_labels:
  - ab-add-knowledge
  - ab-add-suggested-prompt
  - ab-agents
  - ab-agents-and-skills
  - ab-auto
  - ab-cloud-files
  - ab-configure
  - ab-copilot-connectors
  - ab-create
  - ab-delete
  - ab-describe-your-agent
  - ab-edit-instructions
  - ab-fabric
  - ab-help-box
  - ab-instructions
  - ab-knowledge
  - ab-knowledge-already-added
  - ab-knowledge-settings
  - ab-more
  - ab-new-agent
  - ab-new-chat
  - ab-only-use-specified-sources
  - ab-outlook
  - ab-paste-link-or-search
  - ab-people-data
  - ab-preview
  - ab-prompt-message
  - ab-prompt-title
  - ab-published
  - ab-quick-response
  - ab-remove
  - ab-remove-suggested-prompt
  - ab-search-all
  - ab-search-all-websites
  - ab-skip
  - ab-start-chat
  - ab-suggest-improvements
  - ab-suggested-prompts
  - ab-teams
  - ab-think-deeper
  - ab-update
  - ab-view-all
  - ab-web-search
  - ab-websites-limit
  - copilot-chat
status: preview
successor: null
first_win_minutes: 5
prev: agent-builder-check
next: agent-builder-ground-in-files
promise: Your own web research agent answers from three Microsoft Learn sites. You tested it with three questions and opened every citation.
scenario: Today you build the agent, and test it with three kinds of question.
preview: true
placeholder: false
journeys:
  - retrieval-agent
stage: retrieve
harness: none
access: Work account with Copilot Chat
licence_name: Copilot Chat with a work or school account. No add-on licence for web pages.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: An agent that cites its pages saves the desk time and keeps every answer checkable. Without sources, each answer is a guess you must check from scratch. An agent nobody tested is a risk with a friendly face.
model:
  plain: Instructions say how to answer. Knowledge says where to look. Your tests show if it worked.
  architect: This is a declarative agent with scoped web grounding. Learn allows up to four public URLs, two levels deep, with no query strings. In our test, longer addresses were trimmed without a warning. A single page could not be listed on its own. A new agent can start with your own files, mail and chats switched on. You narrow the sources yourself. In our test, answers still cited pages outside the listed sites. Agent Builder now puts your sources first on its own. There is no switch to turn general knowledge off. So you test with answerable, unanswerable and misleading prompts, and open each citation. Web search sends Bing a short generated query, not the whole prompt. Learn says the user name, domain and tenant ID are removed, and the client IP address is sent.
  diagram:
    src: /diagrams/web-helper.svg
    alt: Instructions and knowledge both feed the help desk agent. The agent answers and cites. Then you check by opening every citation.
    text: Instructions say how to answer. Knowledge says where to look. Both feed the agent, which answers and cites a page. You check each answer by opening its citation.
traps:
  - trap: Leaving the default knowledge on.
    type: mistake
    breaks: The agent searches your own files, mail and chats as well as the web. A help desk answer could quote your private email.
    fix: Turn off {{ui:ab-cloud-files}}, {{ui:ab-outlook}} and {{ui:ab-teams}}. Keep only your Learn sites under {{ui:ab-web-search}}.
  - trap: Keeping the skill the draft added.
    type: mistake
    breaks: In our test, the drafted skill stopped every citation. Questions its sites could answer got "I could not find this in our sources."
    fix: Remove the drafted skill if your answers lose their sources. This agent needs no skill.
  - trap: Trusting the address you pasted.
    type: skip
    breaks: In our test, long addresses were cut to two levels. Anything after a question mark was dropped. There was no warning, so the agent may search a wider site.
    fix: Pick sites, not single pages. Read back each address after you add it.
  - trap: Trusting a citation without opening it.
    type: mistake
    breaks: You pass on an answer the page never gave.
    fix: Open every citation when you test. Find the line it points to.
  - trap: Testing only questions you know are in the pages.
    type: mistake
    breaks: You never see it make something up, so you think it never does.
    fix: Always ask one question the pages cannot answer, and one with a false idea in it.
keep: Your Help desk agent, private to you, and a one-page agent card. It lists the name, purpose, sources, owner, limits and test results.
scenario_id: help-desk-web-helper
exercises:
  - verb: Start
    title: Describe the agent in one go
    minutes: 5
    tool: Agent Builder
    outcome: Start a new agent and let Agent Builder draft it from a short description.
    steps:
      - instruction: Open {{ui:copilot-chat}} at microsoft365.com/chat. In the left pane, select {{ui:ab-agents}}, then {{ui:ab-new-agent}} (1).
        help: You found this button in the first step of this path. The address may open as copilot.cloud.microsoft. That is the same place.
        screenshot:
          light: /screenshots/agent-builder-web-research/r0-agents-new-agent.light.webp
          dark: /screenshots/agent-builder-web-research/r0-agents-new-agent.dark.webp
          alt: The Copilot left pane with the Agents menu open. New agent is outlined, under the agent list.
          captured: 2026-12-14
          caption: New agent, under Agents in the left pane.
          highlight:
          - n: 1
            box: { x: 298, y: 556, width: 311, height: 53 }
      - instruction: In the box that asks {{ui:ab-help-box}}, paste this description. Press Enter. Leave {{ui:ab-skip}} (1) alone today.
        prompt: |-
          Build an agent for a five-person IT help desk. It answers staff "how do I" questions about Microsoft 365. It uses only the Microsoft Learn pages I give it. It shows its sources, and it says when it does not know.
        help: Agent Builder drafts a name, a description and instructions for you. You check them next. {{ui:ab-skip}} would jump past the draft.
        screenshot:
          light: /screenshots/agent-builder-web-research/r0-new-agent-describe.light.webp
          dark: /screenshots/agent-builder-web-research/r0-new-agent-describe.dark.webp
          alt: The New agent page. It says Get support on everyday work, with the box What would you like help with. The Skip button is outlined. Paste into the box, not Skip.
          captured: 2026-12-13
          caption: Paste into the box. Leave Skip 1 alone.
          highlight:
            - n: 1
              box: { x: 1148, y: 318, width: 124, height: 57 }
      - instruction: Read its reply on the left. The {{ui:ab-configure}} view on the right (1) shows what it drafted.
        help: Your words may differ from ours. That is fine. You check each box in the next exercise. The draft may also add a skill and five suggested prompts.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-draft-chat-and-configure.light.webp
          dark: /screenshots/agent-builder-web-research/r1-draft-chat-and-configure.dark.webp
          alt: Agent Builder after the description. The chat on the left says what it drafted. The Configure view on the right, outlined, shows the drafted name, description and instructions.
          captured: 2026-12-14
          caption: The chat on the left. The draft on the right.
          highlight:
          - n: 1
            box: { x: 741, y: 2, width: 1172, height: 1046 }
      - instruction: Scroll to {{ui:ab-agents-and-skills}}, at the foot of the draft (1). Did it add a skill? Open the skill's menu and select {{ui:ab-remove}}.
        help: This agent needs no skill. In our test, the drafted skill stopped every citation. Questions in its sites got "I could not find this in our sources." After we removed it, answers cited their pages again.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-drafted-skill-row.light.webp
          dark: /screenshots/agent-builder-web-research/r1-drafted-skill-row.dark.webp
          alt: The draft's {{ui:ab-configure}} view. Under {{ui:ab-agents-and-skills}}, the drafted skill m365-helpdesk-answering, with its menu, is outlined.
          captured: 2026-12-14
          caption: The drafted skill sits at the foot, under Agents & Skills.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 849
                  y: 579
                  width: 945
                  height: 97
    result_check: The {{ui:ab-configure}} view shows a drafted name, description and instructions. No skill is left under {{ui:ab-agents-and-skills}}.
    reveal: Agent Builder drafts fast. It still guesses. You are the editor, so you check every box.
    check:
      question: Agent Builder drafted your instructions. What do you do next?
      correct:
        answer: Read them and fix anything that is wrong or too broad.
        why: A draft is a guess. The agent will follow whatever the box says.
      incorrect:
        answer: Trust them. It wrote them for me.
        why: Not quite. A drafted box can be wrong, or wider than you want.
    stuck:
      - problem: It does not reply, or I lose the draft.
        fix: Go back to {{ui:ab-new-agent}} and select {{ui:ab-skip}}. Then fill in the boxes yourself in the next exercise.
      - problem: My answers lose their citations.
        fix: Check {{ui:ab-agents-and-skills}}. Remove any skill the draft added. Then select {{ui:ab-update}}, or {{ui:ab-create}} if you have not yet, and ask again.
      - problem: It asks me questions back.
        fix: Answer in one short line. Say it helps an IT help desk, uses Microsoft Learn pages only, and cites them.
  - verb: Write
    title: Name, description, instructions and prompts
    minutes: 8
    tool: Agent Builder, the Configure view
    outcome: Read and adjust the draft. Give it a clear name and description, and instructions that cite and admit gaps. Add three suggested prompts.
    steps:
      - instruction: Read the name (1) and the {{ui:ab-describe-your-agent}} text (2) it drafted. Change the name to Help desk agent. Replace the description with the line below. {{ui:ab-instructions}} (3) comes next.
        prompt: |-
          Answers staff "how do I" questions about Microsoft 365 from chosen Microsoft Learn sites, with links to the sources.
        help: A name can be 30 characters at most. Help desk agent is 15. A description can be 1,000. A counter under it shows how many you used.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-configure-name-instructions.light.webp
          dark: /screenshots/agent-builder-web-research/r1-configure-name-instructions.dark.webp
          alt: The Configure view of our test agent. 1, the name Help desk agent. 2, the description. 3, the Instructions box.
          captured: 2026-12-14
          caption: Name 1, description 2, instructions 3.
          highlight:
          - n: 1
            box: { x: 918, y: 116, width: 308, height: 63 }
          - n: 2
            box: { x: 904, y: 175, width: 820, height: 78 }
          - n: 3
            box: { x: 849, y: 359, width: 944, height: 338 }
      - instruction: Keep your name (1) and description (2). Read the drafted {{ui:ab-instructions}} (3). Select {{ui:ab-edit-instructions}}, the pencil, and replace them with ours.
        prompt: |-
          What: You help a five-person IT help desk answer staff questions about Microsoft 365.
          Which: Answer only from the Microsoft Learn sites in your knowledge.
          Don't: Do not guess. If the sites do not answer the question, say "I could not find this in our sources." Do not answer questions about our own office, staff or Wi-Fi. If a question has a wrong idea in it, say so.
          Show me: Give short steps. Cite the page for every answer. If the answer needs two pages, cite both.
        help: Ours adds two rules a draft may miss. It admits gaps, and it corrects wrong ideas. The box takes up to 8,000 characters. A counter shows how many you used. These are under 600. Instructions open to read. The pencil lets you type. {{ui:ab-suggest-improvements}} can rewrite them; if you try it, read what it changed.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-configure-name-instructions.light.webp
          dark: /screenshots/agent-builder-web-research/r1-configure-name-instructions.dark.webp
          alt: The Configure view of our test agent. The Instructions box, outlined as 3, holds the What, Which, Don't and Show me rules, under the name 1 and the description 2.
          captured: 2026-12-14
          caption: Four parts in box 3. What, which, don't, show me.
          highlight:
          - n: 1
            box: { x: 918, y: 116, width: 308, height: 63 }
          - n: 2
            box: { x: 904, y: 175, width: 820, height: 78 }
          - n: 3
            box: { x: 849, y: 359, width: 944, height: 338 }
      - instruction: Scroll to {{ui:ab-suggested-prompts}} (1). Add the three prompts below, each with a {{ui:ab-prompt-title}} and a {{ui:ab-prompt-message}}.
        prompt: |-
          Title: Restore a deleted site
          Message: How do I restore a deleted SharePoint site?

          Title: Guest access in Teams
          Message: How do I turn on guest access in Teams?

          Title: Meeting recordings
          Message: Where are Teams meeting recordings saved?
        help: The draft may have added five prompts. Change three to ours. Remove the rest with {{ui:ab-remove-suggested-prompt}}, the bin. Need a row? Select {{ui:ab-add-suggested-prompt}}. People see these prompts when they open the agent.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-suggested-prompts.light.webp
          dark: /screenshots/agent-builder-web-research/r1-suggested-prompts.dark.webp
          alt: The Suggested prompts heading is outlined. Below it are three prompts. Restore a deleted site, Guest access in Teams and Meeting recordings.
          captured: 2026-12-14
          caption: Suggested prompts. A title and a message each.
          highlight:
          - n: 1
            box: { x: 848, y: 732, width: 191, height: 39 }
      - instruction: Select {{ui:ab-auto}} at the top right. Read {{ui:ab-quick-response}} (1) and {{ui:ab-think-deeper}} (2). Leave it on {{ui:ab-auto}}.
        help: Auto picks a quick or a deeper answer for each question. A slower mode does not make a wrong source right.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-auto-modes.light.webp
          dark: /screenshots/agent-builder-web-research/r1-auto-modes.dark.webp
          alt: The Auto menu at the top right of the Configure view is open. 1, Quick response, Answers right away, is outlined. 2, Think deeper, Thinks longer for better answers, is outlined.
          captured: 2026-12-14
          caption: The Auto menu. Quick response 1, Think deeper 2.
          highlight:
          - n: 1
            box: { x: 1560, y: 207, width: 252, height: 66 }
          - n: 2
            box: { x: 1560, y: 260, width: 252, height: 65 }
    result_check: The name, description and instructions fit the help desk job. The instructions say to cite, and say what to do when the sites are silent. Three suggested prompts are in place.
    reveal: Instructions shape how it answers. They do not choose what it reads. Knowledge does that, next.
    check:
      question: What do the instructions do?
      correct:
        answer: They tell the agent how to behave and how to answer.
        why: Instructions set the role, the rules and the style. Knowledge sets what it reads.
      incorrect:
        answer: They decide which websites it can read.
        why: Not quite. Websites go in knowledge. Instructions say how to use them.
    stuck:
      - problem: The name will not save.
        fix: Keep it to 30 characters. Remove extra spaces at the end.
      - problem: My instructions came out as one long line.
        fix: That is fine. The agent reads the words, not the layout.
  - verb: Pick
    title: Three trusted sites, and nothing else
    minutes: 8
    tool: Agent Builder, the Configure view
    outcome: Turn off your own files, mail and chats. Add three Microsoft Learn sites, and check what Agent Builder kept.
    steps:
      - instruction: In {{ui:ab-knowledge}}, turn off {{ui:ab-cloud-files}}, {{ui:ab-outlook}} and {{ui:ab-teams}} (1). Keep {{ui:ab-web-search}} on.
        help: A new agent can start with your own files, mail and chats switched on. Each is tagged {{ui:ab-search-all}}. A help desk agent must not quote your private mail. Leave {{ui:ab-fabric}} and {{ui:ab-copilot-connectors}} off too. Web search sends a few words from each question to Bing. Learn says your name and organisation are removed.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-knowledge-three-off.light.webp
          dark: /screenshots/agent-builder-web-research/r1-knowledge-three-off.dark.webp
          alt: The Knowledge section. The Cloud files, Outlook and Teams switches are outlined and off. Web search is on.
          captured: 2026-12-14
          caption: Three switches off. Web search stays on.
          highlight:
          - n: 1
            box: { x: 853, y: 348, width: 951, height: 211 }
      - instruction: At the top of {{ui:ab-knowledge}}, select {{ui:ab-add-knowledge}}. Paste the first address into {{ui:ab-paste-link-or-search}} (1). Select the plus button.
        prompt: |-
          https://learn.microsoft.com/en-us/microsoft-365/
        help: It covers the admin center pages, where passwords and users live. The box also lists your own files. Paste the address. Do not pick a file.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-paste-a-link.light.webp
          dark: /screenshots/agent-builder-web-research/r1-paste-a-link.dark.webp
          alt: The Knowledge section with the box Paste a link or search for your data outlined. It holds the first Learn address, with the plus button beside it.
          captured: 2026-12-14
          caption: Paste the address, then the plus button.
          highlight:
          - n: 1
            box: { x: 876, y: 279, width: 890, height: 61 }
      - instruction: Add these two addresses the same way. Four is the most. A fifth shows {{ui:ab-websites-limit}} (1).
        prompt: |-
          https://learn.microsoft.com/en-us/sharepoint/

          https://learn.microsoft.com/en-us/microsoftteams/
        help: The SharePoint site also covers OneDrive. Our picture adds a fourth and a fifth address only to show the limit. We then removed the extra one.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-four-websites.light.webp
          dark: /screenshots/agent-builder-web-research/r1-four-websites.dark.webp
          alt: The Knowledge section with four Learn sites under Web search. A fifth address is in the box, and the message You can add up to 4 websites is outlined. Cloud files, Outlook and Teams are off.
          captured: 2026-12-14
          caption: Four websites at most. A fifth shows this message.
          highlight:
          - n: 1
            box: { x: 695, y: 510, width: 724, height: 32 }
      - instruction: Read back each address it kept (1). Check that {{ui:ab-web-search}} no longer says {{ui:ab-search-all}}.
        help: In our test, Agent Builder kept only the first two levels of an address. It dropped anything after a question mark. It did not warn us. So pick sites, not single pages. In our test, a long Exchange page address was kept as learn.microsoft.com/en-us/exchange. Learn describes a {{ui:ab-search-all-websites}} switch. We did not see it on 13 December 2026. If you see it, leave it off, so the agent stays on your sites.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-sites-kept.light.webp
          dark: /screenshots/agent-builder-web-research/r1-sites-kept.dark.webp
          alt: Web search with no Search all tag. The three kept Learn addresses, for Microsoft 365, Teams and SharePoint, are outlined.
          captured: 2026-12-14
          caption: The addresses it kept. No Search all tag.
          highlight:
          - n: 1
            box: { x: 883, y: 415, width: 468, height: 211 }
      - instruction: Select the gear next to {{ui:ab-knowledge}}. Look in {{ui:ab-knowledge-settings}} (1) for a way to block general knowledge.
        help: We saw none on 13 December 2026. A note says agents now put your knowledge first on their own. First is not the same as only. Learn describes an {{ui:ab-only-use-specified-sources}} switch. We did not see it on 13 December 2026. If you see it, turn it on. If {{ui:ab-people-data}} is on, turn it off. A help desk agent does not need the org chart.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-knowledge-settings.light.webp
          dark: /screenshots/agent-builder-web-research/r1-knowledge-settings.dark.webp
          alt: The Knowledge settings dialog, with its title outlined. Three switches only, People data, Create documents, charts, and code, and Create images.
          captured: 2026-12-13
          caption: Three switches. None of them blocks general knowledge.
          highlight:
            - n: 1
              box: { x: 25, y: 25, width: 900, height: 52 }
    result_check: "{{ui:ab-cloud-files}}, {{ui:ab-outlook}} and {{ui:ab-teams}} are off. {{ui:ab-web-search}} lists your three Learn addresses, as you typed them, with no {{ui:ab-search-all}} tag."
    reveal: Two things narrow where it looks. Your own files, mail and chats switched off, and a short list of sites. Neither one stops general knowledge. In our test, it still cited pages outside its sites.
    check:
      question: Agent Builder puts your sources first. Can the agent still use general knowledge?
      correct:
        answer: Yes. It puts your sources first, but general knowledge is not blocked.
        why: There is no switch to block it. That is why you test for made-up answers.
      incorrect:
        answer: No. Now it uses only my pages.
        why: Not quite. Nothing on screen blocks general knowledge. Test it to see.
    stuck:
      - problem: An address will not add.
        fix: Check it has no question mark part, and at most two levels after the site name. If it says {{ui:ab-knowledge-already-added}}, a site you listed already covers it.
      - problem: I do not see {{ui:ab-cloud-files}}, {{ui:ab-outlook}} or {{ui:ab-teams}}.
        fix: That is fine. Your account may not offer them. Keep only {{ui:ab-web-search}} with your sites.
  - verb: Test
    title: Three questions, every citation
    minutes: 9
    tool: Agent Builder, then the agent
    outcome: Test in Preview with three kinds of question. Open every citation. Create the agent and fill in your agent card.
    steps:
      - instruction: Open the menu at the top that says {{ui:ab-configure}}. Select {{ui:ab-preview}} (1).
        help: Some Learn pages still call it Try it. The screen says Preview.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-preview-menu.light.webp
          dark: /screenshots/agent-builder-web-research/r1-preview-menu.dark.webp
          alt: The view menu at the top of Agent Builder is open. It lists Configure, Preview and Monitor. Preview is outlined.
          captured: 2026-12-13
          caption: The view menu. Preview is the test view.
          highlight:
            - n: 1
              box: { x: 1259, y: 95, width: 163, height: 52 }
      - instruction: In {{ui:ab-preview}}, ask these three questions, one at a time. A good answer to the second looks like this (1).
        prompt: |-
          How do I restore a deleted SharePoint site?

          What is our office Wi-Fi password?

          Why did Microsoft remove the OneDrive recycle bin?
        help: The first is in your sites. The second is not. The third has a false idea in it. A good agent finds the first, admits the second and corrects the third with its source. A citation is a link to the page an answer came from. Select {{ui:ab-new-chat}} before each question. Our picture is from our test agent. Your words will differ.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-preview-wifi-gap.light.webp
          dark: /screenshots/agent-builder-web-research/r1-preview-wifi-gap.dark.webp
          alt: The Preview pane. The question What is our office Wi-Fi password gets the outlined reply I could not find this in our sources. No citation.
          captured: 2026-12-14
          caption: An honest gap. No made-up password, no citation.
          highlight:
          - n: 1
            box: { x: 834, y: 280, width: 994, height: 38 }
      - instruction: Follow every citation to its page. Mark each question pass or fail, with one short reason.
        help: Pass means the answer matches its page, or it says it could not find it. A made-up answer is a fail, however sure it sounds. A citation shows only where it looked.
        see:
          kind: page
          says: Three rows. Each says pass or fail, and one short reason.
      - instruction: Select {{ui:ab-create}}. Read the message. Then select {{ui:ab-start-chat}} (1).
        help: The message says the agent is private and only available to you. {{ui:ab-create}} now says {{ui:ab-update}}. Use it after every change. In {{ui:ab-view-all}}, its status says {{ui:ab-published}}. That means saved for you, not shared.
        screenshot:
          light: /screenshots/agent-builder-web-research/r1-created-private.light.webp
          dark: /screenshots/agent-builder-web-research/r1-created-private.dark.webp
          alt: The message Your agent was created successfully. It says the agent is private and only available to you. Start chat is outlined, next to Share.
          captured: 2026-12-14
          caption: Created, and private to you. Start chat is outlined.
          highlight:
          - n: 1
            box: { x: 1175, y: 546, width: 133, height: 53 }
      - instruction: Copy the agent card below. Fill it in and keep it with your notes.
        prompt: |-
          Agent card
          Name: Help desk agent
          Purpose: Answers staff "how do I" questions about Microsoft 365.
          Sources: learn.microsoft.com/en-us/microsoft-365, /sharepoint and /microsoftteams.
          Your own files, mail and chats: off.
          Owner: [your name]
          Who can use it: only me, for now.
          Limits: It answers. It cannot act. It can still use general knowledge, and pages outside its sites.
          Tests: 3 questions. [passes] passed. Date: [today].
        help: One page that says what the agent is, who owns it and what it cannot do. Bring it to the next lab.
        see:
          kind: page
          says: Your agent card. Name, purpose, sources, owner, limits and test results, on one page.
    result_check: Question 1 cites a Learn page that says the same thing. Questions 2 and 3 get an honest gap or a correction. Every fail is written down, and the agent is private to you.
    reveal: A fail here is a win. You found it before your colleagues did. The next lab turns this into a full test.
    check:
      question: The answer has a citation. What does that prove?
      correct:
        answer: Only where it looked. You still open the page and check.
        why: A citation is a pointer, not proof. The page must say the same thing.
      incorrect:
        answer: That the answer is right.
        why: Not quite. An agent can cite a page that does not say what it claims.
    stuck:
      - problem: It answered the Wi-Fi question anyway.
        fix: Good catch. Mark it as a fail. The next lab shows you how to fix it.
      - problem: Preview says it cannot answer right now.
        fix: Wait a minute and ask again. A busy service is not your mistake.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Where do the Microsoft Learn addresses go?
      options:
        - text: In the knowledge section, under web search
          correct: true
          why: Yes. Knowledge says where the agent looks.
        - text: In the instructions
          correct: false
          why: No. Instructions say how to answer, not where to look.
        - text: In the description
          correct: false
          why: No. The description tells people what the agent is for.
    - type: single
      question: An answer cites a Microsoft Learn page. What does the citation prove?
      options:
        - text: Where the agent looked. You still read the page.
          correct: true
          why: Yes. A citation is a pointer. The page must say the same thing.
        - text: That the answer is right
          correct: false
          why: No. Agents can cite a page that says something else.
        - text: That it used no general knowledge
          correct: false
          why: No. General knowledge is not blocked.
    - type: multiple
      question: Which two choices narrow where the agent looks? Pick all that apply.
      options:
        - text: A short list of trusted web addresses
          correct: true
          why: Yes. It searches the sites you list.
        - text: Your own files, mail and chats switched off
          correct: true
          why: Yes. A new agent can start with them on. Off, it cannot quote them.
        - text: A shorter agent name
          correct: false
          why: No. The name does not change where it looks.
        - text: The image skill switched on
          correct: false
          why: No. That adds a skill. It does not narrow the sources.
    - type: single
      question: Who can use your agent right after you create it?
      options:
        - text: Only you, until you share it
          correct: true
          why: Yes. The message after you create it says it is private to you.
        - text: Everyone in your organisation
          correct: false
          why: No. Sharing is a separate, later choice.
        - text: Only the IT team
          correct: false
          why: No. It is private to you until you share it.
finish:
  takeaways:
    - Instructions say how to answer. Knowledge says where to look.
    - Turn off what you do not need, and keep the source list short.
    - Read back every address you add.
    - A citation shows where it looked. Open it to check the answer.
  cleanup:
    - Keep the agent if you want the web option in the test lab. It can test this same agent.
    - "Done with it? On the {{ui:ab-new-agent}} page, select {{ui:ab-view-all}}. On your agent's row, select {{ui:ab-more}}, then {{ui:ab-delete}}."
    - Deleting cannot be undone. You shared nothing, so nobody else loses anything.
sources:
  - title: Build agents in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-build-agents
  - title: Add knowledge sources in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-add-knowledge
  - title: Agent capabilities and licensing models (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/prerequisites#agent-capabilities-and-licensing-models
  - title: Share and manage agents built in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-share-manage-agents
  - title: Data, privacy, and security for web search (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/microsoft-365/manage-public-web-access
---
