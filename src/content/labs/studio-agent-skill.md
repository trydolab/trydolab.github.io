---
slug: studio-agent-skill
title: Give your agent a skill
level: 200
duration: 25
persona: A maker building the Request Desk Helper in Copilot Studio
products:
  - Copilot Studio
setup:
  floor:
    summary: You make a small second agent on the Microsoft Copilot harness. You give it one skill from the pack, and prove the skill runs.
    needs:
      - Your solution set as preferred, from the solution step.
      - The skill file skills/request-check.md, from the Request Desk pack.
      - Copilot Credits in your build environment. Ask IT if you are not sure.
  own_account:
    - Learn says skills work on the Microsoft Copilot and Customer Conversation harnesses. On the standard harness, skills are not a focus.
    - Learn says a skill file is Markdown, with a name and a description at the top. A zip must hold a SKILL.md file.
    - Learn says building and testing on this harness might use Copilot Credits. Our test session used about 50, with 49.63 billed, measured in our demo tenant, 14 Dec 2026.
    - Learn says the solution is set in Agent details before the first save. After that it is fixed.
    - The skill did not travel in our solution export on 2026-12-14. Keep the skill file in source control, next to the solution.
  cost:
    could_cost:
      - Each test message on this harness can use Copilot Credits, per Learn.
      - This step needs two test messages. Our test session used about 50 credits, 49.63 billed, measured in our demo tenant, 14 Dec 2026.
    limit:
      - Ask your admin to set an agent limit. Learn says an agent must use some credits first.
      - Upload the file. Do not ask Copilot to write the skill for you.
credits_estimate:
  floor: About 50 Copilot Credits for the test session, 49.63 billed, measured in our demo tenant, 14 Dec 2026.
last_verified: 2026-12-14
verified_on:
  surface: Copilot Studio (web), Microsoft Copilot harness
  tenant: Each step's picture comes from capture pass wave 12 on 14 December 2026, in a demo environment. The skill agent stayed a draft. It was not published.
  locale: en-US
ui_labels:
  - home-agent-card
  - cs-agent-more-options
  - cs-agent-menu-settings
  - cs-agent-settings
  - cs-agent-details
  - cs-agent-hooks
  - instructions
  - cs-skills
  - cs-upload-a-skill
  - preview-tab
  - cs-debug-mode
  - cs-used-skill
status: preview
successor: null
first_win_minutes: 5
prev: foundations-data-policies
next: studio-connect-more
promise: Check a request for two screens. You get a card for 320, and the trace shows the skill ran.
scenario: The desk wants the same checks on every order, not on every hello. Try the skill on a second agent. Keep the standard helper as it is.
preview: true
journeys:
  - task-agent
stage: task
harness: microsoft-copilot
access: Copilot Studio, with credits in your build environment
licence_name: Copilot Studio with a work account. The environment needs Copilot Credits.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: needed
why: A neat card is not proof that a skill ran. Check the trace on a request, then compare it with a greeting.
model:
  plain: A skill is a recipe card in a drawer. The agent takes the card out only when a request matches its title line.
  architect: >-
    Learn defines a skill as a name, a description and Markdown instructions. The agent reads only the descriptions until a request matches one. Then it loads that skill's instructions. A skill adds instructions, not connections. Tools are what reach other services.

    Skills live on the Microsoft Copilot harness and the Customer Conversation harness. Learn's harness table says skills are not a focus on the standard harness. Its nearest parts are topics, prompts and child agents. Learn also says standard and Microsoft Copilot harness agents cannot call each other today. So this skill agent stands on its own, beside the Request Desk Helper. An upgrade would copy the helper to the new harness, not link the two. It would leave the knowledge and child agents behind, and it uses credits. On this harness you upload a skill file, write one from blank, or ask Copilot. Testing here may use credits, while standard test chat does not. Cowork uses the same file idea for one person's own work, saved in OneDrive. A Cowork skill suits a job that is yours alone. A Copilot Studio skill suits a job everyone using the agent needs, governed with the agent.

    The skill does not travel in the solution. On 2026-12-14 we exported the solution as unmanaged. It held the agent and its instructions. It held no skill object, and no file held the skill's text. So keep the skill file in source control, next to the solution. Upload it again in each environment after import, then prove it runs.
