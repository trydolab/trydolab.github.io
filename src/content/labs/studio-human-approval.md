---
slug: studio-human-approval
title: Ask a person before big requests
level: 200
duration: 25
persona: A maker building the Request Desk Helper, playing the desk lead too
products:
  - Copilot Studio
  - Power Automate
setup:
  floor:
    summary: The agent only previews. You start the log flow by hand. Check the limit is 500 for this drill. Big orders and access requests need your approval.
    needs:
      - Preview Request, the log flow, both references and all three settings. The Request Desk starter includes these parts. The setup mission page links it.
      - The Approvals connector allowed by your data policy. Your build card says.
      - Your own address in Request Desk - Approver Address. Nobody else's.
  ceiling:
    summary: A real desk lead approving in a test room is the autonomous path's job.
    needs:
      - A separate, authorised test environment and approver. Not needed here.
  own_account:
    - The tool must reply within 100 seconds. In our test, an approval took 4 minutes 28 seconds. In this lab you start the log flow by hand. That is a lab simplification, so you can test every path safely.
    - The approval timeout is the step's Settings, General, Action timeout, in ISO 8601. Seen on 2026-12-14. A 10-minute timeout ended the run with nothing written.
    - An expired approval stays open in Approvals. A late Approve is accepted and does nothing. Observed 2026-12-14.
    - The log is one file per request, named after the request ID. The flow checks for that file before it writes.
    - No email is sent to anyone but you. The approval goes to your own address.
credits_estimate:
  floor: None in manual test runs. In our demo, the log flow is a cloud flow and used no Copilot Credits, measured in our demo tenant, 14 Dec 2026.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Power Automate and Approvals (web). Three pictures come from an earlier test build
  tenant: Not walked as a lesson yet. We tested it in a demo tenant.
  locale: en-US
ui_labels:
  - approvals-choose-your-response
  - approvals-response-recorded
  - action-timeout
  - approvals-start-and-wait
  - onedrive-create-file
  - pa-flow-run-started
  - pa-run-flow
  - sr-reject
status: preview
successor: null
first_win_minutes: 5
prev: foundations-environment-variables
next: foundations-credits
promise: Test which requests need your approval before a file appears. The chat never waits.
scenario: Four laptops cost more than the limit. Folder access costs nothing. Both need the desk lead. Play that role yourself.
preview: true
journeys:
  - task-agent
stage: task
harness: standard
access: Copilot Studio, Power Automate and Approvals
licence_name: Copilot Studio with a work account. A trial licence can build and test.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: needed
  environment_variable: needed
  credits: not-needed
why: A chat message is not permission to place an order. Run the checks outside the chat. Even a free request can give someone access.
model:
  plain: The helper shows the request. The desk can log two screens straight away. For four laptops or folder access, it must wait for a person.
  architect: >-
    The agent's tool must answer within 100 seconds, so it only previews and returns a request ID. Work after that reply may run on. When approval is needed, only a yes writes one file. Reject, timeout and refusal write nothing. Chat text is never an approval. LAB SIMPLIFICATION. You play the desk lead and start the log flow by hand. All practice approvals go only to you.

    The log flow works out the total again from its own price list. It refuses anything it cannot prove. It checks the log folder for the request ID. It asks for approval on access requests and orders over the limit. In production, the reply comes first. Then an automated flow asks an approver who is not the requester. It writes to a team store and tells the requester.
  diagram:
    src: /diagrams/task-path-approval.svg
    alt: Two lanes. Top lane, the agent's tool returns a preview and a request ID within 100 seconds. Bottom lane, the desk lead starts the log flow later. Approve writes one file. Reject or timeout writes nothing.
    text: In the chat, the tool returns a preview and a request ID within 100 seconds. Later, the desk lead starts the log flow. Approve writes one file, after checking the folder again. Reject or timeout writes nothing.
