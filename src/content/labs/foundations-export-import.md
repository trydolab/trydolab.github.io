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
promise: Get a practice import from failed to passed. Write down what the tester must check after it works.
scenario: Try the Request Desk package in the practice room. Leave one key out on purpose. What stops the move?
preview: true
placeholder: true
journeys:
  - architect-tour
stage: foundations
harness: any
access: No sign-in to read
licence_name: No licence for the practice. Copilot Studio only to view a real export.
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
  architect: Export the unmanaged source as managed for test. First run {{ui:pp-add-required-objects}}, then remove dev current values from the solution. Our test import on the standard harness showed three things. The import picks keys that already exist in test, so make them first. It lists every variable, with defaults filled in. And on first import, each workflow arrives as exported, so export with triggers off. Later updates keep test's on or off. Adding a part with its required parts pulled a dev value back in. The import then overwrote the test value. So look in the zip first, and read each value back after. An upgrade removes parts the new version dropped; an update keeps them. Learn no longer recommends patches, so raise the version. A solution moves parts, not files, mail or business rows. A Copilot Studio skill did not travel either. Our test export held the agent, but no skill. So keep the skill file in source control, and upload it again after each import. Recover by rolling forward. Never import an older zip.
  diagram:
    src: /diagrams/foundations/dev-to-test.svg
    alt: Dev room, then a zip file, then the test room. Each label picks a key already in test.
    text: In the dev room, the unmanaged box holds the agent and workflows. It also holds the labels and note names. Remove dev values first. Export it as managed. That makes a zip file with a version number. Make the keys in test, then import the zip. Each label picks a key that already exists in test. The import lists every note, with defaults filled in. Then check the value test uses. If test has no key yet, that workflow cannot run. If dev values ride along, they overwrite test's values. After import, walk the checklist. Sign-in, channels, sharing, keys, publish. Then do a safe test run.
traps:
  - trap: Building without a preferred solution
    type: mistake
    breaks: New agents land in the Default Solution, so the export leaves them behind.
    fix: Make your own solution the preferred one before you build. The Task path step "Create a solution and make it your preferred one" shows how.
  - trap: Exporting with dev's current values still in the solution
    type: mistake
    breaks: The import overwrites test's values with dev's.
    fix: Remove each dev current value from the solution before you export.
  - trap: Adding a part with its required parts, just before export
    type: mistake
    breaks: It can pull a dev value back into the solution. In our test, the import overwrote the test value.
    fix: Look in the zip for environmentvariablevalues.json before import. Read each value back after.
  - trap: Importing before the test keys exist
    type: mistake
    breaks: If a label gets no key, the workflows using it cannot run.
    fix: Make each key in test first. Then pick it during the import.
  - trap: Exporting with workflow triggers on
    type: mistake
    breaks: On first import, a workflow arrives as exported. On in dev means on in test.
    fix: Export with triggers off. Check each workflow's state straight after import.
  - trap: Fixing a bug straight in test
    type: mistake
    breaks: Your edit sits on top and hides the next release.
    fix: Fix it in dev and ship a higher version.
keep: "A checklist for the next tester: two checks before import and eight after. Keep the missing key as a test case."
scenario_id: foundations-dev-to-test
exercises:
  - verb: Read
    title: What test needs
    minutes: 3
    tool: This page
    outcome: Name the two things test needs, and what breaks if one is missing.
    steps:
      - instruction: Open Details near the top. Read the picture under In plain words, left to right.
        see:
          kind: page
          says: The dev room, then the zip file, then the test room.
      - instruction: Find the two things test needs.
        see:
          kind: page
          says: A key for each label, made first. A value for notes without one.
      - instruction: Trace the missing key in the picture. Where would the import stop?
        see:
          kind: page
          says: That workflow cannot run.
    result_check: You can name the two things test needs.
    reveal: Keys and values never travel. Each room supplies its own.
    check:
      question: What does the import need from test?
      correct:
        answer: A connection for each connection reference, and a value for notes without one.
        why: Learn says the import can pick or make keys. Making them first is safer.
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
      - instruction: Mark both keys ready. Type Request log - test copy and you@example.com. Run it again.
        see:
          kind: page
          says: Practice result passed. Test uses its own keys and values.
      - instruction: Tick the trap box, then run it once more.
        see:
          kind: page
          says: Practice result failed. Dev's values overwrote test's.
    result_check: The import stopped with a missing key. It passed once both keys and the required values were in place.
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
      - instruction: Write five lines for after. Sign-in, channels (where people chat), sharing, keys, publish.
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
          why: On first import it arrives as exported. Later updates keep test's state.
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
          why: The tools may let you, but our test run ended up mixed. Roll forward.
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
