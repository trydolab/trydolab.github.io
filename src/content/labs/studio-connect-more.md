---
slug: studio-connect-more
title: "Connect more: MCP tools, connected agents and the Microsoft Copilot harness"
level: 200
duration: 20
persona: A maker or architect deciding how the Request Desk Helper grows
products:
  - Copilot Studio
setup:
  floor:
    summary: You decide when to use an MCP server, a second agent or the other harness. Reading only. Nothing to build.
    needs:
      - The Request Desk Helper, as you left it after the earlier steps.
      - Ten minutes to read, and one decision to write down.
  ceiling:
    summary: You add one read-only MCP server to the helper, the Microsoft Learn MCP Server. Then you prove the agent calls it.
    needs:
      - The Request Desk Helper in your solution, on the standard harness.
      - A data policy that lets the new connector run. Ask IT if you are not sure.
  own_account:
    - Learn says the Microsoft Learn MCP Server needs no sign-in and costs nothing. It reads public docs only.
    - Learn says data policies that cover connectors also cover MCP servers in Copilot Studio.
    - Learn says test chat on the standard harness is not billed. We have not measured it.
    - Does the MCP wizard make a custom connector? Does it join your solution? Both are TO VERIFY.
    - The exact labels on the way are TO VERIFY.
credits_estimate:
  floor: None in test chat, per Learn. The Learn MCP Server is free, per Learn. Not measured by us yet.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-14
verified_on:
  surface: Copilot Studio (web), standard harness. Read from Learn only. No tenant run yet.
  tenant: Not walked yet. No route proof has added an MCP server.
  locale: en-US
ui_labels:
  - add-a-tool
  - cs-mcp-new-tool
  - cs-mcp-model-context-protocol
  - cs-mcp-server-name
  - cs-mcp-server-description
  - cs-mcp-server-url
  - cs-mcp-create-new-connection
  - cs-add-to-agent
  - cs-mcp-allow-all
  - cs-test-your-agent
  - cs-ask-a-question
status: preview
successor: null
first_win_minutes: 5
prev: studio-agent-skill
next: null
promise: You can say when to add an MCP server, a second agent or the other harness. You know what each one costs in rules, credits and sign-in.
scenario: The desk wants more. Answers from product docs, a second team's agent, a newer engine. You decide what to add, and what to leave for now.
preview: true
placeholder: true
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
  connection_reference: optional
  environment_variable: not-needed
  credits: not-needed
why: Every new connection gives the agent more reach. It also adds a rule to check, a cost to watch and a sign-in to plan. Decide on purpose, before you build.
model:
  plain: A tool is a phone line to one service. An MCP server is a switchboard, with many tools behind one line. A connected agent is a colleague you hand a whole job to.
  architect: >-
    Pick the smallest thing that does the job. One connector action for one known call. A flow for fixed steps under your rules. An MCP server when a trusted service offers many tools and keeps them current. A connected agent when a job needs its own team, settings or release.

    Copilot Studio reaches an MCP server through a Power Platform connector. So a data policy that covers connectors covers the server too, per Learn. The server's tool names and descriptions steer your agent, and its owner can change them. Only add servers you trust. Turn off {{ui:cs-mcp-allow-all}} and keep only the tools you need; new tools then start off. A server signs in with none, an API key or OAuth 2.0. With OAuth, each user signs in as themselves. A child agent lives inside your agent, for one team, with no separate settings or release. A connected agent is a separate, published agent in the same environment, set to allow connections. Learn's rule of thumb: split past 30 to 40 choices, or when picks go wrong. Each hop adds time, testing and governance. You may need to share the connected agent with your users. The standard harness follows your topics and rules, and its test chat is not billed. The Microsoft Copilot harness reasons through longer work, with skills, memory and files. Building and testing there use credits. Admins govern it with roles, data policies, sharing controls and agent spend limits. Standard and Microsoft Copilot harness agents cannot call each other today. We teach the standard harness first because its route passed our dev-to-test proof on 2026-12-13. The modern workflow route did not. Its upgrade report said everything carried over. It had dropped a connection binding, a variable and the reply values, and publishing failed.
