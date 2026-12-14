# Changelog

All notable changes. Product facts change fast, so this file also records what changed in the labs. Nothing has been released yet.

## Unreleased (Phase 16: journey-first front door)

### Added
- A new home page: one title, one sentence, "New here? Try one email now. No sign-in." and "Which path do you want to learn?".
- Six learning paths in two groups: "In Microsoft Copilot" (no environment, no solution) and "In Copilot Studio".
- Each path card shows the time, the level and the number of steps on one line, and one access chip. It has one button.
- With saved progress, the card says "Continue: step N of M".
- A page for each path at /journeys/. It lists what you need, what you do NOT need, every step in order, "Can't open it yet?" and where the path leads.
- Coming-soon steps show what you will have. They are never links, never count in the time and never count toward done.
- "Not sure? Answer 3 or 4 questions" at /journeys/pick/. It asks one question at a time, sends nothing and saves nothing. Without JavaScript it is a table with plain links.
- A path bar on lab, practice, desk and tool pages: the path, "Step n of N", dots for done and opened steps, previous, next and "Back to path".
- Short addresses: /paths/ and /paths/<id>/ lead to the path pages.
- A /tools/ page that lists the seven free helpers.
- Chips under every lab title: time, level, what the floor path needs, credits and the date it was checked.

### Changed
- The header has four places: Paths, Practice, Tools and Facilitators, plus search and the theme. "Report a problem" stays in every footer.
- The sidebar is grouped by path, with numbered steps. Every older page keeps its address.
- The Priya story moved off the home page. It still opens the first email at /try-one/.
- The level ladder, floor and ceiling, and the access check moved below the path cards.
- The path bar remembers the last path you used, in one new storage name listed on the privacy page. Practice pages and the home page never save it.
- The path bar is slim: one line on a laptop and two on a phone. Exactly one element has `data-journey-bar`, for contract v2.
- Search no longer shows the answers to the desk practices.
- Without JavaScript, the triage log checker no longer shows a drop zone that does nothing. Its column guide still works.

### Not done
- The retrieval, task and architect's tour paths have no ready step yet. Their pages show the plan, the practice and what to ask your IT team.
- No real learner has tried the paths yet. Real highlighted product screenshots still need a signed-in capture run.

## Unreleased (Role lenses: pick your desk)

### Added
- Pick your desk. You can practise the same traps as a CFO, a COO or a head of sales.
- Each desk has one email to try, a Monday round of three and a sort of all five. The first pick counts. Nothing is stored or sent.
- An optional "Pick your desk" list on the first email, the Monday Inbox and the practice inbox. The shop owner stays the default.
- One illustrative Skill Worth example for each desk.
- A short, optional "See it from another desk" note on the Level 50 and Level 100 labs.
- A script that checks every desk answer against its own email.

### Not done
- No CTO, HR, legal or individual-contributor desks. No role labs, role packs or role screenshots. No real learner has tried the desks yet.

## Unreleased (Release candidate 4: the delight work)

### Added
- Priya-first home page and a first email that ends with one next step and a shop receipt.
- A closed "words you changed" list, a printable receipt and a Date / Source / Promise desk card.
- A "Corrected on review" note for a practice you fix on a second look. No points, no lab tick, no streak day.
- A Monday result card that leads with one call and its reason. The name is empty by default.
- A thread of four decisions on the home page and Tom's "One check for your next real message" card on /monday/.

### Changed
- The trophy shelf leads with what you really did. Points and rank sit below.
- The quiz result links to the decision you missed.
- The Oops finder says "No match yet" and offers "Clear the search".
- The first email's next heading now fits one phone screen.
- The "free rest week" wording is gone.

### Fixed
- Browsing answers no longer earns a correction note.
- One bad correction note no longer blocks a whole backup.
- Open cards print on one page. The result card fits a zoomed phone. The Monday checklist and the trophy shelf no longer jump while loading.
- Share-card advice no longer teaches a wrong source or action.

### Not done
- No real learner has tried any of this. No paper print and no screen-reader pass was run. The next link after the first email is still about 100 px below one phone screen.

## Unreleased (Release candidate 3: signed-out practices)

### Added
- A practice shelf at /practice/ with four no-sign-in practices: a sample table, matching a point to the notes, the approver's chair and a broken total. Each earns a receipt worth 20 points, once.

### Changed
- A practice receipt saves only a calendar day. It never ticks a lab, counts as a streak day or shows on a certificate.
- Only your first pick counts, and the page says when it could not save.
- Searches like "sort email", "first email", "inbox" and "beginner" now lead to a beginner page.
- Pages fit a phone at 200% zoom, down to 320 pixels wide.
- The pilot card holds Go until the weekly count is plausible.
- The Skill Worth Calculator keeps your own result's origin, even when the task name matches an example.
- Level 200 now says where the subject tag can match.
- Issue links use one clean address.

