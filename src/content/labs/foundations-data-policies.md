---
slug: foundations-data-policies
title: Why a connector can be blocked
level: 200
duration: 20
persona: A maker or architect who must know what the Request Desk Helper may connect to
products:
  - Copilot Studio
  - Power Platform
setup:
  floor:
    summary: You list your helper's connectors and sort them into your admin's groups. Then you learn what a block looks like.
    needs:
      - Your build card, with the data policy answer from the setup mission.
      - Request Desk Helper with its preview and log flows. Use your build, or the setup mission's finished starter.
  ceiling:
    summary: Only an admin makes a data policy. They do it in a separate test room.
    needs:
      - A Power Platform admin. They make data policies in the Power Platform admin center.
  own_account:
    - Learn says uploaded knowledge files, SharePoint and OneDrive knowledge are governed by their own policy connectors.
    - Learn says a blocked connector appears disabled when a maker adds tools to an agent. Failed publishing and runtime checks are documented too.
    - Which group each connector sits in depends on your organisation. Only your admin knows.
credits_estimate:
  floor: None. Reading and sorting uses no credits.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio (web), from Microsoft Learn only
  tenant: Not walked in a tenant yet
  locale: en-US
ui_labels: []
status: preview
successor: null
first_win_minutes: 5
prev: foundations-publish-share-secure
next: null
promise: Check three connectors against the data rules. Draft a note for IT if one blocks the helper.
scenario: A request works in dev. Will the same tools be allowed together in test and in production?
preview: true
placeholder: true
journeys:
  - task-agent
  - architect-tour
stage: foundations
harness: any
access: Copilot Studio in your build environment
licence_name: Copilot Studio with a work account. A trial licence is enough.
infrastructure:
  licence: needed
  environment: needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: A helper that works in dev can be blocked in production on launch day. Checking the groups first saves a rebuild. It also tells you what to ask IT for, in their words.
model:
  plain: A data policy is a playground rule. Some toys may play together, some may not, and some are not allowed at all.
  architect: >-
    Learn now calls them data policies. Each connector sits in one of three groups. Business, Non-business or Blocked. Connectors in different groups cannot share data in one app, flow or agent. Blocked cannot be used at all. Tenant and environment policies both apply, and the strictest wins. A data policy is not a permission. An allowed connector still needs access to the data.

    Policies cannot target single users. Some core connectors cannot be blocked, such as Approvals, Dataverse and OneDrive for Business. Only their group matters. Advanced connector policies can restrict even those, with an allow list. Copilot Studio adds its own controls, such as uploaded knowledge files, chat without sign-in and channels. Enforcement depends on the surface. A tool may show as blocked, a publish may fail, or a run may stop.
traps:
  - trap: Thinking Business means allowed.
    type: mistake
    breaks: Two Business connectors work. Add one Non-business connector next to them, and it is refused.
    fix: What matters is that your connectors share a group, and none is blocked.
  - trap: Checking the policy only in dev.
    type: skip
    breaks: Test and production can have stricter policies. The helper fails there, not here.
    fix: Ask for the policy that covers dev, test and production. Keep every connector in one group in all three.
  - trap: Treating a data policy as permission.
    type: mistake
    breaks: A connector is allowed, so people assume the data is too. It is not.
    fix: Check data access on its own, as in the share plan.
  - trap: Waiting for one exact error message.
    type: mistake
    breaks: You watch for a message that never shows, while a run quietly stops.
    fix: Look for blocked tools, failed publishing and stopped runs.
