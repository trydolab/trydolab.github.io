---
slug: foundations-publish-share-secure
title: Publish, share and secure it
level: 200
duration: 20
persona: A maker or architect deciding who may use, change and reach the Request Desk Helper
products:
  - Copilot Studio
  - Power Platform
setup:
  floor:
    summary: You check four separate things, keep sign-in on, and rehearse sharing without sending anything. You publish nothing.
    needs:
      - Request Desk Helper with its preview and log flows. Use your build, or the setup mission's finished starter.
      - share-plan.md from the Request Desk pack.
  ceiling:
    summary: Publishing to a channel and sharing with a small group happen only in an approved release.
    needs:
      - A licence that can publish. Learn says a trial licence cannot.
      - Your admin's yes, and a test environment for the release.
  own_account:
    - Learn says new standard agents are set up for Microsoft Entra ID sign-in. One of ours was not, so check.
    - Learn names a chat-only user role and an editor role. They show once you add a person. In our test they did not show with no name typed. TO VERIFY.
    - Who needs a licence to chat is TO VERIFY. Learn pages disagree. Ask your admin.
credits_estimate:
  floor: None. Checking settings and rehearsing a share uses no credits.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio (web), standard harness, from Microsoft Learn only
  tenant: Not walked in a tenant yet
  locale: en-US
ui_labels:
  - cs-authenticate-with-microsoft
  - cs-no-authentication
status: preview
successor: null
first_win_minutes: 5
prev: foundations-credits
next: foundations-data-policies
promise: Draft a share plan for the desk. Keep sign-in on. Publish nothing and send no invitations.
scenario: A new colleague needs to ask for a laptop. Does that mean they should be able to edit the helper or open its log?
preview: true
placeholder: true
journeys:
  - task-agent
  - architect-tour
stage: foundations
harness: standard
access: Copilot Studio in your build environment
licence_name: Copilot Studio with a work account. Publishing needs more than a trial.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: needed
  environment_variable: not-needed
  credits: not-needed
why: A person who asks for a laptop should not see everyone else's orders. Check each kind of access separately.
model:
  plain: Publishing puts your helper on the shelf. Sharing says who may take it off the shelf. Roles say who may build on it.
  architect: >-
    These are four checks, not one. The maker role lets someone build in the environment, not read your data. Data access is each file's or table's own permission. Connector identity is whose connection a flow runs as, and it can act for every user. The channel audience is who may chat, and how they sign in. Publishing is an approved ceiling, never the floor.

    Sharing an agent never opens your log folder. But Learn says sharing can give a user the Environment Maker role, so they can chat. Read the share dialog's notice. Learn says new agents are set up for Microsoft Entra ID sign-in. Keep it, because no sign-in lets anyone with the link chat. A trial licence can build and test, not publish. After an import into another room, publish the agent there.
traps:
  - trap: Turning sign-in off for a quick demo.
    type: mistake
    breaks: With {{ui:cs-no-authentication}}, anyone with the link can chat with the helper.
    fix: Keep {{ui:cs-authenticate-with-microsoft}} for an internal helper.
  - trap: Thinking sharing the agent shares the data.
    type: mistake
    breaks: Users can chat, but the flow fails for them. Or it reads data as you.
    fix: Check data access and connector identity as two separate lines.
  - trap: Running every request through your own connection.
    type: mistake
    breaks: Everyone acts as you. Your access becomes theirs.
    fix: Decide on purpose. A service account, or each user's own connection. Write it in the plan.
  - trap: Sharing before you test the published version.
    type: skip
    breaks: Your users find the bugs, in front of the whole team.
    fix: Publish to yourself first and test. Then share with a small group, after approval.