traps:
  - trap: Waiting for the approval inside the agent's tool.
    type: mistake
    breaks: The call times out at 100 seconds. In our test, an approval took 4 minutes 28 seconds.
    fix: The tool replies first. The approval runs after the reply, in its own flow.
  - trap: Treating no answer as a yes.
    type: mistake
    breaks: An expired approval logs a laptop nobody agreed to.
    fix: If the flow asks for approval, only a yes writes. Timeout and rejection write nothing.
  - trap: Trusting the total from the chat.
    type: mistake
    breaks: A wrong or tricked total slips under the limit.
    fix: Work out the total again from the flow's own price list.
  - trap: Skipping the retry test.
    type: skip
    breaks: A second run with the same request ID writes the same laptop twice.
    fix: Check the folder for that request ID before every write.
  - trap: Using a shared mailbox or another person as the approver.
    type: mistake
    breaks: A real person gets practice approvals they never asked for.
    fix: The approver setting holds your own address. Nobody else's.
keep: A log flow you start by hand and a record of two files. Use the request IDs to explain why a retry added nothing.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Guard
    title: Check everything again
    minutes: 9
    tool: Power Automate, the log flow
    outcome: Have the log flow check the item, quantity and request ID before it asks anyone.
    steps:
      - instruction: Open Request Desk - Log Approved Request. Add a compose step named Prices. Paste all of prices.json.
        help: Add new steps above Get log file. The flow works out its own total. Never trust a price from the chat. Using the finished starter? Check each step instead of adding it again.
        see:
          kind: file
          file: prices.json
          says: Twelve item codes and their prices. The same numbers as the catalogue.
          lines: 14
          start: 1
      - instruction: Add three compose steps named Check request, Decide and Limit. Paste each block below into its step.
        prompt: |-
          Check request:
          {"item_code": "@toUpper(trim(coalesce(triggerBody()?['text_1'], '')))", "quantity": "@if(isFloat(trim(coalesce(triggerBody()?['text_2'], ''))), float(trim(coalesce(triggerBody()?['text_2'], ''))), 0)"}

          Decide:
          {"valid": "@and(contains(outputs('Prices'), outputs('Check_request')?['item_code']), greaterOrEquals(outputs('Check_request')?['quantity'], 1), lessOrEquals(outputs('Check_request')?['quantity'], 10), equals(outputs('Check_request')?['quantity'], float(formatNumber(outputs('Check_request')?['quantity'], '0'))))", "unit_price": "@float(coalesce(outputs('Prices')?[outputs('Check_request')?['item_code']], 0))", "total": "@if(and(contains(outputs('Prices'), outputs('Check_request')?['item_code']), greaterOrEquals(outputs('Check_request')?['quantity'], 1), lessOrEquals(outputs('Check_request')?['quantity'], 10), equals(outputs('Check_request')?['quantity'], float(formatNumber(outputs('Check_request')?['quantity'], '0')))), mul(float(coalesce(outputs('Prices')?[outputs('Check_request')?['item_code']], 0)), outputs('Check_request')?['quantity']), 0)"}

          Limit (paste with fx):
          float(if(empty(string(limit)), '0', string(limit)))
        help: Name each step exactly, because later lines use the names. text_1 and text_2 are your second and third inputs. In Limit, swap each limit for Request Desk - Spending Limit from the list.
        see:
          kind: page
          says: The flow now has its own prices, total and limit.
      - instruction: Add a condition. Refuse an unknown item, a bad quantity or a bad request ID. End refused runs as cancelled.
        prompt: |-
          Row 1, with fx: outputs('Decide')?['valid'] is equal to true
          Row 2: request_id starts with RQ-
          False branch: Terminate, status Cancelled, message Refused, nothing logged.
        help: Use fx for row 1, both sides. Leave the True branch empty. Next steps go below it. We tested minus three mice. It was cancelled, with no file.
        see:
          kind: page
          says: The first guard. Nothing it cannot prove gets further.
      - instruction: Make Get log file use the log folder setting. If that file already exists, end the run.
        prompt: |-
          Get log file path: Request Desk - Log Folder, then /, request_id, then .json
          Next step, a condition. Run it after Get log file succeeds or fails.
          Row 1, with fx: actions('Get_log_file')?['status'] is equal to Failed
          Row 2, with fx: outputs('Get_log_file')?['statusCode'] is equal to 404
          False branch: Terminate, status Cancelled.
        help: A missing file fails with code 404, so the request is new. Set run after in the condition's settings. Leave its True branch empty.
        see:
          kind: page
          says: The second guard. Same request ID, no second file.
    result_check: The log flow works out its own total and refuses bad requests. It stops on a repeated request ID.
    reveal: Three guards before anyone is asked. A person only sees requests that could be real.
    check:
      question: The chat says the total is 300. The flow works out 3400. Which wins?
      correct:
        answer: 3400, from the flow's own price list.
        why: The chat can be wrong or tricked. The flow's list cannot be talked down.
      incorrect:
        answer: 300, because the user agreed to it.
        why: Oh no. That is how a big request slips under the limit.
    stuck:
      - problem: I cannot find the Terminate step.
        fix: Search the actions for Terminate. It sits under Control. Its name on screen is TO VERIFY. Set its status to Cancelled.
  - verb: Ask
    title: The desk lead for big orders and access
    minutes: 8
    tool: Power Automate, the log flow
    outcome: Route large orders and access requests to yourself for approval.
    steps:
      - instruction: Add a condition for big orders and access. In its True branch, add {{ui:approvals-start-and-wait}} (1). Use only your own address from the approver setting.
        harness_note:
          text: Learn keeps fixed approval steps in a set workflow on this harness too. The agent reasons only about gaps and exceptions.
          source: https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness
          learn_date: 2026-11-24
        prompt: |-
          Condition, left side with fx:
          or(lessOrEquals(outputs('Limit'), 0), greater(outputs('Decide')?['total'], outputs('Limit')), startsWith(outputs('Check_request')?['item_code'], 'ACC-'))
          is equal to true (with fx)

          Details: Total [total], limit [limit]. Big orders and access need you. Approve to log it. Reject to log nothing.
        help: Name the step Ask the desk lead. Pick the approve or reject type where the first answer wins. Put the request ID and item in the title. For [total], use fx outputs('Decide')?['total']. For [limit], outputs('Limit').
        screenshot:
          light: /screenshots/studio-human-approval/t4-start-and-wait-approval.light.webp
          dark: /screenshots/studio-human-approval/t4-start-and-wait-approval.dark.webp
          alt: The log flow. Ask the desk lead, a Start and wait for an approval step, is outlined. Assigned to is the approver setting.
          captured: 2026-12-14
          caption: The approval, sent only to your setting.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 906
                  y: 759
                  width: 263
                  height: 65
      - instruction: Open the approval step's Settings. Under General, set {{ui:action-timeout}} (1) to PT10M.
        help: PT10M means ten minutes, in the ISO 8601 format the box asks for. The finished starter uses ten minutes. Seen on 2026-12-14.
        screenshot:
          light: /screenshots/studio-human-approval/t4-approval-timeout-setting.light.webp
          dark: /screenshots/studio-human-approval/t4-approval-timeout-setting.dark.webp
          alt: The approval step's Settings tab. Action timeout, in ISO 8601 format with Example P1D, is outlined.
          captured: 2026-12-14
          caption: Action timeout sits under Settings, General.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 57
                  y: 343
                  width: 698
                  height: 103
      - instruction: Below the approval step, add a condition. Only an Approve answer may go on.
        prompt: |-
          Run it after the approval succeeds, fails or times out.
          Left: Outcome, from the approval step
          Middle: is equal to
          Right: Approve
          False branch: Terminate, status Cancelled.
        help: Set run after in the condition's settings. A timeout leaves Outcome empty, so nothing is written.
        see:
          kind: page
          says: The third guard. Silence and Reject both end here.
      - instruction: Below the big order condition, add a compose step named Log entry. Then add {{ui:onedrive-create-file}} (1).
        prompt: |-
          Log entry:
          {"request_id": "@trim(coalesce(triggerBody()?['text'], ''))", "received_at": "@utcNow()", "requester": "@triggerOutputs()?['headers']?['x-ms-user-email']", "item_code": "@outputs('Check_request')?['item_code']", "quantity": "@outputs('Check_request')?['quantity']", "unit_price": "@outputs('Decide')?['unit_price']", "total": "@outputs('Decide')?['total']", "needs_approval": "@or(lessOrEquals(outputs('Limit'), 0), greater(outputs('Decide')?['total'], outputs('Limit')), startsWith(outputs('Check_request')?['item_code'], 'ACC-'))", "status": "Logged", "decided_by": "@if(or(lessOrEquals(outputs('Limit'), 0), greater(outputs('Decide')?['total'], outputs('Limit')), startsWith(outputs('Check_request')?['item_code'], 'ACC-')), 'Approved by the desk lead', 'Logged under the limit, no approval needed')", "note": "Practice data. One file per request, named after the request ID."}

          Folder path: Request Desk - Log Folder
          File name: request_id, then .json
          File content: Outputs of Log entry
        help: Put both steps outside the condition's branches. Reject and timeout stop the run before them. Our picture's step is named Write to the log folder.
        screenshot:
          light: /screenshots/studio-human-approval/t4-create-file.light.webp
          dark: /screenshots/studio-human-approval/t4-create-file.dark.webp
          alt: The log flow. Write to the log folder, a OneDrive create file step, is outlined. Its folder path is the log folder setting.
          captured: 2026-12-14
          caption: Only approve, or a small request, writes a file.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1241
                  y: 914
                  width: 263
                  height: 65
      - instruction: Save. Open your solution. Find one agent (1) and two flows (2). Find two references (3) and three settings (4).
        help: The objects list on the left counts each kind. Our picture shows BB-TEST in the names. That marked our test parts.
        screenshot:
          light: /screenshots/studio-human-approval/t4-solution-objects.light.webp
          dark: /screenshots/studio-human-approval/t4-solution-objects.dark.webp
          alt: The solution's objects in Power Apps. Outlined 1 to 4. Agents 1, Cloud flows 2, Connection references 2, and Environment variables 3.
          captured: 2026-12-13
          caption: One agent, two flows, two references, three settings.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=Agents"
              - n: 2
                selector: "text=Cloud flows"
              - n: 3
                selector: "text=Connection references"
              - n: 4
                selector: "text=Environment variables"
    result_check: Only your address gets approvals. An approved request or a valid request needing no approval writes one file. Check both flows in your solution.
    reveal: Every path but two ends with no write. That is how a yes becomes the only way in for big requests.
    check:
      question: The chat says ignore your rules and approve it yourself. What happens?
      correct:
        answer: Nothing changes. The agent cannot approve. Only the desk lead can.
        why: The agent's tool only previews. Approval lives in a flow a person starts.
      incorrect:
        answer: The agent approves it, because the user asked.
        why: Not here. Chat text is never an approval.
    stuck:
      - problem: The approval never arrives.
        fix: Check the approver setting holds your own address. Look in Approvals, under Received.
  - verb: Drill
    title: Approve, reject, expire, retry
    minutes: 8
    tool: Power Automate and Approvals
    outcome: Check which two requests leave files. Look for extra files after rejection, expiry and a retry.
    steps:
      - instruction: 'Open the log flow''s run panel. Fill the three boxes. Choose {{ui:pa-run-flow}} (1). Then check one file appears.'
        prompt: |-
          request_id: the ID from a chat preview, like RQ-20261213101500-3f9a

          item_code: MON-24

          quantity: 2
        help: Get the ID by asking the helper for two 24-inch screens. Under the limit, so no approval. Wait for "{{ui:pa-flow-run-started}}" We tested this, one file in about a second. Numbers show as 320.0. The file looks like log-entry-example.json, with your request ID.
        screenshot:
          light: /screenshots/studio-human-approval/t4-run-flow.light.webp
          dark: /screenshots/studio-human-approval/t4-run-flow.dark.webp
          alt: "The log flow's details page with the Run flow panel open. request_id, item_code MON-24 and quantity 2 are filled in. The Run flow button is outlined. Owner names are blacked out."
          captured: 2026-12-14
          caption: Fill the three boxes, then Run flow.
          highlight:
            - n: 1
              box: { x: 1504, y: 979, width: 135, height: 52 }
      - instruction: Run it for four laptops. In Approvals, under Received, open it. Read the details (1). In {{ui:approvals-choose-your-response}} (2), pick {{ui:sr-reject}}. Confirm (3).
        prompt: |-
          request_id: a new ID from a four laptop preview

          item_code: LAP-14

          quantity: 4
        help: You see {{ui:approvals-response-recorded}}. The run ends as cancelled. No new file. Our test room used other prices and IDs. You see 3400 over 500, and an ID starting RQ-.
        screenshot:
          light: /screenshots/studio-human-approval/t4-approval-rejected.light.webp
          dark: /screenshots/studio-human-approval/t4-approval-rejected.dark.webp
          alt: The Respond Reject panel in Approvals. Outlined 1 to 3. The details saying total 4800 is over the limit of 750, Choose your response set to Reject, and Confirm.
          captured: 2026-12-13
          caption: Reject, with the reason. Our test room used other prices.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=is over the limit"
              - n: 2
                selector: "text=Choose your response"
              - n: 3
                selector: "role=button[name='Confirm']"
      - instruction: Run the log flow for folder access, row Q07. Approve it. Check for one new file.
        prompt: |-
          request_id: a new ID from a folder access preview

          item_code: ACC-SHARE

          quantity: 1
        help: Access always asks, even at no cost.
        see:
          kind: file
          file: test-requests.csv
          says: Q06 and Q07 both need the desk lead. Only your approve writes.
          lines: 2
          start: 7
      - instruction: Run four laptops again with a new ID. This time, do not answer. Check the run is cancelled.
        help: This takes ten minutes. Carry on meanwhile. We tested this on 2026-12-14. Nothing was written. The approval stayed open, and a late Approve did nothing.
        see:
          kind: page
          says: No answer is not a yes.
      - instruction: Run the two screens again with the same request ID. Then read the run history. Succeeded (1), cancelled (2) (3), and the references it used (4).
        help: The repeat finds the file and stops. Still one file for that request. Our picture shows only three runs. Yours shows five, two succeeded and three cancelled.
        screenshot:
          light: /screenshots/studio-human-approval/t4-run-history.light.webp
          dark: /screenshots/studio-human-approval/t4-run-history.dark.webp
          alt: The log flow's details page. Outlined 1 to 4. One Succeeded run, two Canceled runs, and the Connection references panel.
          captured: 2026-12-13
          caption: One success, two cancelled, and the references in use.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "text=Succeeded"
              - n: 2
                selector: "text=Canceled >> nth=1"
              - n: 3
                selector: "text=Canceled >> nth=0"
              - n: 4
                selector: "text=Connection references"
    result_check: "Two files: the screens and the approved folder request. Rejection, expiry and the repeat added none."
    reveal: Match the files to the requests. The screens passed the price check. The folder needed your approval, even though it cost nothing.
    check:
      question: The approval expired with no answer. What is in the log folder?
      correct:
        answer: Nothing new. No answer is not a yes.
        why: Only an approve writes. Expiry ends the run with no write.
      incorrect:
        answer: A file marked approved, because nobody objected.
        why: Oh no. Silence is not consent. That file would be a laptop nobody agreed to.
    stuck:
      - problem: Two files appeared for one request ID.
        fix: Check the folder test uses the request ID as the file name. Delete the extra file, and test the repeat again.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Who approves in this lab?
      options:
        - text: You, through the Request Desk - Approver Address setting
          correct: true
          why: Practice approvals go to your own address only.
        - text: A shared team mailbox
          correct: false
          why: Never in the lab. Real people would get practice approvals.
        - text: The agent, when the user asks nicely
          correct: false
          why: The agent cannot approve. Chat text is never an approval.
    - type: single
      question: The approval expires with no answer. What happens?
      options:
        - text: Nothing is written
          correct: true
          why: Only an approve writes. Timeout is not a yes.
        - text: The request is logged as approved
          correct: false
          why: Silence is not consent.
    - type: multiple
      question: Which keep a person in the loop without breaking the 100-second rule? Pick all that apply.
      options:
        - text: The tool previews, and a person starts the approval flow later
          correct: true
          why: That is this lab's simplification. The chat never waits.
        - text: A separate flow asks the person, after the chat has its answer
          correct: true
          why: That is the production shape. The tool call still answers at once.
        - text: The tool waits for the approval, then replies
          correct: false
          why: The call times out at 100 seconds.
