---
slug: studio-setup-mission
title: "Setup mission - account, environment and access checks"
level: 200
duration: 25
persona: A team member asked to build the Request Desk Helper in Copilot Studio
products:
  - Copilot Studio
setup:
  floor:
    summary: You check what your work account can reach. You build nothing yet, so nothing can go wrong.
    needs:
      - A work or school account that can open Copilot Studio. A trial licence is enough to build and test.
      - The Request Desk pack. It is a zip with fictional files.
      - A computer with a web browser. Not a phone.
  ceiling:
    summary: If no good environment shows, your admin makes one for you.
    needs:
      - An admin who can make you a new sandbox with Dataverse.
  own_account:
    - Copilot Studio lists only environments with Dataverse where you can create things.
    - New developer environments of the old, unmanaged kind stopped on 15 November 2026. Old ones are suspended from 15 December 2026.
    - A trial licence lets you build and test. It cannot publish an agent. It is not an environment.
    - Your admin's data policy decides which connectors you may use. Ask before you build.
  cost:
    could_cost:
      - Nothing in this step. You only look and ask.
      - Later steps test in the test pane. Learn says test chat on the standard harness is not billed.
    limit:
      - Ask who pays for Copilot Credits in your environment. Write the answer on your build card.
      - Ask who to call if credits run out. Then a stop does not surprise you.
credits_estimate:
  floor: None. This step runs nothing.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio (web), standard harness route, from Microsoft Learn only
  tenant: Not walked in a tenant yet
  locale: en-US
ui_labels:
  - copilot-studio
status: preview
successor: null
first_win_minutes: 5
prev: null
next: foundations-publisher
promise: Fill in the Request Desk build card. Decide whether to build, ask IT or practise first.
scenario: Before a single request lands, find a private home for the log. Who can build there and who pays?
preview: true
journeys:
  - task-agent
stage: task
harness: standard
access: Copilot Studio and a non-default environment
licence_name: Copilot Studio with a work account. A trial licence can build and test, not publish.
infrastructure:
  licence: needed
  environment: needed
  solution: optional
  publisher: optional
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: An order log should not be open to the whole office. Check the folder and the rules before you put any files there.
model:
  plain: An environment is a room where your helper and its data live. You build in a quiet practice room, not the busy shared one.
  architect: Each environment has zero or one Dataverse database. Copilot Studio lists only environments with one, where you can create. Default is shared by every licensed maker. You cannot make a manual backup of it. Its system backup cannot be restored over it. So build in a non-default sandbox or a managed developer environment. Check four things first. Your rights, the data policy, who pays, and a private place for sample files. The connection itself comes later, in the connection references step.
  diagram:
    src: /diagrams/task-path-rooms.svg
    alt: Three rooms side by side. Default is crossed out, with everyone in it. A dev room holds your solution. A test room comes later.
    text: The Default room is shared by everyone and has no manual backup, so you skip it. You build in your own dev room. A separate test room comes later, when you move the finished helper.
traps:
  - trap: Building in the Default environment because it is already there.
    type: mistake
    breaks: Everyone can build beside you. There is no manual backup. Moving the helper later needs extra packing and checks.
    fix: Use a sandbox or a managed developer environment that is not Default.
  - trap: Using an old free developer environment.
    type: mistake
    breaks: Old unmanaged developer environments are suspended from 15 December 2026 and deleted from 15 January 2027. Your work could vanish.
    fix: Ask IT for a sandbox, or a managed developer environment.
  - trap: Treating a trial licence as a place to build.
    type: mistake
    breaks: A trial licence lets you into Copilot Studio. It is not an environment. You still have nowhere safe to build.
    fix: Write the licence and the environment as two separate lines on your card.
  - trap: Skipping the data policy question.
    type: skip
    breaks: Your workflow can be blocked the day you add a second connector.
    fix: Ask which connectors sit in the same group before you build. The message in exercise 2 asks for you.
