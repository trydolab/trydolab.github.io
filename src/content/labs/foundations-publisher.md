---
slug: foundations-publisher
title: Make your own publisher and prefix
level: 200
duration: 15
persona: A maker or architect about to build the Request Desk Helper
products:
  - Power Apps
  - Power Platform
setup:
  floor:
    summary: You make one publisher in your own build environment. It takes a few minutes and costs nothing.
    needs:
      - The environment from your build card. Not Default.
      - Rights to make solutions there. The setup mission checked this.
  ceiling:
    summary: In a real organisation, the team may already have a publisher. Use it if your admin says so.
    needs:
      - The name and prefix of your organisation's publisher, from your admin.
  own_account:
    - Our route proof saw the form on screen. Display name, Name, Prefix, Choice value prefix and Preview of new object name. The choice value prefix fills in by itself.
    - Seen on 2026-12-14. The form checks the prefix. It must be 2 to 8 letters or numbers, start with a letter and never start with mscrm. Capitals become lower case.
    - Whether closing the new solution pane keeps your saved publisher is TO VERIFY. It should, because the publisher saves on its own.
credits_estimate:
  floor: None. Making a publisher uses no credits.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Power Apps solutions (web). One step seen on screen in the task route proof.
  tenant: Not walked as a lesson yet. The route proof ran in a demo tenant.
  locale: en-US
ui_labels:
  - pp-new-publisher
  - pp-new-solution
  - pp-preview-of-new-object-name
status: preview
successor: null
first_win_minutes: 4
prev: studio-setup-mission
next: foundations-solution
promise: You make a publisher called Request Desk Team, with the prefix rqd. You can say why it comes first.
scenario: Before any part exists, the desk picks the name tag every part will carry.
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
  solution: not-needed
  publisher: needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: Every part you make carries your prefix in its internal name, for good. Changing it later does not rename what already exists. So you pick it first, and everyone can see who owns each part.
model:
  plain: A publisher is your name tag. Its short code goes at the front of every name you make. Then everyone knows it is yours.
  architect: >-
    Every solution has a publisher. The publisher of the solution where a part is made owns that part. The prefix goes on the schema names of new tables, columns, choices, environment variables and agents. The form shows a preview of every new name, like rqd_Object. Changing a solution's publisher later does not rename parts that already exist. Display names can change. Schema names cannot.

    Learn's command-line rules say 2 to 8 letters or numbers. It starts with a letter, never with mscrm. The default publisher has a random prefix, such as cr8a3.
traps:
  - trap: Making parts before you make the publisher.
    type: skip
    breaks: They get the default prefix, such as cr8a3. Their schema names keep it for good.
    fix: Make the publisher first, then the solution, then the parts.
  - trap: Using the default publisher.
    type: mistake
    breaks: Nobody can tell who owns the parts. A release gate can refuse the whole solution for it.
    fix: Make a publisher named for the team that owns the helper.
  - trap: Using your own name as the publisher.
    type: mistake
    breaks: When you move on, the team's parts still carry your name. Nobody knows who owns them now.
    fix: Name the team that is accountable, like Request Desk Team.
