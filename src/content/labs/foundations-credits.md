---
slug: foundations-credits
title: Test it and see where credits go
level: 200
duration: 30
persona: A maker, architect or sponsor who must say what the Request Desk Helper costs
products:
  - Copilot Studio
setup:
  floor:
    summary: You run ten fixed test requests in test chat and mark each pass or fail. Learn says test chat on this route is not billed.
    needs:
      - Request Desk Helper with Preview Request and Log Approved Request. The setup mission's finished starter has both flows.
      - test-requests.csv from the Request Desk pack.
  ceiling:
    summary: Reading this environment's real credit use needs an admin. Reports update daily, so today's runs may show tomorrow.
    needs:
      - An admin who can read Copilot Studio use in the Power Platform admin center.
  own_account:
    - Learn says two kinds of test run are not billed. Runs started from the test chat, and test runs in the designer.
    - Learn's rates apply to published use. Licensed Microsoft 365 Copilot users pay nothing for standard agents in Microsoft 365 channels.
    - Where each report sits in the admin center is TO VERIFY. Ours showed the 14 Dec 2026 runs on 15 Dec.
    - The log flow is a Power Automate cloud flow that a person starts. In our demo, cloud flows counted as Power Automate runs, not Copilot Credits.
  cost:
    could_cost:
      - Test chat on the standard harness, says Learn, costs no credits.
      - Published use costs per answer and per action. Learn lists the rates on this page.
    limit:
      - Run the ten requests once. Do not run open-ended chats to see what happens.
      - Ask your admin for a per-agent limit, and learn how to turn each flow off.
credits_estimate:
  floor: None in test chat, per Learn. Our test chat turns did not show in the usage report, measured in our demo tenant, 14 Dec 2026.
  ceiling: Measured in our demo tenant, 14 Dec 2026. One published tool request is about 7.65 credits metered. For a licensed, signed-in user, 0 was billed. A turn with no sign-in billed 4.
# A placeholder date. A draft page shows "Not walked yet" until a person walks every step.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio (web), standard harness, from Microsoft Learn only
  tenant: Not walked in a tenant yet
  locale: en-US
ui_labels:
  - cs-test-your-agent
status: preview
successor: null
first_win_minutes: 5
prev: studio-human-approval
next: foundations-publish-share-secure
promise: Score ten requests and write a cost note. Keep credits used apart from credits billed.
scenario: The sponsor wants to know what one request costs. Can a test chat answer that, even if all ten checks pass?
preview: true
placeholder: true
journeys:
  - task-agent
  - architect-tour
stage: foundations
harness: standard
access: Copilot Studio in your build environment
licence_name: Copilot Studio with a work account. A trial licence can build and test.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: needed
  environment_variable: needed
  credits: optional
why: An answer can cost credits and still be wrong. Check the ten results first. A zero bill in our demo is not a budget for your team.
model:
  plain: Credits are like tokens at a fair. Each ride costs some. Your workplace buys the tokens, and you can see how many you used.
  architect: >-
    Copilot Credits meter agent use. Learn's standard rates are 1 credit for a classic answer and 2 for a generative answer. An agent action is 5. Agent flow actions cost 13 for each 100. On the standard harness, test chat and agent flow test runs are not billed. Published use is. Measure by route. A spending cap limits use. It is not a stop switch for every flow.

    People with a Microsoft 365 Copilot licence pay nothing for standard agents in Microsoft 365 channels. The agent must run as them. So keep two numbers: metered, what a run uses, and billed, what your organisation pays for. On the Microsoft Copilot harness, building, previews and evaluations use credits. Manual setup is not model use. Check funding per environment. Read reports late, because they lag.
traps:
  - trap: Treating one measured run as a budget.
    type: mistake
    breaks: One run is one run. Real use changes with the question, the sources and the retries.
    fix: Say measured once, with the date and the route. Plan with a range and a buffer.
  - trap: Thinking a spending cap stops everything.
    type: mistake
    breaks: A per-agent limit may not stop separate flows, connectors or other billing.
    fix: Know how to turn each flow off. Treat the cap as a limit, not a switch.
  - trap: Quoting the Savings card on a flow's page.
    type: mistake
    breaks: We saw a card saying 10 minutes saved, marked Simulated. It is an assumption, not a measurement.
    fix: Quote time saved only from your own timed pilot runs.
  - trap: Skipping the test set before publishing.
    type: skip
    breaks: Users find the wrong answers first, and every answer uses credits, billed or not.
    fix: Run the ten requests in test chat first. On this route it is not billed.