keep: A build card with your environment, rights, data rules, funding and private folder. Use it when you name the team that owns the helper.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Find
    title: Your build environment
    minutes: 10
    tool: Copilot Studio in a browser
    outcome: Name one environment that is not Default, has Dataverse, and lets you create agents.
    steps:
      - instruction: Go to copilotstudio.microsoft.com in a browser on a computer. Sign in with your work or school account. Home shows the Agent card (1).
        help: You see {{ui:copilot-studio}} open on its home page. Not this? Check you used your work account, not a personal one.
        screenshot:
          light: /screenshots/studio-setup-mission/t0-studio-home.light.webp
          dark: /screenshots/studio-setup-mission/t0-studio-home.dark.webp
          alt: "Copilot Studio home, with the prompt box and the Agent, Workflow and App (preview) cards. The Agent card is outlined. The user name is blacked out."
          captured: 2026-12-14
          caption: Copilot Studio home, signed in with your work account.
          highlight:
            - n: 1
              box: { x: 533, y: 487, width: 304, height: 320 }
      - instruction: Select the environment button at the foot of the left rail (1). The Switch environment panel opens.
        help: The panel lists Current environment, Recently used and All environments, each with its type. Learn says it shows only environments where you can create things.
        screenshot:
          light: /screenshots/studio-setup-mission/t0-environment-picker.light.webp
          dark: /screenshots/studio-setup-mission/t0-environment-picker.dark.webp
          alt: Copilot Studio home with the Switch environment panel open. The environment button at the foot of the left rail is outlined.
          captured: 2026-12-14
          caption: The environment picker, open. It sits at the bottom left.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 8
                  y: 887
                  width: 63
                  height: 63
      - instruction: Read the list. Cross out the one marked default. Cross out any old developer environment you made yourself.
        help: Not sure what kind an environment is? Write ask IT next to it. Do not guess.
        see:
          kind: page
          says: The trap list below explains why Default and old developer environments are crossed out.
      - instruction: Pick a sandbox or managed developer environment from the list (1). Note its name for your build card.
        help: The page reloads in that environment. Every later step happens here. The list does not show if a developer environment is managed. Unsure? Ask IT. If none is left, pick the ask IT verdict in exercise 3.
        screenshot:
          light: /screenshots/studio-setup-mission/t0-pick-environment.light.webp
          dark: /screenshots/studio-setup-mission/t0-pick-environment.dark.webp
          alt: The Switch environment panel. Under All environments, the sandbox BB-TEST Task Dev is outlined.
          captured: 2026-12-14
          caption: One non-default environment, chosen. Write its name down.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 83
                  y: 777
                  width: 406
                  height: 63
    result_check: You noted one environment name. It is not Default, and it shows in the {{ui:copilot-studio}} list.
    reveal: If an environment shows in that list, it has Dataverse and you can create there. That is most of the setup done.
    check:
      question: Only one environment shows, and it is marked default. What do you do?
      correct:
        answer: Stop. Ask IT for a sandbox or a managed developer environment.
        why: Default is shared by everyone, with no manual backup. It is a poor home for a project.
      incorrect:
        answer: Build in Default for now, and move it later.
        why: Oops. Moving later means extra packing and checks. Start in the right room.
    stuck:
      - problem: I see a message that I have no permission to any environment.
        fix: Learn lists this error. Ask IT to give you an environment, or to add you as a maker in one.
      - problem: The list is empty, or only shows Default.
        fix: Pick the ask IT verdict in exercise 3. Send the message in exercise 2.
  - verb: Check
    title: Rights, rules and who pays
    minutes: 10
    tool: The build card and a message to IT
    outcome: Know whether you may build here, which connectors you may use, and who pays for credits.
    steps:
      - instruction: Unzip the Request Desk pack from Before you start. In build-card.md, fill in Where you build.
        see:
          kind: file
          file: build-card.md
          says: The card has a short table for each check. The first one is Where you build.
          lines: 10
          start: 6
      - instruction: Draft this note for IT. Add your environment name and check the questions before you use it.
        help: No environment yet? Change the first line. Ask IT to make you a sandbox with Dataverse.
        prompt: |-
          Hi. I am starting the Request Desk lab in Copilot Studio, in the environment named [your environment].
          Please can you confirm three things?
          1. I may create agents, solutions and flows there.
          2. The data policy puts OneDrive for Business, Approvals and uploaded knowledge files in the same group.
          3. Who pays for Copilot Credits there, and who I ask if they run out.
          The lab uses made-up data only. Nothing is shared or sent to anyone else. Thank you.
        see:
          kind: page
          says: The message asks three questions. Your admin can answer them in one reply.
      - instruction: Write the answers on the card, under What you may use and Who pays. Write ask IT where you are not sure.
        see:
          kind: file
          file: build-card.md
          says: These two parts list the connectors this path uses, and who pays.
          lines: 18
          start: 16
    result_check: Your card says what you may use and who pays. Every gap says ask IT.
    reveal: Uploaded files, OneDrive and Approvals are three separate connectors in a data policy. They must sit in the same group, or one helper cannot use them together.
    check:
      question: Your admin says OneDrive is in the Business group and Approvals is in Non-business. What happens?
      correct:
        answer: One flow cannot use both. Ask for them in the same group before you build.
        why: A data policy stops connectors in different groups from sharing data in one flow.
      incorrect:
        answer: Nothing. Business only means the connector is allowed.
        why: Not quite. The groups are labels. What matters is that your connectors sit together.
    stuck:
      - problem: My admin has not replied yet.
        fix: Carry on to the next steps. Mark the gaps ask IT. Do not add a connector until you know.
  - verb: Prepare
    title: A private home for the practice files
    minutes: 5
    tool: OneDrive in a browser
    outcome: Make a log folder only you can open.
    steps:
      - instruction: Find the unzipped Request Desk pack. If you need it, the download is in Before you start.
        help: The pack has nine files. The catalogue is for the agent. The price list is for the flows.
        see:
          kind: page
          says: The download link sits in Before you start, under the two paths.
      - instruction: In your own OneDrive, make a folder called Request Desk Lab. Inside it, make a folder called log (1).
        help: Use OneDrive for work, not a shared team site. Later, one file per approved request lands in log. Nobody else needs it.
        screenshot:
          light: /screenshots/studio-setup-mission/t0-onedrive-log-folder.light.webp
          dark: /screenshots/studio-setup-mission/t0-onedrive-log-folder.dark.webp
          alt: OneDrive, My files, Request Desk Lab. The log folder row, shared as Private, is outlined.
          captured: 2026-12-14
          caption: A log folder inside your private Request Desk Lab folder.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 439
                  y: 289
                  width: 1417
                  height: 67
      - instruction: Check the folder is not shared. Write its name on the card. Then circle your verdict.
        help: Go means every check has an answer. Ask IT means one is missing. Practise means you cannot build yet.
        see:
          kind: file
          file: build-card.md
          says: The verdict has three choices. Go, Ask IT or Practise.
          lines: 7
          start: 50
    result_check: Only you can open the log folder. Your card ends with Go, Ask IT or Practise.
    reveal: Ask IT and Practise are good results. They stop you building something you would have to throw away.
    check:
      question: Where should the practice log live?
      correct:
        answer: In a folder only you can open.
        why: It is practice data. Nobody else needs it, and you will delete it at the end.
      incorrect:
        answer: In the team's shared folder, so others can watch it fill up.
        why: Whoops. Practice files in a shared place get copied and trusted. Keep them private.
    stuck:
      - problem: I cannot make folders in OneDrive.
        fix: Ask IT if OneDrive is on for you. Until then, keep the file on your computer and read along.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: Why do we not build the Request Desk Helper in the Default environment? Pick all that apply.
      options:
        - text: Every licensed maker can build there, beside you
          correct: true
          why: Default is shared. Your parts sit among everyone else's.
        - text: You cannot make a manual backup of it
          correct: true
          why: Learn says Default has no manual backup. Its system backup cannot be restored over it.
        - text: Copilot Studio refuses to make agents in Default
          correct: false
          why: It does not refuse. It is just a poor place for a project.
    - type: single
      question: Which environments does the Copilot Studio list show you?
      options:
        - text: Only environments with Dataverse where you can create things
          correct: true
          why: That is what Learn says. If yours is missing, you cannot build there yet.
        - text: Every environment in your organisation
          correct: false
          why: No. It hides ones without Dataverse, and ones where you cannot create.
        - text: Only environments you made yourself
          correct: false
          why: No. Your admin can make one for you and it still shows.
    - type: single
      question: You made a free developer environment last year. What happens to it in December 2026?
      options:
        - text: It is suspended from 15 December, then deleted from 15 January 2027
          correct: true
          why: Learn lists these dates for the old, unmanaged kind. Do not build the lab in one.
        - text: It turns into a sandbox environment
          correct: false
          why: No. It is suspended. Only managed developer environments carry on.
        - text: Nothing changes for it
          correct: false
          why: Not so. Learn lists the suspension and deletion dates.
