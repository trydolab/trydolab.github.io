---
slug: foundations-pipelines
title: "Pipelines, service principals and a release gate"
level: 300
duration: 45
persona: Makers and architects who will ship the helper to more shops
products:
  - Power Apps
  - Power Platform admin center
setup:
  floor:
    summary: Run a release gate on a sample export, fix three failed checks and draw your stages. The floor needs no sign-in and uses no credits.
    needs:
      - The Bright Bikes pack. You use starter/gate-sample.md and starter/gate-checklist.md.
      - A pen and paper, or any notes app.
  ceiling:
    summary: With your admin, check the deployment identity and the gate. Then send one release of your triage solution to test through a pipeline.
    needs:
      - A pipeline with a host, a dev and a test environment. Your admin sets it up.
      - Test must be a Managed Environment. Since October 2026, Learn says, a deploy to an unmanaged target starts a 30-day notice. One 30-day extension follows, then deploys are blocked. The host should be production. It need not be managed.
      - Premium use rights for each Managed Environment. Ask your admin. TO VERIFY for your tenant.
      - A deployment identity is recommended, for delegated deployment. That is opt-in. It is a service principal, added as an application user in the host and in test. Without it, the pipeline deploys as the maker.
      - Your unmanaged Bright Bikes Triage solution in dev, with the mail flow off.
  own_account:
    - Use your own account to ask for a deployment. Never sign in as the deployment identity.
    - Every address is your own, or ends in example.com.
    - Stop at test. Do not send anything to production in this lab.
  cost:
    could_cost:
      - The floor is on paper. It starts no runs and uses no credits.
      - A pipeline deployment is not an agent run. We have not measured its credits. TO VERIFY.
      - A flow arrives in the state it was exported in. Exported on, the mail flow would start runs at once.
      - Then each matching email is 6.78 credits metered on our design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. On the newer designer route we measured 61.7.
    limit:
      - Export with the mail flow off. Check it is off in test right after the deployment.
      - An agent limit turns the agent off, not the flow that calls it. Your switch stops new runs now.
      - Ask your admin for a fixed credit allocation for the test environment, with no tenant draw and no pay-as-you-go plan.
credits_estimate:
  floor: None. The floor is on paper and starts no runs.
  ceiling: Not measured for a deployment. TO VERIFY. A run in test that reaches the agent is 6.78 credits metered, 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026.
# A draft: nobody has walked this page yet. It shows "Not walked yet".
last_verified: 2026-12-13
verified_on:
  surface: Power Apps solutions and pipelines (not walked yet)
  tenant: Not walked yet. No pipeline run was captured.
  locale: en-US
ui_labels:
  - pp-application-users
  - pp-checker-view-results
  - pp-deploy-here
  - pp-is-delegated-deployment
  - pp-new-app-user
  - pp-pre-approval-step-required
  - pp-pre-deployment-step-required
  - pp-pre-export-step-required
  - pp-run-history
  - pp-security-roles
  - pp-service-principal
  - pp-solution-checker
status: preview
successor: null
first_win_minutes: 5
starter_pack: bright-bikes
prev: foundations-managed-unmanaged
next: autonomous-stop-and-rollback
promise: You will have a gate checklist that fails closed, and a sample release that passes it.
scenario: More shops want the helper. Every release must take the same road, through a gate.
preview: true
placeholder: true
journeys:
  - autonomous-agent
  - architect-tour
stage: foundations
harness: any
access: Floor needs no sign-in. Ceiling needs your admin.
licence_name: "Ceiling only: premium use rights for Managed Environments. Ask your admin."
infrastructure:
  licence: optional
  environment: optional
  solution: optional
  publisher: optional
  connection_reference: optional
  environment_variable: optional
  credits: optional