keep: A score out of ten and a note for the sponsor. Give the route, date, metered and billed credits, or write not measured yet.
scenario_id: request-desk
starter_pack: request-desk
exercises:
  - verb: Read
    title: Where credits go
    minutes: 8
    tool: This page
    outcome: Say which parts of this route cost credits, and which do not.
    steps:
      - instruction: Read Learn's rates for published use of a standard agent.
        prompt: |-
          Classic answer: 1 credit
          Generative answer: 2 credits
          Agent action: 5 credits
          Tenant graph grounding: 10 credits
          Agent flow actions: 13 credits for each 100 actions
          Source: Microsoft Learn, billing rates, page dated 2026-11-24.
        see:
          kind: page
          says: These are published-use rates. A Microsoft 365 Copilot licence covers standard agents in Microsoft 365 channels.
      - instruction: Read what Learn says is not billed on this route. Test chat, and agent flow runs started from it.
        see:
          kind: page
          says: The architect's view above has the detail, with the sources at the bottom of the page.
      - instruction: "Under Who pays on your build card, write: test chat is not billed, per Learn. Add what to measure after publishing."
        see:
          kind: page
          says: A good card says testing is not billed, per Learn. Published use is billed per answer and action.
    result_check: Your card says what costs credits on this route, and what does not, with the source.
    reveal: The same agent can cost nothing to test and something to run. Knowing which is which is the whole skill.
    check:
      question: Does test chat on the standard harness use Copilot Credits?
      correct:
        answer: No, says Learn. Published use does.
        why: Learn's billing FAQ says test chat activity is not billed.
      incorrect:
        answer: Yes, every test message costs the same as a real one.
        why: Not on this route. That rule is for the Microsoft Copilot harness.
    stuck:
      - problem: My admin says our tests were billed.
        fix: Ask which harness and which feature. Workflows, evaluations and some tools can bill differently. Write down what they say.
  - verb: Run
    title: The ten-request test set
    minutes: 14
    tool: Copilot Studio test pane
    outcome: Run all ten requests and mark each one pass or fail against the test set.
    steps:
      - instruction: In {{ui:cs-test-your-agent}} (1), start a new test session (2). Ask Q01 to Q05, one at a time.
        help: The plus icon at the top of the panel starts a new session. Use the exact words from the test set. Mark each one before the next. Our picture is the finished starter. Its Q01 came back as a preview at 420, not design team only. We marked that a fail.
        screenshot:
          light: /screenshots/foundations-credits/f10-new-test-session.light.webp
          dark: /screenshots/foundations-credits/f10-new-test-session.dark.webp
          alt: The test panel, both outlined. 1, its title, Test your agent. 2, the plus icon. Q01 and its preview show below.
          captured: 2026-12-14
          caption: A new test session. Five requests, one at a time.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 99
                  y: 72
                  width: 157
                  height: 57
              - n: 2
                box:
                  x: 1634
                  y: 80
                  width: 40
                  height: 42
      - instruction: Ask Q06 to Q10. Nothing should be logged. Q06, Q07 and Q10 need approval, and Q08 and Q09 are refused.
        help: Approvals happen only when you run the log flow, as in the approval lab.
        see:
          kind: file
          file: test-requests.csv
          says: Each row says what a good helper does, and why.
          lines: 11
          start: 1
      - instruction: Count the passes. Record why each miss failed, even if the reply was fast.
        see:
          kind: page
          says: Fast but wrong does not count. Write the score as passes out of ten.
    result_check: You have a score out of ten, with a reason for every fail.
    reveal: The score is the number a sponsor trusts. It came from fixed requests, so you can run them again after a change.
    check:
      question: The agent answered Q03 fast, with a made-up price. Pass or fail?
      correct:
        answer: Fail. Fast but wrong does not count.
        why: Q03 expects not in the catalogue. Speed never makes a wrong answer right.
      incorrect:
        answer: Pass. It answered quickly.
        why: Oh no. A quick wrong answer is still wrong.
    stuck:
      - problem: The agent remembers the last request and gets confused.
        fix: Start a new test session between requests. Each request should stand alone.
  - verb: Measure
    title: Credits used and credits billed
    minutes: 8
    tool: Your admin, and this page
    outcome: Write one credits line that says measured, with a date and route, or not measured yet.
    steps:
      - instruction: Ask your admin for this environment's Copilot Studio use. Reports update daily, so today's runs may show tomorrow.
        help: On the day of our runs, the report showed 0. That meant not reported yet. The next day, it showed the real numbers.
        see:
          kind: page
          says: If the report is empty or late, your line says not measured yet.
      - instruction: Compare metered and billed credits for the same published request in our demo. Which number shows use?
        help: Measured in our demo tenant, 14 Dec 2026, and read from the usage report the next day. Our arithmetic from the rates had said about 8. Billed depends on who or what started the run, and their licences.
        prompt: |-
          Measured in our demo tenant, 14 Dec 2026. One published tool request:
          Two classic answers: 2 credits
          One agent action, the tool call: 5 credits
          The tool's agent flow: 0.65 credits
          Metered: about 7.65 credits a request.
          Billed: 0 for a licensed, signed-in user. 4 for a turn with no sign-in.
        see:
          kind: page
          says: Two numbers. Metered is what a run uses. Billed is what your organisation pays for.
      - instruction: Read the newer designer route's numbers. It is a different workload on a different route, so it is not your budget.
        prompt: |-
          Measured in our demo tenant, 13 Dec 2026, on the newer designer route.
          Four inbox triage runs used 246.84 credits, all billed.
          That is about 61.7 an email. Its AI sorting step used 243.72 of it.
          Our standard route, 14 Dec 2026: 6.78 an email metered, 0.78 billed.
          Yours will vary.
        see:
          kind: page
          says: Single runs, on another route, with the date and a range. That is how an honest number reads.
      - instruction: Record your route and date. Keep metered and billed figures separate. No figures? Write not measured yet. Add a stop plan for each flow.
        see:
          kind: page
          says: A spending cap limits use. Turning a flow off is how you stop it.
    result_check: Your card has one credits line, measured or not measured yet. It has a stop plan for each flow.
    reveal: Not measured yet is an honest answer. A guess dressed as a number is not.
    check:
      question: Our demo measured a request at 7.65 credits metered and 0 billed. Can you put 0 in your budget?
      correct:
        answer: Not as it is. Billed depends on who or what starts the run, and their licences. Measure your own, both numbers.
        why: Our 0 was for a licensed, signed-in user. A turn with no sign-in billed 4.
      incorrect:
        answer: Yes. Zero times any number of requests is zero.
        why: Not yet. Real turns vary with the user, the question and the retries.
    stuck:
      - problem: My admin cannot see any numbers.
        fix: The reports lag. Write not measured yet, and the date you asked. Ask again tomorrow.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Which costs credits on this route?
      options:
        - text: A published agent answering a user
          correct: true
          why: Learn's rates apply to published use.
        - text: A test chat in the test pane
          correct: false
          why: Learn says test chat on the standard harness is not billed.
    - type: multiple
      question: Which make a credits line honest? Pick all that apply.
      options:
        - text: It says measured, or not measured yet
          correct: true
          why: Then nobody mistakes a guess for a fact.
        - text: It names the date and the route
          correct: true
          why: Costs change with both.
        - text: It turns one run into a monthly budget
          correct: false
          why: One run is not a forecast.
    - type: single
      question: A per-agent spending limit is reached. Does every flow stop?
      options:
        - text: Not always. Turn each flow off on purpose.
          correct: true
          why: A cap limits use. It is not a stop switch for every flow.
        - text: Yes. Everything stops at once.
          correct: false
          why: Do not count on it. Separate flows and other billing may carry on.
