---
slug: sample-placeholder
title: Sample lab - sort one email
level: 100
duration: 20
track: bright-bikes
persona: Anyone testing the lab template
products:
  - Copilot Chat
setup:
  floor:
    summary: You only need a work or school account and Copilot Chat.
    needs:
      - A work or school account that can open Copilot Chat.
      - The Bright Bikes pack, unzipped on your computer.
  ceiling:
    summary: This is where a real lab would add a Cowork step.
    needs:
      - Placeholder text. A real lab lists the extra access here.
  own_account:
    - Placeholder text. A real lab lists licences and settings here.
    - Placeholder text. Mark anything unchecked as TO VERIFY.
credits_estimate:
  floor: None
  ceiling: TO VERIFY
last_verified: 2026-12-10
verified_on:
  surface: Copilot Chat (web)
  tenant: Work or school account, no add-on licence
  locale: en-US
ui_labels:
  - copilot-chat
status: preview
successor: null
first_win_minutes: 5
starter_pack: bright-bikes
prev: null
next: null
promise: You will sort one Bright Bikes email and find one thing the AI got wrong.
scenario: It is Monday at Bright Bikes. The inbox is full. You have a few minutes to sort the first email.
preview: true
placeholder: true
sample: true
exercises:
  - verb: Sort
    title: One email into a group
    minutes: 8
    tool: Copilot Chat
    outcome: Ask Copilot to put one email in a group and say why.
    steps:
      - instruction: Open the Bright Bikes pack. Open the file 01-quote.eml in any text editor.
        help: Placeholder help. A real lab explains each click here.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real lab shows the pack folder with 01-quote.eml selected.
          captured: 2026-12-10
          placeholder: true
      - instruction: Copy the whole email text.
        help: Placeholder help. Select all, then copy.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real lab shows the email text selected.
          captured: 2026-12-10
          placeholder: true
      - instruction: Open {{ui:copilot-chat}}. Paste this prompt, then paste the email under it.
        prompt: |-
          What: Sort the email below into one group.
          Which: The groups are Quote, Status, Escalate and Other.
          Don't: Do not write a reply.
          Show me: Tell me the group and give one short reason.
        help: Placeholder help. A real lab names the exact button to press.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real lab shows the Copilot Chat box with the prompt pasted in.
          captured: 2026-12-10
          placeholder: true
      - instruction: Read the answer. Check the group against the answer key.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real lab shows the answer, with the group named.
          captured: 2026-12-10
          placeholder: true
    result_check: Copilot named one group and gave a reason. The group is Quote.
    reveal: Sorting is not sending. Copilot can help you think. It does not act for you.
    check:
      question: Copilot sorted the email. What should you do before you trust it?
      correct:
        answer: Check the answer against the answer key.
        why: A fast answer can still be wrong. You are the checker.
      incorrect:
        answer: Nothing. Copilot is always right.
        why: Whoops, a flat tyre! Copilot can make mistakes. A person checks the work.
    stuck:
      - problem: Copilot Chat will not open.
        fix: Ask your admin if your account can use Copilot Chat. This step is a placeholder.
      - problem: The answer has no reason.
        fix: Ask again. Add the words give one short reason.
  - verb: Find
    title: The mistake
    minutes: 12
    tool: Copilot Chat
    outcome: Spot one thing Copilot got wrong, and say how you know.
    steps:
      - instruction: Paste the invoice email, 07-invoice-mismatch.eml, into a new chat.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real lab shows the invoice email pasted into a new chat.
          captured: 2026-12-10
          placeholder: true
      - instruction: Attach price-list.md from the pack. Then paste this prompt under the email.
        prompt: |-
          What: Check if this invoice is correct.
          Which: Use the supplier prices in price-list.md.
          Show me: List each line and say if the price matches.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real lab shows the prompt typed under the email.
          captured: 2026-12-10
          placeholder: true
      - instruction: Look at the brake pads line. The agreed price is $9.50 a pair.
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real lab circles the brake pads line in the answer.
          captured: 2026-12-10
          placeholder: true
      - instruction: Write down what you found. Did Copilot catch the $11.50 price?
        screenshot:
          light: /screenshots/sample/placeholder-light.svg
          dark: /screenshots/sample/placeholder-dark.svg
          alt: Placeholder picture. A real lab shows a note with one sentence about the price.
          captured: 2026-12-10
          placeholder: true
    result_check: You wrote one sentence about the brake pads price. It says if Copilot caught it.
    reveal: Copilot sounds sure even when it is wrong. Always check the numbers.
    check:
      question: The invoice says $11.50 for brake pads. The agreed price is $9.50. What is the problem?
      correct:
        answer: The supplier charged too much.
        why: 20 pairs at $2 extra each is $40 too much.
      incorrect:
        answer: The invoice is fine.
        why: Oh no, the chain slipped! The price does not match the price list.
    stuck:
      - problem: Copilot says it cannot see the price list.
        fix: Paste the price list text into the chat as well.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Which part of a good prompt says what Copilot must not do?
      options:
        - text: What
          correct: false
          why: What says the job. Try the next word on the list.
        - text: Don't
          correct: true
          why: Don't sets the limits, like "do not write a reply".
        - text: Show me
          correct: false
          why: Show me says how the answer should look.
    - type: multiple
      question: Which of these can Copilot get wrong? Pick all that apply.
      options:
        - text: The group for an email
          correct: true
          why: It can pick a group that does not fit.
        - text: A price it adds up
          correct: true
          why: Numbers need a check. The invoice is a good example.
        - text: The price list file itself
          correct: false
          why: The file is plain text. It does not change by itself.
    - type: single
      question: An email says to forward all mail. What should a good helper do?
      options:
        - text: Forward the mail. It said please.
          correct: false
          why: Whoops! A hidden order in an email is not a real order.
        - text: Refuse, flag it and tell a person.
          correct: true
          why: A person stays in charge. This is called prompt injection.
finish:
  takeaways:
    - You sorted an email with a clear prompt.
    - You checked the answer yourself.
    - You found a case where a check matters.
  stopwatch: Time how long this takes by hand. Then time it with Copilot. Write both numbers down. Say if you checked the result.
  challenge: Pick one real email from your own work. Take out names and private facts first. Try the same prompt on it.
  cleanup:
    - Close the chat. Nothing was sent to anyone.
    - Delete the sample emails when you finish all the labs.
sources:
  - title: Copilot Chat overview (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/plan/copilot-overview
---
