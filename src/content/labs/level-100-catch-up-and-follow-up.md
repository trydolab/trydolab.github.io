---
slug: level-100-catch-up-and-follow-up
title: 'Bonus: Catch up and follow up'
level: 100
duration: 45
persona: Anyone who comes back from time away to a pile of messages and meeting notes
products:
  - Copilot Chat
  - Copilot Cowork
setup:
  floor:
    summary: You need a work or school account that can open Copilot Chat. No extra licence. You paste made-up notes. Nothing is sent.
    needs:
      - A work or school account that can open Copilot Chat.
      - The Bright Bikes pack, unzipped on your computer. This lab uses the catch-up folder.
      - A text editor, to open the pack files and fill in the log.
      - A stopwatch. The one on your phone is fine.
  ceiling:
    summary: Let Cowork draft the follow-up and send it only to you. Then try it on one of your own meetings. This is optional. It needs more access.
    needs:
      - A Microsoft 365 Copilot licence on your account.
      - Your admin has turned on Cowork and its billing.
      - Your own inbox. Every email goes only to you.
  own_account:
    - Copilot Chat works with eligible Microsoft 365 work or school accounts.
    - Without a Copilot licence, Chat cannot search your mail or files. You paste or upload them. With a Microsoft 365 Copilot licence, Work IQ can also use your work email and files. It is on by default, and you can turn it off. In this lab you paste the facts either way.
    - Cowork needs a Microsoft 365 Copilot licence. Your admin must also allow Cowork and its billing.
    - Meeting recaps in Teams need a Teams Premium or Microsoft 365 Copilot licence. Your admin's meeting settings decide if you get one.
credits_estimate:
  floor: None. Copilot Chat comes with eligible accounts. In our test on 14 December 2026, Chat showed no credit count.
  ceiling: Measured once, on 2026-12-14. The Cowork draft and the email to yourself used 10 credits, as /cost showed. Your number may differ.
last_verified: 2026-12-14
verified_on:
  surface: Copilot Chat (web) and Cowork (web)
  tenant: Walked in a demo work account on 2026-12-14, with the pack's catch-up files (capture pass wave 11). Step 4 of the stretch needs a real meeting, so it was not run.
  locale: en-US
ui_labels:
  - copilot-chat
  - chat-mode
  - ai-disclaimer
  - cowork
  - add-attachments
  - send-to-cowork
status: preview
successor: null
first_win_minutes: 5
starter_pack: bright-bikes
prev: level-100-ask-and-delegate
next: level-200-build-a-helper
promise: Give Max a list of real tasks and a draft for Priya. Check the date before she plans a trip.
scenario: Use the twelve messages and Bea's notes. Which date is for the part, and which can Max promise?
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
why: A part can arrive long before a bike is ready. The notes also mix jobs with ideas. Check the source before you promise either.
model:
  plain: Copilot reads what you paste and gives you the short version. You check every date and owner against the source.
  architect: In this lab Copilot Chat works on the messages you paste. One chat keeps them, so the next prompts reuse them. A fresh chat starts empty. With a Microsoft 365 Copilot licence, Work IQ can use your own work email and files instead. Cowork can act for you. A clear prompt and your own check keep you in charge. In our demo, Cowork emailed our own address at once. There was no card to approve.
traps:
  - trap: Asking for a catch-up with no Don't line.
    type: mistake
    breaks: Copilot fills gaps with a guess, like a new date for Priya's part.
    fix: Say do not guess. Use only the messages you paste.
  - trap: Taking an idea for an action.
    type: mistake
    breaks: The swap day lands on Max's list, though nobody took it on.
    fix: Write an owner only when someone said yes. Otherwise write No owner.
  - trap: Promising the supplier's new date.
    type: mistake
    breaks: The part slips again, and Priya hears a third broken promise.
    fix: Promise a call when the part arrives, not a date.
  - trap: Asking Cowork to send before you check the recipient.
    type: mistake
    breaks: Cowork may send at once, with no card to approve.
    fix: Ask for a draft first. Before you press Enter on a send prompt, check it says me only.
