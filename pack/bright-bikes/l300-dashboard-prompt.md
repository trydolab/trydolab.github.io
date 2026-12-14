# Level 300 dashboard prompt

Copy the prompt below into the Copilot Studio app chat. Keep it as one block.

The prompt asks the app to read the CSV in your browser and save nothing. That is a request, not a promise. The app may do it another way. Our tenant test did not run the upload. Use practice data only.

```text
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
```

## If the numbers look wrong

Type a short follow-up. For example:

```text
Tile 5 looks wrong. Use only rows where checked is Y, draft_status is not Rejected and both minute fields have numbers. Show the rows you used in a table under the tile.
```

Then check again against `l300-answer-key.md`.

## Words used here

- **CSV**: a plain table saved as text. Commas split the columns.
- **Override**: a person said no to the helper's draft. In the log that is `Rejected`.
- **Checked**: a person looked at the result. In the log that is `Y`. It does not prove the result was right.
