---
slug: foundations-connection-references
title: Connections and connection references
level: 200
duration: 20
persona: A maker or architect wiring the Request Desk Helper to OneDrive and Approvals
products:
  - Power Apps
  - Power Automate
  - Power Platform
setup:
  floor:
    summary: You make two named connection references and a log flow that a person starts. Its first connector step only reads.
    needs:
      - Your solution, Request Desk Helper, from the solution step.
      - The private Request Desk Lab folder with its log folder, from the setup mission.
      - OneDrive for Business and Approvals allowed by your data policy. Your build card says.
  ceiling:
    summary: Importing into a test room is the autonomous path's job. This page shows what that import screen looks like.
    needs:
      - A second, non-default test environment, with its own connections made first.
  own_account:
    - Our route proof saw the reference panel on screen. Display name, Name, Add a description, Connector, Connection, Refresh, Save and Close.
    - Your connections sign in as you. They reach only your own private folder.
    - Seen on 2026-12-14. A step's dots menu lists Connection references, with yours ticked. The flow's details page lists them too.
credits_estimate:
  floor: None in a manual test run. Not measured by us yet.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Power Apps solutions and Power Automate (web). Two steps seen on screen in the task route proof.
  tenant: Not walked as a lesson yet. The route proof ran in a demo tenant.
  locale: en-US
ui_labels:
  - onedrive-for-business
  - onedrive-get-file-metadata-using-path
  - pa-flow-run-started
  - pa-run-flow
  - pp-connection-reference
  - pp-cr-display-name
  - pp-objects-connection-references
  - pp-reestablish-connections
  - pp-switch-account
status: preview
successor: null
first_win_minutes: 5
prev: studio-workflow-tool
next: foundations-environment-variables
promise: Your log flow reads its folder through a connection reference you named. You can prove which reference it uses.
scenario: Approved requests must land in a log. The desk uses labels it can rebind in any room, never a person's own key.
preview: true
placeholder: true
journeys:
  - task-agent
  - architect-tour
stage: foundations
harness: standard
access: Power Apps and Power Automate in your environment
licence_name: Copilot Studio with a work account. A trial licence can build and test.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: needed
  environment_variable: not-needed
  credits: not-needed
why: Moving a helper to test should mean plugging in test's key, not editing every step. A named reference makes that a short job. Without one, the helper fails after import, or runs as someone who has left.
model:
  plain: A connection is your key to a service. A connection reference is a label that says use the key for OneDrive here. The label travels in the box. The key stays in the room.
  architect: >-
    A connection is a saved sign-in for one connector. It is tied to one identity, and it stays in its environment. A connection reference is a solution part that points at a connection. It carries the connector and a name, not the connection or the password. Each room binds it to its own connection. Make each target's connections before you import, so you choose the identity on purpose.

    Learn says the import lets you pick a connection, or make one if none exists. In our route proof, test connections already existed. The import picked them by itself, with green checks. Its row menu offered only Switch account. A command-line or pipeline import binds references and values from a deployment settings file instead. Power Automate may reuse an existing reference, so make and name your own. A managed import keeps each flow in the state it was exported in. It does not turn flows on. Check each flow after import. The person who turns a flow on must own, or be shared, every connection it uses.
  diagram:
    src: /diagrams/task-path-reference.svg
    alt: Two rooms, dev and test. The same solution box sits in each, holding a label for the OneDrive log. In each room the label points to that room's own key.
    text: The solution box carries the label. In dev it points to your key. In test it points to test's own key, made before the import. The key never leaves its room.
traps:
  - trap: Letting the designer make a reference for you.
    type: skip
    breaks: You get a name like OneDrive for Business 2a9f, maybe in another solution. Nobody knows what it is for.
    fix: Make and name your own references first. Then point each step at one.
  - trap: Importing before the target has its connections.
    type: skip
    breaks: You make connections mid-import. You may sign in as the wrong person.
    fix: Make the target's connections first, as the right account. Then import, and read the green checks.
  - trap: Using one person's connection for a team helper.
    type: mistake
    breaks: When that person leaves or changes a password, the helper stops.
    fix: Decide who owns each connection on purpose. A service account, or each user. In this lab, it is you.
  - trap: Thinking the key travels in the solution.
    type: mistake
    breaks: After import, a flow with no connection bound there fails when it runs.
    fix: Plan the binding for every target room. After import, check each flow's state and its connections.