keep: A plan for the desk lead. Name who can chat, edit or read data. Show whose connection runs.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Separate
    title: Four checks, not one
    minutes: 7
    tool: The share plan
    outcome: Separate the right to chat from the rights to edit, read data and run a connection.
    steps:
      - instruction: Find share-plan.md in the pack. Read the four checks.
        see:
          kind: file
          file: share-plan.md
          says: Maker role, data access, connector identity and channel audience. Four rows, four answers.
          lines: 8
          start: 5
      - instruction: Fill the first two rows. Who may build in dev? Who may open the log folder?
        see:
          kind: page
          says: In the lab, both answers are you. Nobody else needs the log folder either.
      - instruction: Fill the last two rows. Whose connection do the flows use? Who may chat, and how do they sign in?
        help: A flow acts as whoever owns the connection it uses. A flow page's Plan line shows its licence, not this. In the lab, both connections are yours.
        see:
          kind: page
          says: A good answer names the connection's owner, and says nobody else may chat yet.
    result_check: Each of the four rows has its own answer. The connector row names whose connection runs.
    reveal: The connector row surprises most people. Sharing the agent could let everyone act as you.
    check:
      question: Your colleague may build in the environment. Can they read your log folder?
      correct:
        answer: Not because of that. The maker role is not data access.
        why: Each file and table has its own permission. Check it on its own.
      incorrect:
        answer: Yes. Makers can read everything in the environment.
        why: Not so. A maker can build. Reading data is a separate grant.
    stuck:
      - problem: I do not know whose connection the flows use.
        fix: Open the connection reference you made in the connection references lab. Its connection names an owner.
  - verb: Check
    title: Who can get in
    minutes: 7
    tool: Copilot Studio agent settings
    outcome: Check sign-in and the channel list without publishing.
    steps:
      - instruction: Open the agent's settings, then its sign-in settings. Check {{ui:cs-authenticate-with-microsoft}} is chosen (1).
        help: Open Settings, then Security, then Authentication. New agents should start this way. Check anyway. One of ours did not.
        screenshot:
          light: /screenshots/foundations-publish-share-secure/f9-authenticate-with-microsoft.light.webp
          dark: /screenshots/foundations-publish-share-secure/f9-authenticate-with-microsoft.dark.webp
          alt: Settings, Security, Authentication. Authenticate with Microsoft, chosen, is outlined.
          captured: 2026-12-14
          caption: Authenticate with Microsoft, chosen. Leave it.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 449
                  y: 316
                  width: 691
                  height: 83
      - instruction: Open Channels at the top. See where staff could chat. Do not publish.
        help: A trial licence cannot publish. Even with a full licence, publishing waits for an approved release. With Microsoft sign-in, only Teams, Microsoft 365 and SharePoint are offered.
        screenshot:
          light: /screenshots/foundations-publish-share-secure/f9-channels.light.webp
          dark: /screenshots/foundations-publish-share-secure/f9-channels.dark.webp
          alt: The Channels page. With Microsoft authentication, only Teams and Microsoft 365 and SharePoint are available.
          captured: 2026-12-14
          caption: Our test agent was published before. Yours stays unpublished.
      - instruction: Write sign-in on and channels none yet in the plan.
        see:
          kind: file
          file: share-plan.md
          says: The channel audience row now says who signs in, and that nobody chats yet.
          lines: 8
          start: 5
    result_check: Sign-in is {{ui:cs-authenticate-with-microsoft}}. Nothing is published. The plan says so.
    reveal: You checked the front door is locked before you hand out keys.
    check:
      question: Why not choose {{ui:cs-no-authentication}} for a quick demo?
      correct:
        answer: Anyone with the link could chat with the helper.
        why: An internal helper should know who is asking. Sign-in does that.
      incorrect:
        answer: It is fine. Nobody will find the link.
        why: Links travel. Keep sign-in on.
    stuck:
      - problem: I cannot find the sign-in settings.
        fix: Look in the agent's settings for security or authentication. If you still cannot find it, use Report a problem on this page.
  - verb: Rehearse
    title: Sharing, without sending
    minutes: 6
    tool: Copilot Studio share dialog
    outcome: See the share warning, then close the dialog with nothing sent.
    steps:
      - instruction: Select the three dots (…) at the top, then Share. Read the warning about the author's credentials (1).
        help: The warning says people you share with can use your sign-in. That is the connector check. Roles only show after you add a person.
        screenshot:
          light: /screenshots/foundations-publish-share-secure/f9-share-dialog.light.webp
          dark: /screenshots/foundations-publish-share-secure/f9-share-dialog.dark.webp
          alt: The Share dialog, outlined. A warning about the author's credentials, an empty add box and Everyone in organization.
          captured: 2026-12-14
          caption: The share dialog, with no names typed.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 401
                  y: 58
                  width: 1113
                  height: 934
      - instruction: Type no names. Close the dialog without sending.
        see:
          kind: page
          says: Nothing was shared. No invitation went to anyone.
      - instruction: Fill Who does what later in the plan. Editors are named people. Users may be a small group, after approval.
        see:
          kind: file
          file: share-plan.md
          says: Three jobs, three answers. Approves big requests is still you, in the lab.
          lines: 7
          start: 14
    result_check: The dialog closed with nothing sent. The plan names editors as people and users as a later group.
    reveal: A rehearsal finds the questions before an invitation makes them urgent.
    check:
      question: A colleague should chat with the helper, not change it. Which role fits?
      correct:
        answer: A user role, for chat only.
        why: They can chat. They cannot edit.
      incorrect:
        answer: Editor, so they can fix things they find.
        why: Not here. Editing is more than they need. Give the least that works.
    stuck:
      - problem: I typed a name by mistake.
        fix: Close the dialog without sending. If it was sent, remove that person's access straight away.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: Which are separate checks before anyone else uses the helper? Pick all that apply.
      options:
        - text: Who may build in the environment
          correct: true
          why: That is the maker role.
        - text: Who may read the log folder
          correct: true
          why: That is data access, granted on the file.
        - text: Whose connection the flows run as
          correct: true
          why: That is connector identity. It can act for every user.
        - text: Which icon the agent shows
          correct: false
          why: Nice to have. Not a security check.
    - type: single
      question: Can a trial licence publish the agent?
      options:
        - text: No. It can build and test, not publish.
          correct: true
          why: Learn says so for the standard harness trial.
        - text: Yes, to any channel.
          correct: false
          why: Not with a trial. Publishing needs more.
    - type: single
      question: Does sharing the agent give users access to the data?
      options:
        - text: Not directly. But tools that use your sign-in can act for them.
          correct: true
          why: Sharing never opens your log folder. A tool may still write to it as you. Read the share notice.
        - text: Yes. Sharing covers everything the agent uses.
          correct: false
          why: Not so. Check who can read the data, and whose key runs, one by one.
