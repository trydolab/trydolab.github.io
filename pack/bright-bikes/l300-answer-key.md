# Level 300 answer key

These are the right numbers for `triage-log-sample-200.csv`. Read them after you build your dashboard.

The rows are invented practice data. The minutes are made up. Never quote them as real savings.

## The five tiles

| Tile | Right answer | How it is worked out |
|---|---|---|
| Rows | 200 | Every row in the file. |
| Override rate | 8.5% | 17 rows say `Rejected`. 17 ÷ 200. |
| Needs a person | 5.0% | 8 `Escalate` + 2 `Safety` = 10. 10 ÷ 200. |
| Checked rate | 83.5% | 167 rows say `Y`. 167 ÷ 200. |
| Checked minutes saved | 690 | 150 rows are checked and not rejected. Old way 1,131 minus new way 441. |

## Rows by category

| Category | Rows |
|---|---|
| Status | 41 |
| Quote | 39 |
| Other | 29 |
| Admin | 23 |
| Finance check | 18 |
| Calendar | 16 |
| Supplier delay | 13 |
| Needs clarification | 11 |
| Escalate | 8 |
| Safety | 2 |

## Old way and new way

| | All 200 rows | Checked 150 rows |
|---|---|---|
| Minutes the old way | 1,534 | 1,131 |
| Minutes the new way | 635 | 441 |
| Minutes saved | 899 | 690 |

## Fast but wrong does not count

The easy number is 899 minutes saved. It is too big.

- 33 rows were never checked by a person. Nobody knows if they were right.
- 17 rows were checked and then rejected. They were wrong.

Take those 50 rows out of the tile. That gives 690 checked minutes. Rejected rows still cost time. See Keep the losses.

## Other counts you may see

| What | Count |
|---|---|
| Rows with no draft (`None`) | 39 |
| Drafts waiting (`Draft`) | 44 |
| `Approved` | 54 |
| `SentToSelf` | 46 |
| `Rejected` | 17 |
| Weeks in the log | 4. 50 rows each week. |
| First row | 9 November 2026 |
| Last row | 4 December 2026 |

## What the tiles do not tell you

The tiles count activity. They do not prove the replies were good.

- Checked means a person looked. It does not mean the reply was right.
- The 150 rows include 19 `Draft` rows and 31 `None` rows. Nobody approved a reply for those. For a `None` row, no reply may be fine.
- A `Rejected` row is not always bad. Sometimes a person should say no.
- Tile 5 leaves out the 17 rejected rows. Their helper time was lost.

## Keep the losses

The 17 rejected rows used 48 minutes of helper time. Then a person did them by hand anyway.

- Checked minutes saved: 690.
- Minus helper time lost on rejected rows: 48.
- Time back with the losses kept: 642 minutes, over 4 weeks.
- That is about 160 minutes a week. About 2 h 40 min.

The 33 unchecked rows are left out. Nobody knows if they helped or hurt.

## Practice capacity estimate

This is a limited capacity estimate. It is not a full ROI. ROI means "return on investment". A full ROI also counts what you paid.

With the practice rows only:

- Time back with the losses kept: about 160 minutes a week.
- It leaves out licences, Copilot credits, set-up, training and support.
- The minutes are made up. Never quote them as real savings.
- Time back is not money saved. It only helps if the time goes to other work.

Do not multiply it by a year. Four weeks of made-up rows cannot tell you that.

This is a practice sum. Use your own stopwatch for a real one. See `l300-stopwatch-sheet.md`.