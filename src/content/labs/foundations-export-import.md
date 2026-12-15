---
slug: foundations-export-import
title: "Export and import: dev to test in plain words"
level: 200
duration: 8
persona: Architects, team leads and builders moving a Copilot Studio helper to test
products:
  - Copilot Studio
  - Power Platform
setup:
  floor:
    summary: Everything here works with no sign-in. You read and do a pretend import on this site.
    needs:
      - This page and the Solution Explorer page on this site.
      - Paper and a pen, or a note app.
  ceiling:
    summary: Optional. If you already have a dev and a test room, look at one real export's settings. Do not import anything.
    needs:
      - Copilot Studio access, and a solution you own in dev.
      - The real dev to test move is hands-on in the autonomous path.
  own_account:
    - Nothing to set. Do not import anything for this page.
credits_estimate:
  floor: None
  ceiling: None. Looking at export settings uses no credits.
# A draft date, not a walk. Draft labs show "Not walked yet" on the page.
last_verified: 2026-12-13
verified_on:
  surface: This site (tenant-free tour)
  tenant: None. Facts read on Microsoft Learn, not seen in a tenant.
  locale: en-US
ui_labels:
  - pp-add-required-objects
status: preview
successor: null
first_win_minutes: 5
prev: foundations-environments
next: null
promise: You can say what test asks for on import, and you keep a post-import checklist.
scenario: The helper works in dev, and the team gets ready to move it to test.
preview: true
placeholder: true
journeys:
  - architect-tour
stage: foundations
harness: any
access: No sign-in to read
licence_name: Optional. Copilot Studio, only to look at a real export. The practice needs none.
infrastructure:
  licence: optional
  environment: optional
  solution: optional
  publisher: optional
  connection_reference: optional
  environment_variable: optional
  credits: not-needed
why: Dev to test is how you prove a helper works somewhere you did not build it. The new room needs its own keys and values. Skip that and the helper quietly fails, or runs on dev settings.
model:
  plain: Export packs the box into a zip file. Import unpacks it in another room. The new room needs its own keys and its own sticky-note values. Agent Builder and Cowork helpers never need this move. It starts at the Task path in Copilot Studio.
  architect: Export the unmanaged source as managed for test. First run {{ui:pp-add-required-objects}}, then remove dev current values from the solution. A live run on the standard harness showed three things. The import picks keys that already exist in test, so make them first. It lists every variable, with defaults filled in. And each workflow arrives in the state you exported it in, so export with triggers off. Adding a part with its required parts pulled a dev value back in. The import then overwrote the test value. So look in the zip first, and read each value back after. An upgrade removes parts the new version dropped; an update keeps them. Learn no longer recommends patches, so raise the version. A solution moves parts, not files, mail or business rows. A Copilot Studio skill did not travel either. Our unmanaged export on 2026-12-14 held the agent, but no skill. So keep the skill file in source control, and upload it again after each import. Recover by rolling forward. Never import an older zip.
  diagram:
    src: /diagrams/foundations/dev-to-test.svg
    alt: Dev room, then a zip file, then the test room. Each label picks a key already in test.
    text: In the dev room, the unmanaged box holds the agent and workflows. It also holds the labels and note names. Remove dev values first. Export it as managed. That makes a zip file with a version number. Make the keys in test, then import the zip. Each label picks a key that already exists in test. The import lists every note, with defaults filled in. Then check the value test uses. If test has no key yet, that workflow cannot run. If dev values ride along, they overwrite test's values. After import, walk the checklist. Sign-in, channels, sharing, keys, publish. Then do a safe test run.
traps:
  - trap: Building without a preferred solution
    breaks: New agents land in the Default Solution, so the export leaves them behind.
    fix: Make your own solution the preferred one before you build. The Task path step "Create a solution and make it your preferred one" shows how.
  - trap: Exporting with dev's current values still in the solution
    breaks: The import overwrites test's values with dev's.
    fix: Remove each dev current value from the solution before you export.
  - trap: Adding a part with its required parts, just before export
    type: mistake
    breaks: It can pull a dev value back into the solution. A live run saw the import overwrite the test value.
    fix: Look in the zip for environmentvariablevalues.json before import. Read each value back after.
  - trap: Importing before the test keys exist
    breaks: The labels find no key in test, so the workflows that need them cannot run.
    fix: Make each key in test first. The import picks the ones that exist.
  - trap: Exporting with workflow triggers on
    type: mistake
    breaks: A workflow arrives in the state you exported it in. One that was on in dev arrives on in test.
    fix: Export with triggers off. Check each workflow's state straight after import.
  - trap: Fixing a bug straight in test
    type: mistake
    breaks: Your edit sits on top and hides the next release.
    fix: Fix it in dev and ship a higher version.
