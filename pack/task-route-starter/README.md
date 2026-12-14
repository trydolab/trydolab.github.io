# Task route starter: the request desk helper

> **A reference build from our test tenant. Names and data differ from the lab.**
> It is not what the Request Desk Helper pages build. It has four items at other
> prices, a tool input named `item`, not `item_code`, no catalogue knowledge, and
> BB-TEST names. Its agent instructions name Bright Bikes. The lab's test set will
> not match it. Use it to see the shape of a finished solution, not to check your
> answers. A matching starter is planned.

This folder holds the solution proved in `docs/findings/task-route-proof.md`.
It is fictional Bright Bikes practice data. It holds no connections, no values,
no addresses and no secrets.

## What is in it

| File | What it is |
|---|---|
| `RequestDeskHelper_1_0_0_2_managed.zip` | The sealed box. Import this into a test environment. |
| `RequestDeskHelper_1_0_0_2.zip` | The open box. Import this only into your own dev environment. |
| `deploymentsettings.template.json` | Empty settings for a command-line import. Fill it in outside the repository. |

Inside the solution:

- An agent, BB-TEST Request Desk Helper. It uses the standard harness.
- A read-only tool flow, Preview Request. The agent calls it.
- A log flow, Log Approved Request. A person starts it. It asks for approval above
  the limit, then writes one file.
- Two connection references: OneDrive (the log) and Approvals (the desk lead).
- Three environment variables: Spending Limit (default 500), Log Folder and
  Approver Address. The last two have no default on purpose.

The publisher is BB-TEST Request Desk Team, prefix `rqd`.

## Before you import

1. Use a non-default environment with Dataverse. A sandbox is fine.
2. Create two connections in that environment first: OneDrive for Business and
   Approvals. The import picks connections that already exist.
3. Choose your values:
   - Log Folder: a OneDrive folder that starts with `/BB-TEST`, such as
     `/BB-TEST Request Desk/test-log`.
   - Spending Limit: a number, such as 750.
   - Approver Address: your own address only.

## Import through the screen

1. In Power Apps, open `Solutions` > `Import solution`.
2. Choose the managed zip > `Next` > check the details > `Next`.
3. `Connections`: each reference needs a green check. Use `Switch account` only if
   you must change who it signs in as.
4. `Next` > `Environment Variables`: fill in all three values > `Import`.
5. Wait for "imported successfully". It took about a minute in our run.

## After you import

1. Read the values back. In the managed solution the panel is read-only. That is normal.
2. Check each flow's state. A managed import keeps the state each flow was exported in.
   It does not turn flows on.
3. Open the agent in Copilot Studio and publish it.
4. Check that the agent uses generative orchestration. Without it, the agent never
   calls the tool.
5. In the test pane, ask for 2 chairs, then 4 laptops, then 30 monitors.
   Each answer must say nothing was logged.
6. Start the log flow yourself from Power Automate with the request ID from the
   preview. Check that exactly one file appears in your test folder.

## Import from the command line

Fill in a copy of the settings template outside the repository. Then run:

```
pac solution import --path RequestDeskHelper_1_0_0_2_managed.zip --environment <your test environment> --stage-and-upgrade --settings-file <your filled-in copy>
```

## Things that went wrong in our run

- Never import an older zip over a newer one. The command line accepted it and left
  a mix of old and new.
- Before every import, look inside the zip for `environmentvariablevalues.json`.
  If it is there, a dev value is travelling and will overwrite the test value.
- After an upgrade, read every value back. One value was deleted and had to be set again.

## Remove it

Delete the managed solution in the test environment. That removes its parts.
Connections and the OneDrive files stay. Delete them yourself if you want.