why: A release moved by hand can skip test or carry a typed address. A pipeline moves the same tested file through every stage, in order. A gate that fails closed stops a bad release before it moves.
model:
  plain: A pipeline is a conveyor belt. The box goes from the practice room, to the test room, to the real room. It always goes in that order. At each gate a checklist looks first. Then a person says yes. No yes, no move.
  architect: Pipelines deploy managed solutions, plus each target's connection references and variable values. Stages run in order. The pipeline exports once, and the same file moves through every stage. So test cannot be skipped. Pipelines cannot deploy unmanaged solutions or cross tenants. Targets must be Managed Environments. Since October 2026, a deploy to an unmanaged target starts 30 days of notice. One 30-day extension follows. Then deploys are blocked. Admins can also block unmanaged edits in test and production. The host should be production. It need not be managed. By default a pipeline deploys as the maker. Delegated deployment is opt-in. The recommended setup here is a delegated stage that deploys as a service principal. Add it as an application user in the host and each target. Learn names Deployment Pipeline Administrator in the host and System Administrator in targets. Bind runtime connections in each target, apart from that. Stage owner delegation cannot deploy OAuth connection references. A gated step waits until a flow completes or rejects it. The gate is plain rules, not AI. Same input, same answer. An error, a time-out or no approver means rejected. Solution checker is static. It is not proof of safe behaviour.
traps:
  - trap: Using the pipelines host as a dev environment
    type: mistake
    breaks: Learn says the host cannot also be your dev. Your workshop and your belt get mixed up.
    fix: Keep the host for pipelines only. Build in dev.
  - trap: Letting one person's account do every import
    type: mistake
    breaks: Releases stop when that person is away. Makers need import rights in production.
    fix: Deploy as a service principal. A person only says yes or no.
  - trap: Using one identity to deploy and to run
    type: mistake
    breaks: The helper runs with the wrong rights. It can also break when the deployment secret changes.
    fix: Bind the four runtime connections in each room, on their own.
  - trap: Skipping the gate because the release is small
    type: skip
    breaks: A typed address or a missing reference reaches test. Then it reaches production.
    fix: Run the checklist on every release. One no means rejected.
  - trap: A gate that says yes when something goes wrong
    type: mistake
    breaks: A broken gate lets a bad release through.
    fix: Make every error, time-out and missing answer a rejection.
  - trap: Treating a clean checker report as a safety test
    type: mistake
    breaks: Checker reads the files. It never runs the helper.
    fix: Run checker. Then replay your test emails in test, with the trigger off.
