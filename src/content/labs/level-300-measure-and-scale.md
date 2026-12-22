---
slug: level-300-measure-and-scale
title: Monitor and measure it before you scale
level: 300
duration: 145
track: bright-bikes
persona: Makers and owners who must show a helper is worth it before it reads more mail
products:
  - Copilot Studio
  - Copilot Chat
  - Copilot Studio Apps
  - Power Automate
setup:
  floor:
    summary: Read the helper's health first. Then build a dashboard on the practice log and check its numbers. Write one honest sentence. Use practice data only. We did not test where the app keeps the file.
    needs:
      - A work account that can open Apps in the new Copilot Studio. Apps is a preview. That means it is new and may change.
      - Copilot Credits in your environment. Ask your admin first.
      - The Bright Bikes pack. You need triage-log-sample-200.csv and the l300 files.
      - A stopwatch. A phone timer is fine.
      - Your own helper from the trigger lab is optional. Without it, read the Monitor exercise and use the sample log.
  ceiling:
    summary: Switch your helper on for a short, measured window. Two test emails to yourself, then off. Compare your estimate with Monitor the next day.
    needs:
      - Your helper from the trigger lab, with a passed guardrail card.
      - About 14 credits metered for two test emails, at 6.78 an email, and about 1.6 billed in our demo, measured in our demo tenant, 14 Dec 2026.
  own_account:
    - Use your own account. Do not use a shared mailbox.
    - Apps use your own sign-in. Sharing an app does not give data access by itself.
    - Builds, tests and runs can use credits. Check with your admin before you start.
  cost:
    could_cost:
      - Building, testing and using the app can use Copilot Credits. Our test could not read a credit number. TO VERIFY.
      - Each new ask to change the app may cost again. Count every try. TO VERIFY.
      - Each test email in the measured window starts a run. One email is 6.78 credits metered on our standard design, and 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. On the newer designer route we measured 61.7, all billed.
      - The cloud flows use no Copilot Credits. A run stopped at a check, or refused as a copy, never calls the agent.
      - The cost of a full lab run is not measured yet. TO VERIFY.
    limit:
      - Before you start, agree the most you may spend with your admin.
      - Count your builds, tests and runs. Stop when you reach your number.
      - Ask who watches credits, and who can say stop.
      - An agent limit turns the agent off, not the flow that calls it. Your switch stops new runs now.
      - Ask your admin for a fixed credit allocation for the test environment, with no tenant draw and no pay-as-you-go plan.
      - Check credits the next day, in Monitor or the admin center. The numbers arrive late.
credits_estimate:
  floor: Building, testing and using the app can use Copilot Credits. Our test could not read a credit number. TO VERIFY.
  ceiling: 6.78 credits metered for each email that reaches the agent, 0.78 billed in our demo, measured in our demo tenant, 14 Dec 2026. Runs stopped at a check used 0. Two emails is about 14 metered.
# Drafted for the autonomous path (A3). The dashboard steps were seen on 11 December 2026 and again on 14 December 2026 (capture pass wave 10). The rest is not walked yet.
last_verified: 2026-12-13
verified_on:
  surface: Copilot Studio (web), Apps preview, Power Automate cloud flows and Monitor
  tenant: Demo tenant. The dashboard was built on 11 December 2026, and again on 14 December 2026 for its pictures. The Monitor steps follow the E5 live run (API, no browser) on 14 December 2026. Not walked on screen yet.
  locale: en-US
ui_labels:
  - apps-attach
  - apps-connections
  - apps-home-tile
  - apps-menu
  - apps-new-app
  - apps-submit
  - copilot-studio
  - monitor-page
  - sr-all-runs
  - sr-approvals-received
  - sr-approve
  - sr-flow-enabled
  - sr-manage-agents
  - sr-reject
  - sr-turn-off
status: preview
successor: null
first_win_minutes: 3
starter_pack: bright-bikes
prev: autonomous-trigger
next: foundations-managed-unmanaged
promise: Check five dashboard totals. Show Max which rows count and which still cost time.
scenario: The sample log has 200 rows. Start there, even without live runs. Keep those practice figures out of Max's savings estimate.
preview: true
journeys:
  - autonomous-agent
