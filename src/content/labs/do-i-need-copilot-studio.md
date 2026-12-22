---
slug: do-i-need-copilot-studio
title: Do I need to move to Copilot Studio?
level: 100
duration: 15
persona: Anyone who owns an Agent Builder agent and is asked for more
products:
  - Agent Builder
setup:
  floor:
    summary: You read, score and decide. You change nothing in Agent Builder.
    needs:
      - Your handbook agent and its share note, or the studio story on this page.
      - About 15 minutes.
  own_account:
    - Nothing is built, copied or shared on this page. It is a decision, on paper.
    - If you decide to move, the task path does the real work. It has its own setup steps.
    - Paper Kite Studio is made up. So are its people and rules.
credits_estimate:
  floor: None.
last_verified: 2026-12-13
verified_on:
  surface: Microsoft Learn pages only. A decision page, with no product steps
  tenant: None. No tenant was used for this page.
  locale: en-US
ui_labels: []
status: preview
successor: null
first_win_minutes: 5
prev: agent-builder-share
next: null
promise: Decide who should handle a laptop request. Write down whether to stay, move or split the work.
scenario: Score two jobs on paper. First, explain the laptop rule. Then log a request and ask for approval.
preview: true
placeholder: false
journeys:
  - retrieval-agent
stage: retrieve
harness: none
access: Nothing to open. You read and decide.
licence_name: Nothing but this page. You read and decide.
infrastructure:
  licence: not-needed
  environment: not-needed
  solution: not-needed
  publisher: not-needed
  connection_reference: not-needed
  environment_variable: not-needed
  credits: not-needed
why: Agent Builder agents answer, but they do not act. When people want the agent to act or ask for approval, moving is real work. Deciding on paper first saves building the wrong thing.
model:
  plain: If it only answers, stay. If it must act, ask for approval or be released in stages, plan a move. A copy is a snapshot. It never syncs back.
  architect: Learn's guide says to start in Agent Builder when instructions and supported knowledge meet the need. Look at Copilot Studio for actions, workflows, approvals, staged releases or other channels. More users alone is not a reason. Agent Builder can share org-wide and through the org catalog. Learn says Agent Builder cannot block general knowledge. It points to Copilot Studio for stricter control. The move is a one-time copy. It carries the name, description, instructions, suggested prompts, icon, SharePoint sources and websites. Uploads, connectors, Teams and email sources, and the documents and code skill are set up again. The image skill is lost. Making the copy takes a Copilot Studio licence or the Microsoft 365 Copilot licence. OneDrive and skills are not listed. Each copy is a new, separate agent. You do not need any setup for this page. The task path checks your access and sets up the copy's home first.
  diagram:
    src: /diagrams/stay-or-move.svg
    alt: Your agent today leads to two boxes. It only answers, so stay in Agent Builder. It must act, so plan a move, then the task path. A note says a copy is a snapshot.
    text: If your agent only answers from files, it stays in Agent Builder. If it must act, you plan a move. The task path makes a copy after its setup steps. The copy never syncs back.
traps:
  - trap: Moving too early.
    type: mistake
    breaks: You take on licences, credits and setup work for an agent that only answers questions.
    fix: Stay until a question gets a yes. More users alone is not a reason.
  - trap: Moving too late.
    type: skip
    breaks: People build side fixes, like a shared sheet of laptop requests that nobody owns.
    fix: When a question gets a yes, plan the move. Write the decision down.
  - trap: Expecting the copy to stay in sync.
    type: mistake
    breaks: You fix the original, and the copy keeps the old answer.
    fix: Pick one to keep. Retire the other, and tell its users.
  - trap: Assuming everything moves.
    type: mistake
    breaks: Uploaded files, mail and chat sources and the image skill stay behind. The copy answers less.
    fix: List the parts that move and the parts you rebuild first. Test the copy with the same ten questions.
