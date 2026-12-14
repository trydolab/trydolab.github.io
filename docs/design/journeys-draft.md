# Journeys draft (machine-readable)

Status: DRAFT for the Phase 16 front door. Design only. Nothing here is built yet.

This file is the hand-off from the journey-first blueprint to `src/data/journeys.ts`.
The blueprint explains why. This file says what, in a shape code can copy.

Rules for whoever turns this into code:

- `id` values are stable. Keep them. Display text may change.
- `slug` is the page under `/labs/<slug>/` unless `page` is given. Existing slugs never change.
- `status`: `existing` (a page that is live in RC4), `rewrite` (live page, new framing),
  `new` (not built yet). A `new` step should show as "Coming soon", never as a dead link.
- `optional: true` steps never block "path complete".
- `release`: `must` (full curriculum), `should`, `could`. Pilot scope is governed by J5;
  coming-soon steps cannot affect a pilot completion total.
- `infra` says what the step assumes already exists. The retrieval and Cowork paths
  assume NO environment, solution, publisher, connection reference or environment variable.
- Minutes are planning numbers. A built lab's front matter `duration` wins.
- Facts marked TO VERIFY in the blueprint stay out of learner copy until verified.

Landing order: group `microsoft-365` first (no environment, no solution), then group
`power-platform` (you build inside an environment and a solution).