stage: autonomous
harness: standard
access: Copilot Studio, the Apps preview and credits
licence_name: Copilot Studio access, with Copilot Credits in your environment. Ask your admin.
infrastructure:
  licence: needed
  environment: needed
  solution: needed
  publisher: needed
  connection_reference: optional
  environment_variable: optional
  credits: needed
why: An unchecked draft can make the chart look better. A rejected draft can still use credits. Check both before recommending more mail.
model:
  plain: First you check the helper's health. Then you count what it did, and you check the count. Only then do you say what it saves.
  architect: Start with the override rate, the share of drafts a person changed or rejected. Then runs, failed runs and credits per run. We saw no credit number on a run. Billed credits show a day later, in Monitor and the admin center. Evaluations can test answer quality, but each run uses credits, so they are a ceiling. A dashboard on the log turns rows into tiles; tiles count activity, not value.
traps:
  - trap: Counting fast but wrong answers as savings
    type: mistake
    breaks: The time-back number grows while customers get wrong replies.
    fix: Count only rows a person checked and kept. Keep the time of wrong tries in the sum.
  - trap: Reading credits on the same day
    type: mistake
    breaks: Monitor showed no runs on the day of our test. The real number came later.
    fix: Write down our measured numbers, 6.78 metered and 0.78 billed an email. Compare them with Monitor the next day.
  - trap: Widening the trigger before the override rate is low
    type: mistake
    breaks: More mail means more wrong drafts for people to fix, and more credits.
    fix: Widen only after the override rate is low on a fair sample. Write down your bar first. Then rerun the credit calculator with the real email count, and get that budget signed.
  - trap: Leaving the trigger on after the measured window
    type: mistake
    breaks: It keeps running on every matching email.
    fix: Turn off Bright Bikes - Triage mail. Reload and check it still says off.
