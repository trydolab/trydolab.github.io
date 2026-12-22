# Maintaining Copilot Skills Labs

This repository stays healthy only if people look after it. This file says who, how often, and how fast.

## Owners

See `CODEOWNERS`. Each level needs at least two named humans. Today there is one placeholder owner. Naming the others is TO CONFIRM.

## How we find out something is wrong

| Layer | What it catches | When |
|---|---|---|
| Site tests (CI) | Broken links, images, names, front matter, age, accessibility, size budgets | Every pull request, and every Monday |
| Docs-label audit | Cited Microsoft Learn pages that no longer mention a label (idea, not built yet) | Weekly, later |
| Product drift run | Real menus and labels in a signed-in browser. A person watches. No secrets are stored. | Monthly and before each release |
| "Report this step" | Learners tell us in one click | Any time |

## Service levels (proposed)

- First reply to a report: 5 working days.
- A step that blocks learners gets a banner in 2 days and a fix in 7.
- Label drift is fixed in 30 days.

## Monthly rota

1. Run the product drift run. Update `src/data/ui-labels.yml` and the picture dates.
2. Re-walk any lab marked **Check soon**. Set a new `last_verified` date.
3. Check that GitHub Actions schedules are still enabled. GitHub can switch off scheduled workflows in a public repository after a quiet period. How to keep them alive: TO VERIFY in the GitHub docs.
4. Read the open `ui-drift` issues. Close or schedule each one.
5. Add a line to `CHANGELOG.md`.

## Fresh, aging, out of date

A lab is **Fresh** up to 45 days after `last_verified`. It is **Check soon** up to 90 days. After 90 days it is **May be out of date**. The audit fails for any lab over 90 days. Change the numbers in `src/data/site.ts`.

## One label change

1. Edit the text in `src/data/ui-labels.yml`.
2. Run `npm run audit`. Check the pictures that show the label.

Steps write `{{ui:label-id}}`. They never retype the text.

## Platform modules

`/modules/` leads to the platform picker at `/labs/#modules`. Edit the local simulations in `src/data/modules/`. Use the product name from `src/lib/module-catalogue.ts` for `platform`. Mention a second product in `topics` only when the exercise teaches it too. It then appears as a related match.

Use made-up evidence and three to five steps per exercise. Include a repair clue, a worked answer and a source. Link to the next lab with a site-root path. Simulations never write full-lab progress. Run `node --test scripts/audit/tests/modules.test.mjs` and, after building, `npm test -- modules.spec.ts`.

## Retire, never delete

See `DEPRECATION.md`. Published URLs are listed in `published-urls.txt`. CI fails if one stops working.

## Handover checklist (30 minutes)

- [ ] Read this file and `AGENTS.md`.
- [ ] Run `npm ci` and `npm run check`.
- [ ] Change one label in `ui-labels.yml` and see it update.
- [ ] Open the Actions tab. Confirm the weekly audit is enabled.
- [ ] Read the open issues labelled `ui-drift`.

## Issue forms

"Report this step" opens `step-broken.yml` with the lab, step, page, date and commit filled in through the link. GitHub says issue forms can be filled in from the link by field id. TO VERIFY on the day this repository first goes public.

"Was this helpful? No" opens `page-feedback.yml`. It fills in the page, the step (if any) and the date. Nothing else is sent. Votes stay in the learner's browser under the key `csl.feedback.v1`. Learners can see, save or clear them on `/feedback/`.

"Suggest an improvement" opens `content-idea.yml` with the page filled in.

## Weekly routine (30 to 45 minutes)

### Monday: triage

1. Open every issue labelled `status:triage`. Every issue form adds this label.
2. Add a type label, a `lab:<slug>` or `site` label, and a severity label.
3. Reply with a short saved reply. Say what happens next.
4. Any `blocking` issue gets a known-issue notice today.

### Thursday: drift and changelog

1. Click through one level end to end. Rotate 50, 100, 200, 300.
2. Update the `last_verified` date if it still works.
3. Add a line to `CHANGELOG.md` for anything merged. The `/changelog/` page reads that file.

### Last Friday of the month: close the loop

1. Pick the top fixes labelled `you-said-we-did`.
2. Add a row to `src/data/you-said.mjs`. Link the real issue or review.
3. Check `/roadmap/` still says the truth. Edit `src/pages/roadmap/index.astro`.
4. Close `needs-info` issues with no reply for 14 days.

## Labels

| Group | Labels |
|---|---|
| Type | `bug`, `idea`, `feedback`, `question`, `programme`, `costume` |
| Who | `learner`, `backlog` |
| Where | `lab:<slug>`, `level:50`, `level:100`, `level:200`, `level:300`, `site` |
| Cause | `ui-drift`, `licensing-access`, `content-error`, `broken-link`, `accessibility`, `screenshot-stale` |
| Status | `status:triage`, `status:confirmed`, `status:in-progress`, `status:fixed-awaiting-release`, `status:wont-fix`, `status:duplicate`, `needs-info` |
| Severity | `blocking`, `annoying`, `minor` |
| Community | `good first issue`, `help wanted`, `you-said-we-did` |

Create these labels before the repository goes public. TO CONFIRM who owns that step.

## Triage flow

```mermaid
flowchart LR
  A[Report opened] --> B[status:triage]
  B --> C{Can we reproduce?}
  C -- No --> D[Ask for detail. Label needs-info. Close after 14 quiet days]
  C -- Yes --> E{Blocking?}
  E -- Yes --> F[Notice within 2 days. Fix within 7]
  E -- No --> G[Label cause and severity. Add to Next]
  F --> H[Close with a changelog line and the you-said-we-did label]
  G --> H
```

## Response promise (TO CONFIRM)

The draft promise is `RESPONSE_PROMISE` in `src/data/brand.mjs`. Learners do not see it. The footer and the feedback page show `READ_NOTE` instead. It promises no reply time. Show the promise only when the owners agree they can keep it.

## Privacy rules for feedback

- No analytics, cookies or third-party scripts.
- Votes stay on the learner's device.
- Issue links carry only page, step and date. Never answers or names.
- GitHub shows the poster's user name. Learners who want to stay anonymous can keep their votes local.
