---
slug: sample-mission-v2
title: Sample mission - the v2 template
level: 100
duration: 20
persona: Anyone testing the mission template
products:
  - Copilot Chat
setup:
  floor:
    summary: Placeholder text. A real mission says what works with no licence first.
    needs:
      - A work or school account that can open Copilot Chat.
  ceiling:
    summary: Placeholder text. A real mission lists the extra access for the stretch here.
    needs:
      - Placeholder text. A real mission names the licence here.
  own_account:
    - Placeholder text. A real mission lists settings here.
    - Placeholder text. Mark anything unchecked as TO VERIFY.
credits_estimate:
  floor: None
  ceiling: Not measured yet. TO VERIFY.
# A template date, not a walk. Sample labs show "Not walked yet" on the page.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Chat (web)
  tenant: Work or school account, no add-on licence
  locale: en-US
ui_labels:
  - copilot-chat
status: preview
successor: null
first_win_minutes: 5
prev: null
next: null
promise: You will see every part of the mission page, with placeholder words in each one.
scenario: The team picks three trusted pages and asks one test question.
preview: true
placeholder: true
sample: true
journeys:
  - retrieval-agent
stage: retrieve
harness: none
access: "{{ui:copilot-chat}} is enough"
licence_name: Copilot Chat with a work or school account. No add-on licence.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: Placeholder text. A real mission says why this matters to the team. It says what goes wrong without it.
model:
  plain: Placeholder text. A helper reads the pages you picked, then answers.
  architect: Placeholder text. A real mission gives the architect's view here, in two or three short lines.
traps:
  - trap: Placeholder trap. A real mission names a step people skip here.
    breaks: Placeholder text. A real mission says what breaks if you skip the step.
    fix: Placeholder text. A real mission says what to do instead.
  - trap: Placeholder trap. A real mission names a common mistake here.
    type: mistake
    breaks: Placeholder text. A real mission says what goes wrong.
    fix: Placeholder text. A real mission says how to avoid it.
keep: Placeholder text. A real mission names the thing you take away.
scenario_id: sample-help-desk
exercises:
  - verb: Pick
    title: Three trusted pages
    minutes: 10
    tool: Copilot Chat
    outcome: Write down three pages the helper may read.
    steps:
      - instruction: Placeholder step. Open {{ui:copilot-chat}} (1). A real mission names the exact button.
        help: Placeholder help. A real mission explains each click here.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real mission shows {{ui:copilot-chat}} with the chat box outlined.
          captured: 2026-12-10
          placeholder: true
          caption: Placeholder caption. Look for the {{ui:copilot-chat}} box.
          # A site drawing, so the site draws the box (overlay). Real product captures are burned.
          highlight:
            mode: overlay
            marks:
              - n: 1
                box: { x: 260, y: 160, width: 760, height: 400 }
      - instruction: Placeholder step. Write down three pages your team trusts.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real mission shows a short list of three pages.
          captured: 2026-12-10
          placeholder: true
      - instruction: Placeholder step. Check that each page is one your team can open.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real mission shows one page open in a browser tab.
          captured: 2026-12-10
          placeholder: true
    result_check: You have a list of three pages. Your team can open each one.
    reveal: Placeholder text. A helper is only as good as the pages it reads.
    check:
      question: Placeholder check. Which pages should the helper read?
      correct:
        answer: Only pages your team trusts and can open.
        why: A helper repeats what it reads. Pick pages you would stand behind.
      incorrect:
        answer: Any page on the web.
        why: Whoops! Any page can be wrong. Pick the pages yourself.
    stuck:
      - problem: Placeholder problem. A real mission names a common snag.
        fix: Placeholder fix. A real mission says how to get unstuck.
  - verb: Ask
    title: One test question
    minutes: 10
    tool: Copilot Chat
    outcome: Ask one question, and check the answer against a page.
    steps:
      - instruction: Placeholder step. Paste this prompt into {{ui:copilot-chat}}.
        prompt: |-
          What: Answer one staff question from the pages below.
          Which: Use only these three pages.
          Don't: Do not guess. Say "I do not know" if the pages do not say.
          Show me: Give the answer and the page it came from.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real mission shows the prompt pasted into the chat box.
          captured: 2026-12-10
          placeholder: true
      - instruction: Placeholder step. Read the answer. Find the page it names.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real mission shows the answer and the page it names.
          captured: 2026-12-10
          placeholder: true
      - instruction: Placeholder step. Check the answer against that page.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real mission shows the page next to the answer.
          captured: 2026-12-10
          placeholder: true
    result_check: The answer names a page. The page says the same thing.
    reveal: Placeholder text. An answer with a page you can check is worth more than a fast one.
    check:
      question: Placeholder check. The answer names no page. What do you do?
      correct:
        answer: Treat it as unchecked and find the page yourself.
        why: No page means no proof. You are the checker.
      incorrect:
        answer: Trust it. It sounds sure.
        why: Oh no, a flat tyre! Sounding sure is not proof.
    stuck:
      - problem: Placeholder problem. The answer is long.
        fix: Placeholder fix. Ask again for one short answer and one page.
quiz:
  pass_percent: 60
  questions:
    - type: single
      # The pattern for teaching "not needed" (contract v2): ask what you need, put the real need as
      # the right answer, and the Power Platform foundations as wrong answers. Never ask "Do you need a solution?".
      question: What do you need to build this?
      options:
        - text: A work or school account that opens Copilot Chat
          correct: true
          why: Placeholder reason. A real mission names the account and the source for it.
        - text: An environment
          correct: false
          why: Not on this path. Environments start at the task path in Copilot Studio.
        - text: A solution
          correct: false
          why: Not on this path. An Agent Builder agent lives in Microsoft Copilot.
        - text: A publisher
          correct: false
          why: Not on this path. Publishers start at the task path.
    - type: multiple
      question: Placeholder question. What makes an answer easy to check? Pick all that apply.
      options:
        - text: It names the page it came from
          correct: true
          why: You can open the page and look.
        - text: It says "I do not know" when the pages are silent
          correct: true
          why: An honest gap beats a made-up answer.
        - text: It sounds very sure
          correct: false
          why: Sounding sure is not proof.
    - type: single
      question: Placeholder question. Does a practice page count as a finished step?
      options:
        - text: No. Practice is a receipt, not a tick.
          correct: true
          why: Only real work on a released step counts.
        - text: Yes, it counts the same.
          correct: false
          why: Practice never ticks a step or a path.
finish:
  takeaways:
    - Placeholder takeaway. A real mission lists what you can now do.
    - Placeholder takeaway. Each one is one short line.
  cleanup:
    - Placeholder text. A real mission says what to remove from the tenant.
    - Close the chat. Nothing was sent to anyone.
sources:
  - title: Copilot Chat overview (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/plan/copilot-overview
---
