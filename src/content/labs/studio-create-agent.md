---
slug: studio-create-agent
title: Choose a harness and create the agent in your solution
level: 200
duration: 25
persona: A maker building the Request Desk Helper in Copilot Studio
products:
  - Copilot Studio
setup:
  floor:
    summary: You make one blank agent inside your own solution. Making it uses no credits.
    needs:
      - The environment from your build card. Not Default.
      - The solution Request Desk Helper, under the publisher Request Desk Team.
  own_account:
    - Seen on 2026-12-14. There is no New experience switch. The route is More options, then Open classic experience, then Skip feedback.
    - Learn lists three harnesses. The New agent menu offered Agent, Customer conversation agent, and Agent with a Standard tag.
credits_estimate:
  floor: None. Making an agent uses no credits.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio (web), standard harness, from Microsoft Learn only
  tenant: Not walked in a tenant yet
  locale: en-US
ui_labels:
  - copilot-studio
  - agent-settings-optional
  - more-options
  - new-agent-menu
  - open-classic-experience
  - skip-feedback
  - cs-schema-name
status: preview
successor: null
first_win_minutes: 5
prev: foundations-solution
next: studio-knowledge-instructions
promise: Create Request Desk Helper in your solution. Prove it belongs there by finding its rqd_ name.
scenario: The desk already has a publisher and a solution. Check both before you give the new agent a name.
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
why: Two helpers can look alike in a list. The name inside the solution tells the next builder which one to edit.
model:
  plain: A harness is the engine inside the agent. You pick one engine and keep it for the whole build.
  architect: >-
    An agent plans, acts with a tool, looks at the result and plans again. The harness is what runs that loop. Learn lists three harnesses. Microsoft Copilot, standard and Customer Conversation. The standard harness suits short, bounded work with close control. Its test chat is not billed. The Microsoft Copilot harness suits long work across many systems, and its tests use credits. Set the solution and schema name before you create. After that, they are fixed.

    Learn's upgrade from standard is a preview copy with parts left out, not a switch.
  diagram:
    src: /diagrams/task-path-agent-box.svg
    alt: The solution box holds the agent. A label on the agent reads rqd_ and a lock shows that the schema name is fixed after it is made.
    text: The Request Desk Helper solution is a box. The agent goes inside it when you make it. Its schema name starts with rqd_ and is locked from that moment.
traps:
  - trap: Making the agent before you pick the solution.
    type: skip
    breaks: The Solution box starts at Default Solution, with the new_ prefix. It does so even when your solution is preferred. The schema name stays like that for good.
    fix: Open {{ui:agent-settings-optional}} and always pick your solution there. Read the schema name before you make the agent.
  - trap: Swapping harnesses halfway through the path.
    type: mistake
    breaks: Steps, labels and costs stop matching. Learn's upgrade makes a copy with some parts left out.
    fix: Keep one harness for the whole path. Try the other one later, as a new agent.
  - trap: Picking the bigger harness for a small job.
    type: mistake
    breaks: It can overwork the job and cost more credits for the same answer.
    fix: Pick the smaller harness that does the job well.