keep: Two named connection references in your solution. A log flow whose first step reads through one of them.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Make
    title: Two named connection references
    minutes: 7
    tool: Power Apps solutions
    outcome: Make Request Desk - OneDrive - Request Log and Request Desk - Approvals - Desk Lead, inside your solution.
    steps:
      - instruction: Open Request Desk Helper in Power Apps. Select the new button, then more, then {{ui:pp-connection-reference}} (1).
        help: Make it from inside your solution, so it lands in your box with your prefix.
        screenshot:
          light: /screenshots/foundations-connection-references/f8-new-connection-reference.light.webp
          dark: /screenshots/foundations-connection-references/f8-new-connection-reference.dark.webp
          alt: The solution's New menu with More open. Connection Reference is outlined.
          captured: 2026-12-14
          caption: Connection Reference, in the new menu.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 609
                  y: 515
                  width: 237
                  height: 58
      - instruction: Type Request Desk - OneDrive - Request Log in {{ui:pp-cr-display-name}} (1). Pick {{ui:onedrive-for-business}} as the connector (2). Pick your connection (3). Save.
        help: The name fills in with your prefix, like rqd_RequestDesk_OneDrive_RequestLog. No connection yet? Make one with your work account, then refresh.
        screenshot:
          light: /screenshots/foundations-connection-references/f4-connection-reference.light.webp
          dark: /screenshots/foundations-connection-references/f4-connection-reference.dark.webp
          alt: The connection reference panel. Outlined 1 to 3. Display name, the Connector box showing OneDrive for Business, and Connection.
          captured: 2026-12-13
          caption: Display name, connector, then your connection.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "role=textbox[name='Display name']"
              - n: 2
                selector: "text=Connector"
              - n: 3
                selector: "text=Connection"
      - instruction: Make a second one the same way. Call it Request Desk - Approvals - Desk Lead, with the Approvals connector.
        prompt: "Add a description: Sends approvals to the desk lead. Each environment binds its own connection."
        help: Observed 2026-12-14. An Approvals connection is ready at once, with no sign-in. OneDrive asks you to sign in.
        see:
          kind: page
          says: Two references, each named by connector and purpose. Never by a person.
    result_check: Both references are listed in your solution, each bound to your own connection.
    reveal: The references are labels in your box. Your connections, the keys, stay in this room.
    check:
      question: The box moves to test. What does the label carry there?
      correct:
        answer: The connector and a name. Test binds it to its own connection.
        why: The reference travels in the solution. The key, with its sign-in, never does.
      incorrect:
        answer: Your sign-in, so test can use it too.
        why: Whoops. Credentials never travel. Test binds its own key.
    stuck:
      - problem: I cannot make a new connection.
        fix: Your data policy may block the connector. Check your build card. Ask IT, or read along.
  - verb: Bind
    title: A log flow a person starts
    minutes: 7
    tool: Power Automate, inside your solution
    outcome: Make the log flow, and give it one read-only OneDrive step that uses your reference.
    steps:
      - instruction: In your solution, make a new instant cloud flow called Request Desk - Log Approved Request. A person starts it by hand.
        help: Give it three text inputs, request_id, item_code and quantity. The desk lead types them in. The labels on the way are TO VERIFY.
        see:
          kind: page
          says: This flow is not an agent tool. A person starts it, so it may wait as long as a person takes.
      - instruction: Add {{ui:onedrive-get-file-metadata-using-path}}. Name it Get log file (1). Its path is /Request Desk Lab/log/, the request ID, then .json.
        help: It only reads. It is the same duplicate check the finished starter uses. Our picture uses the log folder setting, which you make in the next step.
        screenshot:
          light: /screenshots/foundations-connection-references/f8-read-log-folder-step.light.webp
          dark: /screenshots/foundations-connection-references/f8-read-log-folder-step.dark.webp
          alt: The Check Logged Request flow. The Get log file step is outlined. Its file path is the log folder setting plus the request ID.
          captured: 2026-12-14
          caption: A read-only OneDrive step on your log folder.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 576
                  y: 231
                  width: 763
                  height: 142
      - instruction: Check the step uses Request Desk - OneDrive - Request Log (1). Save the flow.
        help: The designer may have made or reused another one. Point the step at yours. Open the step's dots menu. Under Connection references, yours is ticked.
        screenshot:
          light: /screenshots/foundations-connection-references/f8-step-uses-reference.light.webp
          dark: /screenshots/foundations-connection-references/f8-step-uses-reference.dark.webp
          alt: The step menu. Under Connection references, BB-TEST Request Desk - OneDrive - Request Log is ticked and outlined.
          captured: 2026-12-14
          caption: The step names your reference, not a made-up one.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1327
                  y: 684
                  width: 403
                  height: 104
    result_check: The log flow is saved in your solution. Its OneDrive step reads through your named reference.
    reveal: The step names a label, not a key. Change the key behind the label, and the step never needs editing.
    check:
      question: The designer made a reference called OneDrive for Business 2a9f. What do you do?
      correct:
        answer: Point the step at your named reference. Remove the spare one if nothing uses it.
        why: One named reference per purpose keeps the box clear and the binding obvious.
      incorrect:
        answer: Keep both. More is safer.
        why: Not so. Two references means two bindings to set, and one may be forgotten.
    stuck:
      - problem: Saving fails and names a connection reference.
        fix: A step has no connection yet. Our own runs saw this. Bind the step, then save again.
  - verb: Prove
    title: Membership, binding and a run
    minutes: 6
    tool: Power Apps and Power Automate
    outcome: Show both references are in the box and bound. Run the flow once. See what a test import asks for.
    steps:
      - instruction: In your solution's objects, open {{ui:pp-objects-connection-references}} (1). Both names are there. Look for any spare one.
        screenshot:
          light: /screenshots/foundations-connection-references/f8-connection-references-list.light.webp
          dark: /screenshots/foundations-connection-references/f8-connection-references-list.dark.webp
          alt: The solution objects. Connection references (2) is outlined. Two BB-TEST Request Desk references are listed.
          captured: 2026-12-14
          caption: Two named references, inside the box.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 54
                  y: 419
                  width: 311
                  height: 52
      - instruction: Run the log flow once. Choose {{ui:pa-run-flow}}, with any request ID. Wait for {{ui:pa-flow-run-started}}
        help: A new request ID has no file yet. So Get log file stops the run with not found. That is expected. It signed in and looked. Nothing is written.
        see:
          kind: page
          says: A run that reads and writes nothing proves the binding is real.
      - instruction: Look at what a test import will show. Read the {{ui:pp-reestablish-connections}} step (2) (3), and its row menu (1).
        help: Our route proof made test connections first. The import picked them by itself, with green checks. The menu offered only {{ui:pp-switch-account}}. Learn says that with no connection, the import lets you make one.
        screenshot:
          light: /screenshots/foundations-connection-references/f4-import-connections.light.webp
          dark: /screenshots/foundations-connection-references/f4-import-connections.dark.webp
          alt: The Import a solution Connections step. Outlined 1 to 3. The row menu, the OneDrive reference and the Approvals reference, each with a green check.
          captured: 2026-12-13
          caption: Our test import. Green checks, and only a Switch account menu.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "role=button[name='More']"
              - n: 2
                selector: "text=Request Desk - OneDrive - Request Log"
              - n: 3
                selector: "text=Request Desk - Approvals - Desk Lead"
    result_check: Both references are in the solution. The flow ran once and wrote nothing. Test needs its own connections first.
    reveal: Membership, binding and a run are the three proofs. The import screen is the fourth, in the next room.
    check:
      question: You are about to import into test. What should you make there first?
      correct:
        answer: Test's own connections, for OneDrive and Approvals.
        why: Learn says the import lets you pick or make a connection. Making them first is faster, and you choose the identity on purpose.
      incorrect:
        answer: Nothing. Let the import sort it out.
        why: It can, but you would sign in mid-import, maybe as the wrong person. Make them first, then read the green checks.
    stuck:
      - problem: The run fails on the OneDrive step.
        fix: Check the folder is /Request Desk Lab/log in your own OneDrive. Pick it with the folder button.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Which one travels inside the solution?
      options:
        - text: The connection reference
          correct: true
          why: It is a solution part. It carries the connector and a name.
        - text: The connection
          correct: false
          why: The connection holds a sign-in. It stays in its environment.
    - type: multiple
      question: What proves a reference is right? Pick all that apply.
      options:
        - text: It is listed in your solution
          correct: true
          why: Membership is the first proof.
        - text: The flow's step uses it
          correct: true
          why: The binding is the second proof.
        - text: A new run works through it
          correct: true
          why: The run is the third proof.
        - text: Its name looks right
          correct: false
          why: A name proves nothing on its own.
    - type: single
      question: Who must own or share each connection, so a flow can be turned on?
      options:
        - text: The person who turns the flow on
          correct: true
          why: Learn says the flow fails to turn on otherwise.
        - text: Anyone in the same environment
          correct: false
          why: No. Being in the room is not enough. The connection must be theirs or shared with them.
