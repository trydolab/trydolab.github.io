---
slug: foundations-solution
title: Create a solution and make it your preferred one
level: 200
duration: 15
persona: A maker or architect about to build the Request Desk Helper
products:
  - Power Apps
  - Power Platform
setup:
  floor:
    summary: You make one empty solution in your build environment, under your own publisher. It costs nothing.
    needs:
      - The environment from your build card. Not Default.
      - The publisher Request Desk Team, from the publisher step.
  own_account:
    - Our route proof saw the form on screen. Display name, Name, Publisher, Version, Set as your preferred solution, and a Create button.
    - Learn says the solution's name cannot change after you save it. The display name can.
credits_estimate:
  floor: None. Making a solution uses no credits.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Power Apps solutions (web). Form labels seen on screen in the task route proof.
  tenant: Not walked as a lesson yet. The route proof ran in a demo tenant.
  locale: en-US
ui_labels:
  - pp-new-solution
  - pp-set-as-your-preferred-solution
  - set-preferred-solution
status: preview
successor: null
first_win_minutes: 5
prev: foundations-publisher
next: studio-create-agent
promise: You make an empty solution called Request Desk Helper. It uses your publisher and catches new parts by default.
scenario: The desk gets one labelled box for the helper, before anything goes in it.
preview: true
placeholder: true
journeys:
  - task-agent
  - architect-tour
stage: foundations
harness: any
access: Power Apps in your build environment
licence_name: Copilot Studio with a work account. A trial licence is enough.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: A solution is how one helper moves to another environment as one piece. Parts made outside it are easy to leave behind. Building inside it from the first click means nothing gets lost on the way to test.
model:
  plain: A solution is a labelled moving box. Everything for one helper goes in the same box. Then you carry it to another room in one trip.
  architect: >-
    Solutions carry agents, flows, connection references and environment variable definitions between environments. They are how Power Platform does release management. The Default Solution lists every part in the environment and cannot be exported. Learn says to build unmanaged in dev. Ship it as managed to test and production. A hand edit in test adds an unmanaged layer on top. So never edit there.

    A preferred solution catches new parts made outside a solution, but not all of them. So build inside it on purpose. The solution's name is fixed when you save. Start the version at 1.0.0.0 and raise it on every release.
traps:
  - trap: Skipping the solution until the agent works.
    type: skip
    breaks: Parts made outside keep the default prefix. Some, like connections, never join a solution at all.
    fix: Make the solution first. Then make every part from inside it.
  - trap: Thinking your agent is lost because it shows in the Default Solution.
    type: mistake
    breaks: You make a second copy, or move parts around, and break what worked.
    fix: The Default Solution lists everything in the room. Check your own solution instead.
  - trap: Naming the solution after a stage, like Dev or Test.
    type: mistake
    breaks: The same box travels to test and production. A name like Dev Helper misleads everyone later.
    fix: Name it for what it does, like Request Desk Helper.