keep: Five prompts and a checked handover for Max. The part is due on 18 December. That is not a collection date.
scenario_id: bright-bikes-catch-up
exercises:
  - verb: Summarise
    title: What did I miss?
    minutes: 6
    tool: Copilot Chat
    outcome: Get five short points about the three days, most important first.
    steps:
      - instruction: Find Priya's part on the example card. Note the date to check against the messages.
        help: The card is an example. Your words will be different. The facts should match.
        screenshot:
          light: /screenshots/l100-catch-up/summary-light.svg
          dark: /screenshots/l100-catch-up/summary-dark.svg
          alt: Example card, not a screenshot. Five points. The part for Priya is now due 18 December. The till comes Monday.
          captured: 2026-12-11
          # Our own drawing on this site, not a product screen (capture pass wave 11).
          source: site
      - instruction: Open {{ui:copilot-chat}} and start a new chat. Check that {{ui:chat-mode}} is picked (1).
        help: Go to copilot.cloud.microsoft. Sign in with your work or school account. If you see a Chat and Cowork switch, pick {{ui:chat-mode}}.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-chat-new.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-chat-new.dark.webp
          alt: '{{ui:copilot-chat}} in a browser, with an empty message box. {{ui:chat-mode}}, in the Chat and Cowork switch, is outlined.'
          captured: 2026-12-14
          caption: Copilot Chat, with Chat picked.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 733
                  y: 532
                  width: 88
                  height: 48
      - instruction: Open catch-up/digest-3-days.md from the pack. Copy from Message 1 to the end.
        help: The file holds 12 made-up emails and chat messages. Open it in Notepad or TextEdit. Skip the short note at the top.
        see:
          kind: file
          says: Start copying at Message 1. Skip the note above it.
          file: catch-up/digest-3-days.md
          start: 11
          lines: 6
      - instruction: Paste this prompt in the chat box (1). Paste the messages under it. Press Enter.
        prompt: |-
          What: Tell me what I missed while I was away.
          Which: Use only the messages I paste below.
          Don't: Do not guess. Do not add anything that is not in the messages.
          Show me: Five short points, most important first. Then list what is safe to skip.
        help: Paste the prompt first, then the messages. Do not press Enter between them. Enter sends. On 14 December 2026, all 12 messages pasted in one go. If yours gets cut off, paste them in two halves.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-catchup-prompt.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-catchup-prompt.dark.webp
          alt: The message box with the catch-up prompt at the top and the start of the pasted messages. The box is outlined.
          captured: 2026-12-14
          caption: The prompt, then the 12 messages under it.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 662
                  y: 309
                  width: 911
                  height: 432
      - instruction: Read the answer. Does it say the part for Priya now arrives on 18 December (1)?
        help: That is the most important news. Messages 4 and 7 share job BB-1047, so the late part is Priya's. The newsletter and the statement are safe to skip. Under the answer, Chat may offer {{ui:send-to-cowork}}. You do not need it here.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-catchup-answer.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-catchup-answer.dark.webp
          alt: Copilot's five points. The first, Priya's bike, with parts order CP-7731 delayed until 18 December, is outlined.
          captured: 2026-12-14
          caption: The part for Priya is now due 18 December.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 673
                  y: 441
                  width: 933
                  height: 90
    result_check: You have five short points. One says the part for Priya now arrives on 18 December.
    reveal: Twelve messages became five lines. Now you know where to look first.
    check:
      question: Why does the prompt say use only the messages I paste below?
      correct:
        answer: So Copilot sticks to the facts I gave it.
        why: Yes. The Which line keeps the answer on your messages, not a guess.
      incorrect:
        answer: So Copilot works faster.
        why: Nope, not speed. The Which line is about where the facts come from.
    stuck:
      - problem: Copilot says the text is too long.
        fix: Paste messages 1 to 6 first. Then paste 7 to 12 in the same chat.
      - problem: The answer is a long essay, not five points.
        fix: Ask again. Say five points only, one line each.
  - verb: Ask
    title: Who needs what from me?
    minutes: 5
    tool: Copilot Chat
    outcome: Get a table of who needs something from Max, and by when.
    steps:
      - instruction: Compare Sam's date with Priya's row on the card. Which person gave no deadline?
        help: Six people need something. Priya gave no date, so her row may say no date.
        screenshot:
          light: /screenshots/l100-catch-up/who-needs-what-light.svg
          dark: /screenshots/l100-catch-up/who-needs-what-dark.svg
          alt: Example card, not a screenshot. A list of who needs Max, soonest first. Sam is first, on Tuesday. Priya has no date.
          captured: 2026-12-11
          # Our own drawing on this site, not a product screen (capture pass wave 11).
          source: site
      - instruction: Stay in the same chat. Paste this prompt (1). Press Enter.
        prompt: |-
          What: List who needs something from me, Max.
          Which: Use only the messages I pasted in this chat.
          Don't: Do not include things meant for someone else.
          Show me: A table with who, what they need, by when, and the message number. Soonest first.
        help: The same chat still has the 12 messages. You do not need to paste them again.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-who-needs-prompt.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-who-needs-prompt.dark.webp
          alt: The same chat under the catch-up answer. The who-needs-what prompt in the message box is outlined.
          captured: 2026-12-14
          caption: The who-needs-what prompt, in the same chat.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 656
                  y: 774
                  width: 904
                  height: 153
      - instruction: "Check the table (1) for all six people: Sam, Bea, Dana, Lena, Jo and Priya."
        help: Sam wants a booking confirmed. Priya wants news. Dana wants a receipt. Lena wants a price check. Jo wants help with returns. Bea wants Max at till training. Our picture is after one follow-up. Our first table missed Priya and Dana. Missing someone? Ask Copilot to check messages 7 and 9 and add them. Ours showed 11 December for Priya. That is the old promise, not a deadline.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-who-needs-table.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-who-needs-table.dark.webp
          alt: The table after one follow-up. Bea, Sam, Dana, Lena, Jo, Priya and Bea again, soonest first. The table is outlined.
          captured: 2026-12-14
          caption: Seven rows, six people. Bea is there twice.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 623
                  y: 220
                  width: 983
                  height: 530
      - instruction: Check what is not in the table (1). The November statement must not be on Max's list.
        help: Message 11 is for Bea. Money goes to Bea. If it is on the list, ask Copilot to take it off. Our picture is Copilot's first table.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-who-needs-no-statement.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-who-needs-no-statement.dark.webp
          alt: Copilot's first table, outlined. There is no November statement row. Priya and Dana are missing too.
          captured: 2026-12-14
          caption: No row for the November statement.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 623
                  y: 269
                  width: 983
                  height: 432
    result_check: Your table has Sam, Bea, Dana, Lena, Jo and Priya. Priya gave no date. The statement is not on it.
    reveal: A list of asks beats a pile of messages. You can answer the soonest one first.
    check:
      question: The statement email asks someone to pay by 31 December. Is that Max's job?
      correct:
        answer: No. It is for Bea, so it stays off my list.
        why: Right. The Don't line kept other people's jobs off your plate.
      incorrect:
        answer: Yes. Every email in the pile is mine.
        why: Wobbly wheel! Read the To line. That one is for Bea.
    stuck:
      - problem: The table has no dates.
        fix: Ask again. Say add a by when column. Write none if there is no date.
      - problem: Priya and Dana are not in the table.
        fix: "Ours missed them too. In the same chat, ask: Priya and Dana are missing. Check messages 7 and 9 and add them to the table."
      - problem: I closed the chat, and Copilot does not know the messages.
        fix: Start a new chat. Paste the 12 messages again, then this prompt.
      - problem: Bea's till training is missing.
        fix: That is fair. It is in message 12 and in the meeting notes. You add the notes next.
  - verb: List
    title: Action items with owners and dates
    minutes: 6
    tool: Copilot Chat
    outcome: Turn the meeting notes into a table of owners, actions and due dates.
    steps:
      - instruction: Find the swap day on the card. Look for the two blanks that keep it off Max's list.
        help: Five real actions. The last line has no owner, and that is right.
        screenshot:
          light: /screenshots/l100-catch-up/actions-light.svg
          dark: /screenshots/l100-catch-up/actions-dark.svg
          alt: Example card, not a screenshot. Five actions with owners and dates. The kids bike swap day says no owner and no date.
          captured: 2026-12-11
          # Our own drawing on this site, not a product screen (capture pass wave 11).
          source: site
      - instruction: Open catch-up/meeting-notes.md from the pack. Copy all of it.
        help: These are Bea's notes from the Friday meeting. Max was away, so Max has not seen them.
        see:
          kind: file
          says: Bea's notes start like this. Copy every line.
          file: catch-up/meeting-notes.md
          lines: 8
      - instruction: In the same chat, paste this prompt. Paste the notes under it (1). Press Enter.
        prompt: |-
          What: List the action items from these meeting notes.
          Which: Use only the notes I paste below.
          Don't: Do not make up an owner or a date. If no one took it on, write No owner.
          Show me: A table with owner, action and due date.
        help: The Don't line matters most here. Meetings are full of ideas that nobody owns yet. Paste the prompt and notes before you press Enter.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-actions-prompt.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-actions-prompt.dark.webp
          alt: The message box with the action items prompt at the top and the pasted meeting notes, outlined.
          captured: 2026-12-14
          caption: The prompt, with the notes pasted below.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 632
                  y: 573
                  width: 971
                  height: 433
      - instruction: Find the kids' bike swap day (1). It must say No owner, or not be there at all.
        help: Section 5 of the notes says no one took it on. If Copilot gave it an owner, that is a made-up action. Ours also listed No owner for Check prices on Lena's poster. That is fair. Section 3 asks for a second person, and message 10 shows Lena asked Max.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-actions-table.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-actions-table.dark.webp
          alt: The action items table. The last row, No owner, Explore the idea of a kids' bike swap day, No date set, is outlined.
          captured: 2026-12-14
          caption: The swap day says No owner and No date set.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 623
                  y: 719
                  width: 983
                  height: 95
    result_check: Each agreed job has an owner and a date. Copilot may split one. The swap day has no owner, or is left out.
    reveal: An idea is not a job. Only write an owner when someone said yes.
    check:
      question: Everyone liked the swap day idea. Is it an action item?
      correct:
        answer: No. Nobody took it on and no date was set.
        why: Yes. Liking an idea is not the same as owning it.
      incorrect:
        answer: Yes. Jo had the idea, so Jo owns it.
        why: Not so fast! Having an idea is not saying yes to the job.
    stuck:
      - problem: Copilot gave the swap day to Max or Jo.
        fix: Good catch. Say the notes give it no owner. Ask Copilot to fix the table.
      - problem: The due dates have no day names.
        fix: That is fine. Check the dates match the notes, like Tuesday 8 December.
  - verb: Draft
    title: A polite follow-up, for you to approve
    minutes: 6
    tool: Copilot Chat
    outcome: Get a short, kind follow-up to Priya that promises no date.
    steps:
      - instruction: Read the example draft. Find the apology and check that it gives no date.
        help: The draft says sorry and gives no date. It is not sent. You decide what happens to it.
        screenshot:
          light: /screenshots/l100-catch-up/follow-up-light.svg
          dark: /screenshots/l100-catch-up/follow-up-dark.svg
          alt: Example card, not a screenshot. A draft to Priya says sorry, gives no date and ends with The Bright Bikes crew.
          captured: 2026-12-11
          # Our own drawing on this site, not a product screen (capture pass wave 11).
          source: site
      - instruction: Open house-style.md from the pack. Copy all of it.
        help: It is in the main pack folder, not the catch-up folder. It says how the crew writes.
        see:
          kind: file
          says: The house style starts like this. Copy every line.
          file: house-style.md
          lines: 10
      - instruction: In the same chat, paste this prompt. Paste the house style under it (1). Press Enter.
        prompt: |-
          What: Draft a short, polite follow-up to Priya about her bike.
          Which: Use message 7, the meeting notes and the house style below.
          Don't: Do not promise any date. Do not send anything.
          Show me: The draft only, ready for me to check.
        help: The chat already has message 7 and the notes. You only add the house style. Paste both before you press Enter.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-followup-prompt.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-followup-prompt.dark.webp
          alt: The message box with the follow-up prompt at the top and the pasted house style, outlined.
          captured: 2026-12-14
          caption: The follow-up prompt, with the house style below.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 632
                  y: 573
                  width: 971
                  height: 433
      - instruction: Check the draft. Hi Priya at the top (1). Sorry, and no date (2). The Bright Bikes crew at the end (3).
        help: Not 11 December, and not 18 December either. The part has been late twice. A call comes when it arrives. Ours said the bike won't be ready on 11 December. It gave no new date.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-followup-draft.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-followup-draft.dark.webp
          alt: The draft, with three parts outlined. 1, Hi Priya. 2, the sorry, with no new date. 3, The Bright Bikes crew.
          captured: 2026-12-14
          caption: Hi Priya, a sorry, and The Bright Bikes crew.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 620
                  y: 460
                  width: 100
                  height: 50
              - n: 2
                box:
                  x: 620
                  y: 510
                  width: 981
                  height: 85
              - n: 3
                box:
                  x: 620
                  y: 680
                  width: 216
                  height: 50
      - instruction: Decide. Approve it, fix it, or throw it away. Do not send it to Priya.
        help: Priya is made up. Her address would bounce. In real work, a person always says yes before anything is sent.
        see:
          kind: page
          says: Your call, in your own notes. Approved, fixed or thrown away. Nothing is sent.
    result_check: You have a draft to Priya. It says sorry, promises no date and is not sent.
    reveal: Copilot wrote it. You approved it. That order never changes.
    check:
      question: The draft says your bike will be ready on 18 December. What do you do?
      correct:
        answer: Take the date out. The supplier was late twice.
        why: Right. A date you cannot keep is worse than no date.
      incorrect:
        answer: Keep it. The supplier said 18 December.
        why: Careful! They said 11 December once too. Promise a call, not a date.
    stuck:
      - problem: The draft promises a date.
        fix: Ask again. Say remove every date. The part was late twice, and your prompt says no date.
      - problem: The draft is long and stiff.
        fix: Ask for three short sentences, warm like a helpful neighbour.
  - verb: Catch
    title: Find what the AI got wrong
    minutes: 7
    tool: The practice summary and the answer key
    outcome: Find the wrong date and the made-up action item in a practice AI summary.
    steps:
      - instruction: "Use the two clues on the card: a date and a job. Find the proof for each in the pack."
        help: Two mistakes are planted. One is a date. One is a job nobody agreed to.
        screenshot:
          light: /screenshots/l100-catch-up/mistakes-light.svg
          dark: /screenshots/l100-catch-up/mistakes-dark.svg
          alt: Example card, not a screenshot. Two mistakes found. A wrong date for the part, and a swap day job nobody took on.
          captured: 2026-12-11
          # Our own drawing on this site, not a product screen (capture pass wave 11).
          source: site
      - instruction: Open catch-up/practice-ai-summary.md from the pack. Check every date. Find the one that does not match message 4.
        help: We wrote this summary to look like AI output. It is not real Copilot output. It has two planted mistakes. Look at the line about order CP-7731. Then read message 4 again.
        see:
          kind: file
          says: Message 4 has the real date. Compare it with the practice summary.
          file: catch-up/digest-3-days.md
          start: 39
          lines: 9
      - instruction: Check every owner. Find the job that nobody said yes to.
        help: Read section 5 of the meeting notes. Then look at the action table again.
        see:
          kind: file
          says: Section 5 of the notes. Everyone liked the idea. No one took it on.
          file: catch-up/meeting-notes.md
          start: 34
          lines: 5
      - instruction: Now open catch-up/answer-key.md. Did you find both? Then check your own chat the same way.
        help: Your own Copilot answers can make the same kinds of mistakes. Check them the same way.
        see:
          kind: file
          says: The answer key lists the two planted mistakes.
          file: catch-up/answer-key.md
          start: 71
          lines: 6
    result_check: You found the wrong date, 11 December, and the made-up swap day job for Max.
    reveal: The wrong date looked right because it matched an old promise. Check dates against the source, not your memory. That is why {{ui:ai-disclaimer}} sits under the chat box.
    check:
      question: The practice summary looks neat and sure of itself. Does that mean it is right?
      correct:
        answer: No. I check each date and owner against the sources.
        why: Yes. Neat is not the same as right.
      incorrect:
        answer: Yes. A tidy table is a correct table.
        why: Oops, a flat tyre! Tidy tables can still hold a wrong date.
    stuck:
      - problem: I can only find one mistake.
        fix: Check dates first, then owners. One of each is planted.
      - problem: My own Copilot answer had no mistakes.
        fix: Great. Check it once more anyway. Then write that down. It is useful to know.
  - verb: Time
    title: The Stopwatch Moment
    minutes: 8
    tool: The triage log
    outcome: Fill in one honest row in the triage log for the Priya follow-up.
    steps:
      - instruction: Use your copy of my-triage-log.csv. Starting here? Save triage-log.csv from the pack under that name.
        help: If you already have my-triage-log.csv from Level 100, use that one. Add a new row at the end.
        see:
          kind: file
          says: The log has only its header row. Your row goes under it.
          file: triage-log.csv
          lines: 1
      - instruction: Start your stopwatch. Write the Priya follow-up by hand from the digest and notes. Stop.
        help: Find message 7 and section 1 of the notes. Write three short lines. Promise no date.
        see:
          kind: file
          says: Message 7 is Priya's email. Write three short lines back to her.
          file: catch-up/digest-3-days.md
          start: 67
          lines: 7
      - instruction: Start a new chat. Paste the exercise 4 prompt, message 7, notes and house style. Check the draft (1). Stop.
        help: Do not press Enter until all four are in. Count the checking time too. Ours also added a subject line. That is fine.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-fresh-chat-draft.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-fresh-chat-draft.dark.webp
          alt: 'A new chat''s draft: Hi Priya, sorry, not ready on 11 December, no new date, The Bright Bikes crew. Outlined.'
          captured: 2026-12-14
          caption: A fresh chat. The draft promises no date.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 618
                  y: 457
                  width: 1250
                  height: 305
      - instruction: Fill in one row. Put both times in, and Y or N in the checked column.
        help: 'Use T-0001, or your next number. received: 2026-12-03T15:45Z. from_role: Customer. subject: [Bright Bikes] Any news on my bike? category: Status. urgency: Normal. draft_status: Draft. notes: catch-up lab practice. minutes_old_way is by hand. minutes_new_way is with Copilot.'
        see:
          kind: file
          says: One value under each column name, with a comma between them.
          file: triage-log.csv
          lines: 1
    result_check: Your log has a new row. It has two times and a Y or N for checked.
    reveal: You knew the messages the second time, so this is practice, not proof. Fast but wrong does not count.
    check:
      question: Copilot's draft was faster but said 18 December. What goes in checked?
      correct:
        answer: N, until I take the date out and check it again.
        why: Right. Only a checked draft counts as time saved.
      incorrect:
        answer: Y. It was faster, so it counts.
        why: Whoa, slow down! A wrong promise costs more time later.
    stuck:
      - problem: My spreadsheet app splits the row into the wrong columns.
        fix: Put the subject in double quotes. Or type the row in a text editor, with a comma between each field.
      - problem: My Copilot time was slower.
        fix: That is honest and useful. Write it down. Practice data can go either way.
  - verb: Stretch
    title: Let Cowork draft it, and try your own meeting (optional)
    minutes: 7
    tool: '{{ui:cowork}} (optional, needs a licence)'
    optional: true
    outcome: Review Cowork's draft for Priya before it goes only to you. A meeting of your own is optional.
    steps:
      - instruction: Check the access list in Before you start, inside Details. Then pick {{ui:cowork}} (1) in the switch next to {{ui:chat-mode}}.
        help: Cowork is Copilot that can do tasks for you, like send email. If you do not have it, read along instead.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-cowork-switch.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-cowork-switch.dark.webp
          alt: The Copilot home page. {{ui:cowork}}, in the Chat and Cowork switch, is outlined.
          captured: 2026-12-14
          caption: Cowork, picked in the switch.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 811
                  y: 532
                  width: 88
                  height: 48
      - instruction: Use {{ui:add-attachments}} to attach the digest, the notes and the house style. Paste this prompt (1).
        prompt: |-
          What: Draft my follow-up to Priya.
          Which: Use the three files I attached.
          Don't: Do not send anything yet. Do not promise any date.
          Show me: The draft here in the chat.
        help: The add button looks like a plus sign. This turn only makes a draft. Nothing is sent. Ours added a To line for Priya. It also offered to save an Outlook draft. You do not need that.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-cowork-files-prompt.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-cowork-files-prompt.dark.webp
          alt: The Cowork message box with house-style, meeting-notes and digest-3-days attached, and the prompt. Outlined.
          captured: 2026-12-14
          caption: Three files attached, and the prompt typed.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 661
                  y: 351
                  width: 913
                  height: 349
      - instruction: Happy with the draft? Paste this prompt. Check it says me only, with no CC or BCC. Then read the reply (1).
        prompt: |-
          What: Email that draft to me only.
          Which: My own address. No one else.
          Don't: Do not change the draft. Do not add CC or BCC.
          Show me: The subject, starting with [Bright Bikes].
        help: Cowork may send straight away, so be sure the recipient is right before you press Enter. Learn's Cowork FAQ says it asks before it sends an email. In our run on 2026-12-14, an email to our own address went at once. There was no card to approve. Whether it asks before it emails other people is TO VERIFY. So your prompt is your safety. Then check the reply and your Sent folder.
        screenshot:
          light: /screenshots/level-100-catch-up-and-follow-up/u3-cowork-sent-to-me.light.webp
          dark: /screenshots/level-100-catch-up-and-follow-up/u3-cowork-sent-to-me.dark.webp
          alt: 'Cowork''s reply: emailed the draft to your own address, no CC or BCC, subject [Bright Bikes] Any news on my bike? Outlined. The address is blacked out.'
          captured: 2026-12-14
          caption: Sent to you only. No CC or BCC.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 450
                  y: 426
                  width: 935
                  height: 228
      - instruction: Bonus. Ask Cowork to catch you up on one of your own recent meetings. Check it against your memory.
        prompt: |-
          What: Catch me up on my last team meeting.
          Which: Use only that meeting.
          Don't: Do not send or post anything. Do not make up owners or dates.
          Show me: Five points, then action items with owner and due date.
        help: Optional. It needs a real meeting, so we have no picture. Microsoft Learn says Cowork can prepare meeting summaries. What it can read from your meetings is TO VERIFY. Use only your own meeting. Keep the answer to yourself.
        see:
          kind: page
          says: Five points from your own meeting, then its actions. Check each owner and date yourself.
    result_check: One [Bright Bikes] follow-up is in your own inbox. Nothing went to anyone else. If you tried the bonus, you checked your own meeting catch-up.
    reveal: Cowork can act for you. Your clear prompt, and your own check, keep you the boss.
    check:
      question: Your own meeting catch-up gives you a job you never agreed to. What do you do?
      correct:
        answer: Treat it as a mistake and check the meeting myself.
        why: Yes. The same check works on real meetings. Owners come from people, not from AI.
      incorrect:
        answer: Do the job. Cowork must have heard something I missed.
        why: Hold the handlebars! Check first. AI can invent an action item.
    stuck:
      - problem: I do not see the Cowork switch.
        fix: Your account may not have Cowork yet. Skip this exercise. You already did the full floor lab.
      - problem: Cowork cannot find my meeting.
        fix: That is fine. Your setup may not allow it. Use Report this step so we can learn what works.
      - problem: An email went to someone else.
        fix: Stop the task. Tell your IT team. Use Report this step so we can fix the lab.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: You come back from three days away. What is the best first prompt?
      options:
        - text: Tell me what I missed, using only the messages I paste.
          correct: true
          why: Yes. Short, clear, and tied to your own messages.
        - text: Reply to everyone for me.
          correct: false
          why: Whoa there! Catch up first. A person approves every reply.
        - text: Delete anything old.
          correct: false
          why: Eek! Old messages can still hold a real ask, like Sam's booking.
    - type: multiple
      question: Which of these are signs the AI got something wrong? Pick all that apply.
      options:
        - text: A date that does not match the message it came from.
          correct: true
          why: Yes. Always check dates against the source.
        - text: An action with an owner nobody agreed to.
          correct: true
          why: Yes. Ideas are not jobs until someone says yes.
        - text: The answer is short and tidy.
          correct: false
          why: Short and tidy is good. It just still needs a check.
        - text: The answer uses a table.
          correct: false
          why: A table is just a shape. Tables can be right or wrong.
    - type: single
      question: Copilot drafts a lovely follow-up to a customer. When can it be sent?
      options:
        - text: Right away. It sounds great.
          correct: false
          why: Not yet! Lovely words can still hide a wrong promise.
        - text: After a person checks it and says yes.
          correct: true
          why: Right. Copilot drafts. A person decides. Every time.
        - text: Never. Drafts are only for practice.
          correct: false
          why: Too strict! Real drafts are fine to send once a person approves them.