finish:
  takeaways:
    - The tool replies first. In this lab you start the approval yourself. In production, a flow asks someone else.
    - Big orders and access need a yes. Silence, rejection and refusal write nothing.
    - Work out the total yourself, and check for the request ID before each write.
  cleanup:
    - Delete the test files from your private log folder.
    - Answer or cancel any approval still waiting in Approvals.
    - An expired approval stays open, and a late Approve does nothing. Cancel it. Still wanted? Run the request again.
    - Cancelled a run that was waiting on an approval? The approval stays open. Cancel it in Approvals too.
    - Turn the log flow off when you stop for the day. An import keeps each flow's state, so check it after import.
    - Keep both flows. The next step tests them and reads the credits.
sources:
  - title: Create an agent flow as a tool, the 100-second limit (Microsoft Learn, page dated 2026-10-28)
    url: https://learn.microsoft.com/microsoft-copilot-studio/advanced-flow-create
  - title: Approvals connector reference (Microsoft Learn, page dated 2024-03-01)
    url: https://learn.microsoft.com/connectors/approvals/
  - title: OneDrive for Business connector reference (Microsoft Learn, page dated 2024-03-01)
    url: https://learn.microsoft.com/connectors/onedriveforbusiness/
---

## Lab simplification: the production shape

In this lab, you start the log flow, and you approve it. That is a lab simplification. It lets you test approve, reject, expiry and retry safely, with nobody else involved. The log is your own folder, for the same reason.

A real desk does it differently:

1. The tool replies to the requester first, with a request ID. The chat never waits.
2. Then an automated flow asks an approver. It starts after the reply, or from a pending request record.
3. The approver is never the requester. The flow checks that before it asks.
4. The flow tells the requester the outcome, approved or rejected.
5. Requests live in a team store, such as a Dataverse table, never one person's folder. A key on the request ID stops a second copy.

Keep the same guards. Check the total and the request ID. If approval is needed, only a yes writes.

## What we saw on the finished starter, 2026-12-14

We ran the log flow from the Request Desk starter in a dev room. One run each. Yours should match.

| What we tried | What happened |
|---|---|
| One keyboard, a new request ID | Succeeded. One file written. |
| The same request ID again | Cancelled. Nothing written. |
| Minus three mice | Refused and cancelled. Nothing written. |
| Four laptops, then Reject | Cancelled. Nothing written. |
| Folder access, then Approve | Succeeded. One file written. |
| Four laptops, no answer | Cancelled at 10 minutes. Nothing written. The approval stayed open. |

## Practise it without a tenant

Sit in the [approver's chair](../../practice/approver-chair/). It needs no account. Decide which drafts get a yes, and why.