### Not done
- No real learner has tried the practices. "help" still finds Level 200 first.

## Unreleased (Release candidate 2: first steps, honesty and skills)

### Added
- A new bonus lab: "Learn, create and use skills". You write one skill and test it on practice emails.
- Two free skill tools: the Skill Worth Calculator and the Skill Starter. Both stay in your browser.
- A "Try one email now" page with no sign-in. It takes about five minutes.
- A "Monday morning in 10 minutes" card on the home page.
- A Skill writer badge for a strong, safe skill file.
- Four practices with no sign-in for Level 100, the catch-up bonus, Level 200 and Level 300. They never tick a lab.

### Changed
- Searches like "sort email" and "quiz" now show beginner pages before Level 200 and 300.
- Pages fit a phone at 200% zoom without scrolling sideways.
- The home page now says what each level needs. It no longer says no special access is needed.
- A quiz pass alone now says "Quiz passed, exercises not finished", not Done.
- The certificate says exactly what you did, in plain words by default.
- The pilot card will not say Go until a person check and a trick-email test are ticked.
- The ROI sheet is now a practice estimate. It keeps failed attempts in the sum.

## Unreleased (Phase 9: learner tools)

### Added
- A plain "I have Chat only" button. It is on the home page, the labs list and every lab, and it folds away paths that need more.
- A "Your progress at a glance" page. It shows levels, badges, rhythm, inbox time, time back and your next best step.
- A "Try it with a colleague" page. It prints a one-page challenge from your own results, and names are never saved.
- Glossary pop-ups in lab steps. Press a dotted word to see it in plain words, with no JavaScript needed.
- A small "What is new" note for returning learners. It hides once you press "Got it".

## Unreleased (Phase 8a: practice tools)

### Added
- Prompt Coach page: a local, rule-based coach (no AI, no network). It scores a prompt on What, Which, Don't and Show me, highlights each part, runs a "make it safer" check, offers a better version with a before and after, has 12 samples, keyboard shortcuts, copy, saved prompts in the browser and a Prompt writer badge.
- Daily Briefing Builder page: five short questions build a daily briefing, a "what did I miss" prompt and a meeting follow-up prompt, with copy buttons, a printable cheat sheet and a handoff to the coach. Answers stay in the browser.
- Links from the home page, the prompt library and the sidebar. The audit now checks the reading level of both tools.

## Unreleased (Phase 7: feedback loop and finish)

### Added
- A new header with the site name, level links, search, theme, "Report a problem" and "Start here".
- A home hero with the promise, a "no special access needed" line and a text-only product strip.
- Lab cards with level, time, who it is for, floor and ceiling, what you need, credits, last checked and a Preview badge. You can filter by level and tool.
- "Was this helpful?" on every page and every step. Votes stay on your device.
- New pages: your feedback (see, save or clear votes), roadmap, changelog, and "You said, we did".
- A footer with the draft disclaimer, the privacy note and the licence still to confirm.
- A weekly maintainer routine, labels and triage flow in `docs/MAINTAINING.md`. Naming notes in `docs/BRAND.md`.

### Not done
- The name, publisher, disclaimer, response promise and licence are still to confirm.
- No product icons. They wait for release approval.

## Unreleased (Phase 1: foundations)

### Added
- Astro Starlight site with a custom bike-shop design system: dark mode, large type, reduced motion, works without JavaScript for reading.
- Home page with the ladder (levels 50, 100, 200, 300) and the floor and ceiling explanation.
- Lab content contract (typed front matter, validated at build) and lab components: details, finish line, collapsed own-account setup, exercise, prompt block with one-click copy, reveal, check your result, stuck, preview badge, credits chip, freshness chip.
- Per-step "Show me" pictures (light and dark pair, alt text, capture date, "screen may have changed" note) with click-to-zoom.
- Knowledge check per exercise and a short end-of-lab quiz with playful feedback, saved in the browser.
- Celebration on a pass, a trophy shelf, a printable certificate, a printable cheat sheet, the Oops finder, a "help note" for a friend, progress export and import.
- "Report this step" link on every step and issue forms.
- Shared pages: how to use, who is this for, safety rails, glossary, download, privacy, accessibility.
- Bright Bikes pack v1 with 10 sample emails (including a prompt-injection email), price list, job list, calendar, house style, answer key, an empty triage log and a 200-row sample log, plus a zip build.
- Content audit (hard gate): front matter, retired names, banned content, TO VERIFY report, last-verified age, readability, step counts, minute sums, prompt wrapping, screenshots, quizzes, UI labels, pack checks.
- Playwright tests, GitHub Actions CI, a weekly audit, a manual-only deploy workflow that is disabled until release approval, and Dependabot.
- Ownership, maintenance, deprecation and release-checklist documents, a release gate and a URL contract.
- One placeholder sample lab to exercise the template.

### Not done
- No real labs. No licence. Nothing published.
