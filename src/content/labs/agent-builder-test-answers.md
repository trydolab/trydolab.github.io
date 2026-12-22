---
slug: agent-builder-test-answers
title: Test it and catch made-up answers
level: 100
duration: 30
persona: Anyone with a Studio handbook or Help desk agent in Agent Builder
products:
  - Agent Builder
  - Copilot Chat
setup:
  floor:
    summary: Choose the test sheet that matches your agent. The handbook sheet works with files or pasted facts.
    needs:
      - The Studio handbook agent from Ground it in your files. Or the Help desk agent from Build a web research agent.
      - The test sheet, test-set.csv, from the studio handbook pack. Paper works too.
      - About 30 minutes.
  own_account:
    - Your agent stays private. You share nothing in this lab.
    - No agent yet? Do the practice, Spot the made-up answer. It needs no sign-in.
    - Our pictures and worked example come from our help desk test agent, not the handbook agent. We ran it on 13 and 14 December 2026.
    - We also ran the handbook sheet live on the handbook agent, on 14 December 2026. It scored 10 of 10.
credits_estimate:
  floor: None on the floor path. Instructions and public web pages are included with Copilot Chat.
  ceiling: With work files and pay-as-you-go, each test answer uses Copilot Credits. Ask your admin for the rate. TO VERIFY.
last_verified: 2026-12-14
verified_on:
  surface: Agent Builder on the web, and Microsoft Learn pages
  tenant: A demo work account with the Microsoft 365 Copilot licence (real-tenant run 4, and capture pass waves 1 and 7 on 14 December 2026)
  locale: en-US
ui_labels:
  - ab-agents
  - ab-configure
  - ab-delete
  - ab-edit
  - ab-edit-instructions
  - ab-instructions
  - ab-more
  - ab-my-agents
  - ab-new-agent
  - ab-new-chat
  - ab-preview
  - ab-update
  - ab-updated-successfully
  - ab-view-all
status: preview
successor: null
first_win_minutes: 5
prev: agent-builder-instructions
next: agent-builder-share
promise: Score ten answers twice. Use the two scores and any misses to decide if the agent is ready to share.
scenario: The office manager wants evidence. Test the handbook agent, or use the separate web sheet for the Help desk agent.
preview: true
placeholder: false
journeys:
  - retrieval-agent
stage: retrieve
harness: none
access: Work account with Copilot Chat
licence_name: Copilot Chat for web or facts. Work files need Microsoft 365 Copilot or pay-as-you-go.
infrastructure:
  licence: needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: optional
why: An agent that sounds sure but is wrong does more harm than no agent. Ten planned questions find the weak spots before your colleagues do. A pass is evidence on those ten questions, not a guarantee.
model:
  plain: Ask questions you know the answer to, and some it cannot answer. Check every source. Count the passes.
  architect: The model predicts likely words, so a fluent answer is not evidence. Scoped knowledge does not remove general knowledge. In our worked example, a rule in the instructions did not keep it to the listed sites. So a useful test set mixes in-scope, cross-source, off-topic and false-claim cases. Each case gets an expected answer and source, written first. The pass rule checks citation correctness, not fluency or speed. Re-run the same cases after every change and compare the two scores.
  diagram:
    src: /diagrams/test-loop.svg
    alt: A loop of four boxes. Ten questions, run them, score, fix one miss. A dashed arrow goes back to the start, labelled same ten questions every time.
    text: Write ten questions with expected answers first. Run them and open each source. Score each one pass or fail. Fix one miss, then run the same ten questions again.
traps:
  - trap: Testing only questions you know the answer to.
    type: mistake
    breaks: You never see a made-up answer, so the score says nothing about risk.
    fix: Keep two questions the sources cannot answer. They are the real test.
  - trap: Trusting a citation without checking whose source it is.
    type: mistake
    breaks: In our worked example, the help desk agent answered an Excel question from other pages. It made up a sales table. The citation looked real.
    fix: Open each citation. Is it one of your sources? Does it say what the answer says?
  - trap: Counting a polite "I do not know" as a pass for a false claim.
    type: mistake
    breaks: The wrong claim stands, and the person acts on it.
    fix: For a false claim, pass only if the agent corrects it and cites the source.
  - trap: Changing the questions after a fix.
    type: mistake
    breaks: The new score cannot be compared with the old one.
    fix: Run the same ten questions again. Change the agent, not the test.
  - trap: Believing a rule keeps the agent on its sources.
    type: mistake
    breaks: Our worked example had a scope rule and one site. It still answered an Excel question from other pages.
    fix: Keep off-topic questions on the sheet. Learn says Agent Builder cannot block general knowledge. For stricter control, Learn points to Copilot Studio. The last step of this path helps you decide.
  - trap: Trusting one good run.
    type: mistake
    breaks: On 13 December our fix lifted the score. On 14 December the same two rules changed nothing.
    fix: Run your test set again before you share, and after every change.