keep: A checklist for every import. Before, make the test keys and look in the zip. After, check sign-in, channels, sharing, keys, values, publish and which workflows are on.
scenario_id: foundations-dev-to-test
exercises:
  - verb: Read
    title: What test needs
    minutes: 3
    tool: This page
    outcome: Name the two things test needs, and what breaks if one is missing.
    steps:
      - instruction: Read the picture under In plain words, from left to right.
        see:
          kind: page
          says: The dev room, then the zip file, then the test room.
      - instruction: Find the two things test needs.
        see:
          kind: page
          says: A key in test for each label, made first. A value for each note.
      - instruction: Find what happens if test has no key yet.
        see:
          kind: page
          says: That workflow cannot run.
    result_check: You can name the two things test needs.
    reveal: Keys and values never travel. Each room supplies its own.
    check:
      question: What does the import need from test?
      correct:
        answer: A key already in test for each connection reference, and a value for each note.
        why: The import picks keys that exist in test. So make them first.
      incorrect:
        answer: Nothing. The zip has everything.
        why: Whoops! The zip carries the labels, never the keys.
    stuck:
      - problem: I mix up a key and a label.
        fix: The key is the saved sign-in, the connection. The label, the connection reference, says which key to use.
  - verb: Practise
    title: The pretend import
    minutes: 3
    tool: Solution Explorer (this site)
    outcome: See one failed import and one that works.
    steps:
      - instruction: Go to part 4 of the Solution Explorer. The link is under the finish line.
        help: No JavaScript? Read the three outcomes under the form. They show the same thing.
        see:
          kind: page
          says: A practice import form for the test room.
      - instruction: Mark one key as ready in test. Leave the other with no key. Run the pretend import.
        see:
          kind: page
          says: Practice result failed. One workflow cannot run.
      - instruction: Mark both keys as ready. Type a value for each note with no default. Run it again.
        see:
          kind: page
          says: Practice result passed. Test uses its own keys and values.
      - instruction: Tick the trap box, then run it once more.
        see:
          kind: page
          says: Practice result failed. Dev's values overwrote test's.
    result_check: You saw one failed import and one that passed.
    reveal: A quiet import is not proof. Read the values back in test.
    check:
      question: Test set its spending limit to 750. The export still carries dev's 50. Which number does test use after the import?
      correct:
        answer: 50. The import overwrote test's value.
        why: A value that rides along wins. Look in the zip first, and read the values back after.
      incorrect:
        answer: 750, the value test set.
        why: Not after this import. The carried dev value overwrote it.
    stuck:
      - problem: The form does not show.
        fix: It needs JavaScript. The three outcomes under it show the same lesson.
  - verb: Write
    title: Your import checklist
    minutes: 2
    tool: Paper and a pen
    outcome: Keep a short checklist for every import into test.
    steps:
      - instruction: Write two lines for before you import. Make each key in test. Look in the zip for environmentvariablevalues.json.
        see:
          kind: page
          says: Two lines under Before.
      - instruction: Write five lines for after. Sign-in, channels, sharing, keys, publish.
        see:
          kind: page
          says: Five lines under After.
      - instruction: Add two more after lines. Read each value back. Check which workflows are on.
        see:
          kind: page
          says: Seven lines under After.
      - instruction: Add one last line for a safe test run before anyone uses it.
        see:
          kind: page
          says: Two lines before, eight after. Keep the list.
    result_check: Your checklist has two lines before and eight after.
    reveal: Some settings never travel, and some sneak back in. The checklist catches both.
    check:
      question: Does a solution carry your request log file and its rows?
      correct:
        answer: No. A solution moves parts, not files or data rows.
        why: Test needs its own log. Put it on your checklist.
      incorrect:
        answer: Yes. Everything travels.
        why: Not files, mail or data rows. Only the parts.
    stuck:
      - problem: I do not know which settings travel.
        fix: Assume nothing outside the solution travels. Check each one in test.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: You removed a part in dev. Which import can remove it in test?
      options:
        - text: An upgrade
          correct: true
          why: An upgrade removes parts the new version dropped.
        - text: An update
          correct: false
          why: An update keeps parts that are no longer in the file.
        - text: Any import
          correct: false
          why: Not an update. It leaves removed parts behind.
    - type: multiple
      question: What do you check after importing into test? Pick all that apply.
      options:
        - text: Sign-in settings
          correct: true
          why: They are on the post-import checklist.
        - text: The key behind each connection reference
          correct: true
          why: Each label needs a key that lives in test.
        - text: The value each note now uses
          correct: true
          why: A carried dev value can overwrite it. Read it back.
        - text: Whether each workflow is on or off
          correct: true
          why: A workflow arrives in the state you exported it in. Check it.
        - text: The dev room's spending limit
          correct: false
          why: Dev's values do not matter in test. Check test's own.
    - type: single
      question: Test runs on a bad version. How do you recover?
      options:
        - text: Fix it in dev and ship a higher version
          correct: true
          why: Roll forward. The same path you always use.
        - text: Import an older zip over it
          correct: false
          why: The tools may let you, but a live run was left in a mixed state. Roll forward.
        - text: Fix it straight in test
          correct: false
          why: That edit hides the next release.
finish:
  takeaways:
    - Make the keys in test first. The import picks the ones that exist.
    - Look in the zip before, and read the values back after.
    - Keep an import checklist, and roll forward to fix.
  cleanup:
    - Nothing to remove. You imported nothing.
sources:
  - title: Export solutions (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/export-solutions
  - title: Import solutions (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/import-update-export-solutions
  - title: Update solutions (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/update-solutions
  - title: Connection references (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/create-connection-reference
  - title: Environment variables (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/environmentvariables
---
