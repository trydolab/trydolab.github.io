# DoLab

**Learn Copilot by doing.**

Try a simulation in your browser without signing in. Sort the **Bright Bikes** inbox or check a theatre booking. The stories and data are made up.

Hands-on labs show what you need to work in each product.

Open the site: <https://trydolab.github.io/>

## What the labs cover

- **Microsoft 365 Copilot.** Ask, sum up and draft with Copilot Chat.
- **Copilot Cowork.** Set rules, add skills and check requests before approving them.
- **Agent Builder.** Build a small agent that answers from your files and the web.
- **Copilot Studio.** Build agents with tools, approvals, solutions and safe sharing.

Many pages need no sign-in. The practice inboxes and tools run in your browser. Your progress stays on your device.

## The levels

| Level | Name | Who | Time | You make |
|---|---|---|---|---|
| 50 | See it | Leaders | About 40 min | A one-page pilot decision card |
| 100 | Ask and Delegate | New users | About 75 min | A prompt card and first log rows |
| 200 | Build a Helper | Makers | About 2 h | A working helper, a test set and a log |
| 300 | Measure and Scale | Tech-curious people, developers | Half a day | A dashboard and a limited time-back estimate |

Each level has a floor path, the least that level needs, and an optional ceiling path that needs more access. No level needs a shared mailbox or a special tenant.

## Run it locally

You need Node.js 22 or newer.

```sh
npm ci
npm run dev      # then open http://localhost:4321/
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the site with live reload. |
| `npm run build` | Build the pack zip, then the static site into `dist/`. |
| `npm run preview` | Serve the built site. |
| `npm run audit` | Content audit: plain words, fictional data, real labels. |
| `npm run test:unit` | Unit tests for the audit and the tools. |
| `npm test` | Browser tests. Run `npx playwright install chromium` once first. |

`.github/workflows/pages.yml` builds and publishes the site on every push to `main`.

## Contributing

Small fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md). To report a broken step, use **Report this step** on the page, or open an issue in [trydolab/trydolab.github.io](https://github.com/trydolab/trydolab.github.io/issues).

## Licence

No licence has been chosen yet, so all rights are reserved. Please do not copy or reuse the labs yet.

## Not an official Microsoft product

Not an official Microsoft product. Microsoft, Microsoft 365, Copilot, Copilot Studio and Power Platform are trademarks of the Microsoft group of companies. Screenshots are from a demo tenant with fictional data. All people, companies and emails in these labs are made up.