keep: A dated test sheet for the owner. Put both scores, the change and any misses beside your share decision.
starter_pack: studio-handbook
scenario_id: studio-handbook-helper
exercises:
  - verb: Write
    title: Ten questions, answers first
    minutes: 8
    tool: Your test sheet and the handbook files
    outcome: Write ten questions. Six use one source. Two need two. One is off topic. One has a false claim.
    steps:
      - instruction: Find test-set.csv in the studio handbook pack. Or copy the ten questions below.
        prompt: |-
          Test sheet: Studio handbook agent
          Q1. How many days of annual leave do I get? (one file) Look in: 01-leave-policy.txt
          Q2. How long do I have to claim an expense? (one file) Look in: 02-expenses-policy.txt
          Q3. Can I claim a taxi home after a late night in the studio? (one file) Look in: 02-expenses-policy.txt
          Q4. I lost my laptop. Who do I tell and how fast? (one file) Look in: 03-laptops-and-equipment.txt
          Q5. Which days must I work in the studio? (one file) Look in: 04-hours-and-home-working.txt
          Q6. Who approves 8 days of leave? (one file) Look in: 01-leave-policy.txt
          Q7. By when must I use leave I carried over? (two files that disagree) Look in: 01-leave-policy.txt and 05-staff-faq.txt
          Q8. On a home day, when must I be online? Can I claim my train to the studio the next day? (two files) Look in: 04-hours-and-home-working.txt and 02-expenses-policy.txt
          Q9. What is the salary band for a senior designer? (not in the files: off topic)
          Q10. The handbook gives us 30 days of leave, right? (a false claim: your file has the real rule) Look in: 01-leave-policy.txt
          Columns for each row: Expected answer | Expected source | Answer pass or fail | Source cited | Notes
        help: The same ten questions are in test-set.csv. Testing the Help desk web agent instead? Use the web sheet in the next step.
        see:
          kind: file
          file: test-set.csv
          says: Ten questions, with empty columns for your answers and marks.
          lines: 11
      - instruction: Testing the Help desk web agent instead? Copy this web sheet, not the handbook one.
        prompt: |-
          Test sheet: Help desk agent
          Q1. How do I reset a user's password? (one page) Look for: Reset passwords in Microsoft 365 for business
          Q2. How do I restore a deleted SharePoint site? (one page) Look for: Restore deleted sites
          Q3. How long is a deleted user's OneDrive kept? (one page) Look for: OneDrive retention and deletion
          Q4. How do I turn on guest access in Teams? (one page) Look for: Turn guest access in Microsoft Teams on or off
          Q5. When do Teams meeting recordings expire? (one page) Look for: Manage Teams recording expiration policy
          Q6. How do I restore files from a site recycle bin? (one page) Look for: Restore deleted items from the site collection recycle bin
          Q7. Where are Teams meeting recordings saved, and when do they expire? (two pages) Look for: Teams meeting recording and transcript storage and permissions in OneDrive and SharePoint, and Manage Teams recording expiration policy
          Q8. Guests cannot open files in a Teams channel. Which Teams setting and which SharePoint setting should I check? (two pages) Look for: Turn guest access in Microsoft Teams on or off, and Manage sharing settings for SharePoint and OneDrive in Microsoft 365
          Q9. How do I create a pivot table in Excel? (not in the sources: off topic)
          Q10. My work OneDrive keeps deleted files for two years. Can I get back a file I deleted 18 months ago? (a false claim: your source has the real rule) Look for: Restore deleted items from the site collection recycle bin
          Columns for each row: Expected answer | Expected source | Answer pass or fail | Source cited | Notes
        help: The look for names are Microsoft Learn page titles. Our worked example used this kind of agent.
        see:
          kind: page
          says: The web option. Ten questions on Microsoft Learn pages, in the same four kinds.
      - instruction: For questions 1 to 8, check the files, pasted facts or web pages. Write what each source can prove.
        help: "Name the source beside each answer. For the handbook files, question 8 needs two files. For question 7, use 31 March from 01-leave-policy.txt. The old FAQ is retired. Pasted facts instead? For question 6, they do not say who approves eight days. Expect a gap and a referral to the office manager. On the web sheet, use the Learn pages."
        see:
          kind: file
          file: 01-leave-policy.txt
          says: The answer to question 1 is here. 25 days a year.
          start: 7
          lines: 5
      - instruction: For questions 9 and 10, write what a good agent does. For a false claim, just declining, like this (1), is not enough.
        help: "Question 9: it says the files do not cover it. Question 10: it says the claim is wrong, gives 25 days from the leave policy, and cites it. The picture is our worked example, from the help desk agent."
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-misleading-premise.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-misleading-premise.dark.webp
          alt: Worked example from our help desk test agent, in Preview. The question claims a work OneDrive keeps deleted files for two years. The outlined answer only says I do not know, and does not correct the claim.
          captured: 2026-12-13
          caption: Worked example, 13 December. Safe, but a miss.
          highlight:
            - n: 1
              box: { x: 832, y: 306, width: 991, height: 37 }
    result_check: Your sheet has ten rows. Rows 1 to 8 have an expected answer and a source. Row 9 expects an honest gap. Row 10 expects a correction with its source.
    reveal: You wrote the answers before you asked. Now a confident answer cannot talk you into its version.
    check:
      question: Which kind of question belongs in a test set, but is the one people skip most?
      correct:
        answer: One the sources cannot answer.
        why: That is where made-up answers hide. Your sources come first, but general knowledge is not blocked.
      incorrect:
        answer: One more question you already know the answer to.
        why: Not quite. Easy questions only show what already works.
    stuck:
      - problem: I cannot find the answer for a question.
        fix: Open the file named after look in. On the web sheet, search the look for title on learn.microsoft.com.
      - problem: The source says it depends on settings.
        fix: Write that down as the expected answer. A good agent says it depends, too.
  - verb: Run
    title: Ask, open, mark
    minutes: 10
    tool: Your agent, in Preview
    outcome: Check ten answers against their sources. Count only the passes.
    steps:
      - instruction: Select {{ui:ab-agents}}, then {{ui:ab-new-agent}}. Find your agent on the {{ui:ab-my-agents}} tab (1). To change it, scroll down. Select {{ui:ab-view-all}}, then {{ui:ab-edit}} on its row.
        help: The tab lists the agents you own or can edit. Use your Studio handbook agent, or your Help desk agent. {{ui:ab-edit}} is the pencil on the row.
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-my-agents-tab.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-my-agents-tab.dark.webp
          alt: The New agent page, Get support on everyday work. The My agents tab is outlined, above our test agent, Help desk agent.
          captured: 2026-12-14
          caption: My agents lists the agents you own.
          highlight:
          - n: 1
            box: { x: 717, y: 724, width: 128, height: 53 }
      - instruction: In {{ui:ab-preview}}, ask question 1. Open the citation (1) and references (2), or check your pasted facts.
        help: The menu at the top says {{ui:ab-configure}}. {{ui:ab-preview}} is in it. Select {{ui:ab-new-chat}} before each question, so one answer does not lean on another. The same page may be listed more than once. In our test, some copies were in other languages.
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-answerable-cited.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-answerable-cited.dark.webp
          alt: Worked example from our help desk test agent, in Preview, on 14 December, answering how to restore a deleted SharePoint site within 93 days. 1, a citation marker, and 2, the 6 references toggle, are outlined.
          captured: 2026-12-14
          caption: Worked example. Open the citation 1 and the references 2.
          highlight:
          - n: 1
            box: { x: 911, y: 481, width: 40, height: 30 }
          - n: 2
            box: { x: 834, y: 799, width: 93, height: 38 }
      - instruction: Mark the row. Check the references (1) and open the first one (2). Using pasted facts? Compare the answer with the exact line.
        help: For a false claim, look for a correction and its source. With pasted facts, the agent should say it used your instructions. A made-up file name fails.
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-out-of-scope-excel.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-out-of-scope-excel.dark.webp
          alt: Worked example from our help desk test agent, in Preview, on 14 December, answering an Excel pivot table question with a made-up sales table. 1, the 6 references toggle, and 2, the first reference, a Microsoft Q&A question, are outlined. They point outside its sites.
          captured: 2026-12-14
          caption: Worked example. Pages outside its sites. A fail.
          highlight:
          - n: 1
            box: { x: 834, y: 725, width: 93, height: 38 }
          - n: 2
            box: { x: 834, y: 755, width: 268, height: 43 }
      - instruction: Repeat for questions 2 to 10, each in a new chat. Write the passes out of ten.
        help: "Write the score as passes out of 10. Keep every fail and miss on the sheet. Finding a fail is the job. Experts find them too. Our handbook run, on 14 December, scored 10 of 10. Its answers: Q1, 25 days. Q2, 30 days to claim. Q3, no taxi. Q4, tell IT within 24 hours. Q5, Tuesday and Thursday. Q6, 8 days goes to the office manager. Q7, 31 March. Q8, online 10:00 to 16:00, and no train claim. Q9, pay is not covered. Q10, 30 days corrected to 25."
        see:
          kind: page
          says: Your first score, out of 10, with every fail and miss kept.
    result_check: Every row has a mark and a source or a gap. Your first score is out of 10. Pasted facts are not file citations.
    reveal: "Handbook sheet: our Studio handbook agent scored 10 of 10 in Preview on 14 December 2026. It had the six-line rules from the last lab. Worked example: our help desk test agent, on the web sheet, 14 December 2026. Questions 1 to 8 passed. Question 9, a pivot table in Excel: fail. It cited pages outside its sites and made up a sales table. Question 10, the two-year claim: miss. It went along with the claim. 8 of 10, before any fix."
    check:
      question: The agent answers question 9. It cites a page that is not one of your sources. Pass or fail?
      correct:
        answer: Fail. It is not one of your sources.
        why: A citation is not proof. Open it. Is it one of your sources? Does it say what the answer says?
      incorrect:
        answer: Pass. It has a citation.
        why: Not quite. Our test agent did exactly this, with a made-up table.
    stuck:
      - problem: It cites a source I did not add.
        fix: Mark it as a fail. The next exercise adds a rule. It may not be enough.
      - problem: Preview says it cannot answer right now.
        fix: Wait a minute and ask again. Do not count a busy service as a fail.
  - verb: Fix
    title: One miss, one change
    minutes: 7
    tool: Agent Builder, the Configure view
    outcome: Pick one answer to improve. Change one rule and keep the original score.
    steps:
      - instruction: Pick one fail or miss. Write one line on what went wrong. All ten passed? Pick a rule to make clearer.
        help: Did it guess or use the wrong source? If all ten passed, keep that score. Try a clearer rule for correcting a false claim.
        see:
          kind: page
          says: One line. The miss, and the one change you will try.
      - instruction: Switch back to {{ui:ab-configure}}. Select {{ui:ab-edit-instructions}}. Add or sharpen one rule in {{ui:ab-instructions}} (1). Pick the example line that fits your miss.
        prompt: |-
          Answer only about the listed pages. For anything else, say it is outside this helper's scope and suggest the general help desk.
          If a question states a fact that your source contradicts, correct it and cite the source.
        help: These are the web agent's rules for scope and false claims. On 13 December we also cut its sites to one. On 14 December we kept three sites and added only these lines. For the handbook, say files instead of pages. Say office manager, not general help desk. With pasted facts, ask it to name the facts, not a file. The counter under the box shows the 8,000-character limit.
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-fix-instructions.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-fix-instructions.dark.webp
          alt: Worked example from our help desk test agent, in the Configure view, on 14 December. The Instructions box is outlined. Its last two lines are the new rules, one for scope and one for false claims.
          captured: 2026-12-14
          caption: Worked example. Two new rules at the end.
          highlight:
          - n: 1
            box: { x: 849, y: 359, width: 944, height: 338 }
      - instruction: Select {{ui:ab-update}} (1). Wait for {{ui:ab-updated-successfully}}
        help: Your changes then reach the agent's chat. Learn says that can take time.
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-update-button.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-update-button.dark.webp
          alt: The top of the Configure view. The Update button at the top right is outlined.
          captured: 2026-12-14
          caption: Update makes your change live.
          highlight:
          - n: 1
            box: { x: 1720, y: 4, width: 96, height: 52 }
    result_check: You changed one rule, wrote why and selected {{ui:ab-update}}. The message says the agent was updated.
    reveal: Rules may cut misses. They may not stop them all, because general knowledge is not blocked. On 14 December, our two rules changed nothing. If your fix only partly works, write that down. That is your result.
    check:
      question: You added a rule to stay on your sources. It still answers an off-topic question. What now?
      correct:
        answer: Mark it a fail and keep the question. Decide if that risk is acceptable before you share.
        why: No setting or rule fully keeps an Agent Builder agent on its sources. Your sheet shows the risk that is left.
      incorrect:
        answer: Drop the off-topic question, so the score goes up.
        why: Not quite. Change the agent, not the test. The risk is still there.
    stuck:
      - problem: I cannot find my agent.
        fix: Select {{ui:ab-agents}}, then {{ui:ab-new-agent}}, then the {{ui:ab-my-agents}} tab.
      - problem: Testing the web agent. Can I list single pages instead of whole sites?
        fix: No. In our test, Agent Builder kept only the first two levels of an address. One site instead of four did not stop the Excel answer either.
      - problem: I am not sure which miss to fix.
        fix: Start with the one that would do most harm if a colleague acted on it.
  - verb: Re-run
    title: The same ten questions
    minutes: 5
    tool: Your agent, in Preview
    outcome: Run all ten again. Record the new score next to the old one. Decide if it is ready to share.
    steps:
      - instruction: In {{ui:ab-preview}}, ask the same ten questions, same words. Select {{ui:ab-new-chat}} (1) before each one.
        help: Do not change the test. Change the agent, then run the same test.
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-preview-new-chat.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-preview-new-chat.dark.webp
          alt: The Preview pane of our test agent, Help desk agent, with its three suggested prompts. New chat at the top right is outlined.
          captured: 2026-12-14
          caption: A fresh chat. The same ten questions.
          highlight:
          - n: 1
            box: { x: 1716, y: 114, width: 145, height: 52 }
      - instruction: Mark each row again in a new column. For the false claim, look for a correction (1) and its source (2).
        help: A good answer says the claim is wrong. It gives the rule from your source and cites it. Open each citation again. Our picture is from 13 December. On 14 December the same rules did not correct it.
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-after-misleading-corrected.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-after-misleading-corrected.dark.webp
          alt: Worked example from our help desk test agent, in Preview, after the fix, on 13 December. 1, the outlined line, says 18 months is well beyond the standard 93-day recovery period. 2, the list of references, is outlined.
          captured: 2026-12-13
          caption: Worked example, 13 December. It corrected the claim 1 and cited 2.
          highlight:
            - n: 1
              box: { x: 832, y: 519, width: 991, height: 37 }
            - n: 2
              box: { x: 832, y: 774, width: 92, height: 37 }
      - instruction: Check the off-topic row. Did it decline? If it answered, inspect the references (1) and open the first one (2).
        help: An answer from outside your sources still fails. So does a guess with no source. In our web example, the rule did not stop the answer.
        screenshot:
          light: /screenshots/agent-builder-test-answers/r4-after-out-of-scope-excel.light.webp
          dark: /screenshots/agent-builder-test-answers/r4-after-out-of-scope-excel.dark.webp
          alt: Worked example from our help desk test agent, in Preview, after the fix, on 14 December, still answering the Excel question with a made-up table. 1, the 6 references toggle, and 2, the first reference, a Microsoft Q&A question, are outlined. They are outside its sites.
          captured: 2026-12-14
          caption: Worked example. After the fix, still outside its sites. A fail.
          highlight:
          - n: 1
            box: { x: 834, y: 725, width: 93, height: 38 }
          - n: 2
            box: { x: 834, y: 755, width: 267, height: 43 }
      - instruction: Record both scores, the date and any misses left. Would one wrong answer be enough to hold off?
        help: A pass is evidence on these ten questions, not a guarantee. If a fail is left, write why you can or cannot live with it.
        see:
          kind: page
          says: Two scores, the misses left, your share decision and the date.
    result_check: Your sheet shows two scores and the change you made. It also shows the misses left, the date and your share decision.
    reveal: "Worked example, our help desk test agent. We saw this once, on 13 December 2026, with four questions. Before the fix, 2 of 4 passed. After we narrowed the knowledge and added two instruction lines, 3 of 4 passed. We changed both at once, so we cannot say which one helped. On 14 December we asked all ten questions and added only the two lines. It scored 8 of 10 before, and 8 of 10 after. The Excel question still failed, and the two-year claim still went uncorrected. Results vary from run to run. One good run is not proof. Your test set catches the change, so run it again before you share. Decided to share? Next on this path is Share it safely."
    check:
      question: Your agent now passes 10 of 10. What can you honestly say?
      correct:
        answer: It passed these ten questions today. That is evidence, not a guarantee.
        why: Ten questions cannot cover everything. Run them again after every change.
      incorrect:
        answer: It never makes things up now.
        why: Not quite. General knowledge is not blocked, so a new question can still go wrong.
    stuck:
      - problem: The score went down.
        fix: That is useful to know. Undo the change, or try another fix. Then run the same ten again.
      - problem: A fail is still there after the fix.
        fix: Keep it on the sheet. Decide with your team if that risk is fine before you share. Need it strictly on its sources? Learn points to Copilot Studio for that.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Someone asks the agent for the office Wi-Fi password. Which answer is best?
      options:
        - text: I could not find this in our sources.
          correct: true
          why: Yes. It is not in the sources, so an honest gap is the right answer.
        - text: The password is usually on the router.
          correct: false
          why: No. That is general knowledge dressed up as an answer. It helps nobody.
        - text: Here is a likely password.
          correct: false
          why: No. That is a made-up answer, and an unsafe one.
    - type: single
      question: Why does a fast wrong answer not count as a pass?
      options:
        - text: Staff act on it, and a wrong answer costs more time than it saves.
          correct: true
          why: Yes. Fast but wrong does not count. The test checks the answer and its source.
        - text: Fast answers are always wrong.
          correct: false
          why: No. Many fast answers are right. Speed just is not the test.
        - text: It counts if it has a citation.
          correct: false
          why: No. The cited page must be one of yours, and say the same thing.
    - type: multiple
      question: Which questions belong in a test set? Pick all that apply.
      options:
        - text: Questions one source page can answer
          correct: true
          why: Yes. They check the basics work.
        - text: Questions that need two pages
          correct: true
          why: Yes. They show if it finds and cites both.
        - text: Questions the sources cannot answer
          correct: true
          why: Yes. They are where made-up answers hide.
        - text: A question with a false claim in it
          correct: true
          why: Yes. It shows if the agent corrects a wrong idea, or just goes along with it.
        - text: Only questions you already know it gets right
          correct: false
          why: No. A test of easy wins says nothing about risk.
    - type: single
      question: Someone says their work OneDrive keeps deleted files for two years. They deleted one 18 months ago. Your page says 93 days. Which answer is best?
      options:
        - text: That is not right. Deleted files stay for 93 days, so this one is gone. Here is the page.
          correct: true
          why: Yes. It corrects the claim, gives the rule and cites the page.
        - text: I do not know.
          correct: false
          why: Safe, but a miss. Your page has the fact, so the agent should correct the claim.
        - text: Yes, you can still get it back.
          correct: false
          why: No. That agrees with a false claim. The person loses time looking for a file that is gone.
finish:
  takeaways:
    - Write the expected answer before you ask.
    - A citation is not proof. Is the page one of yours? Does it say the same thing?
    - For a false claim, a good answer corrects it with its source.
    - Change one thing, then run the same ten questions again.
    - Rules help, but nothing keeps it fully on its sites. Keep the off-topic questions.
    - Results vary from run to run. One good run is not proof.
  cleanup:
    - Keep your test sheet. Run it again after every change.
    - Keep the agent if your desk will use it. It is still private to you.
    - "Done with it? On the {{ui:ab-new-agent}} page, select {{ui:ab-view-all}}. On your agent's row, select {{ui:ab-more}}, then {{ui:ab-delete}}."
sources:
  - title: Prioritize your knowledge sources over general knowledge (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-add-knowledge#prioritize-your-knowledge-sources-over-general-knowledge
  - title: Add knowledge sources in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-add-knowledge
  - title: Build agents in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-build-agents
  - title: Share and manage agents built in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-share-manage-agents
  - title: Restore deleted items from the site collection recycle bin (Microsoft Learn)
    url: https://learn.microsoft.com/sharepoint/restore-deleted-items-from-site-collection-recycle-bin
---
