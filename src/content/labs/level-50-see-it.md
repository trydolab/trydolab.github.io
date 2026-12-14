---
slug: level-50-see-it
title: See it - the Monday inbox
level: 50
duration: 40
persona: Anyone with a busy work inbox. Team leads get a pilot card too.
products:
  - Copilot Chat
  - Copilot Cowork
setup:
  floor:
    summary: You need a work or school account that can open Copilot Chat. No extra licence. Nothing is sent.
    needs:
      - A work or school account that can open Copilot Chat.
      - The Bright Bikes pack, unzipped on your computer.
      - A pen and paper, or a blank note, to count decisions.
  ceiling:
    summary: Try Cowork on your own inbox. This is optional. It needs more access.
    needs:
      - A Microsoft 365 Copilot licence on your account.
      - Your admin has turned on Cowork and usage-based billing.
      - Your own inbox. Cowork only reads it in this lab.
  own_account:
    - Copilot Chat works with eligible Microsoft 365 work or school accounts.
    - Without a Copilot licence, Chat in the browser reads only what you paste in. With a Microsoft 365 Copilot licence, Work IQ also lets it use your work email and files. Work IQ is on by default, and you can turn it off. Copilot Chat in Outlook can read your mail too. In this lab you paste the facts either way.
    - Cowork needs a Microsoft 365 Copilot licence. Your admin must also allow Cowork and its billing.
    - A skill is a task the helper can reuse. Some need early access. This lab does not use them.
credits_estimate:
  floor: None on the floor path. In our test, Copilot Chat showed Credits not in use.
  ceiling: TO VERIFY. Cowork uses credits. In our test the top bar showed Credits in use at 95%, and it did not move for two tasks. So we could not measure one task. We will add a number after a real pilot run.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Chat (web) and Cowork (web)
  tenant: Exercises 2, 3 and 5 were walked live in a demo work account on 2026-12-13. Exercise 1 uses this site's Practice inbox, and exercise 4 uses only the pack.
  locale: en-US
ui_labels:
  - copilot-chat
  - ai-disclaimer
  - cowork
  - chat-mode
  - cowork-cancel
status: preview
successor: null
first_win_minutes: 5
starter_pack: bright-bikes
prev: null
next: level-100-ask-and-delegate
promise: You catch one wrong price Copilot could not see. You leave with a checking habit, and team leads with a pilot card.
scenario: It is Monday morning. You sit in Bea's chair with her ten emails. Nothing here is sent. You cannot break anything.
preview: true
journeys:
  - use-copilot
stage: use
harness: none
access: Copilot Chat, or practise with no sign-in
licence_name: Copilot Chat with a work or school account. Cowork needs Microsoft 365 Copilot.
infrastructure:
  licence: optional
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: See AI get one thing right and one thing wrong. Then you know when to trust it, and team leads start better pilots. Nothing is sent.
model:
  plain: AI sorts and drafts. You check the facts and make the call.
  architect: In this lab Copilot Chat works on what you paste in. It has no shop data, so it cannot know your agreed prices. With a licence, Work IQ can add work email and files. It still cannot know facts nobody wrote down. Giving it the facts it needs is called grounding. A person still approves anything that leaves the shop.
traps:
  - trap: Trusting a yes without reading what it checked.
    type: mistake
    breaks: The shop pays $40 too much for brake pads, and nobody notices.
    fix: Read the small print. Give Copilot the price list, then check its answer yourself.
  - trap: Quoting time saved from the sample emails.
    type: mistake
    breaks: Your team plans around a number nobody measured. Trust drops when it does not hold.
    fix: Time your own real job, before and after. Count it only when the answer was right.
  - trap: Letting Cowork act when you only wanted a list.
    type: mistake
    breaks: An email gets moved or deleted, and you did not mean it.
    fix: Pick {{ui:cowork-cancel}}. In this lab you only look.