keep: A decision for the office manager, with reasons, an owner and a date. If you split the jobs, take the request to the task path.
scenario_id: studio-move-decision
exercises:
  - verb: Score
    title: Eight questions
    minutes: 5
    tool: This page
    outcome: Score the handbook agent today, then the new ask, against eight questions.
    steps:
      - instruction: Read the eight questions below. Each one is a yes or a no. Send nothing to Copilot.
        prompt: |-
          1. It must do something, not only answer. For example, add a row to a list.
          2. It must call another system, or run a workflow.
          3. A person must approve before it acts.
          4. It must start by itself when something happens. (Ours.)
          5. You need a version history: each change, who made it and when. (Ours.)
          6. It must be released in stages, with a way to roll back.
          7. It must reach people outside Microsoft Copilot and Teams, or you need usage reports.
          8. Your IT team must apply its own data rules, or you need stricter control of sources.
        help: Learn's guide on choosing between Agent Builder and Copilot Studio asks three questions. Our questions 1 to 3 and 6 to 8 grow from them and its comparison table. Questions 4 and 5 are ours.
        see:
          kind: page
          says: Eight yes or no questions about the agent's job.
      - instruction: Score the handbook agent as it is today. It answers leave, expenses and laptop questions.
        help: Most agents score zero here. Answering from files is the job Agent Builder is built for.
        see:
          kind: page
          says: Today, the handbook agent says no to all eight.
      - instruction: Now score the new ask. Log laptop requests, and ask the office manager to approve each one.
        help: Logging a request is doing, not answering. Approval means a person checks first.
        see:
          kind: page
          says: The new ask says yes to questions 1, 2 and 3.
      - instruction: Read these three reasons. None counts on its own. Would more readers change your score?
        prompt: |-
          More people want to use it. Agent Builder can share with a group, with everyone, or through the org catalog.
          More people want to build it. Agent Builder lets several owners edit one agent.
          It needs more files. Agent Builder takes up to 100 SharePoint files.
        help: Learn says needing users across several departments does not by itself mean Copilot Studio.
        see:
          kind: page
          says: More users, more owners and more files are not reasons to move.
    result_check: You scored the agent today at zero, and the new ask at three yeses. You know more users is not a reason to move.
    reveal: The answering part is fine where it is. The laptop request is a new job. That is the yes.
    check:
      question: The office manager wants all 40 staff to use the agent. Is that a reason to move?
      correct:
        answer: No. Agent Builder can share with everyone. More users alone is not a reason.
        why: Learn says audience size alone does not decide it. The agent's job does.
      incorrect:
        answer: Yes. Big audiences need Copilot Studio.
        why: Not quite. Sharing with a group, or the org catalog, covers that.
    stuck:
      - problem: I am not sure if a question is a yes.
        fix: Ask, does it act, approve or start on its own? If not, it is a no.
  - verb: Compare
    title: Stay or move, and the parts that move
    minutes: 5
    tool: This page
    outcome: Compare staying with moving. List which parts of your agent would move, and which you would rebuild.
    steps:
      - instruction: Read the two lists below. Which job can stay, and which needs action? Send nothing to Copilot.
        prompt: |-
          Stay in Agent Builder
          Its job: answers from files and sites.
          Approvals: none.
          Who uses it: people you share with, or the org catalog with admin approval.
          Releases: update, and people see it.
          Cost: included, or pay-as-you-go for work files.
          Who sets it up: you, in Microsoft Copilot.

          Move to Copilot Studio
          Its job: answers, and acts through tools and workflows.
          Approvals: a person can approve before it acts.
          Who uses it: people inside or outside your organisation, in the places Copilot Studio supports.
          Releases: versions, stages and roll back.
          Cost: Copilot Credits, plus setup work first.
          Who sets it up: you, on the task path, after its setup steps.
        help: Learn's examples. An onboarding agent fits Agent Builder. An IT request with approvals fits Copilot Studio.
        see:
          kind: page
          says: Stay keeps it simple. Move adds actions, approvals and stages.
      - instruction: Read which parts move with the copy, and which do not. The copy is a snapshot. Send nothing to Copilot.
        prompt: |-
          Moves: name, description, instructions, suggested prompts, icon, SharePoint files, folders and sites, websites.
          You rebuild: uploaded files (upload them again), Copilot connectors, Teams chats and meetings, email, and the documents and code skill (turn on code interpreter there).
          Lost: the image skill. Copilot Studio does not offer it yet.
          Not listed on Learn: OneDrive files, skills. Do not assume they move.
          To make the copy: a Copilot Studio licence or the Microsoft 365 Copilot licence, and the Dataverse entitlement on your account.
          After the copy: your agent stays. Later edits do not reach the copy. Each copy is a new agent.
        help: From Learn's page on copying an agent, read again on 14 December 2026. Check it again before you plan.
        see:
          kind: page
          says: Most of the setup moves. You rebuild uploads, mail, chats and one skill.
      - instruction: Mark each part of your handbook agent. Moves, rebuild or not sure. Check against this example. Send nothing to Copilot.
        prompt: |-
          Name, description, instructions: moves
          Six-part instructions and any pasted facts: moves
          Handbook folder in OneDrive: not sure (not listed)
          Handbook files on a SharePoint site: moves
          Uploaded files: rebuild
          Share note and roles: rebuild
        help: Sharing does not move. People keep the old agent until you tell them and retire it.
        see:
          kind: page
          says: Most parts move. The OneDrive folder is not sure, and sharing starts again.
    result_check: You read both lists. Each part of your agent is marked moves, rebuild or not sure.
    reveal: A copy saves retyping. It does not save checking. Plan to test it with the same ten questions.
    check:
      question: Your agent reads a OneDrive folder. Does that move with the copy?
      correct:
        answer: Learn does not list it. Do not assume it. Plan to add it again.
        why: Learn lists SharePoint files, folders and sites. OneDrive is not named.
      incorrect:
        answer: Yes. All knowledge moves.
        why: Not quite. Uploads, mail and chats must be set up again, and OneDrive is not listed.
    stuck:
      - problem: I do not know where my files live.
        fix: Check your source list from the files lab. It names each file and where it lives.
  - verb: Decide
    title: Write it down
    minutes: 5
    tool: Your decision card
    outcome: Write the decision. Stay, move or split. If you move, write a one-page plan.
    steps:
      - instruction: Copy the decision card below. Fill it in.
        prompt: |-
          Decision card: Studio handbook agent
          Today it: answers handbook questions from four files.
          New ask: log laptop requests, and the office manager approves each one.
          Questions that got a yes:
          Decision: stay, move or split
          If moving: who has the licence to copy, the parts that move, the parts we rebuild, who owns the copy
          When we retire the old one, and how users hear:
          Owner and date:
        help: Split is allowed. Keep answering in Agent Builder, and build the new job on the task path.
        see:
          kind: page
          says: One card. The decision, the yes answers and the owner.
      - instruction: Compare your reasons with the example. Which answer changed your decision? Send nothing to Copilot.
        prompt: |-
          Our decision: split.
          The handbook agent stays in Agent Builder. It only answers, and that works.
          Laptop requests become a task agent, built on the task path, with an approval step.
          Until then, the handbook agent points people to the laptop request form.
          Owner: office manager. Review: in three months.
        help: Your decision may differ. That is fine if your answers back it up.
        see:
          kind: page
          says: Split. Answering stays. The request with approval goes to the task path.
      - instruction: Moving? Write a one-page plan. Who has the licence to copy? Which parts do you rebuild, and how do you test? When does the old one retire?
        help: Learn says making the copy takes a Copilot Studio licence or the Microsoft 365 Copilot licence. Your account must also have the Dataverse entitlement turned on. Ask your admin. You do not need any setup for this page. The task path checks your access before any copy.
        see:
          kind: page
          says: A short plan. Licence, rebuild list, the same ten tests, and a retire date.
    result_check: Your decision card names the decision, the answers behind it, an owner and a date. If you move, a one-page plan sits with it.
    reveal: A written decision is easy to check later. In three months, score the eight questions again.
    check:
      question: You copied the agent, then fixed a rule in the original. Does the copy change too?
      correct:
        answer: No. The copy is a snapshot. Fix it there too, or retire one of them.
        why: Learn says later edits to the original do not reach the copy.
      incorrect:
        answer: The fix reaches the copy within a few minutes.
        why: Not quite. Copies never sync. That is why you pick one to keep.
    stuck:
      - problem: My manager wants it moved, but no question gets a yes.
        fix: Show the card. Ask which job the agent must do that it cannot do today.