keep: An empty, preferred solution called Request Desk Helper, version 1.0.0.0, under Request Desk Team.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Create
    title: The solution
    minutes: 7
    tool: Power Apps solutions
    outcome: Create a solution called Request Desk Helper, under your publisher, set as preferred.
    steps:
      - instruction: In Power Apps, go to the solutions page. Select {{ui:pp-new-solution}} (1).
        help: Check the environment name at the top right first. It must match your build card.
        screenshot:
          light: /screenshots/foundations-solution/f3-new-solution.light.webp
          dark: /screenshots/foundations-solution/f3-new-solution.dark.webp
          alt: The Solutions page with Request Desk Helper listed. New solution is outlined.
          captured: 2026-12-14
          caption: New solution, at the top of the list.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 309
                  y: 54
                  width: 164
                  height: 67
      - instruction: Type Request Desk Helper as the display name. Check the name says RequestDeskHelper.
        help: The name fills in by itself from the display name. It cannot change after you save, so check the spelling now.
        screenshot:
          light: /screenshots/foundations-solution/f3-display-name.light.webp
          dark: /screenshots/foundations-solution/f3-display-name.dark.webp
          alt: The New solution pane. Display name Request Desk Helper. Name RequestDeskHelper, filled in for you.
          captured: 2026-12-14
          caption: Request Desk Helper, and RequestDeskHelper with no spaces.
      - instruction: In the publisher box, pick Request Desk Team (1). Check the version says 1.0.0.0 (2).
        screenshot:
          light: /screenshots/foundations-solution/f3-publisher-version.light.webp
          dark: /screenshots/foundations-solution/f3-publisher-version.dark.webp
          alt: The New solution pane. 1, Publisher, BB-TEST Request Desk Team. 2, Version 1.0.0.0.
          captured: 2026-12-14
          caption: Your publisher, and version 1.0.0.0.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1504
                  y: 246
                  width: 397
                  height: 108
              - n: 2
                box:
                  x: 1505
                  y: 447
                  width: 396
                  height: 51
      - instruction: Tick {{ui:pp-set-as-your-preferred-solution}} (1). Then create the solution.
        help: Preferred means new parts made outside a solution land here. You still build inside it on purpose.
        screenshot:
          light: /screenshots/foundations-solution/f3-preferred-ticked.light.webp
          dark: /screenshots/foundations-solution/f3-preferred-ticked.dark.webp
          alt: The New solution pane. Set as your preferred solution, ticked, is outlined. Create is below.
          captured: 2026-12-14
          caption: The preferred box, ticked. Then create it.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1504
                  y: 486
                  width: 397
                  height: 70
    result_check: Request Desk Helper shows in the solutions list, under Request Desk Team, version 1.0.0.0.
    reveal: The name you just saved is fixed for good. The display name and the version can still change.
    check:
      question: You saved the solution, then spotted a typo in the name. What can you change?
      correct:
        answer: The display name. The name stays as it is.
        why: Learn says the name cannot change after you save. Delete the empty solution and start again if you must.
      incorrect:
        answer: Both. Names are just labels.
        why: Not quite. The name is the solution's key. It is fixed once saved.
    stuck:
      - problem: Request Desk Team is not in the publisher list.
        fix: Go back to the publisher step. Make it, then come back.
      - problem: The preferred box is missing.
        fix: Create it without the tick. Then select it in the list, and choose {{ui:set-preferred-solution}} on the command bar.
  - verb: Check
    title: Preferred and empty
    minutes: 4
    tool: Power Apps solutions
    outcome: See that your solution is the preferred one, and that it is empty.
    steps:
      - instruction: In the solutions list, find Request Desk Helper (1). Look for the mark that says it is preferred.
        help: Seen on 2026-12-14. A Preferred tag sits beside the name. A Current preferred solution card sits above the list.
        screenshot:
          light: /screenshots/foundations-solution/f3-preferred-mark.light.webp
          dark: /screenshots/foundations-solution/f3-preferred-mark.dark.webp
          alt: The solutions list. The Request Desk Helper row, tagged Preferred, is outlined. The Current preferred solution card names it too.
          captured: 2026-12-14
          caption: Request Desk Helper, marked as your preferred solution.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 319
                  y: 557
                  width: 1562
                  height: 69
      - instruction: Open Request Desk Helper. Check it holds no parts yet. The objects list on the left counts each kind.
        screenshot:
          light: /screenshots/foundations-solution/f3-empty-solution.light.webp
          dark: /screenshots/foundations-solution/f3-empty-solution.dark.webp
          alt: Request Desk Helper, All objects. Every count is 0. The list says We didn't find anything to show here.
          captured: 2026-12-14
          caption: An empty solution. The agent comes next.
      - instruction: Write the solution name, the version and preferred yes on your build card.
        see:
          kind: file
          file: build-card.md
          says: The solution line is under Names you will use.
          lines: 7
          start: 42
    result_check: Request Desk Helper is preferred and empty. Your card says so.
    reveal: An empty box is the right start. From now on, every part goes into it as you make it.
    check:
      question: What does a preferred solution do?
      correct:
        answer: It catches new parts you make outside a solution.
        why: It is a safety net. It does not catch everything, so you still build inside it.
      incorrect:
        answer: It moves your parts to test by itself.
        why: No. Nothing moves until you export or deploy.
    stuck:
      - problem: My solution already has parts in it.
        fix: You may have made them earlier with this solution preferred. Note them. Remove any that are not for this helper.
  - verb: Look
    title: The Default Solution
    minutes: 4
    tool: Power Apps solutions
    outcome: See that the Default Solution lists everything, and why that is normal.
    steps:
      - instruction: Go back to the solutions list. Open the Default Solution.
        help: It is called Default Solution, from Default Publisher for your environment. Seen on 2026-12-14. It holds every part in this environment.
        screenshot:
          light: /screenshots/foundations-solution/f3-default-solution.light.webp
          dark: /screenshots/foundations-solution/f3-default-solution.dark.webp
          alt: The Default Solution overview. Its publisher is Default Publisher for bbtesttaskdev. Recent items are listed below.
          captured: 2026-12-14
          caption: The Default Solution lists every part in the room.
      - instruction: Scroll the list. Notice parts from other people and other apps.
        see:
          kind: page
          says: The Default Solution is a view of the whole room, not a box you can carry.
      - instruction: Close it. From now on, check your own solution, never this one.
        see:
          kind: page
          says: Your agent will show in both places. Membership of your own box is what counts.
    result_check: You can say why a part shows in the Default Solution, and where to check instead.
    reveal: Every part in the environment shows in the Default Solution. That is normal. It cannot be exported, so it is never your box.
    check:
      question: Your agent shows in the Default Solution. Is it lost?
      correct:
        answer: No. Check that it is also in Request Desk Helper.
        why: The Default Solution lists everything. Your own solution is what travels.
      incorrect:
        answer: Yes. Move it out of the Default Solution.
        why: Whoops. You cannot move it out. It always shows there.
    stuck:
      - problem: I cannot find the Default Solution.
        fix: Search the solutions list for Default Solution. Its publisher is Default Publisher for your environment.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: You delete an unmanaged solution. What happens to its agent and workflow?
      options:
        - text: They stay in the environment. Only the box goes.
          correct: true
          why: Learn says deleting an unmanaged solution keeps its parts.
        - text: They are deleted with it.
          correct: false
          why: Not for an unmanaged solution. Its parts stay behind.
    - type: multiple
      question: Which are good habits for the solution? Pick all that apply.
      options:
        - text: Make it before the agent
          correct: true
          why: Then the agent lands in it with your prefix.
        - text: Name it for what it does
          correct: true
          why: The same box goes to test and production.
        - text: Call it Dev Helper so people know it is a draft
          correct: false
          why: The name travels to production too. Stage names mislead.
        - text: Start the version at 1.0.0.0
          correct: true
          why: Raise it on every release, so everyone knows which one is live.
    - type: single
      question: Why can the Default Solution never be your box?
      options:
        - text: It cannot be exported
          correct: true
          why: It lists every part, but it cannot travel.
        - text: It is only for admins
          correct: false
          why: No. Everyone sees it. It just cannot be exported.
    - type: single
      question: Which kind of solution goes into the test room?
      options:
        - text: Managed, the sealed box
          correct: true
          why: You build unmanaged in dev, then ship managed to test and production.
        - text: Unmanaged, so testers can fix things there
          correct: false
          why: A fix made in test adds a layer on top. Fix it in dev, then ship again.