finish:
  takeaways:
    - Four checks. Maker role, data access, connector identity, channel audience.
    - Keep sign-in on. Publish only in an approved release.
    - Rehearse sharing. Send nothing in the lab.
  cleanup:
    - Check nothing was shared. Remove anyone added by mistake.
    - Keep the share plan with your build card.
sources:
  - title: Share agents with other users (Microsoft Learn, page dated 2026-07-30)
    url: https://learn.microsoft.com/microsoft-copilot-studio/admin-share-bots
  - title: Configure user sign-in (Microsoft Learn, page dated 2026-10-21)
    url: https://learn.microsoft.com/microsoft-copilot-studio/configuration-end-user-authentication
  - title: Publish and channels (Microsoft Learn, page dated 2026-09-16)
    url: https://learn.microsoft.com/microsoft-copilot-studio/publication-fundamentals-publish-channels
  - title: Licensing for the standard harness, trial limits (Microsoft Learn, page dated 2026-11-04)
    url: https://learn.microsoft.com/microsoft-copilot-studio/billing-licensing
  - title: Power Automate licensing FAQ, whose licence a run uses (Microsoft Learn, read 2026-12-14)
    url: https://learn.microsoft.com/power-platform/admin/power-automate-licensing/faqs
---

## Best practice

- Publish to yourself first. Test the published version. Then share with a small group, after approval.
- Editors are named people. Users can be a small group.
- Keep sign-in on for an internal helper.
- Write down whose connection each flow runs as, and why. The Plan line on a flow is its licence, not its identity.
- After you import into another room, publish the agent there. We had to.
- After any deploy, check the tool's run history, not just an answer. We once saw a deploy empty the agent's settings. It still answered, but the tool never ran.
- Sharing is its own check, every release. A solution gate cannot see who you shared with.

## Practise it without a tenant

Play the role cards in the [Solution Explorer](../../solution-explorer/). Five people, four checks. Who gets what, and who gets nothing?
