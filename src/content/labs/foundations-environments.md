---
slug: foundations-environments
title: "Environments: where to build, and why not Default"
level: 100
duration: 8
persona: Architects, team leads and anyone about to build in Copilot Studio
products:
  - Copilot Studio
  - Power Platform
setup:
  floor:
    summary: Everything here works with no sign-in. You read and practise on this site.
    needs:
      - This page and the Solution Explorer page on this site.
  ceiling:
    summary: Optional. Look at the environments you can already reach. Change nothing.
    needs:
      - Copilot Studio access with a work or school account. Or ask your admin for the list.
      - The name of the environment picker in Copilot Studio is TO VERIFY.
  own_account:
    - Nothing to set. Do not create an environment for this page.
credits_estimate:
  floor: None
  ceiling: None. Reading a list uses no credits.
# A draft date, not a walk. Draft labs show "Not walked yet" on the page.
last_verified: 2026-12-13
verified_on:
  surface: This site (tenant-free tour)
  tenant: None. Facts read on Microsoft Learn, not seen in a tenant.
  locale: en-US
ui_labels: []
status: preview
successor: null
first_win_minutes: 5
prev: foundations-map
next: foundations-export-import
promise: Choose a build room for the request desk. Explain why you would not try a change in the live room.
scenario: The team wants to try a different spending limit. Find the room where a test will not change real orders.
preview: true
placeholder: true
journeys:
  - architect-tour
stage: foundations
harness: any
access: No sign-in to read
licence_name: No licence to finish. Copilot Studio only to view your environment list.
infrastructure:
  licence: optional
  environment: optional
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: A room keeps experiments away from work people rely on. Each room gets its own rules, keys and values. Without rooms, one test can break the helper everyone uses.
model:
  plain: An environment is a room. Your helpers and their data live in it. You practise in one room and show finished work in another. Agent Builder and Cowork helpers need no room at all. Rooms start at the Task path in Copilot Studio.
  architect: Each environment belongs to one tenant and one region. Copilot Studio needs a Dataverse database in the room. A room without one does not show in its environment list. Learn suggests at least three rooms. Dev and test are sandboxes; production is the production type. Default is one per tenant, and every licensed user can build there. It has system backups but no manual backup. So it is a poor room for a team's helper. A trial licence is not a room. Managed Environments is a setting an admin turns on, not a room type. It matters. Pipeline targets must be Managed Environments. An admin can also block unmanaged edits in test and production. Guard each room with a security group, a data policy and required sign-in. The Solution Explorer, part 3, lists them.
  diagram:
    src: /diagrams/foundations/rooms.svg
    alt: Four rooms side by side. Default is dashed. Dev, test and production are joined by arrows.
    text: Default is the room everyone shares. Everyone builds there and you cannot make a manual backup. It is fine to explore, but not for a team's helper. Dev is a sandbox or developer room. You build there in your own solution, and you may change things. Test is a sandbox where you prove it works. Production is where real people use it. Nobody edits in test or production. Every room has one tenant and one region.
traps:
  - trap: Building a team's helper in Default because it is already there
    type: mistake
    breaks: Anyone can build beside you, and you cannot take a manual backup. Moving it later takes extra checks.
    fix: Ask for a dev sandbox. Keep Default for quick personal tries.
  - trap: Building in an old unmanaged developer environment
    type: mistake
    breaks: Those are suspended from 15 December 2026 and deleted from 15 January 2027.
    fix: Use a sandbox from your admin, or a managed developer environment.
  - trap: Skipping the test room
    breaks: Hidden problems show up first in production, in front of real people.
    fix: Always move the same box through test first.