finish:
  takeaways:
    - One solution per helper, made before the first part.
    - Preferred is a safety net, not a plan. Build inside the box.
    - Seeing a part in the Default Solution is normal. Check your own box.
    - Build unmanaged in dev. Ship managed to test and production.
  cleanup:
    - Keep the solution. The rest of the path builds inside it.
    - Made a spare solution by mistake? Delete it while it is empty.
sources:
  - title: Create a solution (Microsoft Learn, page dated 2026-01-09)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/create-solution
  - title: Set the preferred solution (Microsoft Learn, page dated 2026-05-20)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/preferred-solution
  - title: Solutions overview (Microsoft Learn, page dated 2026-01-09)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/solutions-overview
  - title: Copilot Studio solutions overview (Microsoft Learn, page dated 2026-11-16)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-solutions-overview
  - title: Solution concepts, managed and unmanaged (Microsoft Learn, read 2026-12-14)
    url: https://learn.microsoft.com/power-platform/alm/solution-concepts-alm
  - title: Solution layers (Microsoft Learn, read 2026-12-14)
    url: https://learn.microsoft.com/power-platform/alm/solution-layers-alm
---

## Managed or unmanaged?

Your box comes in two kinds. You build in one and ship the other.

- **Unmanaged is the open box.** You build in it, in dev. You can add, change and remove parts. This lab makes an unmanaged solution.
- **Managed is the sealed box.** You export your work as managed, then import it into test and production. Nobody edits it there.
- **Layers.** Each import stacks a managed layer. A change made by hand in test sits on top, as an unmanaged layer. It wins over your release, and the next import may not remove it.
- **Why.** Dev stays the one place where changes are made. Test and production get exactly what you tested, and nothing else.
- **Move forward, never back.** Raise the version for every release. Never import an older zip over a newer one. Our route proof saw that leave a mix of old and new.

The path ends by pointing you to the step that ships this box to test.

## Best practice

- One solution for each helper that ships on its own.
- One agent per solution, unless the agents are built to work together.
- Your own publisher on every solution. Never the default one.
- Name it for what it does. Never for a stage like Dev, Test or Demo.
- Start at version 1.0.0.0 and raise it on every release.
- A release gate we use fails a solution with a placeholder name, such as Test, Demo or Copy.

## Practise it without a tenant

Sort five parts into the right box in the [Solution Explorer](../../solution-explorer/). Then see what an export of that box would carry, and what stays behind.