traps:
  - trap: Looking for skills on the standard-harness helper.
    type: mistake
    breaks: You lose time hunting for a place that is not there. You may start an upgrade you did not plan.
    fix: Use a Microsoft Copilot harness agent for skills. Leave the Request Desk Helper as it is.
  - trap: Saving before you set the solution.
    type: mistake
    breaks: The agent lands in the wrong solution. Learn says you cannot change it after the first save.
    fix: Set the solution in Agent details first. Then save.
  - trap: Expecting the skill to travel with the solution.
    type: mistake
    breaks: Our export on 2026-12-14 held the agent, but no skill. The next environment gets the agent without its skill.
    fix: Keep request-check.md in source control, next to the solution. Upload it again in each environment after import.
  - trap: Writing a vague description.
    type: mistake
    breaks: The agent cannot tell when to use the skill. It never runs, or it runs for everything.
    fix: Say what the skill does and when, in one line. The agent picks a skill by that line.
  - trap: Taking a listed skill as proof it runs.
    type: mistake
    breaks: A skill with a bad top block is skipped. The agent still answers, so it looks fine.
    fix: Check the trace for the Skill step, and the sign-off line in the answer.
  - trap: Uploading a skill you have not read.
    type: mistake
    breaks: A skill is a set of orders for the agent. One bad line can do harm.
    fix: Read every line first. Only add skills from people you trust.