keep: A gate checklist you can run on any release. In the ceiling, one pipeline run to test.
scenario_id: bb-triage-pipeline
exercises:
  - verb: Run
    title: The gate on a sample export
    minutes: 10
    tool: The Bright Bikes pack
    outcome: Find the three failed checks in the sample export.
    steps:
      - instruction: Read part 1 of the gate checklist. It has two results only.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: Approved or Rejected. One no is a failed check, and nothing moves.
          start: 10
          lines: 5
      - instruction: Read the top of the sample export. Note the version and the publisher.
        see:
          kind: file
          file: starter/gate-sample.md
          says: Version 1.0.0.1, from dev to test. Look closely at the publisher.
          start: 8
          lines: 10
      - instruction: Go down the eleven checks. Mark each one yes or no against the sample.
        help: Read the connectors table and every workflow step. Any typed value hides in the last column.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: Each row says when it is a yes, and how to fix a no.
          start: 18
          lines: 13
      - instruction: Count your nos. Write the result in the words of part 4.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: Rejected starts with Failed checks, and the number you found.
          start: 48
          lines: 8
    result_check: "You found three failed checks: 2 Publisher, 5 Connection references and 7 Nothing typed in. The result is Rejected."
    reveal: The gate never guessed. Each check read one fact and said yes or no. Run it again tomorrow and you get the same answer.
    check:
      question: Eight checks pass and three fail. What is the result?
      correct:
        answer: Rejected. Nothing is deployed.
        why: One failed check is enough. There are only two results.
      incorrect:
        answer: Approved, with three notes.
        why: Oops, a slipped chain! There is no maybe at this gate. One no means rejected.
    stuck:
      - problem: I found only two failed checks.
        fix: Read the publisher lines again. Then read the Dataverse row in the connectors table.
      - problem: I found four failed checks.
        fix: Count each check once. Dataverse fails in two steps, but it is one check.
  - verb: Fix
    title: The three failed checks
    minutes: 8
    tool: The Bright Bikes pack
    outcome: Write a fix for each failed check, then pass all eleven checks.
    steps:
      - instruction: Fix check 7. The approval step uses a typed address. Swap it for the Approver address variable.
        see:
          kind: file
          file: starter/gate-sample.md
          says: The typed address sits in the last column of step 5.
          start: 55
          lines: 1
      - instruction: Fix check 5. Add a connection reference called Bright Bikes - Dataverse. Point steps 3 and 6 at it.
        help: One connection reference per connector. The real connection stays in each room. No connection id leaves dev.
        see:
          kind: file
          file: starter/gate-sample.md
          says: Dataverse uses a direct connection, and its id is in the export.
          start: 42
          lines: 4
      - instruction: Fix check 2. Make your own publisher, Bright Bikes Labs, with the prefix bb. Build the parts under it.
        help: A new publisher does not rename parts you already made. That is why you pick the publisher first.
        see:
          kind: file
          file: starter/gate-sample.md
          says: The default publisher, with the prefix new.
          start: 16
          lines: 2
      - instruction: Give the fixed export a new version, 1.0.0.2. Run all eleven checks again in your head.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: Every row should now say yes. Then a named person is asked.
          start: 18
          lines: 13
      - instruction: Write one row in your release record. Version 1.0.0.2, from dev to test, no failed checks.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: Date, version, stages, failed checks, result and approver.
          start: 81
          lines: 5
    result_check: All eleven checks say yes for version 1.0.0.2. The gate asks a named person next.
    reveal: You never argued with the gate. You fixed three facts. The same rules now say yes, every time.
    check:
      question: You fixed the typed address. Where does the address live now?
      correct:
        answer: In the Approver address variable. Each room sets its own value.
        why: The file carries the name of the value, not the value. Test and production fill it in.
      incorrect:
        answer: In the workflow, typed in again for test.
        why: Whoops, a wobbly wheel! A typed address rides along into every room.
    stuck:
      - problem: I do not know how to make a publisher.
        fix: You do not need to here. The floor is on paper. Write the fix in your own words.
      - problem: Why a new version, and not the same one?
        fix: A fixed file is a new file. A version that climbs tells everyone which one passed.
  - verb: Draw
    title: The stages and who owns what
    minutes: 7
    tool: Pen and paper
    outcome: Draw your belt, and put each owner in the right place.
    steps:
      - instruction: Draw three rooms in a row. Dev, then test, then production. Put a gate between each pair.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: One box per room. One gate between each pair. The host sits to one side.
          start: 68
          lines: 10
      - instruction: Draw the host to one side. It runs the belt. Nobody builds in it.
        help: Learn says the host cannot also be your dev environment. The host should be production.
        see:
          kind: page
          says: The architect's view above says where the host sits.
      - instruction: Put the owners on your drawing. The deployment identity rides the belt. Runtime connections live in each room. You stay in dev.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: Four owners. The deployment identity is not a person and not a connection.
          start: 59
          lines: 6
      - instruction: Label each gate. Dev to test gets the checklist. Test to production gets the checklist, then a named person.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: No approver, no answer or an error means rejected.
          start: 36
          lines: 9
    result_check: Your drawing shows three rooms in order. The host sits to one side. A gate sits between each pair, and each owner has one place.
    reveal: The belt carries one file. Every room keeps its own keys. That is why the deployment identity is not the runtime connection.
    check:
      question: Can a pipeline send version 1.0.0.2 to production before test?
      correct:
        answer: No. Stages run in order, and the same file must pass test first.
        why: Learn says you cannot deploy a version to production before it reaches test.
      incorrect:
        answer: Yes, if the maker picks production.
        why: Hold the brakes! The belt has no shortcut. Test always comes first.
    stuck:
      - problem: I do not know who approves in my team.
        fix: Write the role for now, like release approver. Ask your admin later.
      - problem: I am not sure where the host goes.
        fix: Draw it beside the belt, not on it. It runs the belt and holds the history.
  - verb: Check
    title: The deployment identity and the gate (ceiling)
    minutes: 8
    tool: Power Platform admin center
    outcome: See that a service principal deploys with its own rights. See a gate wait on each stage.
    steps:
      - instruction: Ask your admin to show {{ui:pp-application-users}} in the host (1). Find the deployment app user.
        help: Your admin adds it with {{ui:pp-new-app-user}}. Test needs the same app user. Learn says one app user per app registration in each environment.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real capture shows the Application users page with the deployment app user outlined.
          captured: 2026-12-13
          placeholder: true
          caption: The deployment app user is in the list.
          highlight:
            - n: 1
              selector: "role=row:has-text('Deploy')"
      - instruction: Check the app user's {{ui:pp-security-roles}} (1). Write them down for the host and for test.
        help: Learn names Deployment Pipeline Administrator in the host. It names System Administrator in each target. TO VERIFY on your tenant.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real capture shows the app user details with the security roles outlined.
          captured: 2026-12-13
          placeholder: true
          caption: One role in the host, one in each target.
          highlight:
            - n: 1
              selector: "text=Security roles"
      - instruction: On the test stage, check {{ui:pp-is-delegated-deployment}} is ticked (1). Check it uses {{ui:pp-service-principal}} (2).
        help: Stage owner is the other choice. Learn says it cannot deploy connection references for OAuth connections.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real capture shows a pipeline stage with the delegated box as 1 and the service principal choice as 2, both outlined.
          captured: 2026-12-13
          placeholder: true
          caption: Ticked, and set to a service principal.
          highlight:
            - n: 1
              selector: "role=checkbox[name='Is delegated deployment']"
            - n: 2
              selector: "text=Service Principal"
      - instruction: Check {{ui:pp-pre-deployment-step-required}} is ticked on each stage (1). That is where your gate waits.
        help: "{{ui:pp-pre-export-step-required}} fits the first stage only. {{ui:pp-pre-approval-step-required}} needs a delegated stage."
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real capture shows a pipeline stage with Pre-deployment Step Required outlined and ticked.
          captured: 2026-12-13
          placeholder: true
          caption: The gate waits here on every stage.
          highlight:
            - n: 1
              selector: "role=checkbox[name='Pre-deployment Step Required']"
      - instruction: Ask your admin two things. Who approves at the gate? What happens when nobody answers?
        help: The right answer to the second one is rejected. How long a step can wait is TO VERIFY.
        see:
          kind: file
          file: starter/gate-checklist.md
          says: Write the approver into part 5. Check each fail-closed line.
          start: 36
          lines: 9
    result_check: The deployment app user is in the host and in test, with its roles. The test stage deploys as a service principal. A gate waits on each stage.
    reveal: The maker asks. The service principal imports. A person decides. Three jobs, three identities.
    check:
      question: Who imports the solution into test?
      correct:
        answer: The deployment identity, a service principal.
        why: With a delegated stage, the maker needs no import rights in the target.
      incorrect:
        answer: The maker, with their own import rights.
        why: Not quite, a flat pedal! The maker only asks. The service principal imports.
    stuck:
      - problem: My admin has no pipeline yet.
        fix: Stop here. Keep your drawing from exercise 3. It is the plan your admin needs.
      - problem: The app user is only in the host.
        fix: Ask your admin to add it to test as well, with its own roles.
  - verb: Deploy
    title: One release to test (ceiling)
    minutes: 12
    tool: Power Apps solutions
    outcome: Check your solution, then send one release to test and read its run.
    steps:
      - instruction: In dev, select Bright Bikes Triage in the solutions list. Open {{ui:pp-solution-checker}} in the command bar and run it (1). When it finishes, open {{ui:pp-checker-view-results}} from the same menu (2).
        help: A run can take a few minutes. Severities run from Critical to Informational. Checker reads files only. A clean report is not proof of safe behaviour.
        screenshot:
          light: /screenshots/foundations-pipelines/fp-solution-checker-menu.light.webp
          dark: /screenshots/foundations-pipelines/fp-solution-checker-menu.dark.webp
          alt: The solutions command bar, both outlined. 1, {{ui:pp-solution-checker}}. 2, {{ui:pp-checker-view-results}} in its menu.
          captured: 2026-12-14
          caption: Run the checker, then read each severity.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1063
                  y: 54
                  width: 216
                  height: 67
              - n: 2
                box:
                  x: 1063
                  y: 141
                  width: 238
                  height: 58
      - instruction: Open the solution's pipelines page. On the test stage, select {{ui:pp-deploy-here}} (1).
        help: Your admin sets up the pipeline host and its stages first. With no stages, this page says so. In our demo, Create new pipeline said "No environments found". That was even after Managed Environments was turned on for the target (15 December 2026). So the host setup needs an admin. Ask yours before this step. That is why it has no picture yet.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real capture shows the pipelines page with Deploy here on the test stage outlined.
          captured: 2026-12-13
          placeholder: true
          caption: Deploy to test, never straight to production.
          highlight:
            - n: 1
              selector: "role=button[name='Deploy here']"
      - instruction: Choose to deploy now, not later, and go on. Check each connection (1) and each variable value (2) for test. Then start the deployment.
        help: Use your own test connections. Set the subject tag to [Bright Bikes TEST] and the approver to your own address. The deploy now choice has no label yet. TO VERIFY.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real capture shows the deployment pane with connections as 1 and variable values as 2, both outlined.
          captured: 2026-12-13
          placeholder: true
          caption: Test values only. Your own connections and address.
          highlight:
            - n: 1
              selector: "[aria-label*='connection' i]"
            - n: 2
              selector: "[aria-label*='environment variable' i]"
      - instruction: Select {{ui:pp-run-history}} (1). Find your run. It waits at the gate, then shows a clear result.
        help: Waiting a long time? Ask your admin if the gate flow is on. A pipeline deploys a managed solution. A flow arrives in the state it was exported in. The next step checks it. Our picture is from a demo with no host. It shows no stages and no runs.
        screenshot:
          light: /screenshots/foundations-pipelines/fp-pipelines-page.light.webp
          dark: /screenshots/foundations-pipelines/fp-pipelines-page.dark.webp
          alt: "The solution Pipelines page in dev: There are no stages for the selected pipeline. {{ui:pp-run-history}} is outlined."
          captured: 2026-12-14
          caption: "{{ui:pp-run-history}}, on the pipelines page."
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 190
                  y: 520
                  width: 128
                  height: 68
      - instruction: The moment the deploy ends, open the solution in test. Check Bright Bikes - Triage mail says off (1). Reload. Check again.
        help: A flow arrives in the state it was exported in. A flow exported on can start runs at once. On? Turn it off now. Then export the next version from dev with it off.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real capture shows the solution in test, with the mail flow's status outlined as off.
          captured: 2026-12-13
          placeholder: true
          caption: Off in test, checked after every deploy.
          highlight:
            - n: 1
              selector: "text=Bright Bikes - Triage mail"
    result_check: Run history shows one run to test. It waited at the gate and ended with a clear result. The mail flow in test is off, even after a reload.
    reveal: You never imported by hand. The belt moved one file, and a gate said yes or no. Production gets that same file later.
    check:
      question: Checker shows no critical issues. Is the helper safe now?
      correct:
        answer: Not proven. Checker is static. Replay your test emails in test as well.
        why: Checker reads the files. It never runs the helper or reads its answers.
      incorrect:
        answer: Yes. Clean results mean it behaves well.
        why: Hold the brakes! A spell-check does not prove the story is true.
    stuck:
      - problem: I cannot see the pipelines page.
        fix: Pipelines show only in an unmanaged solution in dev. Not in the default solution, and not in test.
      - problem: The run says it is pending.
        fix: It waits for the gate. Ask your admin to check the gate flow and the approver.
      - problem: The deployment failed.
        fix: Read the error in run history. Fix that one thing, bump the version, and ask again.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Can a pipeline send version 1.0.0.2 to production before test?
      options:
        - text: No. The same file must go through test first.
          correct: true
          why: Stages run in order. Learn says no version can skip test.
        - text: Yes, if an admin approves it
          correct: false
          why: Oops, a slipped chain! Approval does not change the order of the stages.
        - text: Yes, if test is busy
          correct: false
          why: Whoops, a wobbly wheel! The belt waits. It never jumps a room.
    - type: multiple
      question: Which of these mean Rejected at the gate? Pick all that apply.
      options:
        - text: Nobody answers before the deadline
          correct: true
          why: No answer is a no. The request must start again.
        - text: The check hits an error
          correct: true
          why: An error before a decision is a rejection.
        - text: A check cannot tell, so it says not verifiable
          correct: true
          why: Not verifiable counts as a failed check.
        - text: All checks pass and the named approver says yes
          correct: false
          why: Not quite, a flat pedal! That is the one way to get Approved.
    - type: single
      question: Who should import the solution into test and production?
      options:
        - text: A service principal, added as an application user
          correct: true
          why: It deploys for the maker. Makers need no import rights in the target.
        - text: The maker's own account
          correct: false
          why: Hold the brakes! Then makers need import rights in production.
        - text: The Outlook connection the helper runs with
          correct: false
          why: Oops, a loose spoke! The runtime connection is not the deployment identity.
    - type: single
      question: What does solution checker tell you?
      options:
        - text: Known risky patterns in the files. It does not prove safe behaviour.
          correct: true
          why: Checker is static analysis. Run your test emails as well.
        - text: That the helper behaves safely
          correct: false
          why: Whoops, a wobbly wheel! Checker never runs the helper.
        - text: That the import will work
          correct: false
          why: Not quite, a flat pedal! Learn says checker does not promise a good import.