traps:
  - trap: Adding an MCP server you do not trust.
    type: mistake
    breaks: The server's tool names and descriptions steer your agent. Its owner can change them at any time.
    fix: Use servers your IT trusts. Read every tool it offers. Turn off what you do not need.
  - trap: Leaving every tool switched on.
    type: skip
    breaks: New tools the server's owner adds switch on in your agent by themselves.
    fix: Turn off the allow-all switch. Learn says new tools then start off.
  - trap: Splitting into many agents too early.
    type: mistake
    breaks: Each extra agent adds a hop, more tests and more to govern. Answers get slower.
    fix: Start with one agent. Split when tests show wrong picks, or teams need separate releases.
  - trap: Mixing harnesses in one design.
    type: mistake
    breaks: Learn says standard and Microsoft Copilot harness agents cannot call each other today.
    fix: Keep one harness per design. An upgrade makes a copy, not a link.
  - trap: Forgetting the data policy in the next environment.
    type: skip
    breaks: The MCP tool works in dev, then is blocked in test or on launch day.
    fix: Check the connector's policy group in every environment first. The data policy step shows how.
keep: One written decision for MCP, a second agent and the harness. If you did the try-it, a read-only docs tool on your helper.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Decide
    title: MCP server, connector or flow?
    minutes: 5
    tool: This page
    outcome: Pick the right way for four requests. Know the rule, the cost and the sign-in for an MCP server.
    steps:
      - instruction: Read the three ways an agent reaches another service.
        see:
          kind: page
          says: A connector action does one known thing. A flow does fixed steps under your rules. An MCP server offers many tools, and can change them.
      - instruction: Read the four requests below. Pick a way for each before you read on.
        prompt: |-
          1. Answer how-to questions from Microsoft's public docs.
          2. Check a price and return a request ID, the same way every time.
          3. Read one row from one list.
          4. Look things up in a system whose team runs an MCP server your IT trusts.
        see:
          kind: page
          says: "Good answers: 1 MCP server, 2 flow, 3 connector action, 4 MCP server."
      - instruction: Read the three costs of an MCP server. The rule, the credits and the sign-in.
        see:
          kind: page
          says: A data policy on connectors covers it. Test chat is not billed. It signs in with none, an API key or OAuth.
    result_check: You picked a way for all four requests. You can name the rule, the cost and the sign-in for an MCP server.
    reveal: You already built the flow. It stays the right tool for the price check.
    check:
      question: The agent must check a price the same way every time. MCP server or flow?
      correct:
        answer: A flow. Fixed steps, under your own rules.
        why: The flow holds the price list. Nobody can talk it down.
      incorrect:
        answer: An MCP server. It has more tools.
        why: More tools is not the goal. A fixed check needs fixed steps.
    stuck:
      - problem: I do not know what MCP means.
        fix: Model Context Protocol. It is one standard way to offer an agent many tools at once.
  - verb: Compare
    title: One agent or two, and which harness?
    minutes: 5
    tool: This page
    outcome: Know when to split into a second agent. Know what the Microsoft Copilot harness changes. Know why this path starts on the standard one.
    steps:
      - instruction: Read when Learn says to split an agent.
        see:
          kind: page
          says: Past 30 to 40 choices, or when it picks the wrong one. Or when teams need their own settings or release.
      - instruction: Read the two harnesses side by side.
        see:
          kind: page
          says: Standard follows your rules, and its test chat is free. The Microsoft Copilot harness reasons, with skills and files, and tests use credits.
      - instruction: Read what our proof found, and why the path starts on the standard harness.
        see:
          kind: page
          says: The standard route passed dev to test. The modern workflow route lost its binding, a variable and its replies.
      - instruction: Read the checklist for a connected agent. Tick what you have today.
        prompt: |-
          [ ] The second agent is in the same environment as the helper.
          [ ] It is published.
          [ ] It lets other agents connect to it.
          [ ] You own it, or it is shared with you.
          [ ] Both agents use the same harness.
        see:
          kind: page
          says: Five ticks means you can try a connected agent. Fewer means wait.
    result_check: You can say when to split. You can say why the helper stays on the standard harness.
    reveal: A second agent is a team decision, not a build trick. Start with one.
    check:
      question: Can the standard-harness helper call an agent on the Microsoft Copilot harness?
      correct:
        answer: No. Learn says there is no supported way today.
        why: Connected agents on that harness call only agents on the same harness.
      incorrect:
        answer: Yes, as a connected agent.
        why: Not across harnesses. Keep one harness per design.
    stuck:
      - problem: I am not sure we need a second agent.
        fix: Then you do not, yet. Learn says start with one, and test before you split.
  - verb: Try
    title: A read-only MCP server on your helper
    minutes: 10
    tool: Copilot Studio tools page and test panel (standard harness)
    outcome: Add the Microsoft Learn MCP Server. Keep only the tools you need. See the agent call it.
    optional: true
    steps:
      - instruction: Open the helper's tools page. Select {{ui:add-a-tool}}, then {{ui:cs-mcp-new-tool}}, then {{ui:cs-mcp-model-context-protocol}} (1).
        help: Learn calls this the MCP onboarding wizard. Blocked or missing? A data policy may stop it. Ask IT.
        screenshot:
          light: /screenshots/task-path/placeholder.light.svg
          dark: /screenshots/task-path/placeholder.dark.svg
          alt: Placeholder picture. A real one will show the Add a tool dialog, with Model Context Protocol outlined.
          captured: 2026-12-14
          placeholder: true
          caption: Model Context Protocol, under Create new.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=Model Context Protocol"
      - instruction: Fill {{ui:cs-mcp-server-name}}, {{ui:cs-mcp-server-description}} and {{ui:cs-mcp-server-url}} from the box (1). Keep authentication at none.
        prompt: |-
          Server name: Microsoft Learn Docs
          Server description: Searches Microsoft's public product docs. Use it for how-to questions about Microsoft products. Never for prices or requests.
          Server URL: https://learn.microsoft.com/api/mcp
        help: Learn says this server needs no sign-in and costs nothing. It reads public docs, and writes nothing.
        screenshot:
          light: /screenshots/task-path/placeholder.light.svg
          dark: /screenshots/task-path/placeholder.dark.svg
          alt: Placeholder picture. A real one will show the MCP wizard filled in, with the server URL outlined.
          captured: 2026-12-14
          placeholder: true
          caption: Name, description and URL. Authentication stays at none.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=Server URL"
      - instruction: Create the server. Then choose {{ui:cs-mcp-create-new-connection}}, and select {{ui:cs-add-to-agent}} (1).
        help: Learn says the server then shows on the tools page. Whether a connection reference lands in your solution is TO VERIFY. Check, and note it.
        screenshot:
          light: /screenshots/task-path/placeholder.light.svg
          dark: /screenshots/task-path/placeholder.dark.svg
          alt: Placeholder picture. A real one will show the Add tool dialog, with Add to agent outlined.
          captured: 2026-12-14
          placeholder: true
          caption: A new connection, then add it to the agent.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=Add to agent"
      - instruction: On the server's page, turn off {{ui:cs-mcp-allow-all}} (1). Switch off the code samples tool. Save, then publish the agent.
        help: Learn says new tools then start off. It also says publish, so the agent sees the change.
        screenshot:
          light: /screenshots/task-path/placeholder.light.svg
          dark: /screenshots/task-path/placeholder.dark.svg
          alt: Placeholder picture. A real one will show the server's tools list, with the Allow all switch outlined and off.
          captured: 2026-12-14
          placeholder: true
          caption: Allow all off. Only the tools you need stay on.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=Allow all"
      - instruction: In {{ui:cs-test-your-agent}}, type this in {{ui:cs-ask-a-question}}. Open the trace under the answer (1).
        prompt: What is Copilot Chat, and do I need a licence for it?
        help: A good result cites a Microsoft Learn page, and the trace shows the docs tool ran. Then ask how much a keyboard is. That should come from the catalogue, not the docs tool.
        screenshot:
          light: /screenshots/task-path/placeholder.light.svg
          dark: /screenshots/task-path/placeholder.dark.svg
          alt: Placeholder picture. A real one will show the test chat, with the MCP tool step in the trace outlined.
          captured: 2026-12-14
          placeholder: true
          caption: The docs tool ran. The answer cites Learn.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=Microsoft Learn Docs"
    result_check: The trace shows the docs tool for the Copilot Chat question, and not for the keyboard. The code samples tool is off.
    reveal: You added reach with nothing to write and nothing to sign in. That is the safe way to start with MCP.
    check:
      question: You turned off the allow-all switch. The server adds a new tool. Is it on in your agent?
      correct:
        answer: No. Learn says new tools start off once that switch is off.
        why: You choose each tool on purpose.
      incorrect:
        answer: Yes. New tools always start on.
        why: Only while the allow-all switch is on.
    stuck:
      - problem: The wizard or the tool says it is blocked.
        fix: A data policy may block the connector. Read the data policy step, then ask IT which group it is in.
      - problem: The agent answers the docs question without the tool.
        fix: Sharpen the server description. Say exactly when to use it. Publish again and retest.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: Which are true for an MCP server in Copilot Studio, per Learn? Pick all that apply.
      options:
        - text: A data policy on connectors also covers it.
          correct: true
          why: Copilot Studio reaches MCP servers through connectors.
        - text: You can switch off tools you do not need.
          correct: true
          why: Turn off the allow-all switch, then pick each tool.
        - text: It always needs each user to sign in.
          correct: false
          why: Not always. It can use none, an API key or OAuth.
        - text: It is the same as an agent flow.
          correct: false
          why: A flow runs your fixed steps. A server offers its own tools.
    - type: single
      question: When does Learn suggest splitting into connected agents?
      options:
        - text: When the agent has so many choices it picks the wrong one, often past 30 to 40.
          correct: true
          why: That is Learn's rule of thumb. Test first.
        - text: Always, from the first day.
          correct: false
          why: Each split adds time, tests and governance. Start with one.
        - text: As soon as you add a second tool.
          correct: false
          why: Two tools is fine in one agent.
    - type: single
      question: Why does this path build on the standard harness first?
      options:
        - text: Its route passed our dev-to-test proof, and its test chat is not billed.
          correct: true
          why: The modern workflow route failed the same proof on 2026-12-13.
        - text: The Microsoft Copilot harness is retired.
          correct: false
          why: No. It is the newer harness, with skills and memory.
        - text: The standard harness has more features.
          correct: false
          why: Fewer features, more predictable. That suits a first build.
    - type: single
      question: Can a standard agent and a Microsoft Copilot harness agent call each other today?
      options:
        - text: No. Learn says there is no supported way.
          correct: true
          why: Keep one harness per design.
        - text: Yes, as connected agents.
          correct: false
          why: Connected agents work within one harness only.
        - text: Yes, through a child agent.
          correct: false
          why: The Microsoft Copilot harness has no child agents.