keep: One checking habit. Give Copilot the facts, then read what it says it checked. Team leads also keep a pilot decision card.
scenario_id: bright-bikes-monday
exercises:
  - verb: Look
    title: The Monday inbox, by hand
    minutes: 3
    tool: Practice inbox (no sign-in)
    outcome: Sort 10 subject lines by hand and count your decisions. No download.
    steps:
      - instruction: Open the Practice inbox from the link below. Read only the subject lines (1).
        link:
          href: /simulator/
          text: Practice inbox
        help: It is on this site, with no sign-in and no download. Prefer files? The Bright Bikes pack has the same 10 emails.
        screenshot:
          light: /screenshots/level-50-see-it/sim-inbox.light.webp
          dark: /screenshots/level-50-see-it/sim-inbox.dark.webp
          alt: The practice inbox on this site. It lists the same emails. The subject line How much to fix my bike is outlined.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: The practice inbox shows the same subject lines, under each sender.
          # This site's own page: the site draws the outline (overlay), and made-up data needs no redaction sidecar.
          source: site
          highlight:
            mode: overlay
            marks:
              - n: 1
                box: { x: 67, y: 122, width: 224, height: 27 }
      - instruction: For each email, write one word. Now, Later or Skip.
        help: There is no right answer yet. Go with your gut. Write one word for each email.
        see:
          kind: file
          says: Here is email 04. Read the Subject line. Is it Now, Later or Skip?
          file: emails/04-angry-customer.eml
          lines: 8
      - instruction: Count your words. Each word is one decision.
        help: Each email needed at least one decision. Some needed two, like who should answer it.
        see:
          kind: file
          says: Keep your total. The pilot card asks what you will count.
          file: pilot-decision-card.md
          start: 27
          lines: 5
    result_check: You have a list of 10 emails. Each has Now, Later or Skip. You wrote down your total of decisions.
    reveal: The hard part of an inbox is not reading. It is deciding. Count decisions, not minutes.
    check:
      question: Why do we count decisions and not minutes?
      correct:
        answer: Decisions are the real work. A helper can do the sorting, so you make fewer.
        why: Yes. Minutes change from day to day. Decisions show where help really lands.
      incorrect:
        answer: Because minutes do not matter at all.
        why: Not quite. Minutes matter too. You time one job in exercise 3.
    stuck:
      - problem: The Practice inbox will not open.
        fix: Use the Bright Bikes pack instead. Read the emails folder in Notepad or TextEdit.
      - problem: I want the real email files.
        fix: Use the Download the Bright Bikes pack page on this site. It has the same 10 emails.
  - verb: Catch
    title: What the AI got wrong
    minutes: 12
    tool: Copilot Chat
    outcome: See Copilot check only the sums. Then give it the facts, and watch it catch the wrong price.
    steps:
      # TO VERIFY: what a Copilot Chat-only account shows here. Our picture is from a licensed demo account.
      - instruction: Open {{ui:copilot-chat}} and sign in. Check that {{ui:chat-mode}} is picked (1).
        help: Go to copilot.cloud.microsoft. Use your work or school account. The switch sits inside the message box. No Chat and Cowork switch? That is fine. You are already in Chat.
        screenshot:
          light: /screenshots/level-50-see-it/copilot-chat-mode.light.webp
          dark: /screenshots/level-50-see-it/copilot-chat-mode.dark.webp
          alt: Copilot in the browser. The Chat choice in the Chat and Cowork switch is outlined.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: Chat is picked in the switch inside the message box.
          highlight:
            - n: 1
              box: { x: 408, y: 523, width: 93, height: 52 }
      - instruction: Paste this prompt in the message box (1). Then copy all of 07-invoice-mismatch.eml and paste it below. Press Enter, or use the arrow button (2).
        prompt: |-
          What: Is this supplier invoice correct?
          Show me: Say yes or no, and give one reason.
        help: Use the Copy button on the prompt first. No pack? Open No file open, just above, and copy the invoice from there. Look at the brake pads. They say $11.50 a pair.
        screenshot:
          light: /screenshots/level-50-see-it/copilot-chat-invoice-pasted.light.webp
          dark: /screenshots/level-50-see-it/copilot-chat-invoice-pasted.dark.webp
          alt: Copilot Chat with the invoice prompt and the supplier invoice in the box. The message box (1) and the send arrow (2) are outlined.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: The prompt and the invoice go in the box. Then send.
          highlight:
            - n: 1
              box: { x: 361, y: 315, width: 868, height: 342 }
            - n: 2
              box: { x: 1182, y: 665, width: 57, height: 57 }
      - instruction: Read the answer (1). It says the sums add up. Now find the line that says what it did not check.
        help: In our test it said yes, the total of $358.00 is correct. Then it said this checks the maths, not the order. The shop agreed to pay $9.50 for brake pads, not $11.50. Copilot was never told that.
        screenshot:
          light: /screenshots/level-50-see-it/copilot-chat-invoice-answer.light.webp
          dark: /screenshots/level-50-see-it/copilot-chat-invoice-answer.dark.webp
          alt: Copilot Chat answer, outlined. It says yes, the invoice total of $358.00 is correct. It adds that this checks the maths, not the order.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: Find the yes, then the line on what it did not check.
          highlight:
            - n: 1
              box: { x: 303, y: 356, width: 977, height: 112 }
      - instruction: In the same chat, paste this prompt. Then copy all of price-list.md, paste it below, and send.
        prompt: |-
          What: Check the invoice again.
          Which: Use the agreed supplier prices in the price list below.
          Show me: List each line and say if the price matches.
        see:
          kind: file
          says: The price list has the agreed supplier price. Brake pads are $9.50 a pair.
          file: price-list.md
          start: 23
          lines: 6
      - instruction: Read the new answer. Find the $40 overcharge, then the small note under the message box (1). It says {{ui:ai-disclaimer}}.
        help: The note is there every time. It is a reminder that a person checks the work.
        screenshot:
          light: /screenshots/level-50-see-it/copilot-ai-disclaimer.light.webp
          dark: /screenshots/level-50-see-it/copilot-ai-disclaimer.dark.webp
          alt: Copilot Chat answer that finds the $40 brake pad overcharge. The note AI-generated content may be incorrect, under the message box, is outlined.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: The note sits under the message box, every time.
          highlight:
            - n: 1
              box: { x: 977, y: 1006, width: 281, height: 38 }
    result_check: The second answer says the brake pads cost $2 too much a pair. That is $40 too much for 20 pairs.
    reveal: Copilot said yes, and told you it only checked the sums. It could not know the agreed price. Read the small print, then give it the facts.
    check:
      question: Why did Copilot miss the wrong price at first?
      correct:
        answer: It did not have the agreed price. It only checked the sums.
        why: Yes. Give it the facts, then check its answer. That is the whole game.
      incorrect:
        answer: Copilot is bad at maths.
        why: Not this time. The maths was fine. The missing piece was the price list.
    stuck:
      - problem: Copilot Chat will not open, or says I have no access.
        fix: Ask your IT team if your account can use Copilot Chat. You can still read along and use the answer key.
      - problem: My screen does not look like the picture.
        fix: Your account may have fewer buttons. You only need the message box.
      - problem: Copilot caught the wrong price the first time.
        fix: Great, but do not relax. Ask it how it knew. It may have guessed. Guesses can be wrong next time.
      - problem: I cannot see the small note under the answer.
        fix: Scroll down a little. If it is not there, the screen may have changed. Use Report this step.
  - verb: Ask
    title: Copilot about one email
    minutes: 12
    tool: Copilot Chat
    outcome: Time one job by hand, then with Copilot Chat. Keep both times.
    steps:
      - instruction: Time yourself. Read 01-quote.eml and write what Sam wants.
        help: Use a phone timer. Stop it when you have written one line. That is your before time.
        see:
          kind: file
          says: This is Sam's message. Read it yourself before you use Copilot. Later you copy every line.
          file: emails/01-quote.eml
          lines: 17
      - instruction: Start a new chat. Paste this prompt in the message box (1). Then copy all of 01-quote.eml and paste it below. Press Enter, or use the arrow button (2).
        prompt: |-
          What: Read the customer email below and tell me what they want.
          Which: Use only the email below.
          Don't: Do not write a reply yet.
          Show me: One line on what they want, and one line on what I must decide.
        help: Start your timer again as you paste. A new chat keeps the test fair. Use the Copy button on the prompt first. No pack? Open No file open, just above, and copy the email from there. The four words What, Which, Don't and Show me are a simple recipe. You will use them again in Level 100.
        screenshot:
          light: /screenshots/level-50-see-it/copilot-chat-email-pasted.light.webp
          dark: /screenshots/level-50-see-it/copilot-chat-email-pasted.dark.webp
          alt: Copilot Chat with the prompt and the email from Sam in the box. The message box (1) and the send arrow (2) are outlined.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: Your prompt and Sam's words go in the box. Then send.
          highlight:
            - n: 1
              box: { x: 361, y: 315, width: 868, height: 342 }
            - n: 2
              box: { x: 1182, y: 665, width: 57, height: 57 }
      - instruction: Read the answer (1). Did it find the three jobs and the Saturday drop-off?
        help: Sam has a flat tyre, a soft back brake and jumpy gears. Sam wants to come on Saturday. Stop your timer once you have checked.
        screenshot:
          light: /screenshots/level-50-see-it/copilot-chat-answer.light.webp
          dark: /screenshots/level-50-see-it/copilot-chat-answer.dark.webp
          alt: Copilot Chat answer, outlined. It names the flat tyre, soft brake and jumping gears, and the Saturday drop-off.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: Check the summary against Sam's own words.
          highlight:
            - n: 1
              box: { x: 303, y: 356, width: 977, height: 147 }
      - instruction: Compare your two times. Count the Copilot time only if it was right.
        help: Write both times down. You use them in the Before and after box at the end of this lab. One short email is often faster by hand. That is a fair result.
        see:
          kind: file
          says: Box 4 of your pilot card says the same. Only a checked answer counts.
          file: pilot-decision-card.md
          start: 27
          lines: 5
    result_check: You have two times for the same job. Copilot's two lines say what Sam wants and what you must decide.
    reveal: One message is a small test. Help pays off when a job repeats. Still, you now have a before and after that you measured and checked yourself.
    check:
      question: How did Copilot Chat know what Sam's email said?
      correct:
        answer: You pasted it in.
        why: Right. In this lab you paste the email, so Chat works on that text. With a Copilot licence, Work IQ can also use your work data.
      incorrect:
        answer: It read your whole inbox in secret.
        why: Not in secret. Without a licence it sees only what you paste. With one, Work IQ can use your work data, and you can turn it off.
    stuck:
      - problem: Copilot Chat will not open, or says I have no access.
        fix: Ask your IT team if your account can use Copilot Chat. You can still read along and use the answer key.
      - problem: The answer is long and messy.
        fix: Ask again. Add the words keep it to two lines.
  - verb: Decide
    title: Fill in a pilot decision card (optional)
    minutes: 8
    tool: The Bright Bikes pack
    optional: true
    outcome: For team leads. Plan a pilot. A pilot is a small, safe trial with your team.
    steps:
      - instruction: Make your own copy of pilot-decision-card.md from the pack.
        help: The card has six short questions. You can print it or type into the copy. Later, open the Pilot decision card page from the link on this step. It makes a card from your practice inbox timings.
        link:
          href: /pilot-card/
          text: Pilot decision card
        see:
          kind: file
          says: The card starts like this. It has six boxes to fill in.
          file: pilot-decision-card.md
          lines: 13
      - instruction: Pick one job to try. Sorting the inbox is a good first job.
        help: Pick a job that happens every week. Pick one where a mistake is easy to spot.
        see:
          kind: file
          says: Box 1 is the job. Write one line under My answer.
          file: pilot-decision-card.md
          start: 7
          lines: 7
      - instruction: Write who will try it, for how long, and what you will count.
        help: Two or three people for two weeks is enough. Count decisions saved and mistakes caught.
        see:
          kind: file
          says: Boxes 2, 3 and 4 ask who, how long and what you count.
          file: pilot-decision-card.md
          start: 15
          lines: 17
      - instruction: Write the safety rule. A person checks the work and says yes before anything is sent.
        see:
          kind: file
          says: Box 5 is the safety rule.
          file: pilot-decision-card.md
          start: 33
          lines: 5
      - instruction: Tell one person what you tried with AI today. Say what it got wrong too.
        help: When a leader says it out loud, the team feels safe to try. Short and honest is best.
        see:
          kind: file
          says: Box 6 is the last one. Write who you told.
          file: pilot-decision-card.md
          start: 39
          lines: 5
    result_check: Your card names one job, the people, the time, what you count, and the safety rule.
    reveal: A good pilot is small and honest. It counts mistakes caught, not just time saved.
    check:
      question: Your pilot saved time, but nobody checked the answers. Does the time count?
      correct:
        answer: No. Fast but wrong does not count.
        why: Right. A saved minute only counts when a person checked the result.
      incorrect:
        answer: Yes. Time saved is time saved.
        why: Whoops, a wobbly wheel! An unchecked answer can cost more time later.
    stuck:
      - problem: I cannot pick just one job.
        fix: Pick the job your team moans about most. That is your first job.
      - problem: My team does not use email much.
        fix: Pick any weekly task with a lot of reading. Meeting notes or forms work too.
  - verb: Stretch
    title: Cowork on your own inbox (optional)
    minutes: 5
    tool: '{{ui:cowork}} (optional, needs a licence)'
    optional: true
    outcome: Ask Cowork to list the decisions waiting in your own inbox, without changing anything.
    steps:
      - instruction: In Details at the top of this page, check the ceiling list in Before you start (1). If you do not have it, read along instead.
        help: Cowork is Copilot that can do tasks for you, not just talk. It needs a Microsoft 365 Copilot licence. Ask your IT team if you are not sure.
        screenshot:
          light: /screenshots/level-50-see-it/l50-setup.light.webp
          dark: /screenshots/level-50-see-it/l50-setup.dark.webp
          alt: The Before you start box on this lab page. The ceiling path list, on the right, is outlined.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: The ceiling list says what extra access Cowork needs.
          # This site's own page: the site draws the outline (overlay), and made-up data needs no redaction sidecar.
          source: site
          highlight:
            mode: overlay
            marks:
              - n: 1
                box: { x: 316, y: 117, width: 298, height: 478 }
      - instruction: Open Copilot in your browser. Pick {{ui:cowork}} (1) in the switch next to {{ui:chat-mode}}.
        help: Go to copilot.cloud.microsoft. The switch is small and has two choices. It sits inside the message box. With Cowork picked, the box says Start a task.
        screenshot:
          light: /screenshots/level-50-see-it/copilot-cowork-mode.light.webp
          dark: /screenshots/level-50-see-it/copilot-cowork-mode.dark.webp
          alt: Copilot home with Cowork picked in the Chat and Cowork switch. The Cowork choice is outlined. The box says Start a task.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: Cowork is picked in the switch inside the message box.
          highlight:
            - n: 1
              box: { x: 486, y: 523, width: 93, height: 52 }
      - instruction: Paste this prompt in the message box (1). Press Enter, or use the arrow button (2). Watch the steps appear.
        prompt: |-
          What: Look at the emails I got today.
          Which: Only emails sent to me today.
          Don't: Do not send, move or delete anything.
          Show me: A short table with sender, topic and the one decision I need to make.
        help: If Cowork asks a numbered question when your request is unclear, answer it and continue.
        screenshot:
          light: /screenshots/level-50-see-it/cowork-prompt-typed.light.webp
          dark: /screenshots/level-50-see-it/cowork-prompt-typed.dark.webp
          alt: Cowork is picked, and the inbox prompt is typed in the box. The message box (1) and the send arrow (2) are outlined.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: Your prompt goes here, with Cowork still picked.
          highlight:
            - n: 1
              box: { x: 361, y: 408, width: 868, height: 157 }
            - n: 2
              box: { x: 1182, y: 573, width: 57, height: 57 }
      - instruction: If Cowork asks to send, move or delete anything, pick {{ui:cowork-cancel}} (1).
        help: Cowork asks before big actions. In this lab you only look. After {{ui:cowork-cancel}}, Cowork tells you it did not do it. Saying no is always fine. Do not use the small arrow next to the action button. It says yes and stops later questions in this chat. With this lab's prompt, you may never see this box.
        screenshot:
          light: /screenshots/level-50-see-it/cowork-delete-approval.light.webp
          dark: /screenshots/level-50-see-it/cowork-delete-approval.dark.webp
          alt: Cowork asks Delete this email? about one Bright Bikes test email. The Cancel button is outlined. A Delete button sits next to it.
          captured: 2026-12-14
          placeholder: false
          dark_status: real
          caption: To show this box, we asked Cowork to delete a test email.
          highlight:
            - n: 1
              box: { x: 1106, y: 535, width: 91, height: 52 }
      - instruction: Count the decisions in the table (1). Compare them with your count from exercise 1.
        help: Cowork answers with a short table. Each row is one email and one decision. Your table shows your own emails and their real senders. Ours shows four Bright Bikes test emails only.
        screenshot:
          light: /screenshots/level-50-see-it/cowork-decision-table.light.webp
          dark: /screenshots/level-50-see-it/cowork-decision-table.dark.webp
          alt: Cowork answer with a table of four Bright Bikes test emails. The outlined header shows the columns, including Decision you need to make.
          captured: 2026-12-13
          placeholder: false
          dark_status: real
          caption: Our test emails came from a flow, so senders all match.
          highlight:
            - n: 1
              box: { x: 133, y: 402, width: 925, height: 106 }
    result_check: You have a table of today's emails. Each row names one decision. Nothing was sent or moved.
    reveal: Cowork can act, not just talk. That is why it asks you first, and why you stay in charge.
    check:
      question: Cowork asks to move an email. You only wanted a list. What do you pick?
      correct:
        answer: Cancel. Cowork does not do it, and tells you so.
        why: Yes. You are the boss of every action. Cancel is always safe.
      incorrect:
        answer: Send or move it. Cowork knows best.
        why: Oops, a dropped chain! Never say yes to an action you did not ask for.
    stuck:
      - problem: I do not see the Cowork switch.
        fix: Your account may not have Cowork yet. Skip this exercise. The floor path is the full lab.
      - problem: Cowork says it cannot read my mail.
        fix: Your admin may limit it. Ask your IT team. Do not share your password with anyone.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Copilot said the invoice sums were right. The price was still wrong. Why?
      options:
        - text: Copilot was having a lazy Monday.
          correct: false
          why: Ha! Computers do not get Mondays. It just did not have the facts.
        - text: It did not have the agreed price, so it only checked the sums.
          correct: true
          why: Yes. Give it the price list and it catches the $40. Then you check it.
        - text: Invoices are too hard for AI.
          correct: false
          why: Not true. With the price list, it found the problem fast.
    - type: multiple
      question: Which jobs stay with you, the person? Pick all that apply.
      options:
        - text: Saying yes before an email is sent.
          correct: true
          why: Yes. A person approves anything that leaves the shop.
        - text: Checking money and dates.
          correct: true
          why: Yes. Numbers are where a confident mistake costs the most.
        - text: Reading every word of a newsletter first.
          correct: false
          why: Let the helper skim it. Save your attention for decisions.
        - text: Choosing what the pilot counts.
          correct: true
          why: Yes. You decide what good looks like.
    - type: single
      question: What should a first pilot count?
      options:
        - text: Decisions saved and mistakes caught, with a person checking.
          correct: true
          why: Right. Honest numbers come from real, checked work.
        - text: The minutes in the sample data.
          correct: false
          why: Careful! Sample data is practice data. Its numbers are made up.
        - text: How many times people said wow.
          correct: false
          why: Fun, but not a number your finance team will love.
finish:
  takeaways:
    - An inbox is full of decisions. AI can sort and draft, so you decide less.
    - AI can sound sure and still be wrong. Give it the facts, then check.
    - Start small. One job, a few people, a person approves before sending.
    - Say out loud what you tried with AI. It gives your team permission to try.
  challenge: Try the checking habit on one real job this week. Team leads, take your pilot card to your next team meeting.
  cleanup:
    - Close your chats. Nothing was sent to anyone.
    - If you used Cowork, check your Sent and Deleted Items folders. Nothing should have moved.
    - Keep the pack. You need it for Level 100.
sources:
  - title: Microsoft Copilot overview (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/plan/copilot-overview
  - title: Copilot privacy and protections, organizational data (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/plan/privacy-and-protections#organizational-data
  - title: Microsoft 365 Copilot release notes, the Work IQ button (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/improve/release-notes#august-25,-2026
  - title: Copilot Cowork overview (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/
  - title: Get started with Copilot Cowork (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/get-started
  - title: Use Copilot Cowork, approve actions (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/use-cowork#approve-actions
  - title: Write effective prompts (Microsoft Learn training)
    url: https://learn.microsoft.com/training/modules/write-effective-prompts-do-more-prompting/
---
