# Deprecation policy

Retire a lab. Never delete it. Shared links must keep working.

1. Set `status: retired` in the lab front matter.
2. Set `successor` to the slug of the replacement, if there is one.
3. The page then shows a banner and a link to the newer lab.
4. Keep the URL. `published-urls.txt` lists every URL that has shipped.
5. If a page must move, add it to `redirects.json` as `"/old/": "/new/"`.
6. Add a line to `CHANGELOG.md`.

CI runs `npm run urls`. It fails if any listed URL stops working.

## When a product feature goes away

- Mark the lab `status: preview` or `status: retired` the same week.
- Keep a short "what changed" note in the lab so people understand why.
- If a lab needs the feature to do its job, freeze the old edition in a tag, for example `2026.12`.