keep: A dashboard checked against the key. Give Max your error count and timing limits. Keep any live credit readings separate from the practice log.
scenario_id: bb-triage-monitor
exercises:
  - verb: Start
    title: Meet one month of helper runs
    minutes: 20
    tool: The Bright Bikes pack
    outcome: Open the practice log and find the columns that matter.
    steps:
      - instruction: Download the Bright Bikes pack (1). Unzip it. Open the folder called bright-bikes.
        help: The Download the pack page has the button. The zip is small.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/download-pack.light.webp
          dark: /screenshots/level-300-measure-and-scale/download-pack.dark.webp
          alt: The Download the Bright Bikes pack page on this site. The yellow Download the pack (zip) button is outlined.
          captured: 2026-12-14
          caption: The yellow button downloads the pack.
          # This site's own page: the site draws the outline (overlay); made-up data, no redactions.
          source: site
          highlight:
            mode: overlay
            marks:
              - n: 1
                box: { x: 12, y: 259, width: 282, height: 74 }
      - instruction: Open triage-log-sample-200.csv. Excel works. So does any text editor.
        help: A CSV is a plain table saved as text. Commas split the columns.
        see:
          kind: file
          says: The practice log. The first line names the 11 columns. Each other line is one email.
          file: triage-log-sample-200.csv
          lines: 4
      - instruction: Find one Y and one N in the checked column. Which row could count towards time saved?
        help: Y means a person looked at the result. N means nobody did.
        see:
          kind: file
          says: The checked column is the tenth one. It says Y or N.
          file: triage-log-sample-200.csv
          lines: 6
      - instruction: Find the draft_status column. Find one row that says Rejected.
        help: Rejected means a person said no to the helper's draft. We call that an override.
        see:
          kind: file
          says: Here is a row that says Rejected. A person said no to the draft.
          file: triage-log-sample-200.csv
          start: 16
          lines: 1
      - instruction: Open l300-dashboard-prompt.md from the pack. Read it once. You use it soon.
        help: Do not open l300-answer-key.md yet. It has the answers.
        see:
          kind: file
          says: The prompt asks for five tiles and a bar chart.
          file: l300-dashboard-prompt.md
          lines: 21
    result_check: You found Y, N and Rejected in the log. The prompt file is open.
    reveal: This is one month of made-up helper runs. There are 200 rows. You need no earlier lab. This is your fast track.
    check:
      question: What does a Y in the checked column mean?
      correct:
        answer: A person looked at the result.
        why: Checked means a human looked. Only checked work counts.
      incorrect:
        answer: The helper was quick.
        why: Speedy, but no! Y is about a person checking, not speed.
    stuck:
      - problem: The file opens as one long line of text.
        fix: Open it with Excel instead. Excel splits the columns for you.
      - problem: I cannot download the zip.
        fix: Ask your admin if zip files are blocked. A friend can also send you the folder.
  - verb: Monitor
    title: The helper's health, before you widen
    minutes: 25
    tool: Power Automate and Copilot Studio
    outcome: Run a short, measured window. Then write down the override rate and the credits per run.
    steps:
      - instruction: Find the four health numbers. Start with the share of decisions a person changed.
        see:
          kind: page
          says: Override rate first, then runs, failed runs and credits per run. No helper yet? Use the sample log.
      - instruction: "Open Bright Bikes - Triage mail. Switch the flow on: open the \"...\" menu at the top, and select the word {{ui:sr-flow-enabled}}. Reload. Check the status says on (2). Our picture shows the older {{ui:sr-turn-off}} button (1). Send yourself two [Bright Bikes TEST] emails. Switch it off again straight after the test. A flow left on keeps watching your inbox, even overnight."
        caution: credits
        help: Two emails, only to yourself, with different words. The same words twice end as a duplicate. Mail arrives about a minute after you send it. Each email should add a row that says Needs review. In the log table, Status hides under +23 more. Open it to show Status.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-mail-on-turn-off.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-mail-on-turn-off.dark.webp
          alt: Triage mail details, both outlined. 1, {{ui:sr-turn-off}}. 2, Status On.
          captured: 2026-12-14
          caption: On for one bounded test, then straight off.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 828
                  y: 49
                  width: 134
                  height: 77
              - n: 2
                box:
                  x: 849
                  y: 254
                  width: 163
                  height: 90
      - instruction: "As soon as both runs end, switch the flow off: open the \"...\" menu, and select the word {{ui:sr-flow-enabled}}. Reload. Check the status (2) now says off. Our picture shows the older {{ui:sr-turn-off}} button (1). Then approve one draft and reject the other."
        help: "To review, start Bright Bikes - Review draft with each row's message ID. Answer each in Approvals. {{ui:sr-approve}} one and {{ui:sr-reject}} the other, so your override rate has something to count. The window is over. Runs already going keep going until they end. Mail that arrives while the flow is off is never processed later. Our picture shows the flow still on, just before {{ui:sr-turn-off}}. Until 14 December 2026, this was a {{ui:sr-turn-off}} button in the bar, as our picture shows. Now open the \"...\" menu and select the word {{ui:sr-flow-enabled}}, not just its switch. Status changes only after a reload."
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-mail-on-turn-off.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-mail-on-turn-off.dark.webp
          alt: Triage mail details, both outlined. 1, {{ui:sr-turn-off}}. 2, Status On.
          captured: 2026-12-14
          caption: On for one bounded test, then straight off.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 828
                  y: 49
                  width: 134
                  height: 77
              - n: 2
                box:
                  x: 849
                  y: 254
                  width: 163
                  height: 90
      - instruction: Open Bright Bikes - Triage core, then {{ui:sr-all-runs}}. Find the two runs from your window (1). Write down the result and time of each. Note 6.78 credits metered for each run that reached the agent.
        help: A run shows no credit number. The usage report the next day did. It showed 5 for the tool call, 1 for the answer and 0.78 for the tool flow, so 6.78 metered. Only the 0.78 was billed in our demo, measured in our demo tenant, 14 Dec 2026. Runs that end skipped or duplicate used 0. On the newer designer route we measured 61.7, all billed.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-core-all-runs.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-core-all-runs.dark.webp
          alt: Triage core Run history. The two runs from the window, 04:08 and 04:03, are outlined.
          captured: 2026-12-14
          caption: The 04:08 run was a copy. It skipped the agent.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 34
                  y: 256
                  width: 1829
                  height: 120
      - instruction: The next day, open the agent's {{ui:monitor-page}} page. Compare its billed credits (1) with your notes, for the dates shown (2). Work out the override rate.
        help: Monitor shows billed credits only, and a few hours late. Your admin can see month-to-date billed credits per agent in the admin center. Look under Licensing, then {{ui:copilot-studio}}, then {{ui:sr-manage-agents}}. Our usage report, read on 15 Dec 2026, showed 6.78 metered and 0.78 billed an email. Override rate means drafts a person changed or rejected, divided by all drafts. Two runs make a story, not a rate. Copilot Studio can also run evaluations, but each run uses credits.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/asr-monitor-credits.light.webp
          dark: /screenshots/level-300-measure-and-scale/asr-monitor-credits.dark.webp
          alt: The agent {{ui:monitor-page}} page. 1, Billing, Copilot credits 0. 2, Last 7 days.
          captured: 2026-12-14
          caption: Same day, so it shows 0. Look again tomorrow.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 628
                  y: 262
                  width: 303
                  height: 140
              - n: 2
                box:
                  x: 82
                  y: 66
                  width: 339
                  height: 65
    result_check: For a live test, the trigger is off. You noted two runs and the override rate. Compare metered use with the next day's billed figure.
    reveal: Measure before you widen. A helper people keep correcting is not ready for more mail, however fast it is. Widening also needs a signed budget for the real email count.
    check:
      question: A person changed or rejected 3 of 10 drafts. What is the override rate?
      correct:
        answer: 30 percent.
        why: 3 of 10. That is the first health number.
      incorrect:
        answer: 70 percent.
        why: Oops, a slipped chain! That counts the drafts nobody changed.
    stuck:
      - problem: Monitor shows nothing.
        fix: That is normal on the same day. Look again tomorrow.
      - problem: I have no helper of my own.
        fix: Read along. Use the draft_status column in the sample log to practise the override rate.
      - problem: No run started after my email.
        fix: Wait a minute. Check it came from your own address, with the tag in the subject. A reply never starts a run.
      - problem: A review is still waiting.
        fix: Answer it in Approvals, under {{ui:sr-approvals-received}}. Cancelled its run instead? Cancel the approval too.
  - verb: Build
    title: A dashboard app, just by chatting
    minutes: 45
    tool: Copilot Studio Apps (preview)
    outcome: Make a one-page app that reads the log and shows five tiles. A tile is a box with one big number.
    steps:
      - instruction: Open {{ui:copilot-studio}}. On Home, select the {{ui:apps-home-tile}} tile. Or select {{ui:apps-menu}} in the left menu, then {{ui:apps-new-app}} (1).
        help: Apps is a preview. The page says, "New apps are created in your personal environment". That is fine for a personal app. Before a team uses it, ask your admin where it should live. The Environments step explains why.
        link:
          href: /labs/foundations-environments/
          text: "Environments: where to build, and why not Default"
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-apps-page.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-apps-page.dark.webp
          alt: The Apps page in Copilot Studio. {{ui:apps-new-app}} is outlined. Other apps' names, owners and environments are blacked out.
          captured: 2026-12-14
          caption: Apps, with a Preview badge. New app at the top right.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1739
                  y: 182
                  width: 132
                  height: 53
      - instruction: Copy this prompt. Paste it into the chat box (1).
        prompt: |
          Build a one-page dashboard called Bright Bikes Helper Check.
          Let me upload one CSV file. Read it in the browser only. Do not save it anywhere.
          The CSV has these columns: id, received, from_role, subject, category, urgency, draft_status, minutes_old_way, minutes_new_way, checked, notes.
          Show five tiles at the top.
          Tile 1, Rows: how many rows there are.
          Tile 2, Override rate: rows where draft_status is Rejected, divided by all rows, as a percent with one decimal.
          Tile 3, Needs a person: rows where category is Escalate or Safety, divided by all rows, as a percent with one decimal.
          Tile 4, Checked rate: rows where checked is Y, divided by all rows, as a percent with one decimal.
          Tile 5, Checked minutes saved: use only rows where checked is Y, draft_status is not Rejected and both minute fields have numbers. Add up minutes_old_way minus minutes_new_way. If there are no timed rows for this tile, show Not timed.
          Under the tiles, show a bar chart of rows by category, biggest first.
          Next to it, show totals for rows with both minute fields filled in. Show Not timed if there are none. Never read an empty field as zero.
          Add a line of small text at the bottom: Practice data. Not real savings.
          Do not connect to any other data. Do not send email.
        help: Our picture shows the whole prompt pasted in. You can also select {{ui:apps-attach}} to attach the CSV. That only gives the chat context.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-prompt-typed.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-prompt-typed.dark.webp
          alt: The new app chat with the Bright Bikes Helper Check prompt pasted in the box, outlined.
          captured: 2026-12-14
          caption: The whole dashboard prompt, pasted in the chat box.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 582
                  y: 299
                  width: 818
                  height: 523
      - instruction: Select {{ui:apps-submit}} (1). Answer any question it asks. If it asks about data, say a CSV file the user uploads.
        help: It is a round arrow button. A screen reader calls it Send.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-submit.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-submit.dark.webp
          alt: The new app chat with the prompt typed. The Send button, {{ui:apps-submit}}, is outlined.
          captured: 2026-12-14
          caption: Send starts the build.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 1375
                  y: 814
                  width: 53
                  height: 53
      - instruction: Wait for the preview. Its build steps (1) show while it works. It can take up to 10 minutes.
        help: On 2026-12-14 ours took about 9 minutes. It shows its steps while it works. When it is done, the chat moves to the left. Our 10 December test app published itself. Our 14 December one did not. Do not share yours. We did not test who can open it on your tenant.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-app-building.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-app-building.dark.webp
          alt: "The new app chat while it builds. Worked for 23s, Read scaffold files, Check upload guidance and deps, and Thinking are outlined. A note says new apps are created in your personal environment."
          captured: 2026-12-14
          caption: It shows its steps while it works.
          highlight:
            - n: 1
              box: { x: 560, y: 492, width: 862, height: 286 }
      - instruction: Look at the five tiles (1). In the preview, select the upload button. Pick triage-log-sample-200.csv.
        help: The app makes its own button. Ours said Upload CSV and Choose CSV file. We asked it to read the file in your browser. We did not test the upload ourselves. TO VERIFY.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-app-built.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-app-built.dark.webp
          alt: The built Bright Bikes Helper Check preview. The five tiles, Rows to Checked minutes saved, are outlined. No file loaded yet.
          captured: 2026-12-14
          caption: Five tiles, waiting for your CSV.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 641
                  y: 261
                  width: 1194
                  height: 245
    result_check: Your app shows five tiles and a bar chart. It reads the CSV you upload.
    reveal: You built an app by chatting. You wrote no code. You asked it to keep the file in your browser.
    check:
      question: Your prompt said read the CSV in the browser. Does that prove the app keeps nothing?
      correct:
        answer: No. It is a request. Someone must check before real data goes in.
        why: Apps made by chat can vary. Use practice data until the file handling is checked.
      incorrect:
        answer: Yes. The prompt said so.
        why: Not so fast! A prompt asks. It does not prove.
    stuck:
      - problem: I cannot find Apps.
        fix: Point at each picture in the left menu. Still missing? Pick an environment with the environment button. Then ask your admin.
      - problem: The chat asks where to store data.
        fix: Say no storage. The user uploads a CSV each time.
      - problem: It says I have run out of credits.
        fix: Stop here and ask your admin. Building apps uses Copilot credits.
  - verb: Check
    title: Are the numbers right?
    minutes: 30
    tool: Copilot Studio Apps (preview) and the answer key
    outcome: Prove each tile is right before anyone trusts it.
    steps:
      - instruction: Open l300-answer-key.md. Compare each tile with the key.
        help: Rows 200. Override 8.5%. Needs a person 5.0%. Checked 83.5%. Checked minutes saved 690. The override tile is a rough count. It counts only Rejected rows, over all rows.
        see:
          kind: file
          says: The five tiles and their right answers.
          file: l300-answer-key.md
          start: 7
          lines: 9
      - instruction: Check the minutes tile. If it says 899, it counted every row. Which rows should drop out?
        help: 899 counts rows nobody checked, and rows a person rejected. Those may be wrong.
        see:
          kind: file
          says: Checked minutes saved is 690. If your tile says 899, it is wrong.
          file: l300-answer-key.md
          start: 40
          lines: 8
      - instruction: Fix a wrong tile with a short follow-up. Type it in the chat box on the left (1).
        prompt: |
          Tile 5 looks wrong. Use only rows where checked is Y and draft_status is not Rejected.
          Show the rows you used in a table under the tile.
        help: Change the tile number to match yours. Then upload the CSV again. Blank minutes in your file? Add, "and both minute fields have numbers."
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-follow-up-box.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-follow-up-box.dark.webp
          alt: The app chat on the left with the Tile 5 follow-up typed in the box, outlined. Not sent.
          captured: 2026-12-14
          caption: Type follow-ups in the chat box on the left.
          highlight:
            mode: burned
            marks:
              - n: 1
                box:
                  x: 95
                  y: 752
                  width: 498
                  height: 219
      - instruction: Make a tiny test file. Keep the header and the first five rows. Count them by hand. Upload it too.
        help: You should see 5, 0.0%, 0.0%, 80.0% and 13. Small files are easy to check.
        see:
          kind: file
          says: A tiny test file. The header and five rows, like these.
          file: triage-log-sample-200.csv
          lines: 6
      - instruction: Select the app name at the top. Open {{ui:apps-connections}}. It should say no connections yet (1).
        help: No connections means you linked no other data. It does not prove what the app code does. The menu also shows Data and Settings.
        screenshot:
          light: /screenshots/level-300-measure-and-scale/l300-app-connections.light.webp
          dark: /screenshots/level-300-measure-and-scale/l300-app-connections.dark.webp
          alt: "The app's Settings dialog on Connections. The message No connections yet, This app doesn't have any connections, is outlined. Appearance, Data and Privacy are in the side list."
          captured: 2026-12-14
          caption: "No connections yet is expected here: the app links to nothing."
          highlight:
            - n: 1
              box: { x: 837, y: 461, width: 528, height: 138 }
    result_check: Every tile matches the key. Checked minutes saved says 690, not 899.
    reveal: The app can make mistakes. Microsoft Learn says so too. You test it with numbers you already know. The tiles count activity, like rows and checks. They do not prove the replies were good.
    check:
      question: Your app says 899 minutes saved. What went wrong?
      correct:
        answer: It counted rows nobody checked, and rows that were wrong.
        why: Only checked rows that were not rejected count. That gives 690.
      incorrect:
        answer: Nothing. Bigger is better.
        why: Tempting, but no! A big wrong number fools everyone.
    stuck:
      - problem: The app keeps getting a tile wrong.
        fix: Ask it to show the rows it used in a table. Then you can spot the mistake.
      - problem: The percent has no decimal.
        fix: Ask for one decimal place. 8.5% is not the same as 9%.
  - verb: Prove
    title: One honest time-back sentence
    minutes: 25
    tool: The stopwatch sheet
    outcome: Turn your own stopwatch numbers into one sentence Max can trust. Say what it leaves out.
    steps:
      - instruction: Open l300-stopwatch-sheet.md. Do parts 1 and 2 first. Then work out the sum in part 3.
        help: Time three emails by hand, then with your helper. No helper? Use Copilot Chat instead. Include time spent fixing errors. Keep every row, even the N rows. The answer can be below zero.
        see:
          kind: file
          says: Part 3 shows the sum. Every row stays in.
          file: l300-stopwatch-sheet.md
          start: 31
          lines: 7
      - instruction: Write how many rows were N. Say it next to your number.
        help: A wrong try is part of the result. Hiding it makes the helper look better than it is.
        see:
          kind: file
          says: Part 2 shows which rows were right after your check.
          file: l300-stopwatch-sheet.md
          start: 22
          lines: 8
      - instruction: Fill in the sentence in part 3 of the sheet. Say how many emails you timed.
        help: This is a limited capacity estimate. It is not a full ROI. A full ROI also counts what you paid. The practice key shows the same idea with losses kept.
        see:
          kind: file
          says: Fill every gap in this sentence.
          file: l300-stopwatch-sheet.md
          start: 39
          lines: 3
      - instruction: Read part 4 of the sheet. Add one thing your number leaves out.
        help: For example, credits, set-up time, or that you did the same emails twice.
        see:
          kind: file
          says: What this number leaves out.
          file: l300-stopwatch-sheet.md
          start: 45
          lines: 7
      - instruction: Read your line to a friend. Can they tell how many emails you timed and what you left out?
        help: Fix any word that sounds too big. Want a number for a week? Only if you know your real count. Call it a guess.
        see:
          kind: file
          says: Check the rules for honest numbers before you read it out.
          file: l300-stopwatch-sheet.md
          start: 53
          lines: 6
    result_check: You have one sentence with your numbers and the date. It says how many emails you timed and how many were wrong.
    reveal: Honest numbers build trust. The practice log is only for practice. Your stopwatch is real.
    check:
      question: Which numbers can you share with your boss?
      correct:
        answer: Your own stopwatch numbers, and how many emails you timed.
        why: They are real, measured and honest.
      incorrect:
        answer: The 690 minutes from the practice log.
        why: Whoa there! That log is made up. It is only for practice.
    stuck:
      - problem: My helper was slower than by hand.
        fix: That is a real result. Write it down. Ask why. Maybe the checks take too long.
      - problem: I do not get these emails each week.
        fix: Pick a task you do get every week. Time that instead.