keep: A note for IT listing each connector and its group in each room. Include the exact message for any block.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: List
    title: Your helper's connectors
    minutes: 6
    tool: The build card
    outcome: Name every connector and control the helper depends on.
    steps:
      - instruction: List the connectors your two flows use. OneDrive for Business and Approvals.
        see:
          kind: page
          says: Two flows, two connectors. Both came from earlier steps.
      - instruction: Add the knowledge connector. Learn says uploaded files are governed by Knowledge source with documents in Copilot Studio.
        see:
          kind: page
          says: Knowledge has its own policy connectors. Blocking one does not block the others.
      - instruction: Find the three rows for these under What you may use, on your build card.
        see:
          kind: file
          file: build-card.md
          says: The card already asks about these three. Now you know why.
          lines: 10
          start: 16
    result_check: Your card has a row for each connector. OneDrive, Approvals and uploaded files.
    reveal: Most people forget the knowledge connector. It is governed like any other.
    check:
      question: You block SharePoint knowledge. Are uploaded files blocked too?
      correct:
        answer: No. Uploaded files have their own policy connector.
        why: Learn lists separate connectors for uploaded files and for SharePoint or OneDrive.
      incorrect:
        answer: Yes. All knowledge is one connector.
        why: Not so. Each kind of knowledge has its own.
    stuck:
      - problem: I do not know which connectors my flows use.
        fix: Open each flow and read the steps. Each connector step names its connector.
  - verb: Sort
    title: Three connectors by policy group
    minutes: 8
    tool: The build card
    outcome: Put each connector in its group, and say if the helper can run.
    steps:
      - instruction: Read the three groups and the one rule. You do not paste them anywhere.
        prompt: |-
          Business: connectors for work data.
          Non-business: everything else that is allowed.
          Blocked: cannot be used at all.
          The rule: connectors in different groups cannot share data in one flow, app or agent.
        see:
          kind: page
          says: The groups are labels. Sharing a group is what lets connectors work together.
      - instruction: Use the admin's answers on your build card. Missing one? Mark it for IT instead of guessing the group.
        see:
          kind: page
          says: No answer yet? Write ask IT. Do not guess a group.
      - instruction: Check that none is blocked and all three share one group. Stop if you cannot confirm both.
        see:
          kind: page
          says: If either check fails, the helper cannot run in that environment. Ask IT before you build more.
    result_check: Each connector has a group from your admin. You can say yes or no to will it run.
    reveal: The answer is about your environments, not the connectors. The same helper can pass in dev and fail in production.
    check:
      question: SharePoint is Business and HTTP is Non-business. Can one flow use both?
      correct:
        answer: No. They sit in different groups.
        why: Connectors in different groups cannot share data in one flow.
      incorrect:
        answer: Yes. Both are allowed.
        why: Allowed is not enough. They must sit in the same group.
    stuck:
      - problem: My admin gave different answers for dev and production.
        fix: That is useful. Write both. Plan for the stricter one.
  - verb: Read
    title: The message when a tool is blocked
    minutes: 6
    tool: Copilot Studio
    outcome: Know what a block can look like, and what to send IT.
    steps:
      - instruction: Open the agent's tools page. Read the Blocked column (1).
        help: Nothing was blocked for us, so the column was empty. Learn says a blocked connector appears disabled when you add tools. The exact marking is TO VERIFY.
        screenshot:
          light: /screenshots/foundations-data-policies/f4-tools-blocked-column.light.webp
          dark: /screenshots/foundations-data-policies/f4-tools-blocked-column.dark.webp
          alt: The Tools page. The Blocked column, empty for Preview Request, is outlined.
          captured: 2026-12-14
          caption: The Blocked column. Nothing is blocked here.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 980
                  y: 207
                  width: 138
                  height: 127
      - instruction: If a tool is blocked, read its message and details. Copy the words for IT.
        see:
          kind: page
          says: IT needs the connector name and the exact words. A screenshot of your own screen helps too.
      - instruction: "Add three lines to your card: dev, test and production. Flag any room with no answer."
        see:
          kind: page
          says: For example, OneDrive, Approvals and uploaded files are Business in all three.
    result_check: You know if any tool is blocked. Your card has a group line for each room.
    reveal: Learn documents three ways a policy can stop you. A blocked tool, a failed publish or a stopped run. Expect any of them.
    check:
      question: No tool is marked blocked in dev. Is the helper safe in production?
      correct:
        answer: Not yet. Production may have a stricter policy.
        why: Policies are per environment. Check each one.
      incorrect:
        answer: Yes. Dev proves it.
        why: Dev proves dev. Production has its own rules.
    stuck:
      - problem: I see a block, but no message.
        fix: Note the tool and the time. Ask IT to look at the data policy for this environment.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Two policies disagree, one for the tenant and one for the room. Which wins?
      options:
        - text: The stricter one
          correct: true
          why: Both apply. The most restrictive wins.
        - text: The environment one
          correct: false
          why: No. Both apply, and the strictest wins.
    - type: multiple
      question: What can a data policy target? Pick all that apply.
      options:
        - text: The whole tenant
          correct: true
          why: A Power Platform admin can set tenant policies.
        - text: One environment
          correct: true
          why: Environment admins can set environment policies.
        - text: One person
          correct: false
          why: Learn says policies cannot target single users.
    - type: single
      question: A connector is allowed by policy. Can every user read the data through it?
      options:
        - text: Not because of the policy. Data access is a separate check.
          correct: true
          why: A data policy is not a permission.
        - text: Yes. Allowed means allowed for everyone.
          correct: false
          why: The policy allows the connector, not the data.
finish:
  takeaways:
    - Connectors must share a group, and none may be blocked.
    - Check the policy for dev, test and production, not just dev.
    - A data policy is not permission to the data.
  cleanup:
    - Nothing to remove. You only read and sorted.
    - Keep the policy line with your build card and share plan.
sources:
  - title: Data policies for Copilot Studio (Microsoft Learn, page dated 2026-10-01)
    url: https://learn.microsoft.com/microsoft-copilot-studio/admin-data-loss-prevention
  - title: Connector classification (Microsoft Learn, page dated 2026-11-18)
    url: https://learn.microsoft.com/power-platform/admin/dlp-connector-classification
  - title: Knowledge sources and data policies (Microsoft Learn, page dated 2026-10-30)
    url: https://learn.microsoft.com/microsoft-copilot-studio/knowledge-add-unstructured-data
  - title: Advanced connector policies (Microsoft Learn, read 2026-12-14)
    url: https://learn.microsoft.com/power-platform/admin/advanced-connector-policies
---

## Best practice

- Before you build, ask for the data policy that covers dev, test and production.
- Ask whether advanced connector policies apply too. They can restrict connectors a data policy cannot block.
- Keep every connector the helper needs in one group, in all three.
- No HTTP or custom connectors in a first version.
- Before release, check every connector is on your allowed list.

## Practise it without a tenant

Use the policy simulator in the [Solution Explorer](../../solution-explorer/). Move connectors between the three groups, and see which helper designs break.