keep: A publisher called Request Desk Team, with the prefix rqd. And one sentence on why it comes first.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Plan
    title: A name and a prefix
    minutes: 4
    tool: The build card
    outcome: Choose a display name, a name and a prefix that follow the rules.
    steps:
      - instruction: Find Names you will use on your build card. Read the publisher line.
        see:
          kind: file
          file: build-card.md
          says: The publisher is Request Desk Team. Its name is RequestDeskTeam and its prefix is rqd.
          lines: 7
          start: 42
      - instruction: Check rqd against the rules. 2 to 8 letters or numbers. It starts with a letter, not with mscrm.
        see:
          kind: page
          says: The rules are in The architect's view, under In plain words.
      - instruction: Write one sentence on your card. Say why rqd is short and clear.
        see:
          kind: page
          says: A good sentence says what the letters stand for, and who owns the parts.
    result_check: Your card has Request Desk Team and the prefix rqd, with one reason.
    reveal: You will read the prefix thousands of times, and it never changes. Short and clear wins.
    check:
      question: Is 9desk a valid prefix?
      correct:
        answer: No. A prefix must start with a letter.
        why: Numbers are fine inside a prefix, but never as the first character.
      incorrect:
        answer: Yes. Numbers are allowed.
        why: Close. Numbers are allowed, but not at the start.
    stuck:
      - problem: My organisation already has a publisher.
        fix: Use it if your admin says so. Never make a second one with a different prefix for the same team.
  - verb: Create
    title: The publisher
    minutes: 7
    tool: Power Apps solutions
    outcome: Save a publisher called Request Desk Team, with the prefix rqd.
    steps:
      - instruction: Go to make.powerapps.com. Check the environment name at the top right. Open the solutions page in the left pane (1).
        help: Our route proof made the publisher and solution here, in Power Apps. Copilot Studio opens the same list.
        screenshot:
          light: /screenshots/foundations-publisher/f2-solutions-page.light.webp
          dark: /screenshots/foundations-publisher/f2-solutions-page.dark.webp
          alt: The Power Apps Solutions page in BB-TEST Task Dev. Solutions in the left pane is outlined.
          captured: 2026-12-14
          caption: The solutions page, in the Power Apps left pane.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 2
                  y: 521
                  width: 289
                  height: 63
      - instruction: Select {{ui:pp-new-solution}} (1). A pane opens on the right.
        help: You only borrow this pane to make the publisher. The solution comes in the next step.
        screenshot:
          light: /screenshots/foundations-publisher/f2-new-solution.light.webp
          dark: /screenshots/foundations-publisher/f2-new-solution.dark.webp
          alt: The Solutions page. New solution, first in the command bar, is outlined.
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
      - instruction: Under the publisher box, select {{ui:pp-new-publisher}} (1). A publisher form opens.
        screenshot:
          light: /screenshots/foundations-publisher/f2-new-publisher-link.light.webp
          dark: /screenshots/foundations-publisher/f2-new-publisher-link.dark.webp
          alt: The empty New solution pane. The New publisher link under the Publisher box is outlined.
          captured: 2026-12-14
          caption: New publisher, under the publisher box.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1545
                  y: 357
                  width: 124
                  height: 31
      - instruction: Type Request Desk Team as the display name (1) and RequestDeskTeam as the name (2). Type rqd as the prefix (3). Check {{ui:pp-preview-of-new-object-name}} says rqd_Object (4). Then save (5).
        help: The choice value prefix fills in by itself. Our picture says BB-TEST in front of each name. That marked our test parts. Leave it out.
        screenshot:
          light: /screenshots/foundations-publisher/f2-publisher-form.light.webp
          dark: /screenshots/foundations-publisher/f2-publisher-form.dark.webp
          alt: The New publisher form, filled in. Outlined 1 to 5. Display name, Name, Prefix rqd, Preview of new object name showing rqd_Object, and Save.
          captured: 2026-12-13
          caption: Names, prefix rqd, the rqd_Object preview, then save.
          highlight:
            mode: burned
            marks:
              - n: 1
                selector: "role=textbox[name='Display name']"
              - n: 2
                selector: "role=textbox[name='Name']"
              - n: 3
                selector: "role=textbox[name='Prefix']"
              - n: 4
                selector: "text=Preview of new object name"
              - n: 5
                selector: "role=button[name='Save']"
    result_check: The new solution pane shows Request Desk Team as the publisher. The preview said rqd_Object.
    reveal: The preview shows the start of every name you will make. That is the prefix doing its job.
    check:
      question: You typed the wrong prefix and saved. No parts exist yet. What now?
      correct:
        answer: Fix it now, before any part is made.
        why: Parts made later take the prefix of their day. Nothing has it yet, so now is the cheap moment.
      incorrect:
        answer: Leave it. You can rename every part later.
        why: Oh no. Schema names never change. Only display names do.
    stuck:
      - problem: I cannot find the solutions page.
        fix: Look under More in the left pane. Still missing? Ask IT if you may make solutions here.
      - problem: The form will not save.
        fix: Fill every box with a star. Check the prefix follows the rules. Try another name if it is taken.
  - verb: Check
    title: It is yours
    minutes: 4
    tool: Power Apps solutions
    outcome: See your publisher and the default one side by side, and tell them apart.
    steps:
      - instruction: Open the publisher list in the pane (1). Find Request Desk Team.
        screenshot:
          light: /screenshots/foundations-publisher/f2-publisher-list.light.webp
          dark: /screenshots/foundations-publisher/f2-publisher-list.dark.webp
          alt: The New solution pane with the Publisher list open and outlined. It lists BB-TEST Request Desk Team, two other publishers and the default publisher.
          captured: 2026-12-14
          caption: Your publisher in the open publisher list.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1504
                  y: 246
                  width: 397
                  height: 108
      - instruction: Find the default publisher in the same list. Note its prefix.
        help: Its prefix is random, for example cr8a3. Seen on 2026-12-14, it is called Default Publisher for, then your environment's name.
        screenshot:
          light: /screenshots/foundations-publisher/f2-default-publisher.light.webp
          dark: /screenshots/foundations-publisher/f2-default-publisher.dark.webp
          alt: The open publisher list. Default Publisher for bbtesttaskdev sits last.
          captured: 2026-12-14
          caption: The default publisher, with a random prefix.
      - instruction: Close the pane without saving a solution. Write the default prefix on your card, next to rqd.
        help: Your publisher stays saved. You make the solution in the next step.
        see:
          kind: page
          says: Two prefixes on your card. One you chose, one you did not.
    result_check: Request Desk Team shows in the publisher list. You know what a default prefix looks like.
    reveal: Every part made under the default publisher carries a code nobody chose. Yours says who owns the part.
    check:
      question: A release gate rejects any solution with the default publisher. Which passes?
      correct:
        answer: A solution under Request Desk Team, with rqd.
        why: Your publisher names the team that owns the parts.
      incorrect:
        answer: A solution under the default publisher, because it is already there.
        why: Not so. Already there is the problem. Nobody chose it.
    stuck:
      - problem: I do not see my publisher in the list.
        fix: Refresh the page and open the pane again. If it is still missing, the save did not finish. Make it again.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: When do you make the publisher?
      options:
        - text: Before the solution and before any part
          correct: true
          why: Parts take their prefix when they are made. Get it right first.
        - text: After the agent works, when you tidy up
          correct: false
          why: Too late. The agent's schema name already has another prefix.
        - text: Only when you move to test
          correct: false
          why: No. The prefix is fixed long before that.
    - type: multiple
      question: Where does the prefix show up? Pick all that apply.
      options:
        - text: In the schema name of a new agent
          correct: true
          why: The agent's internal name starts with it.
        - text: In the schema name of a new environment variable
          correct: true
          why: Variables get the prefix too.
        - text: In the display name people read
          correct: false
          why: Display names are plain words. Only schema names carry the prefix.
    - type: single
      question: Is mscrmdesk a valid prefix?
      options:
        - text: No. A prefix cannot start with mscrm.
          correct: true
          why: Learn's command-line rules reserve it.
        - text: Yes. It is letters only.
          correct: false
          why: Letters are fine, but this start is reserved.
    - type: single
      question: You switch a solution to a new publisher after the agent exists. What happens to the agent's schema name?
      options:
        - text: Nothing. It keeps the old prefix.
          correct: true
          why: Schema names never change after a part is made.
        - text: It changes to the new prefix.
          correct: false
          why: No. Only parts made after the switch get the new prefix.