keep: The agent's schema name on your build card. Find that same agent when you add the catalogue.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Choose
    title: The harness
    minutes: 5
    tool: This page
    outcome: Write which harness this path uses, and one reason in your own words.
    steps:
      - instruction: Open How to choose a harness, near the top of this page. Read it.
        see:
          kind: page
          says: The card names two harnesses and the job each one fits.
      - instruction: "Match the harness to the job: check a catalogue, then call one workflow."
        see:
          kind: page
          says: The job is short and bounded. It follows the desk's rules every time.
      - instruction: Write standard harness on your build card. Add one reason.
        see:
          kind: page
          says: A good reason names the job, not the brand. For example, short and bounded, with close control.
    result_check: Your card says standard harness, with one reason in your own words.
    reveal: The whole path uses the standard harness. It travels in a solution, and its test chat is not billed. We never swap engines halfway.
    check:
      question: Halfway through the path you want the other harness. What do you do?
      correct:
        answer: Finish on the standard harness. Try the other one later, as a new agent.
        why: Learn's upgrade is a preview copy with parts left out. Swapping mid-way breaks the steps.
      incorrect:
        answer: Switch the harness in the settings and carry on.
        why: Not so. There is no simple switch. You would get a copy, not the same agent.
    stuck:
      - problem: My organisation says to use the other harness.
        fix: Follow your organisation. Use this path to learn the setup, and read its steps as a guide.
  - verb: Create
    title: The agent in your solution
    minutes: 12
    tool: Copilot Studio
    outcome: Make a blank agent called Request Desk Helper, with your solution picked before it is made.
    steps:
      - instruction: Open {{ui:copilot-studio}} in your build room. Select {{ui:more-options}}. Then pick {{ui:open-classic-experience}} (1).
        help: More options is the three dots at the bottom left. A short form may ask for feedback. If you see it, choose {{ui:skip-feedback}}. Then the home page for standard agents opens.
        screenshot:
          light: /screenshots/studio-create-agent/t1-open-classic-experience.light.webp
          dark: /screenshots/studio-create-agent/t1-open-classic-experience.dark.webp
          alt: Copilot Studio home with the More options menu open. Open classic experience, under Explore, is outlined.
          captured: 2026-12-14
          caption: Open classic experience, in the More options menu.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 39
                  y: 675
                  width: 367
                  height: 53
      - instruction: In the side bar, go to the agents page. Open {{ui:new-agent-menu}}. Pick Agent with the Standard tag (1).
        harness_note:
          text: Fixed answers come from workflows, not topics. Reasoning models and some newer agent features are only on this harness. It bills by use. The standard harness keeps the older Copilot Studio licence model.
          source: https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness
          learn_date: 2026-11-24
        screenshot:
          light: /screenshots/studio-create-agent/t1-new-agent-standard.light.webp
          dark: /screenshots/studio-create-agent/t1-new-agent-standard.dark.webp
          alt: The Agents page with the New agent menu open. The third choice, Agent with a Standard tag, is outlined.
          captured: 2026-12-14
          caption: "Agent, Standard: the rule-based kind, in the New agent menu."
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1294
                  y: 620
                  width: 562
                  height: 118
      - instruction: Type Request Desk Helper as the name. Then select {{ui:agent-settings-optional}} (1).
        help: Do not make the agent yet. The next step is the one that matters.
        screenshot:
          light: /screenshots/studio-create-agent/t1-name-and-settings.light.webp
          dark: /screenshots/studio-create-agent/t1-name-and-settings.dark.webp
          alt: The Name your agent dialog with Request Desk Helper typed. Agent settings (Optional) is outlined.
          captured: 2026-12-14
          caption: The name first, then Agent settings.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 642
                  y: 557
                  width: 207
                  height: 38
      - instruction: Open the solution box. It starts at Default Solution. Then pick Request Desk Helper (1). Check that {{ui:cs-schema-name}} starts with rqd_ (2).
        help: Seen on 2026-12-14. The box said Default Solution and new_, even with our solution preferred. The solution sets the first part of the schema name. Our ending, Helper2, may differ from yours.
        screenshot:
          light: /screenshots/studio-create-agent/t1-solution-and-schema.light.webp
          dark: /screenshots/studio-create-agent/t1-solution-and-schema.dark.webp
          alt: The open agent settings. 1, Solution, Request Desk Helper. 2, Schema name, rqd_ then RequestDeskHelper2.
          captured: 2026-12-14
          caption: Your solution, and a schema name that starts rqd_.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 608
                  y: 595
                  width: 699
                  height: 50
              - n: 2
                box:
                  x: 607
                  y: 681
                  width: 701
                  height: 53
      - instruction: Now make the agent with the form's create button. Wait for the green message (1) and its overview page.
        help: The solution and schema name are fixed from this moment. If either looks wrong, stop here and read the stuck box.
        screenshot:
          light: /screenshots/studio-create-agent/t1-agent-overview.light.webp
          dark: /screenshots/studio-create-agent/t1-agent-overview.dark.webp
          alt: "The new agent's Overview page. The green message \"Your agent has been provisioned.\" is outlined. Details, the model and an empty Instructions box show below."
          captured: 2026-12-14
          caption: The new agent's overview page.
          highlight:
            - n: 1
              box: { x: 86, y: 62, width: 1827, height: 52 }
    result_check: An agent called Request Desk Helper exists. You picked its solution before you made it.
    reveal: You chose the box before the agent existed. That is the whole trick. Nothing needs moving later.
    check:
      question: When do you pick the agent's solution?
      correct:
        answer: In the agent settings, before you make the agent.
        why: The solution sets the prefix on the schema name. After you make it, the name is fixed.
      incorrect:
        answer: After it works, by adding it to the solution.
        why: Whoops. Adding it later keeps the old prefix on its schema name.
    stuck:
      - problem: I cannot find {{ui:open-classic-experience}}.
        fix: Look under {{ui:more-options}}, the dots at the foot of the left rail. Still stuck? Use Report a problem on this page.
      - problem: My solution is not in the list.
        fix: Check you are in the right environment. Then check the solution step saved it.
      - problem: The schema name does not start with rqd_.
        fix: Do not make the agent. Pick the solution again. If it still looks wrong, ask the desk lead or your trainer.
  - verb: Prove
    title: Which solution holds the agent
    minutes: 8
    tool: Copilot Studio
    outcome: Find the agent inside your solution, and write down its schema name.
    steps:
      - instruction: Open Power Apps in the same environment. Select Solutions. Open Request Desk Helper (1).
        help: Go to make.powerapps.com. Check the environment name at the top of the page.
        screenshot:
          light: /screenshots/studio-create-agent/t1-solutions-page.light.webp
          dark: /screenshots/studio-create-agent/t1-solutions-page.dark.webp
          alt: The Power Apps solutions list. The Request Desk Helper row, tagged Preferred, is outlined.
          captured: 2026-12-14
          caption: Your solution, Request Desk Helper.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 319
                  y: 557
                  width: 1562
                  height: 69
      - instruction: Find the agent in the list (1). Its name column shows the display name. Only the schema name starts with rqd_.
        help: Two rows share the name. Pick the row with type Agent. You will also find it in the Default Solution. That is normal. This list is the one that travels.
        screenshot:
          light: /screenshots/studio-create-agent/t1-agent-in-solution.light.webp
          dark: /screenshots/studio-create-agent/t1-agent-in-solution.dark.webp
          alt: Request Desk Helper, All objects. The Request Desk Helper row, type Agent, is outlined.
          captured: 2026-12-14
          caption: The agent inside your solution, with type Agent.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 394
                  y: 751
                  width: 1481
                  height: 68
      - instruction: Go back to Copilot Studio. Open the agent's settings. Copy {{ui:cs-schema-name}} (1) to your card.
        help: Settings, then Advanced, then Metadata, as Learn says. Seen on 2026-12-14. Copy the schema name, not the IDs above it. Check it starts with rqd_. Your ending may differ from ours.
        screenshot:
          light: /screenshots/studio-create-agent/t1-schema-name.light.webp
          dark: /screenshots/studio-create-agent/t1-schema-name.dark.webp
          alt: Agent settings, Advanced, Metadata. Schema name rqd_RequestDeskHelperLab is outlined. The IDs above it are blacked out.
          captured: 2026-12-14
          caption: Schema name, read only. Copy it to your card.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 451
                  y: 530
                  width: 250
                  height: 94
    result_check: Your card has the agent's schema name. It starts with rqd_. The agent is listed in Request Desk Helper.
    reveal: The schema name is the agent's key in every environment it reaches. It was fixed the moment you made it.
    check:
      question: The schema name starts with cr8a3_. What happened?
      correct:
        answer: It went to a solution under the default publisher. Make it again, the right way.
        why: A random prefix means the default publisher. It never changes on this agent.
      incorrect:
        answer: Nothing. Rename it in the settings.
        why: Not possible. Only the display name can change.
    stuck:
      - problem: The agent is not in my solution.
        fix: Delete the agent. Make it again, and pick the solution in {{ui:agent-settings-optional}} first.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: The desk's job is short and bounded, with fixed rules. Which harness fits best?
      options:
        - text: The standard harness
          correct: true
          why: It suits short, bounded work with close control.
        - text: The Microsoft Copilot harness
          correct: false
          why: It suits long work across many systems. Here it can cost more for the same answer.
        - text: Either. They are the same thing.
          correct: false
          why: No. They run the agent differently, and they bill differently.
    - type: multiple
      question: What is fixed once the agent is made? Pick all that apply.
      options:
        - text: Its schema name
          correct: true
          why: It is the agent's key. It never changes.
        - text: The prefix on that schema name
          correct: true
          why: It came from the solution you picked.
        - text: Its display name
          correct: false
          why: You can rename it any time.
    - type: single
      question: Where do you check that the agent is in your solution?
      options:
        - text: Inside the Request Desk Helper solution
          correct: true
          why: That is the box that travels to test.
        - text: In the Default Solution
          correct: false
          why: Everything shows there. It proves nothing about your box.
finish:
  takeaways:
    - Pick one harness on purpose, and keep it for the whole path.
    - Pick the solution before you make the agent.
    - Prove it with the schema name, inside your own solution.
  cleanup:
    - Keep the agent. The next step gives it knowledge.
    - Made an agent outside your solution by mistake? Delete it from the Agents page.
sources:
  - title: Create and delete agents, standard harness (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-first-bot
  - title: Harness overview (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/harnesses-overview
  - title: Compare Copilot Studio agent harnesses (Microsoft Learn, page dated 2026-11-24)
    url: https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness
  - title: Upgrade from the standard harness, preview (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/upgrade-to-microsoft-copilot-from-standard-harness
  - title: Copilot Studio solutions overview (Microsoft Learn, page dated 2026-11-16)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-solutions-overview
---
