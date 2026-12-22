---
slug: foundations-map
title: The Power Platform world in one picture
level: 100
duration: 15
persona: Architects, team leads and anyone about to build in Copilot Studio
products:
  - Copilot Studio
  - Power Platform
setup:
  floor:
    summary: Everything here works with no sign-in. You read one map and practise on this site.
    needs:
      - This page and the Solution Explorer page on this site.
      - Paper and a pen, or a note app.
  ceiling:
    summary: Optional. Ask your Power Platform admin where your team may build.
    needs:
      - A short chat with your admin. You need no access to read this page.
  own_account:
    - Nothing to set. This page needs no account.
credits_estimate:
  floor: None
  ceiling: None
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
prev: null
next: foundations-environments
promise: "Map two jobs: answering a handbook question and logging a request. Decide which needs a solution."
scenario: Trace each job from the staff member's question to the result. Which helper must do more than read?
preview: true
placeholder: true
journeys:
  - architect-tour
stage: foundations
harness: any
access: No sign-in to read
licence_name: None. You read and practise on this site, with no sign-in.
infrastructure:
  licence: not-needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: People build helpers in the wrong place. Later they find they cannot move, share or govern them. The map stops that before the first click.
model:
  plain: There are two places. In Microsoft Copilot, helpers need no boxes. In the Power Platform, builders pack each helper into a labelled box, so it can move.
  architect: Ask one question first. Where does the thing you make live? Agent Builder agents and Cowork skills live on the Microsoft 365 side. Copilot Studio agents live in a Power Platform environment, inside a solution. Make your own solution the preferred one, or new agents land in the Default Solution. The solution carries the parts and their labels. Each room keeps its own keys and values.
  diagram:
    src: /diagrams/foundations/world-map.svg
    alt: A map with two sides. The Microsoft 365 side has no environment. The Power Platform side has dev, test and production rooms.
    text: Your organisation has one tenant. On the Microsoft 365 side, three things need no environment and no solution. They are Copilot Chat, Agent Builder agents and Cowork skills. On the Power Platform side, Copilot Studio builds in rooms called environments. You build in dev, inside your own solution. The box moves to test, then to production. Keys and values stay in each room. Data policies, roles and sharing guard each room. Copilot Credits pay for the runs.
traps:
  - trap: Building a handbook helper in Copilot Studio because it feels more serious
    type: mistake
    breaks: It costs credits, a room and governance work it never needed.
    fix: Build it in Agent Builder. Move to Copilot Studio only when it must act, not just answer.
  - trap: Skipping the map, then building a task agent in Default
    breaks: Moving it later means extra checks on every part and its name.
    fix: Pick a dev room and your own solution before the first click.