keep: The request-check file and two test results. Keep the file for the next import. The skill did not travel with our solution.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Plan
    title: Why a second agent, and the skill file
    minutes: 5
    tool: This page and the Request Desk pack
    outcome: Know why this step makes a second agent. Know the line that proves the skill ran.
    steps:
      - instruction: Read why this step makes a second, small agent.
        see:
          kind: page
          says: Skills live on the Microsoft Copilot harness. Your Request Desk Helper runs on the standard harness. It stays as it is.
      - instruction: Open skills/request-check.md from the pack. Find the name and the description at the top.
        help: The two lines between the dashes are all the agent reads at first. The description says when to use the skill.
        see:
          kind: file
          file: skills/request-check.md
          says: The name is request-check. The description says to use it to check, price or order an item.
          lines: 4
          start: 1
      - instruction: Copy the last line of the reply card into your notes. Look for this sign-off in the test.
        see:
          kind: file
          file: skills/request-check.md
          says: The card ends with the line Checked by the request-check skill.
          lines: 10
          start: 18
      - instruction: Read when a Cowork skill is the better place. Then come back.
        link:
          href: /labs/level-100-learn-create-use-skills/
          text: The Cowork skills step
        see:
          kind: page
          says: A Cowork skill is for your own work, saved in your OneDrive. A Copilot Studio skill is for everyone who uses one agent.
    result_check: You can say why there is a second agent. You know the sign-off line that proves the skill ran.
    reveal: The same kind of file works in two places. Where it lives decides who it helps.
    check:
      question: Your Request Desk Helper runs on the standard harness. Can it take this skill?
      correct:
        answer: No. Learn lists skills on the Microsoft Copilot harness, not the standard one.
        why: That is why this step makes a small second agent.
      incorrect:
        answer: Yes. Every Copilot Studio agent takes skills.
        why: Not today. Learn's harness table says skills are not a focus on the standard harness.
    stuck:
      - problem: I cannot find the skill file.
        fix: It is in the Request Desk pack, in the skills folder. The file is request-check.md.
  - verb: Build
    title: A small agent with one skill
    minutes: 12
    tool: Copilot Studio, Microsoft Copilot harness
    outcome: Make the agent in your solution, and upload the skill.
    steps:
      - instruction: On the Copilot Studio home page, select the {{ui:home-agent-card}} card (1). Name it Request Desk Skill Helper.
        help: Check you are in your build environment, not Default. The environment name is at the top of the page.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-agent-card.light.webp
          dark: /screenshots/studio-agent-skill/t5-agent-card.dark.webp
          alt: "Copilot Studio home. The {{ui:home-agent-card}} card, \"Create an agent to take actions and answer questions\", is outlined. The greeting name is blacked out."
          captured: 2026-12-14
          caption: The Agent card, on the home page.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 521
                  y: 380
                  width: 307
                  height: 321
      - instruction: Open {{ui:cs-agent-more-options}}, the three dots, then {{ui:cs-agent-menu-settings}}. In {{ui:cs-agent-details}}, set the solution to Request Desk Helper (1). Do it before you save.
        help: The dialog is called {{ui:cs-agent-settings}}. Then select Done. Learn says the solution and schema name are fixed after the first save. The same menu holds {{ui:cs-agent-hooks}} on this harness.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-agent-details-solution.light.webp
          dark: /screenshots/studio-agent-skill/t5-agent-details-solution.dark.webp
          alt: The {{ui:cs-agent-settings}} dialog on {{ui:cs-agent-details}}. Solution is set to Request Desk Helper and outlined. The schema name reads rqd_requestdeskskillhelper.
          captured: 2026-12-14
          caption: Agent details. Pick your solution before the first save.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1110
                  y: 656
                  width: 311
                  height: 50
      - instruction: On the Build tab, write the instruction below in {{ui:instructions}} (1). Remove Work IQ and web search. Then save.
        prompt: You help staff check equipment requests for the Request Desk. Use the request-check skill to check, price or order an item. Never log or order anything.
        help: New agents here get Work IQ by default. It can read your work data, and write. In the right panel, select the cross beside Work IQ. Do the same for Search all websites, under Knowledge.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-instructions.light.webp
          dark: /screenshots/studio-agent-skill/t5-instructions.dark.webp
          alt: The Build tab of Request Desk Skill Helper. The {{ui:instructions}} box, holding the one-line instruction, is outlined.
          captured: 2026-12-14
          caption: The instructions, on the Build tab.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 94
                  y: 284
                  width: 1277
                  height: 152
      - instruction: In the components panel on the right, find {{ui:cs-skills}}. Select the plus beside it, then {{ui:cs-upload-a-skill}} (1). Drop in request-check.md.
        help: The plus has no words beside it. The upload box asks for a SKILL.md file, or a zip with one inside. It still took request-check.md on 2026-12-14. It named the skill from the file's top block.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-upload-a-skill.light.webp
          dark: /screenshots/studio-agent-skill/t5-upload-a-skill.dark.webp
          alt: "The {{ui:cs-skills}} plus menu open: {{ui:cs-upload-a-skill}}, Generate with AI (preview), Create from blank, Browse skills (preview). {{ui:cs-upload-a-skill}} is outlined."
          captured: 2026-12-14
          caption: "{{ui:cs-upload-a-skill}}, under the plus beside {{ui:cs-skills}}."
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1623
                  y: 316
                  width: 267
                  height: 53
      - instruction: Check request-check is listed under {{ui:cs-skills}} (1).
        help: The agent saves by itself when the skill uploads. Missing? Learn says a skill with a bad top block is skipped. Check the name and description lines.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-skill-listed.light.webp
          dark: /screenshots/studio-agent-skill/t5-skill-listed.dark.webp
          alt: The right panel of the Build tab. Under {{ui:cs-skills}}, the request-check chip is outlined.
          captured: 2026-12-14
          caption: The skill, listed in the components panel.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1415
                  y: 320
                  width: 167
                  height: 53
    result_check: The agent is in your solution. The request-check skill is listed in its components panel.
    reveal: The skill adds a job, not a connection. Removing Work IQ keeps the agent away from your work data.
    check:
      question: When must you set the agent's solution?
      correct:
        answer: Before the first save, in Agent details.
        why: Learn says the solution and schema name are fixed after that.
      incorrect:
        answer: Any time, from the solutions page.
        why: Not for the agent's own setting. After the first save it is read-only.
    stuck:
      - problem: The home page shows no Agent card.
        fix: Ask IT if this harness is open in your environment. Learn says Dataverse for Teams environments cannot build it.
      - problem: The upload is refused.
        fix: Save the file as UTF-8. Check the top block has a name and a description between two lines of dashes.
  - verb: Prove
    title: The skill runs, and only when it should
    minutes: 8
    tool: Copilot Studio Preview tab and solution
    outcome: See one request come back as the skill's card. See a hello that does not use it. Find the agent in your solution.
    steps:
      - instruction: Open the {{ui:preview-tab}} tab. Check {{ui:cs-debug-mode}} is on (1).
        help: It is on by default, so the trace shows beside the chat. The credit meter sits on the same bar. For our two test messages it showed about 45, as an estimate. The usage report billed 49.63 for the test session, measured in our demo tenant, 14 Dec 2026.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-debug-mode.light.webp
          dark: /screenshots/studio-agent-skill/t5-debug-mode.dark.webp
          alt: The {{ui:preview-tab}} tab. {{ui:cs-debug-mode}}, switched on, is outlined. The usage meter reads 0 credits.
          captured: 2026-12-14
          caption: Debug mode on, so the trace shows.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1400
                  y: 101
                  width: 221
                  height: 73
      - instruction: Ask for two 24-inch screens. Check the total and the sign-off on the reply card (1).
        prompt: Please check a request for two 24-inch screens.
        help: A good result shows MON-24, a quantity of 2 and a total of 320. It ends with Checked by the request-check skill. Ours matched on 2026-12-14.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-reply-card.light.webp
          dark: /screenshots/studio-agent-skill/t5-reply-card.dark.webp
          alt: "The reply to \"two 24-inch screens\": MON-24, quantity 2, total 320. The last line, Checked by the request-check skill., is outlined."
          captured: 2026-12-14
          caption: The skill's card, ending with the sign-off line.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 491
                  y: 764
                  width: 994
                  height: 62
      - instruction: Above the answer, find the {{ui:cs-used-skill}} line for request-check (1). Open it, and read what went in.
        help: Learn calls this the Skill step. It shows the skill's description, the input and how long it took. That proves the skill ran for this request.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-trace-skill.light.webp
          dark: /screenshots/studio-agent-skill/t5-trace-skill.dark.webp
          alt: "{{ui:cs-used-skill}}: request-check, opened. It shows the skill's description, Input \"skill: request-check\" and Latency 19ms. Outlined."
          captured: 2026-12-14
          caption: The Skill step, in the activity trace.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 501
                  y: 473
                  width: 963
                  height: 309
      - instruction: Say hello and ask what the agent can do. Check for no request card (1) and no use of the skill.
        prompt: Hello. What can you help me with?
        help: A good result is a short answer, with no card and no sign-off line. There is no {{ui:cs-used-skill}} line either. The skill ran for the screens, not for the hello. That is the proof it is scoped.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-hello-no-card.light.webp
          dark: /screenshots/studio-agent-skill/t5-hello-no-card.dark.webp
          alt: The answer to "Hello. What can you help me with?". A short list of what the agent does, with no card and no sign-off line. Outlined.
          captured: 2026-12-14
          caption: A hello. No card, so no skill.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 489
                  y: 393
                  width: 998
                  height: 365
      - instruction: In Power Apps, open your solution. Find Request Desk Skill Helper in the list (1).
        help: Select Solutions, then Request Desk Helper. Our picture shows the same list inside Copilot Studio. Missing? Add it with the add existing button. The list shows the agent, but no skill. So keep its file in source control.
        screenshot:
          light: /screenshots/studio-agent-skill/t5-agent-in-solution.light.webp
          dark: /screenshots/studio-agent-skill/t5-agent-in-solution.dark.webp
          alt: "The Request Desk Helper solution's object list. The Request Desk Skill Helper agent row is outlined. Owner cells are blacked out."
          captured: 2026-12-14
          caption: The skill agent, inside your solution.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 391
                  y: 611
                  width: 1486
                  height: 73
    result_check: Two screens came back as a card with a total of 320 and the sign-off line. The trace showed the skill. The hello did not use it. The agent is in your solution.
    reveal: The skill ran when it matched, and stayed put when it did not. That is what a good description does.
    check:
      question: The skill is listed in the panel. Is that proof it ran?
      correct:
        answer: No. The Skill step in the trace and the sign-off line are the proof.
        why: Learn says a skill with a bad top block is skipped, and the agent still answers.
      incorrect:
        answer: Yes. Listed means it ran.
        why: Listed means it loaded. Only the trace shows it ran for this request.
    stuck:
      - problem: The answer has no card and no sign-off line.
        fix: Read the skill's description. Ask with the words it uses, such as check a request. Then check the instructions name the skill.
      - problem: The card shows a different price.
        fix: The skill must use its own list. Check the Never lines in the file. Upload it again with replace.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: What can you upload as a skill, per Learn? Pick all that apply.
      options:
        - text: A Markdown file with a name and a description at the top
          correct: true
          why: That is the simplest skill file.
        - text: A zip with a SKILL.md file inside
          correct: true
          why: A zip can also carry scripts, templates and reference files.
        - text: A connection to another service
          correct: false
          why: That is a tool. A skill holds instructions.
        - text: Your Copilot Studio licence
          correct: false
          why: A licence is never part of a skill.
    - type: single
      question: Why does this step build on the Microsoft Copilot harness?
      options:
        - text: Skills live there. On the standard harness they are not a focus.
          correct: true
          why: Learn's harness table says skills are not a focus on the standard harness.
        - text: The standard harness is retired.
          correct: false
          why: No. Learn says the standard harness stays fully supported.
        - text: Tests there are free.
          correct: false
          why: The other way round. Tests on this harness may use credits.
    - type: single
      question: How do you know the skill ran for a request?
      options:
        - text: The Skill step in the trace, and the sign-off line
          correct: true
          why: Both come from the run itself.
        - text: The answer sounds right
          correct: false
          why: A good answer can come without the skill.
        - text: The skill is listed in the components panel
          correct: false
          why: Listed means loaded. It does not mean it ran.
    - type: single
      question: A job only you do, in your own files. Where should its skill live?
      options:
        - text: In Cowork, saved in your OneDrive
          correct: true
          why: A Cowork skill is for your own work.
        - text: In a Copilot Studio agent
          correct: false
          why: That suits a job everyone using the agent needs.
        - text: In the Request Desk Helper's instructions
          correct: false
          why: Long instructions get ignored. A skill keeps a job in one place.
