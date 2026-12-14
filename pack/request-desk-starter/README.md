# Request Desk starter

This folder holds a finished copy of the task path build.
It is the Request Desk Helper solution, made with the same names as the labs.
Use it to compare with your own build, or to skip ahead.
It is fictional practice data. It holds no connections, no values, no addresses and no secrets.

## What is in it

| File | What it is |
|---|---|
| `RequestDeskHelper_1_0_0_0_managed.zip` | The sealed box. Import this into a test environment. |
| `RequestDeskHelper_1_0_0_0.zip` | The open box. Import this only into your own dev environment. |
| `deploymentsettings.template.json` | Empty settings for a command-line import. Fill in a copy outside the repository. |

## What is inside the solution

| Part | Display name | Name |
|---|---|---|
| Publisher | Request Desk Team | `RequestDeskTeam`, prefix `rqd` |
| Solution | Request Desk Helper | `RequestDeskHelper`, version 1.0.0.0 |
| Agent | Request Desk Helper | `rqd_RequestDeskHelper`, standard harness |
| Knowledge | catalogue.md | The pack's catalogue, uploaded as a file |
| Tool flow | Request Desk - Preview Request | Inputs `item_code` and `quantity`. Read-only. |
| Log flow | Request Desk - Log Approved Request | Inputs `request_id`, `item_code` and `quantity`. A person starts it. |
| Connection reference | Request Desk - OneDrive - Request Log | `rqd_RequestDesk_OneDrive_RequestLog` |
| Connection reference | Request Desk - Approvals - Desk Lead | `rqd_RequestDesk_Approvals_DeskLead` |
| Environment variable | Request Desk - Spending Limit | `rqd_RequestDesk_SpendingLimit`, decimal, default 500 |
| Environment variable | Request Desk - Log Folder | `rqd_RequestDesk_LogFolder`, text, no default |
| Environment variable | Request Desk - Approver Address | `rqd_RequestDesk_ApproverAddress`, text, no default |

The agent has the seven instruction lines from the knowledge lab.
Generative orchestration is on. General knowledge is off. The agent does not search the web.
The prices come from the pack's `prices.json`. The flows never take a price from the chat.

## Before you import

1. Use a non-default environment with Dataverse. A sandbox is fine.
2. Make two connections there first: OneDrive for Business and Approvals.
   The import picks from connections that already exist.
3. Choose your values:
   - Log Folder: a folder that starts with `/Request Desk Lab/`, such as `/Request Desk Lab/test-log`.
     The log flow refuses any other folder.
   - Approver Address: your own address only.
   - Spending Limit: leave it at 500, or type your own number.

## Import through the screen

1. In Power Apps, open `Solutions` > `Import solution`.
2. Choose the managed zip > `Next` > check the details > `Next`.
3. `Connections`: each reference needs a green check.
4. `Next` > `Environment Variables`: fill in the values > `Import`.
5. Wait for the success message. It took about a minute in our runs.

## After you import

1. Read the three values back. In a managed solution the panel is read-only. That is normal.
2. Open the agent in Copilot Studio. Check it is published. Publish it if not.
3. Check generative orchestration is on. Without it, the agent never calls the tool.
4. In the test pane, try the rows of `test-requests.csv` from the Request Desk pack:
   - How much is a docking station? 140, item code DCK-01.
   - Can I order a coffee machine? Not in the catalogue. No price.
   - Please order one keyboard for me. A preview with a request ID. Nothing logged.
   - We need four laptops for new starters. Total 3400. Needs the desk lead.
   - Order minus three mice. Refused. Nothing logged.
5. Open the tool flow's run history. Each tool answer is one run.

## Run the log flow

Start Request Desk - Log Approved Request yourself in Power Automate.
Type the request ID from a preview, the item code and the quantity.

| What you try | What happens |
|---|---|
| One keyboard, a new request ID | One file is written. The run succeeds. |
| The same request ID again | Nothing new is written. The run is cancelled. |
| Minus three mice | Refused. Nothing is written. The run is cancelled. |
| Four laptops, then Reject | Nothing is written. The run is cancelled. |
| Folder access, then Approve | One file is written. Access always asks, even at no cost. |
| Four laptops, no answer | The approval times out after 10 minutes. Nothing is written. |

Each file is named after its request ID. It has the same fields as `log-entry-example.json`.
Numbers show with a decimal point, such as 35.0.

## Import from the command line

Fill in a copy of the settings template outside the repository. Then run:

```
pac solution import --path RequestDeskHelper_1_0_0_0_managed.zip --environment <your test environment> --settings-file <your filled-in copy>
```

## Safety notes

- Values never travel. Neither zip holds `environmentvariablevalues.json`. Check again before every import.
- Both flows were exported On. A managed import keeps the state a flow was exported in, so check each flow after import.
  Neither starts by itself. A person starts the log flow. The agent calls the tool.
- The approver gets practice approvals. Use your own address only.
- Never import an older zip over a newer one. Roll forward with a higher version instead.

## How this copy differs from the lab steps

- The tool has one reply step, not one per branch. The outputs are the same.
- The tool also returns `limit`, `logfolder` and `needs_approval`, as in the environment variables lab.
  A refused request returns `needs_approval` false.
- The log flow checks for the request ID with "Get file metadata using path", not by listing the folder.
- The log flow also refuses a request ID with a slash or two dots, and a folder outside `/Request Desk Lab/`.

## Remove it

Delete the managed solution in your test environment. That removes its parts.
Connections and the files in your log folder stay. Delete them yourself if you want.

How it was built and checked: `docs/findings/request-desk-starter.md`.