quiz:
  pass_percent: 60
  questions:
    - type: single
      question: Your dashboard says 899 minutes saved. The key says 690. Which is honest?
      options:
        - text: 899, because it is bigger.
          correct: false
          why: Big and shiny, but wrong! It counts rows nobody checked and rows that were rejected.
        - text: 690, because it counts only rows a person checked and kept.
          correct: true
          why: Yes! Checked does not prove right, though. The key also shows the time lost on rejected rows.
        - text: Both. Pick the one you like.
          correct: false
          why: Nice try! Only 690 follows the tile's rule.
    - type: multiple
      question: What do you need before you widen the mail trigger? Pick all that apply.
      options:
        - text: A low override rate on a fair sample
          correct: true
          why: A helper people keep correcting is not ready for more mail.
        - text: A bar for that rate, written down first
          correct: true
          why: Decide what good looks like before you look.
        - text: A signed budget for the real email count
          correct: true
          why: More mail means more credits.
        - text: One test run that worked
          correct: false
          why: One lucky run is a story, not a rate.
    - type: single
      question: Which sum makes an honest time-back estimate?
      options:
        - text: Hand total minus helper total, with every row kept, divided by emails timed.
          correct: true
          why: Yes! Wrong tries stay in. Then say what the number leaves out.
        - text: Only the right rows, times 48 weeks.
          correct: false
          why: Not quite! It hides wrong tries. It also guesses a year from three emails.
        - text: Minutes from the practice log, times 1,000.
          correct: false
          why: Whoa! The practice log is made up, and 1,000 is a wild guess.
        - text: Number of tiles, times 5.
          correct: false
          why: Silly sum! Tiles do not save anyone time.
    - type: single
      question: What is the first health number to watch before you widen a helper?
      options:
        - text: The override rate, how often a person changed or said no to a draft
          correct: true
          why: A helper people keep correcting is not ready for more mail.
        - text: The number of tiles on the dashboard
          correct: false
          why: Tiles count activity, not value.
        - text: How fast it answers
          correct: false
          why: Fast but wrong does not count.