finish:
  takeaways:
    - A skill is a name, a description and instructions.
    - Skills live on the Microsoft Copilot harness, not the standard one.
    - Prove a skill ran with the trace, not just the answer.
    - The skill does not travel in the solution. Keep the file, and upload it after each import.
  cleanup:
    - Keep the skill agent if you want to try more skills. It does not change the Request Desk Helper.
    - Do not publish it. The preview is enough for this step.
    - To remove it, delete the agent, then check your solution no longer lists it.
sources:
  - title: Skills overview for agents (Microsoft Learn, page dated 2026-11-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/skills-overview
  - title: Add and manage an uploaded skill (Microsoft Learn, page dated 2026-11-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/skills-add-existing
  - title: Create a skill for an agent (Microsoft Learn, page dated 2026-11-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/skills-create
  - title: Harnesses in Copilot Studio, skills and memory by harness (Microsoft Learn, page dated 2026-11-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/harnesses-overview
  - title: FAQ for the Microsoft Copilot harness, skills, child agents and upgrades (Microsoft Learn, page dated 2026-12-08)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/faqs-copilot-harness
  - title: Settings for Microsoft Copilot harness agents, Agent details (Microsoft Learn, page dated 2026-12-02)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/settings-overview
  - title: Use the activity trace to debug your agent (Microsoft Learn, page dated 2026-06-23)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/authoring-activity-trace
  - title: Work IQ in Copilot Studio, added by default on this harness (Microsoft Learn, preview)
    url: https://learn.microsoft.com/microsoft-copilot-studio/use-work-iq
---

## Cowork skill or Copilot Studio skill?

Both start from the same kind of file: a name, a description, then the steps. Where it lives decides who it helps.

| Question | A Cowork skill | A Copilot Studio skill |
|---|---|---|
| Who uses it? | You, in your own Cowork. | Everyone who uses one agent. |
| Where does it live? | In your OneDrive. | Inside the agent. It does not travel in the solution. |
| What do you need? | A Microsoft 365 Copilot licence, and Cowork turned on. | Copilot Studio, and Copilot Credits in the environment. |
| Who can change it? | You. | The agent's makers. |
| Best for | A job you repeat for yourself. | A job a whole team asks one agent to do. |

Start in Cowork if the job is yours. Move it to an agent when other people need the same answer every time.
Whether one file behaves the same in both places is TO VERIFY. On 2026-12-14 we uploaded different files: a plain request-check.md here, and a zip with a SKILL.md in Cowork.

## Does the skill travel in the solution?

No. Not in our run on 2026-12-14.
We exported the solution as unmanaged. It held the agent and its instructions.
It held no skill. There is no skill object in the solution.
So treat the skill file like the solution itself:

1. Keep request-check.md in source control, next to the solution.
2. Import the solution into the next environment.
3. Upload the skill file to the agent there.
4. Prove it runs, with the trace and the sign-off line.

## Practise it without a tenant

Write a skill in the [Skill Starter](../../skill-starter/). It checks the top block for you, with no account.