finish:
  takeaways:
    - A connection is a key. It stays in its room.
    - A connection reference is a label. It travels in the box.
    - Make the target's keys before you import, then read the green checks.
  cleanup:
    - Keep both references and the log flow. The approval step builds on them.
    - Remove any spare reference that nothing uses.
sources:
  - title: Create a connection reference (Microsoft Learn, page dated 2026-01-09)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/create-connection-reference
  - title: Import solutions and connection references (Microsoft Learn, page dated 2026-05-08)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/import-update-export-solutions
  - title: OneDrive for Business connector reference (Microsoft Learn, page dated 2024-03-01)
    url: https://learn.microsoft.com/connectors/onedriveforbusiness/
  - title: Copilot Studio export and import with solutions (Microsoft Learn, page dated 2026-04-30)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-solutions-import-export
---

## Best practice

- Name each reference by connector and purpose, never by person or environment. Request Desk - OneDrive - Request Log, with a schema name like rqd_RequestDesk_OneDrive_RequestLog.
- One reference for each connector and purpose, made inside your own solution.
- Make each target's connections before you import. Then read every green check.
- A command-line or pipeline import binds references and values from a deployment settings file. The Request Desk starter has a template.
- After every import, check each flow's state. It keeps the state it was exported in. Our evidence run saw an import leave a flow off.
- Decide who owns each connection. A service account for a team helper. Each user, where the flow acts as them.
- The account that deploys a solution does not sign in to connectors at run time. Bind runtime connections on their own.
- A release gate we use fails a solution when a connection reference is missing.

## Practise it without a tenant

In the [Solution Explorer](../../solution-explorer/) import walk-through, bind two references to two keys. Then skip one, and see which step fails.