finish:
  takeaways:
    - Pick the smallest thing that does the job.
    - Every new connection brings a rule, a cost and a sign-in.
    - Start with one agent on one harness. Split only when tests say so.
  cleanup:
    - Do not want the docs server? Delete it from the tools page.
    - Delete the connection you made for it too, if you no longer need it.
sources:
  - title: Connect your agent to an existing MCP server (Microsoft Learn, page dated 2026-11-18)
    url: https://learn.microsoft.com/microsoft-copilot-studio/mcp-add-existing-server-to-agent
  - title: Add tools and resources from an MCP server, and turn tools off (Microsoft Learn, page dated 2026-10-30)
    url: https://learn.microsoft.com/microsoft-copilot-studio/mcp-add-components-to-agent
  - title: Microsoft Learn MCP Server overview, no sign-in and no charge (Microsoft Learn, page dated 2026-05-05)
    url: https://learn.microsoft.com/training/support/mcp
  - title: Add other agents, when to split, and known limits (Microsoft Learn, page dated 2026-11-12)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-add-other-agents
  - title: Connect to an existing Copilot Studio agent (Microsoft Learn, page dated 2026-10-30)
    url: https://learn.microsoft.com/microsoft-copilot-studio/add-agent-copilot-studio-agent
  - title: Harnesses in Copilot Studio (Microsoft Learn, page dated 2026-11-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/harnesses-overview
  - title: FAQ for the Microsoft Copilot harness, governance and cross-harness calls (Microsoft Learn, page dated 2026-12-08)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/faqs-copilot-harness
  - title: Billing rates and management, test runs (Microsoft Learn, page dated 2026-11-24)
    url: https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management
---

## Governance, side by side

Each way to connect more brings three questions. Which rule covers it, what it costs, and whose sign-in it uses.

| What you add | Data policy | Credits | Identity |
|---|---|---|---|
| An MCP server | Covered by the connector data policy, per Learn. Check each environment. | Test chat is not billed on the standard harness. How a published call is metered is TO VERIFY. | None, an API key, or OAuth 2.0. With OAuth, each user signs in. |
| A connected agent | Each agent keeps its own connectors and rules. | Each hop runs its own orchestration. Expect more use per answer. | It may need sharing with your users. A main agent with token passthrough sign-in cannot call one that needs sign-in. |
| The Microsoft Copilot harness | Data policies and advanced connector policies, per Learn. | Building and testing use credits. Admins can set agent spend limits. | Security roles decide who builds. Sharing controls decide who uses it. |

## What our proof found

On 2026-12-13 we built the Request Desk Helper in dev and moved it to test.
The standard route passed every gate: references, values, the tool call and the stop switch.
The modern workflow route failed the same test. Its upgrade report said everything carried over.
It had dropped a connection binding, a variable and the reply values. Publishing failed until a hand fix.
So this path teaches the standard harness first. We will test the newer route again, built new, not upgraded.

## Try it when ready: a connected agent

Wait until you can tick every line in the checklist above. Then:

1. Make or pick a second agent in the same environment, on the same harness.
2. Publish it, and let other agents connect to it.
3. Add it to the helper from the helper's agents page. Write a sharp description. A broad one sends the wrong work to it.
4. First, a check that does no work. Ask the second agent only to say what it does.
5. Then test one request that should go to it, and one that should not.
6. Check the trace shows the hand-off only when it should.

Learn's steps are in the "Connect to an existing Copilot Studio agent" page under Go deeper.