finish:
  takeaways:
    - You build in your own environment, never in Default.
    - A trial licence and an environment are two different things.
    - Ask about the data policy and credits before you build, not after.
  cleanup:
    - Nothing to remove yet. You only looked and asked.
    - Keep the build card and the private folder for the next steps.
sources:
  - title: Environments overview (Microsoft Learn, page dated 2026-10-08)
    url: https://learn.microsoft.com/power-platform/admin/environments-overview
  - title: Important changes coming, developer environments (Microsoft Learn, page dated 2026-12-11)
    url: https://learn.microsoft.com/power-platform/important-changes-coming
  - title: Create and delete agents, environment errors (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-first-bot
  - title: Licensing for the standard harness, trial limits (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/billing-licensing
  - title: Data policies for Copilot Studio (Microsoft Learn, page dated 2026-10-01)
    url: https://learn.microsoft.com/microsoft-copilot-studio/admin-data-loss-prevention
---

## Shortcut: import the finished Request Desk Helper

Want to see where the path ends before you build? Import the finished Request Desk Helper. It uses this path's names, prices and test set. Import it only into a spare sandbox, never your build room. Make the OneDrive and Approvals connections there first. The README lists the values to set and the checks to run. Then build your own, step by step, from the next page.

We built and tested it in a dev room on 2026-12-14. A managed import into a second environment has not been run yet.

<ul class="bb-starter-files">
<li><a href="../../downloads/request-desk-starter/RequestDeskHelper_1_0_0_0_managed.zip" download>The managed solution, for a sandbox or test room</a><br><small class="file-hint" data-file-hint>A solution file. Import it in Power Apps. Do not open the ZIP.</small></li>
<li><a href="../../downloads/request-desk-starter/RequestDeskHelper_1_0_0_0.zip" download>The unmanaged solution, for your own dev room only</a><br><small class="file-hint" data-file-hint>A solution file. Import it in Power Apps. Do not open the ZIP.</small></li>
<li><a href="../../downloads/request-desk-starter/README.md" download>The starter's README</a><br><small class="file-hint" data-file-hint>Plain text notes. Any text app opens it.</small></li>
</ul>
