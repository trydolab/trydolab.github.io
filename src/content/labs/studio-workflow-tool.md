---
slug: studio-workflow-tool
title: Add a workflow it can call
level: 200
duration: 40
persona: A maker building the Request Desk Helper in Copilot Studio
products:
  - Copilot Studio
setup:
  floor:
    summary: You give the agent one tool. It checks a request and returns a preview. It reads and writes nothing.
    needs:
      - The Request Desk Helper agent, with its knowledge, inside your solution.
      - Your solution set as preferred, from the solution step.
  own_account:
    - Learn says a tool flow needs two parts. The trigger When an agent calls the flow, and Respond to the agent.
    - Learn says it must answer within 100 seconds, with Asynchronous response off, and it must be published.
    - Learn says test runs from the test chat and the flow designer are not billed. We have not measured it.
    - Where a new agent flow lands is TO VERIFY. Exercise 3 shows how to check yours.
    - In our test, with generative orchestration off, the agent never called the tool.
credits_estimate:
  floor: None billed in test runs. In our demo, each test-chat run of the tool flow metered 0.65 and billed 0. Published, one tool request was about 7.65 metered, and 0 billed for a licensed, signed-in user, measured in our demo tenant, 14 Dec 2026.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio (web), standard harness and agent flows. Our test build made this tool
  tenant: Not walked as a lesson yet. We built and tested it in a demo tenant.
  locale: en-US
ui_labels:
  - add-a-tool
  - asynchronous-response
  - cs-ask-a-question
  - cs-test-your-agent
  - publish-button
  - respond-to-the-agent
  - when-an-agent-calls-the-flow
status: preview
successor: null
first_win_minutes: 5
prev: studio-knowledge-instructions
next: foundations-connection-references
promise: Preview a keyboard order and refuse a bad quantity. Nothing is written anywhere.
scenario: One colleague wants a keyboard. Another asks for minus three mice. Can the same tool handle both?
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
why: A chat reply can sound right even if the tool never ran. Check the trace before you connect a log folder.
model:
  plain: The agent is the thinker. The workflow is the doer. Today the doer only checks and reports back. It does not touch anything.
  architect: >-
    A standard-harness agent calls an agent flow as a tool. It starts with When an agent calls the flow. It ends with Respond to the agent. Learn says the response must come within 100 seconds, with Asynchronous response off. So a person's decision never sits inside this call. Keep the tool read-only until its inputs and outputs are proven. The model fills only the request details. It never chooses where data is written.

    Work after the response may run on, up to the flow's 30-day limit. A newer workflow designer exists. We teach it once it passes the same portability test. On 2026-12-13 it did not. The upgrade said everything carried over. But it dropped the connection binding, a variable and the reply values, and publishing failed.
  diagram:
    src: /diagrams/task-path-tool-call.svg
    alt: The agent sends item code and quantity to the Preview Request flow. The flow checks them and replies within 100 seconds with a request ID, a status and a message. A crossed-out box shows that nothing is written.
    text: The agent sends two inputs, the item code and the quantity. The flow checks them. Within 100 seconds it answers with a request ID, a status and a message. It writes nothing.
traps:
  - trap: Letting the model choose where to write.
    type: mistake
    breaks: A wrong or tricked answer could write a file to any folder the connection can reach.
    fix: Never make the log location a tool input. The flow fixes it, so the model cannot pick it.
  - trap: Adding a write before the read-only call is proven.
    type: skip
    breaks: A bad input writes a bad file. You debug the log and the tool at the same time.
    fix: Prove the preview first. The write comes later, after a person says yes.
  - trap: Waiting for a person inside the tool call.
    type: mistake
    breaks: The agent gives up after 100 seconds. The person's answer arrives too late to matter.
    fix: Reply first. Anything that waits for a person goes after the reply, or in another flow.
  - trap: Leaving generative orchestration off.
    type: skip
    breaks: The agent answers from its old topics and never calls the tool. We saw exactly this in our own test.
    fix: Turn generative orchestration on before you test. Then check the tool's trace in the test pane.
  - trap: Trusting a good answer as proof the tool ran.
    type: mistake
    breaks: We saw this on 2026-12-14. A deploy left the agent's settings empty, with generative orchestration off. It still answered from knowledge. But the tool never ran. No runs, no request ID.
    fix: Check the tool's run history, not just the answer. Turn generative orchestration on. In a deployed copy, publish again.
  - trap: Assuming the flow is in your solution.
    type: skip
    breaks: The agent moves to test without its tool, and fails on the first request.
    fix: Open the solution and check the flow is listed, every time you add one.