quiz:
  pass_percent: 60
  questions:
    - type: multiple
      question: Which of these mean it is time to plan a move? Pick all that apply.
      options:
        - text: It must add a row to a list, not only answer
          correct: true
          why: Yes. Doing, not answering, is the clearest reason.
        - text: A person must approve before it acts
          correct: true
          why: Yes. Approvals need a workflow.
        - text: It must be released in stages, with a way to roll back
          correct: true
          why: Yes. Staged releases are a Copilot Studio strength.
        - text: More people want to use it
          correct: false
          why: No. Agent Builder can share with everyone, or through the org catalog.
    - type: multiple
      question: Which parts does the copy leave behind? Pick all that apply.
      options:
        - text: Files you uploaded to the agent
          correct: true
          why: Yes. You upload them again after the copy.
        - text: Teams chats and email used as knowledge
          correct: true
          why: Yes. Learn says to add those again with connectors.
        - text: The instructions
          correct: false
          why: No. The instructions move with the copy.
        - text: Websites added as knowledge
          correct: false
          why: No. Websites move with the copy.
    - type: single
      question: After the copy, where does your agent live?
      options:
        - text: There are two. The original stays in Microsoft Copilot. The copy is a new, separate agent in Copilot Studio.
          correct: true
          why: Yes. Two agents, no sync. Pick one to keep.
        - text: One agent, moved and kept in sync
          correct: false
          why: No. A copy is a snapshot. Edits never sync.
        - text: Only in Copilot Studio. The original is deleted.
          correct: false
          why: No. The original stays until you delete it.
    - type: single
      question: What do you need to make this decision?
      options:
        - text: Your agent's job, and the eight questions
          correct: true
          why: Yes. A decision is on paper. No setup at all.
        - text: An environment
          correct: false
          why: No. Environments start at the task path, after you decide to move.
        - text: A solution
          correct: false
          why: No. A copy lives in one later, on the task path. Not for a decision.
        - text: A publisher
          correct: false
          why: No. Publishers start at the task path.
finish:
  takeaways:
    - If it only answers, stay. If it must act or ask for approval, plan a move.
    - More users alone is not a reason to move.
    - A copy is a snapshot. Uploads, mail and chats are set up again. It never syncs back.
    - Split is a real answer. Keep the answering here, build the action on the task path.
  cleanup:
    - Nothing to clean up. You changed nothing.
    - Keep the decision card with your agent card and share note. Score the eight questions again in three months.
sources:
  - title: Choose between Agent Builder and Copilot Studio (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/copilot-studio-experience
  - title: Copy an agent from Agent Builder to Copilot Studio (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/copy-agent-to-copilot-studio
  - title: Share and manage agents built in Agent Builder (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-share-manage-agents
  - title: Add knowledge sources in Agent Builder, general knowledge (Microsoft Learn)
    url: https://learn.microsoft.com/microsoft-365/copilot/extensibility/agent-builder-add-knowledge
---

## Where the move starts

This page only plans. If your card says move or split, the next step is the task path, Build a
task agent. It starts with its own setup mission in Copilot Studio.