keep: Change helpers in Dev, never in Production. Know why not Default.
scenario_id: foundations-pick-the-rooms
exercises:
  - verb: Read
    title: Rooms, and why not Default
    minutes: 5
    tool: This page
    outcome: Name the four rooms and say why Default is not for a team's helper.
    steps:
      - instruction: Open Details near the top. Read the rooms under In plain words.
        see:
          kind: page
          says: Default, dev, test and production, side by side.
      - instruction: Find two reasons Default is a poor room for a team's helper.
        see:
          kind: page
          says: Everyone builds there. You cannot make a manual backup there.
      - instruction: Point to the room staff rely on. Which room should you change instead?
        see:
          kind: page
          says: Staff rely on Production. You change Dev instead.
    result_check: You can name the four rooms and say why Default is not for a team's helper.
    reveal: Default is fine for a quick personal try. A team's helper needs its own rooms.
    check:
      question: The Request Desk team wants to try a new helper without touching live work. Which room type fits?
      correct:
        answer: A sandbox.
        why: Sandboxes are for building and testing. They can be copied and reset.
      incorrect:
        answer: Default.
        why: Whoops! Everyone builds there, and there is no backup promise.
    stuck:
      - problem: My company only has a Default room.
        fix: Ask your Power Platform admin for a dev sandbox. Show them this page.
      - problem: I already built apps in Default. Are they wrong?
        fix: No. Default is fine for your own small tools. Move a team's app into a solution and another room. Ask your admin first.
  - verb: Practise
    title: The same box in three rooms
    minutes: 3
    tool: Solution Explorer (this site)
    outcome: Say which room you may edit, and why the numbers differ.
    steps:
      - instruction: Go to part 3 of the Solution Explorer. The link is under the finish line.
        see:
          kind: page
          says: A table with three rooms across the top.
      - instruction: Read the row that asks if you may change the helper.
        see:
          kind: page
          says: Yes in dev. No in test and production.
      - instruction: Compare the spending limits. Can one helper use different numbers in each room?
        see:
          kind: page
          says: Dev sets 50. Production sets 1000. Test sets nothing, so it uses the default, 500.
    result_check: You picked dev for edits. You can point to the spending limit in each room and explain why it can differ.
    reveal: The box is the same in every room. Only the keys and the values change.
    check:
      question: In which room may you change the helper?
      correct:
        answer: Only in dev.
        why: Test and production get the sealed box. You change dev, then ship a new version.
      incorrect:
        answer: In test, to fix a bug fast.
        why: Oh no, a flat tyre! An edit in test hides the next release.
    stuck:
      - problem: The table is wide on my phone.
        fix: Swipe the table sideways. Each row reads left to right.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: What is an environment, in plain words?
      options:
        - text: A room where helpers and their data live
          correct: true
          why: You build in one room and test in another.
        - text: A licence
          correct: false
          why: A trial licence is not a room. You still need a room to build in.
        - text: A solution
          correct: false
          why: A solution is the box. The room holds the box.
    - type: multiple
      question: Why is Default a poor room for a team's helper? Pick all that apply.
      options:
        - text: Every licensed user can build there
          correct: true
          why: Anyone can build beside you.
        - text: You cannot make a manual backup there
          correct: true
          why: It has system backups, but no manual backup.
        - text: It cannot hold any helpers
          correct: false
          why: It can. That is why people build there by mistake.
    - type: single
      question: Which rooms does Microsoft Learn suggest, at least?
      options:
        - text: Dev, test and production
          correct: true
          why: Build in dev, prove in test, run in production.
        - text: Default, trial and production
          correct: false
          why: Default is shared, and a trial ends.
        - text: One room is enough
          correct: false
          why: One room mixes experiments with work people rely on.
finish:
  takeaways:
    - An environment is a room. Build in dev, prove in test, run in production.
    - Keep a team's helper out of Default.
    - A trial licence is not a room. Managed Environments is a setting, not a room.
  cleanup:
    - Nothing to remove. You created nothing.
sources:
  - title: Environments overview (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/environments-overview
  - title: Important changes coming (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/important-changes-coming
  - title: Managed Environments overview (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/managed-environment-overview
  - title: Manage the default environment (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/guidance/adoption/manage-default-environment
  - title: Work with environments in Copilot Studio (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/environments-first-run-experience
  - title: Create an environment (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/create-environment
---