finish:
  takeaways:
    - You built a dashboard by chatting with Copilot Studio.
    - You checked it against numbers you already knew.
    - Fast but wrong does not count as a saving. Its cost still counts.
    - You read the helper's health first. That means the override rate, runs and credits.
    - You wrote one honest time-back sentence, with its limits.
  stopwatch: Time how long the dashboard took to build and check. Then time the same sums by hand in Excel. Write both down. Count the time to fix wrong answers too.
  challenge: Add one tile of your own, such as Needs a person by week. Work out the right answer first. Then check the app.
  cleanup:
    - Delete the tiny test CSV if you made one.
    - Keep or delete the dashboard app. Look for it on the Apps page. The delete steps in Copilot Studio are TO VERIFY.
    - Did you share the app? Remove anyone who no longer needs it.
    - Check Bright Bikes - Triage mail is still off after a reload.
sources:
  - title: Create an app in Copilot Studio (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/apps-experience/create-app
  - title: Apps in Copilot Studio overview (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/apps-experience/apps-overview
  - title: Get started with apps, including billing (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/apps-experience/get-started
  - title: Manage data in your app (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/apps-experience/data-and-connections
  - title: Publish and share an app (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/apps-experience/publish-share-app
  - title: Apps FAQ (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/faq-apps
  - title: Change how long transcripts are kept (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/analytics-transcripts-powerapps
  - title: Audit logs for Copilot and AI apps (Microsoft Learn)
    url: https://learn.microsoft.com/purview/audit-copilot
  - title: Billing rates and management (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/requirements-messages-management
  - title: View an agent's billing consumption, on the Monitor page (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-copilot-studio/analytics-consumption
  - title: Manage Copilot Credits and capacity, with Manage Agents (Microsoft Learn)
    url: https://learn.microsoft.com/power-platform/admin/manage-copilot-studio-copilot-credits-capacity
  - title: Turn a flow on or off (Microsoft Learn)
    url: https://learn.microsoft.com/power-automate/disable-flow
---