keep: "A map for the team: handbook answers in Agent Builder, the request flow in Copilot Studio. Mark what travels with the solution."
scenario_id: foundations-where-it-lives
exercises:
  - verb: Read
    title: The map and its words
    minutes: 5
    tool: This page
    outcome: Match the two desk jobs to the two sides of the map.
    steps:
      - instruction: Open Details near the top. Follow the map under In plain words.
        help: Start with a question about leave.
        see:
          kind: page
          says: The map shows two sides. Microsoft 365 is on the left. The Power Platform is on the right.
      - instruction: Find where Agent Builder agents and Cowork skills live.
        see:
          kind: page
          says: Both sit on the Microsoft 365 side. No environment and no solution.
      - instruction: Find the three rooms on the Power Platform side.
        see:
          kind: page
          says: Dev, test and production. The same box moves from left to right.
    result_check: You can point at each side and say what lives there.
    reveal: One question decides almost everything. Where does the thing you make live?
    check:
      question: Your helper only answers from your team's handbook. What do you build it in?
      correct:
        answer: Agent Builder, on the Microsoft 365 side.
        why: A helper that only answers needs no room and no box.
      incorrect:
        answer: Copilot Studio, in a new environment.
        why: Not for this helper. In this course, environments start at the task path, when a helper must act.
    stuck:
      - problem: The map is too small on my phone.
        fix: Read the words under it. They say the same thing.
  - verb: Sort
    title: Six things into two piles
    minutes: 6
    tool: Paper and a pen
    outcome: Put six things in the right pile, with all six right.
    steps:
      - instruction: Write two headings on paper. Goes in a box, and Needs no box.
        see:
          kind: page
          says: Two empty piles, side by side.
      - instruction: Sort six things. An Agent Builder agent, a Cowork skill, a Copilot Studio agent. A workflow, a canvas app, a Teams chat.
        help: A canvas app is a screen you design in Power Apps. A Teams chat is people talking.
        see:
          kind: page
          says: Six things. Each one goes in one pile.
      - instruction: Check the answer in the help. Count three things in each pile.
        help: Goes in a box, a solution. The Copilot Studio agent, the workflow and the canvas app. Needs no box. The Agent Builder agent, the Cowork skill and the Teams chat.
        see:
          kind: page
          says: Three things in each pile.
    result_check: Three things in each pile, and all six are right.
    reveal: The Power Platform things go in a box so they can move together. The rest never need one.
    check:
      question: You write a Cowork skill for yourself. Where does it live?
      correct:
        answer: In your OneDrive. It needs no box.
        why: Personal Cowork skills live in OneDrive. Plugins have their own admin controls.
      incorrect:
        answer: In a solution, like a Copilot Studio agent.
        why: Whoops! Cowork skills never use a solution.
    stuck:
      - problem: I am not sure where a workflow goes.
        fix: A workflow a Copilot Studio agent calls lives in the Power Platform. It goes in the box.
  - verb: Try
    title: The Solution Explorer
    minutes: 4
    tool: Solution Explorer (this site)
    outcome: Name one thing that travels in the box, and one that stays behind.
    steps:
      - instruction: Go to the Solution Explorer. The link is under the finish line.
        see:
          kind: page
          says: A made-up solution called Request Desk Helper.
      - instruction: Read part 1. Find the prefix at the front of each inside name.
        see:
          kind: page
          says: Most inside names start with rqd_. Workflows show none.
      - instruction: Use part 2 to name one thing you would move and one you would leave behind.
        see:
          kind: page
          says: Labels and note names travel. The keys stay in each room.
    result_check: Your map shows which part moves with the solution. The key stays in its room.
    reveal: The box carries labels, not keys. That is why a helper can move safely.
    check:
      question: Which travels inside the solution, the connection or the connection reference?
      correct:
        answer: The connection reference.
        why: It is the label. The connection is the key, and it stays in each room.
      incorrect:
        answer: The connection.
        why: Oh no, a flat tyre! A connection is a saved sign-in. It never travels.
    stuck:
      - problem: The Solution Explorer page looks long.
        fix: Read parts 1 and 2 only. The rest comes in later steps.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: What do you need to build a helper that only answers from your handbook?
      options:
        - text: Agent Builder in Microsoft Copilot
          correct: true
          why: A helper that only answers lives on the Microsoft 365 side.
        - text: An environment
          correct: false
          why: Not for this helper. In this course, environments start at the task path.
        - text: A solution
          correct: false
          why: Not for this helper. An Agent Builder agent needs no solution.
        - text: A publisher
          correct: false
          why: Not for this helper. In this course, publishers start at the task path.
    - type: multiple
      question: Which of these live on the Power Platform side? Pick all that apply.
      options:
        - text: A Copilot Studio agent that logs requests
          correct: true
          why: Copilot Studio agents live in an environment, inside a solution.
        - text: The workflow that agent calls
          correct: true
          why: It travels in the same box as the agent.
        - text: An Agent Builder agent
          correct: false
          why: It lives on the Microsoft 365 side.
        - text: A Cowork skill
          correct: false
          why: It lives in your OneDrive.
    - type: single
      question: Your team will build a request helper in Copilot Studio. Which room do you build in?
      options:
        - text: A dev room, inside your own solution
          correct: true
          why: You build in dev, then move the same box to test.
        - text: Production, so people see it fast
          correct: false
          why: Nobody builds in production. Real people use it.
        - text: Default, because it is already there
          correct: false
          why: Everyone builds there, and you cannot make a manual backup there.
finish:
  takeaways:
    - Ask where a helper lives before you build it.
    - Agent Builder and Cowork need no room and no box.
    - Copilot Studio helpers go in a box, in a dev room first.
  cleanup:
    - Nothing to remove. You built nothing in a tenant.
sources:
  - title: Copilot Studio solutions overview (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-solutions-overview
  - title: Agent Builder overview (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365-copilot/extensibility/agent-builder
  - title: Environments overview (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/environments-overview
  - title: Solution concepts (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/solution-concepts-alm
---