finish:
  takeaways:
    - The publisher comes first, before any part.
    - The prefix is on every schema name, for good.
    - Name the team that owns the work, never a person.
  cleanup:
    - Keep the publisher. The rest of the path uses it.
    - If you made a publisher by mistake, delete it only if no solution uses it.
sources:
  - title: Solution concepts, solution publisher (Microsoft Learn, page dated 2025-01-29)
    url: https://learn.microsoft.com/power-platform/alm/solution-concepts-alm
  - title: Create a solution and a publisher (Microsoft Learn, page dated 2026-01-09)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/create-solution
  - title: Solution command-line reference, prefix rules (Microsoft Learn, page dated 2026-10-25)
    url: https://learn.microsoft.com/power-platform/developer/cli/reference/solution
  - title: Copilot Studio solutions overview (Microsoft Learn, page dated 2026-11-16)
    url: https://learn.microsoft.com/microsoft-copilot-studio/authoring-solutions-overview
---

## Best practice

- One publisher for each accountable team, reused in every environment.
- A pilot or a lab may have its own publisher, with a real, clear name.
- Keep the prefix short and clear. Three to five lower-case letters.
- A target environment without your publisher gets it with your solution. Never make a second publisher with another prefix for the same team.
- A release gate we use fails any solution under the default publisher, whatever else it scores.

## Practise it without a tenant

Open the same made-up solution twice in the [Solution Explorer](../../solution-explorer/). Once under the default publisher, once under a team publisher. Spot which one passes the release gate, and why.
