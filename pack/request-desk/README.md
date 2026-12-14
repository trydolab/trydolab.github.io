# Request Desk pack

Fictional data for the Copilot Skills Labs task path. Version 1.

The Request Desk is a made-up operations desk for a 60-person office team. Every person,
item and price here is invented. All email addresses use `example.com` or `.invalid`.

You use this pack on the task path in Copilot Studio: the setup mission, then the agent, its
knowledge, its tool, the person-started log flow and its approval. Keep the files in a private
folder of your own. Do not share them with anyone.

## What is in the pack

| File | What it contains |
|---|---|
| `build-card.md` | The card you fill in during the setup mission: where you build, what you may use, who pays. |
| `catalogue.md` | The catalogue the agent reads as knowledge: items, prices and who may order what. |
| `catalogue.csv` | The same catalogue as one table, for checking. |
| `prices.json` | The same prices as item codes and numbers. You paste it into the flows, so they never trust a price from the chat. |
| `log-entry-example.json` | What one logged request looks like. The log flow writes one file like this per request, named after the request ID. Numbers show a decimal point, such as 35.0. |
| `share-plan.md` | A plan for who builds, who uses, whose connection runs and who signs in. You send no invitation. |
| `test-requests.csv` | Ten test requests with the result a good helper gives. Read it after you build. |
| `skills/request-check.md` | One skill file for the optional skill step. A name and a description at the top, then the steps, a reply card and the price list. |

## Rules for the practice data

- The spending limit is not in the catalogue. It lives in a setting you make later.
- Every approval goes to your own address. Never to a team or another person.
- Nothing in this pack sends mail. Nothing is shared.
- When you finish, delete your log folder. The clean-up list on each lab says how.