```yaml
version: 1
groups:
  - id: microsoft-365
    heading: In Microsoft Copilot
    line: Copilot Chat, Agent Builder and Cowork, with your work account. No environment and no solution.
  - id: power-platform
    heading: In Copilot Studio
    line: You build inside an environment and a solution, like a real project.

journeys:
  - id: use-copilot
    group: microsoft-365
    stage: use
    title: Use Copilot every day
    lines: Ask, catch up and hand off work with Copilot Chat. No building, and you can start with no sign-in.
    level: "50-100"
    minutes: 165
    access_chip: No sign-in to start
    needs: { licence: optional, environment: not-needed, solution: not-needed, publisher: not-needed, connection_reference: not-needed, environment_variable: not-needed, credits: not-needed }
    start: try-one
    steps:
      - { id: U0, page: /try-one/, title: Try one email now, kind: practice, status: existing, level: 50, minutes: 5, release: must }
      - { id: U1, slug: level-50-see-it, title: See it - the Monday inbox, kind: lab, status: existing, level: 50, minutes: 40, release: must }
      - { id: U2, slug: level-100-ask-and-delegate, title: Ask and delegate - the whole inbox, kind: lab, status: existing, level: 100, minutes: 75, release: must }
      - { id: U3, slug: level-100-catch-up-and-follow-up, title: Catch up and follow up, kind: lab, status: existing, level: 100, minutes: 45, release: must }

  - id: retrieval-agent
    group: microsoft-365
    stage: retrieve
    title: Build a retrieval agent
    lines: Make a helper that searches the sites or files you pick. Check Agent Builder access first.
    level: "100"
    minutes: 160
    access_chip: Needs Agent Builder
    needs: { licence: needed, environment: not-needed, solution: not-needed, publisher: not-needed, connection_reference: not-needed, environment_variable: not-needed, credits: optional }
    start: agent-builder-check
    steps:
      - { id: R0, slug: agent-builder-check, title: What you need, and what a retrieval agent is, kind: setup, status: new, level: 100, minutes: 10, release: must, infra: [m365-account] }
      - { id: R1, slug: agent-builder-web-research, title: Build a web research agent, kind: lab, status: new, level: 100, minutes: 30, release: must, infra: [agent-builder] }
      - { id: R2, slug: agent-builder-ground-in-files, title: Ground it in your files, kind: lab, status: new, level: 100, minutes: 30, release: must, infra: [agent-builder, sharepoint-or-onedrive] }
      - { id: R3, slug: agent-builder-instructions, title: Write instructions that hold, kind: lab, status: new, level: 100, minutes: 25, release: should, infra: [agent-builder] }
      - { id: R4, slug: agent-builder-test-answers, title: Test it and catch made-up answers, kind: lab, status: new, level: 100, minutes: 30, release: must, infra: [agent-builder] }
      - { id: R5, slug: agent-builder-share, title: Share it safely, kind: lab, status: new, level: 100, minutes: 20, release: must, infra: [agent-builder] }
      - { id: R6, slug: do-i-need-copilot-studio, title: Do I need to move to Copilot Studio?, kind: decision, status: new, level: 100, minutes: 15, release: must, infra: [] }

  - id: cowork-skills
    group: microsoft-365
    stage: extension
    title: Extend Cowork with skills and plugins
    lines: Teach Cowork a job you repeat. Personal skills use OneDrive; plugins are managed separately. No solution needed.
    level: "100-200"
    minutes: 150
    access_chip: Needs Cowork
    needs: { licence: needed, environment: not-needed, solution: not-needed, publisher: not-needed, connection_reference: not-needed, environment_variable: not-needed, credits: needed }
    start: cowork-check
    steps:
      - { id: C0, slug: cowork-check, title: What you need for Cowork, kind: setup, status: new, level: 100, minutes: 10, release: must, infra: [m365-account] }
      - { id: C1, slug: level-100-learn-create-use-skills, title: Learn, create and use skills, kind: lab, status: rewrite, level: 100, minutes: 45, release: must, infra: [chat-or-cowork] }
      - { id: C3, slug: cowork-plugins-share, title: Add a plugin, make a skill, share it, kind: lab, status: new, level: 200, minutes: 35, release: must, infra: [cowork, onedrive] }
      - { id: C2, slug: cowork-projects, title: Give Cowork standing rules with a project, kind: lab, status: new, level: 200, minutes: 35, release: should, optional: true, infra: [cowork, onedrive] }
      - { id: C4, slug: cowork-safe-delegation, title: Approvals, schedules and how to stop them, kind: lab, status: new, level: 200, minutes: 25, release: should, optional: true, infra: [cowork] }

  - id: task-agent
    group: power-platform
    stage: task
    title: Build a task agent
    lines: Build an agent that does work for people - a tool, a workflow and a human approval. You learn the Power Platform basics on the way.
    level: "200"
    minutes: 280
    access_chip: Needs Copilot Studio and credits
    needs: { licence: needed, environment: needed, solution: needed, publisher: needed, connection_reference: needed, environment_variable: needed, credits: needed }
    start: studio-setup-mission
    gate: foundations
    steps:
      - { id: T0, slug: studio-setup-mission, title: "Setup mission: account, environment and access checks", kind: setup, status: new, level: 200, minutes: 25, release: must, infra: [m365-account] }
      - { id: F2, slug: foundations-publisher, title: Make your own publisher and prefix, kind: foundation, status: new, level: 200, minutes: 15, release: must, infra: [environment] }
      - { id: F3, slug: foundations-solution, title: Create a solution and make it your preferred one, kind: foundation, status: new, level: 200, minutes: 15, release: must, infra: [environment, publisher] }
      - { id: T1, slug: studio-create-agent, title: Choose a harness and create the agent in your solution, kind: lab, status: new, level: 200, minutes: 25, release: must, infra: [environment, solution] }
      - { id: T2, slug: studio-knowledge-instructions, title: Give it knowledge and instructions, kind: lab, status: new, level: 200, minutes: 20, release: must, infra: [solution, agent] }
      - { id: T3, slug: studio-workflow-tool, title: Add a workflow it can call, kind: lab, status: new, level: 200, minutes: 40, release: must, infra: [solution, agent] }
      - { id: F4, slug: foundations-connection-references, title: Connections and connection references, kind: foundation, status: new, level: 200, minutes: 20, release: must, infra: [solution, workflow] }
      - { id: F5, slug: foundations-environment-variables, title: Environment variables, kind: foundation, status: new, level: 200, minutes: 25, release: must, infra: [solution, workflow] }
      - { id: T4, slug: studio-human-approval, title: Ask a person before big requests, kind: lab, status: new, level: 200, minutes: 25, release: must, infra: [solution, workflow] }
      - { id: F10, slug: foundations-credits, title: Test it and see where credits go, kind: foundation, status: new, level: 200, minutes: 30, release: must, infra: [solution, agent, workflow] }
      - { id: F9, slug: foundations-publish-share-secure, title: Publish, share and secure it, kind: foundation, status: new, level: 200, minutes: 20, release: must, infra: [solution, agent] }
      - { id: F8, slug: foundations-data-policies, title: Why a connector can be blocked, kind: foundation, status: new, level: 200, minutes: 20, release: should, infra: [environment] }

  - id: autonomous-agent
    group: power-platform
    stage: autonomous
    title: Make an agent autonomous
    lines: Let an agent start when an email arrives - with approvals, guardrails, monitoring, a safe release and a stop switch.
    level: "200-300"
    minutes: 310
    access_chip: Needs Copilot Studio, credits and a test environment
    needs: { licence: needed, environment: needed, solution: needed, publisher: needed, connection_reference: needed, environment_variable: needed, credits: needed }
    start: autonomous-setup-import
    requires: [task-agent]
    steps:
      - { id: A0, slug: autonomous-setup-import, title: "Setup mission: dev and test, and import the starter", kind: setup, status: new, level: 200, minutes: 30, release: must, infra: [dev-environment, test-environment, studio-access] }
      - { id: A0b, slug: level-200-build-a-helper, title: Or build the triage agent yourself, kind: lab, status: rewrite, level: 200, minutes: 120, release: must, optional: true, infra: [solution, connection] }
      - { id: A2, slug: autonomous-guardrails, title: Approvals, guardrails and the hostile email, kind: lab, status: new, level: 300, minutes: 35, release: must, infra: [solution, agent, workflow] }
      - { id: A1, slug: autonomous-trigger, title: Let new mail start it, kind: lab, status: new, level: 300, minutes: 30, release: must, infra: [solution, agent, workflow, connection_reference, passed-safety-replay] }
      - { id: A3, slug: level-300-measure-and-scale, title: Monitor and measure it, kind: lab, status: rewrite, level: 300, minutes: 90, release: must, infra: [solution, log] }
      - { id: F6, slug: foundations-managed-unmanaged, title: "Managed or unmanaged: ship it to test", kind: foundation, status: new, level: 300, minutes: 40, release: must, infra: [dev-environment, test-environment, solution] }
      - { id: F11, slug: foundations-pipelines, title: Pipelines, service principals and a release gate, kind: foundation, status: new, level: 300, minutes: 45, release: should, infra: [managed-environment-optional] }
      - { id: A4, slug: autonomous-stop-and-rollback, title: Stop it, roll it back and cap the cost, kind: lab, status: new, level: 300, minutes: 25, release: must, infra: [solution, agent, workflow] }
      - { id: F12, slug: foundations-solution-health, title: The solution health check, kind: foundation, status: new, level: 300, minutes: 15, release: must, infra: [] }

  - id: architect-tour
    group: power-platform
    stage: foundations
    title: "Architect's tour: the Power Platform world"
    lines: Environments, solutions, publishers, connection references, environment variables and safe releases - explained from the architect's chair.
    level: "100-300"
    minutes: 110
    access_chip: No sign-in to read
    needs: { licence: optional, environment: optional, solution: optional, publisher: optional, connection_reference: optional, environment_variable: optional, credits: not-needed }
    start: foundations-map
    note: Every step has a tenant-free practice in the Solution Explorer. Hands-on parts are optional here.
    steps:
      - { id: F0, slug: foundations-map, title: The Power Platform world in one picture, kind: foundation, status: new, level: 100, minutes: 15, release: must }
      - { id: F1, slug: foundations-environments, title: Environments - where to build, and why not Default, kind: foundation, status: new, level: 100, minutes: 8, release: must }
      - { id: F2, slug: foundations-publisher, title: Make your own publisher and prefix, kind: foundation, status: new, level: 200, minutes: 8, release: must }
      - { id: F3, slug: foundations-solution, title: Create a solution and make it your preferred one, kind: foundation, status: new, level: 200, minutes: 8, release: must }
      - { id: F4, slug: foundations-connection-references, title: Connections and connection references, kind: foundation, status: new, level: 200, minutes: 8, release: must }
      - { id: F5, slug: foundations-environment-variables, title: Environment variables, kind: foundation, status: new, level: 200, minutes: 8, release: must }
      - { id: F6, slug: foundations-managed-unmanaged, title: "Managed or unmanaged, and solution layers", kind: foundation, status: new, level: 300, minutes: 8, release: must }
      - { id: F7, slug: foundations-export-import, title: "Export and import: dev to test in plain words", kind: foundation, status: new, level: 200, minutes: 8, release: must }
      - { id: F8, slug: foundations-data-policies, title: Why a connector can be blocked, kind: foundation, status: new, level: 200, minutes: 8, release: should }
      - { id: F9, slug: foundations-publish-share-secure, title: Publish, share and secure it, kind: foundation, status: new, level: 200, minutes: 8, release: must }
      - { id: F10, slug: foundations-credits, title: Where credits go, kind: foundation, status: new, level: 200, minutes: 8, release: must }
      - { id: F11, slug: foundations-pipelines, title: Pipelines, service principals and a release gate, kind: foundation, status: new, level: 300, minutes: 8, release: should }
      - { id: F12, slug: foundations-solution-health, title: The solution health check, kind: foundation, status: new, level: 300, minutes: 7, release: must }

tools:
  - { id: solution-explorer, page: /solution-explorer/, title: Solution Explorer, status: new, release: must, note: Tenant-free. Opens a made-up solution and shows its publisher, prefix, components, connection references and environment variables. }
  - { id: path-picker, page: /journeys/pick/, title: Not sure? Answer 3 questions, status: new, release: must }
```

## What the `needs` values mean

| Value | Meaning on the page |
|---|---|
| `needed` | You cannot do the path without it. The path's setup mission gets it ready. |
| `optional` | Only the ceiling or a stretch uses it. The floor works without it. |
| `not-needed` | This path never uses it. Do not build it. |

The full "What you need" table, with licence names and sources, is in
[journey-first-blueprint.md, section B4](journey-first-blueprint.md#b4-what-you-need-per-path).
Exact licence wording is checked there; this file keeps only the shape.

## Notes for Phase 16

- One module page can sit in two journeys (the foundation pages sit in both the
  task path and the architect's tour). The `?journey=` parameter picks which bar to show.
  With no parameter, show the first journey that lists the page.
- The tour minutes are reading-and-practice minutes. The same pages take longer
  when a learner does the hands-on part in the task or autonomous path.
- Keep `use-copilot` first and its first step the no-sign-in practice. That keeps the
  RC4 "first win in 5 minutes" promise.