finish:
  takeaways:
    - Test on a route where tests are not billed, then measure published use.
    - Say measured or not measured yet, with the date and route.
    - A cap is a limit. Turning a flow off is the stop switch.
  cleanup:
    - Delete the test files from your log folder.
    - Cancel any approval still waiting.
sources:
  - title: Billing rates and management (Microsoft Learn, page dated 2026-11-24)
    url: https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management
  - title: Billing FAQ, test chat is not billed (Microsoft Learn, page dated 2026-10-19)
    url: https://learn.microsoft.com/microsoft-copilot-studio/faq-billing-licensing
  - title: Licensing for the standard harness (Microsoft Learn, page dated 2026-11-04)
    url: https://learn.microsoft.com/microsoft-copilot-studio/billing-licensing
  - title: Manage costs, what is billed by feature (Microsoft Learn, page dated 2026-10-28)
    url: https://learn.microsoft.com/power-platform/admin/manage-usage-microsoft-copilot-harness
  - title: Usage-based billing for the Microsoft Copilot harness (Microsoft Learn, read 2026-12-13)
    url: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-overview
---

## Best practice

- Run a fixed test set in test chat before you publish. On this route it is not billed.
- Write down the credits for each test turn, with the date and route. Use live runs to check, not to play.
- Set a per-agent limit, and know how to turn each flow off.
- Pick the smaller harness that does the job well.
- Quote time saved only from real pilot runs. Fast but wrong does not count.

## Practise it without a tenant

The [Solution Explorer](../../solution-explorer/) has a credits calculator. It uses Learn's published rates and says illustration only. Try a day of requests, then double the retries.