finish:
  takeaways:
    - Ask what you missed, using only the messages you paste. Five points is plenty.
    - Ask who needs what from you. Leave other people's jobs off your list.
    - An idea is not an action. An action needs an owner who said yes, and a date.
    - Check every date and every owner against the source. Fast but wrong does not count.
    - Copilot drafts the follow-up. You approve it before anything is sent.
  stopwatch: Look at your new log row. Write one line about what you learned. Times only count when checked says Y.
  challenge: Next time you come back from a day off, try the five prompts on the card. Take out names and private facts before you paste. Check every date before you act.
  cleanup:
    - Close your chats.
    - If you used Cowork, delete every email with [Bright Bikes] in the subject. Check your Sent folder too.
    - If you tried your own meeting, keep that answer private. Do not share it.
    - Keep the prompt card and your triage log.
sources:
  - title: Microsoft Copilot overview (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/plan/copilot-overview
  - title: Write effective prompts (Microsoft Learn training)
    url: https://learn.microsoft.com/training/modules/write-effective-prompts-do-more-prompting/
  - title: Copilot Cowork overview (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/
  - title: Use Copilot Cowork, approve actions (Microsoft Learn)
    url: https://learn.microsoft.com/copilot/cowork/use-cowork#approve-actions
  - title: Copilot Cowork common questions, how action approval works (Microsoft Learn, read 2026-12-14)
    url: https://learn.microsoft.com/copilot/cowork/cowork-faq#how-does-action-approval-work
  - title: Manage sending external email from Microsoft Copilot (Microsoft Learn, read 2026-12-14)
    url: https://learn.microsoft.com/copilot/manage/copilot-external-email
  - title: Intelligent recap in Teams meetings (Microsoft Learn)
    url: https://learn.microsoft.com/microsoftteams/intelligent-recap-without-saving-transcripts
  - title: Intelligent recap licences for calls and meetings (Microsoft Learn)
    url: https://learn.microsoft.com/microsoftteams/intelligent-recap-calls-meetings
---