finish:
  takeaways:
    - A pipeline moves one tested file through dev, test and production, in order.
    - A service principal imports. Runtime connections are bound in each room, on their own.
    - The gate is plain rules. The same export always gets the same answer.
    - No answer, an error or a time-out means Rejected.
    - Solution checker is static. It is not proof of safe behaviour.
  cleanup:
    - Check that the mail flow in test is off. A flow arrives in the state it was exported in. A pipeline deployment was not tried live yet. TO VERIFY.
    - Leave the pipeline and the app user to your admin. Do not delete them yourself.
    - Want test empty again? Ask your admin first. Removing a managed solution also removes its parts. TO VERIFY what else goes.
    - Keep gate-checklist.md and your release record. The next lab uses them.
sources:
  - title: Flow state after a solution import (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/import-flow-solution#faq
  - title: Managed Environments enforcement for pipelines (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/admin-deployment-hub#managed-environments-enforcement-for-pipelines
  - title: Overview of pipelines in Power Platform (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/pipelines
  - title: Run pipelines in Power Platform (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/run-pipeline
  - title: Deploy pipelines as a service principal or pipeline owner (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/delegated-deployments-setup
  - title: Extend pipelines in Power Platform (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/alm/extend-pipelines
  - title: Use solution checker (Microsoft Learn)
    url: https://learn.microsoft.com/power-apps/maker/data-platform/use-powerapps-checker
  - title: Solution checker enforcement in managed environments (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/managed-environment-solution-checker
  - title: Manage application users (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/manage-application-users
---