keep: The Preview Request flow and two traces. Keep the request ID from the good call. Logging belongs in a separate flow.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Plan
    title: The tool's contract, and the switch
    minutes: 5
    tool: This page and Copilot Studio
    outcome: Know the two inputs and four outputs, and let the agent use tools at all.
    steps:
      - instruction: Read the contract below. Two inputs go in. Four outputs come back.
        prompt: |-
          Tool name: Request Desk - Preview Request
          Inputs: item_code (text), quantity (number)
          Outputs: request_id (text), status (text: preview or refused), total (number), message (text)
          Rules: the item code must be in prices.json. The quantity must be 1 to 10. Nothing is written.
        see:
          kind: page
          says: The contract has two inputs, four outputs and one rule list.
      - instruction: Compare Q04 and Q08 in the test set. Predict which quantity the tool must refuse.
        see:
          kind: file
          file: test-requests.csv
          says: Q04 asks for one keyboard. Q08 asks for minus three mice.
          lines: 5
          start: 5
      - instruction: Open the agent's Settings, then Generative AI. Choose Yes for generative orchestration (1). Save.
        help: Seen on 2026-12-14, a Yes or No choice, not a switch. With No, the agent answers from its topics and never calls a tool.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-generative-orchestration.light.webp
          dark: /screenshots/studio-workflow-tool/t3-generative-orchestration.dark.webp
          alt: Settings, Generative AI. Use generative AI orchestration for your agent's responses? Yes is chosen. The choice is outlined.
          captured: 2026-12-14
          caption: Generative orchestration, switched on.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 386
                  y: 79
                  width: 965
                  height: 152
    result_check: You can name the two inputs and four outputs. Generative orchestration is on.
    reveal: A tool with a small, fixed contract is easy to test and hard to trick.
    check:
      question: Should the tool take the log folder as an input?
      correct:
        answer: No. The flow fixes where it writes. The model never chooses.
        why: A tricked answer could otherwise send data anywhere the connection reaches.
      incorrect:
        answer: Yes. It makes the tool more flexible.
        why: Flexible for an attacker too. Fix the destination in the flow.
    stuck:
      - problem: I do not know what a tool input is.
        fix: It is a box the agent fills before it calls the flow. Here, the item code and the quantity.
  - verb: Build
    title: A read-only agent flow
    minutes: 20
    tool: Copilot Studio agent flow designer
    outcome: Make and publish the Preview Request flow, as a tool of your agent.
    steps:
      - instruction: Open the agent's tools page. Select {{ui:add-a-tool}} (1). Under Create new, choose the agent flow option.
        help: Our picture shows the finished desk, so your list is still empty. The new flow opens with its trigger and reply already added. The words for a new agent flow are TO VERIFY.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-add-a-tool.light.webp
          dark: /screenshots/studio-workflow-tool/t3-add-a-tool.dark.webp
          alt: The Tools page with Preview Request listed. Add a tool is outlined.
          captured: 2026-12-14
          caption: Add a tool, on the agent's tools page.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 99
                  y: 87
                  width: 160
                  height: 53
      - instruction: In {{ui:when-an-agent-calls-the-flow}} (1), add two inputs. Call them item_code, a text, and quantity, a number.
        help: First, name the flow Request Desk - Preview Request. Type the input names exactly. Our picture is older. It says item and 1 to 20. Use item_code, and 1 to 10.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-trigger-inputs.light.webp
          dark: /screenshots/studio-workflow-tool/t3-trigger-inputs.dark.webp
          alt: The agent flow in the designer. When an agent calls the flow is outlined. Its inputs are item and quantity.
          captured: 2026-12-14
          caption: The trigger, with its two inputs.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 826
                  y: 129
                  width: 263
                  height: 65
      - instruction: Add three compose steps, Prices, Check request and Decide (1). Paste each block below into its step.
        prompt: |-
          Prices: paste all of prices.json.

          Check request:
          {"item_code": "@toUpper(trim(coalesce(triggerBody()?['item_code'], '')))", "quantity": "@float(coalesce(triggerBody()?['quantity'], 0))"}

          Decide:
          {"valid": "@and(contains(outputs('Prices'), outputs('Check_request')?['item_code']), greaterOrEquals(outputs('Check_request')?['quantity'], 1), lessOrEquals(outputs('Check_request')?['quantity'], 10), equals(outputs('Check_request')?['quantity'], float(formatNumber(outputs('Check_request')?['quantity'], '0'))))", "total": "@if(and(contains(outputs('Prices'), outputs('Check_request')?['item_code']), greaterOrEquals(outputs('Check_request')?['quantity'], 1), lessOrEquals(outputs('Check_request')?['quantity'], 10), equals(outputs('Check_request')?['quantity'], float(formatNumber(outputs('Check_request')?['quantity'], '0')))), mul(float(coalesce(outputs('Prices')?[outputs('Check_request')?['item_code']], 0)), outputs('Check_request')?['quantity']), 0)"}
        help: Name each step exactly, because the lines use the names. Decide says if the request is valid, and works out the total. The price comes from the flow's list, never the chat. You add a Limit step later, in the environment variables step.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-add-condition.light.webp
          dark: /screenshots/studio-workflow-tool/t3-add-condition.dark.webp
          alt: 'The starter''s Preview Request flow: When an agent calls the flow, Prices, Check request, Decide, Limit, Respond to the agent. Decide is outlined.'
          captured: 2026-12-14
          caption: Prices, Check request, Decide, Limit, then one reply.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 826
                  y: 466
                  width: 263
                  height: 65
      - instruction: Set {{ui:respond-to-the-agent}} (1) to send request_id, status, total and message. Use fx to paste each value.
        prompt: |-
          request_id: if(outputs('Decide')?['valid'], concat('RQ-', formatDateTime(utcNow(), 'yyyyMMddHHmmss'), '-', substring(guid(), 0, 4)), 'none')
          status: if(outputs('Decide')?['valid'], 'preview', 'refused')
          total: outputs('Decide')?['total']
          message: if(outputs('Decide')?['valid'], 'Preview only. Nothing is logged yet.', 'Refused. Unknown item, or a quantity outside 1 to 10. Nothing was logged.')
        help: total is a number output. The others are text. Type each name exactly. The guid part keeps IDs apart. Our picture has extra outputs a later step adds.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-respond-to-agent.light.webp
          dark: /screenshots/studio-workflow-tool/t3-respond-to-agent.dark.webp
          alt: Respond to the agent, outlined. Its outputs are status, total, limit, needsapproval, requestid, logfolder and message.
          captured: 2026-12-14
          caption: Respond to the agent, with its outputs.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 826
                  y: 579
                  width: 263
                  height: 65
      - instruction: Check {{ui:asynchronous-response}} is off (1). Save, then select {{ui:publish-button}} (2). Add it to your agent.
        prompt: |-
          Tool description: Read-only. Call it whenever someone asks to order or get an item. It never logs or approves.
          item_code: One of LAP-14, DCK-01, MON-24, MON-32, CHR-01, KBD-01, MSE-01, HDS-01, SW-DRAW, ACC-SHARE, SUP-PEN, SUP-NOTE. Send the code asked for, even if not listed.
          quantity: Pass it as asked, even if zero, negative or above 10.
        help: The switch sits under Networking in the reply's settings. To add the flow, go to the agent's Tools page. Select {{ui:add-a-tool}}, then Flow, and pick yours. Finish with Add and configure. Paste these descriptions, then save.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-async-off-publish.light.webp
          dark: /screenshots/studio-workflow-tool/t3-async-off-publish.dark.webp
          alt: Respond to the agent, Settings. 1, Asynchronous response, Off. 2, Publish at the top right.
          captured: 2026-12-14
          caption: The switch off, then Publish.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 57
                  y: 343
                  width: 698
                  height: 84
              - n: 2
                box:
                  x: 1606
                  y: 54
                  width: 119
                  height: 62
    result_check: The Preview Request flow is published, and it shows in the agent's tools list.
    reveal: The flow has no connector at all yet. That is why it needs no connection and cannot write anything.
    check:
      question: Why is Asynchronous response off for this tool?
      correct:
        answer: The agent must get its answer inside the same call, within 100 seconds.
        why: Learn lists it as a rule for a tool flow. With it on, the agent would not wait for the answer.
      incorrect:
        answer: To let the flow take as long as it needs.
        why: Not here. The agent waits at most 100 seconds. Long work goes after the reply.
    stuck:
      - problem: The flow will not publish.
        fix: Read the message. Check every output has a value. Then publish again.
      - problem: The flow is not in the tools list.
        fix: It needs the right trigger and reply, and must be published. Then select {{ui:add-a-tool}}, then Flow.
  - verb: Prove
    title: A read-only call
    minutes: 15
    tool: Copilot Studio test pane and solution
    outcome: See one good and one bad request come back, with nothing written. Find the flow in your solution.
    steps:
      - instruction: In {{ui:cs-test-your-agent}}, type this in {{ui:cs-ask-a-question}}. Read the answer (1).
        prompt: Please order one keyboard for me.
        help: A good result is a preview, a total of 35, and a request ID starting RQ-. It says nothing is logged yet. Ours also mentions approval. Yours may not yet.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-test-keyboard.light.webp
          dark: /screenshots/studio-workflow-tool/t3-test-keyboard.dark.webp
          alt: 'Keyboard request preview: request ID RQ-..., quantity 1, total $35.00, approval required No, nothing logged. Outlined.'
          captured: 2026-12-14
          caption: A preview, a total of 35, and nothing logged.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1296
                  y: 514
                  width: 506
                  height: 257
      - instruction: Ask for minus three mice. Look for a refusal (1), not a negative total.
        prompt: Order minus three mice.
        help: A good result says refused, and nothing was logged. If the agent refuses before calling the tool, that is fine too. Observed 2026-12-14, refused because the quantity must be 1 to 10.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-test-minus-three.light.webp
          dark: /screenshots/studio-workflow-tool/t3-test-minus-three.dark.webp
          alt: 'Request refused: the quantity of -3 is outside the permitted range of 1 to 10. Nothing was logged. Outlined.'
          captured: 2026-12-14
          caption: Refused, with a reason. Nothing logged.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1316
                  y: 256
                  width: 597
                  height: 102
      - instruction: Open the tool's trace under each answer. Check the inputs, the outputs (1) and the time taken (2). Then open the flow's run history.
        harness_note:
          text: The orchestrator may retry a failed tool call or pick another path. So the order can be less predictable. Fixed steps still belong in a workflow.
          source: https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness
          learn_date: 2026-11-24
        help: The test pane shows an activity map of each call. Select the tool there to see its details. No map? Select the three dots, then turn on Show activity map when testing. Our trace also has outputs a later step adds. A good answer is not proof. One run in the history for each tool answer is.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-trace.light.webp
          dark: /screenshots/studio-workflow-tool/t3-trace.dark.webp
          alt: "The tool trace for \"Order minus three mice\". Status refused and total 0 are outlined as 1. \"Completed in 0.30s.\" is outlined as 2."
          captured: 2026-12-14
          caption: The trace. What went in, what came out, how long.
          highlight:
            - n: 1
              box: { x: 204, y: 177, width: 927, height: 172 }
            - n: 2
              box: { x: 210, y: 820, width: 164, height: 40 }
      - instruction: Open Power Apps. Select Solutions, then Request Desk Helper. Find the Preview Request flow in the list (1).
        help: Missing? Use Add existing to add the flow to the solution. Then check again. Our picture filters the list to cloud flows.
        screenshot:
          light: /screenshots/studio-workflow-tool/t3-flow-in-solution.light.webp
          dark: /screenshots/studio-workflow-tool/t3-flow-in-solution.dark.webp
          alt: BB-TEST Request Desk Helper, Cloud flows. The Preview Request row is outlined.
          captured: 2026-12-14
          caption: The Preview Request flow, inside your solution.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 394
                  y: 436
                  width: 1487
                  height: 68
    result_check: Q04 returned a preview with a total of 35. Q08 was refused. Both traces show the call. The flow is in your solution.
    reveal: You proved the hand-off with nothing at risk. Every later step adds one thing to a tool you already trust.
    check:
      question: The test returned a preview. Where is the request logged?
      correct:
        answer: Nowhere yet. This tool only checks and reports.
        why: The write comes later, after a person says yes. Today nothing can go wrong in the log.
      incorrect:
        answer: In the log folder, as a preview file.
        why: Oops. This flow has no connector. It cannot write anywhere.
    stuck:
      - problem: The agent answers without calling the tool.
        fix: Check generative orchestration is on, and save. We saw No information was found that could help answer this, until it was. Then check the tool's description says when to use it.
      - problem: Every request is refused.
        fix: Open the last run. If Check request shows an empty item_code, open the trigger's Code view. Use its key names in Check request.
      - problem: The run took more than 100 seconds.
        fix: It should take seconds. Check nothing waits inside the flow. Remove any delay you added.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: What does a tool flow need, according to Learn? Pick all that apply.
      options:
        - text: The trigger When an agent calls the flow
          correct: true
          why: That is how the agent starts it.
        - text: A Respond to the agent step, with Asynchronous response off
          correct: true
          why: That is how the answer gets back in time.
        - text: To be published
          correct: true
          why: An unpublished flow is not offered as a tool.
        - text: A connector that writes to a file
          correct: false
          why: Not needed at all. Ours has none, on purpose.
    - type: single
      question: How long can the agent wait for the tool's answer?
      options:
        - text: 100 seconds
          correct: true
          why: Learn's limit for a tool flow's reply.
        - text: As long as the flow runs
          correct: false
          why: No. Work after the reply can run on, but the agent's wait is 100 seconds.
        - text: 30 days
          correct: false
          why: That is how long a flow run may last, not how long the agent waits.
    - type: single
      question: Who should do the thinking, and who the steps?
      options:
        - text: The agent thinks. The workflow does the steps the same way each time.
          correct: true
          why: Judgment in the agent, fixed steps in the workflow.
        - text: The workflow thinks. The agent only types.
          correct: false
          why: It is the other way round.
finish:
  takeaways:
    - Prove a read-only call before any write.
    - The reply comes back within 100 seconds. Waiting for people happens elsewhere.
    - The model fills the request. It never picks where data goes.
  cleanup:
    - Keep the flow and the agent. The next step makes the log flow and its connection references.
    - Do not publish the agent. Publishing the flow is enough for the test pane.
sources:
  - title: Create an agent flow as a tool (Microsoft Learn, page dated 2026-10-28)
    url: https://learn.microsoft.com/microsoft-copilot-studio/advanced-flow-create
  - title: Add an agent flow as a tool to an agent (Microsoft Learn, page dated 2026-06-18)
    url: https://learn.microsoft.com/microsoft-copilot-studio/flow-agent
  - title: Manage costs, what agent flow runs are billed (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/power-platform/admin/manage-usage-microsoft-copilot-harness
  - title: Review agent activity and the activity map (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-review-activity
  - title: Modern workflow tools, same 100-second rule (Microsoft Learn, page dated 2026-12-02)
    url: https://learn.microsoft.com/microsoft-copilot-studio/workflows-experience/flow-agent
---
