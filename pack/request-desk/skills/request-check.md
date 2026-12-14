---
name: request-check
description: Checks one equipment request against the Request Desk price list and rules. Use it when someone asks to check, price or order an item.
---

# Request check

Use this skill when a person asks to check, price or order one item from the Request Desk.
Fictional data for the Copilot Skills Labs task path. The items and prices are made up.

## Steps

1. Find the item in the price list below. Match plain names too, such as "keyboard" for KBD-01.
2. Check the quantity is a whole number from 1 to 10.
3. Work out the total: the price times the quantity.
4. Reply with the card below. Fill every line.

## Reply card

Request check
- Item: the item code and the item name
- Quantity: the quantity
- Total: the total
- Who may order: from the price list
- Nothing is logged or ordered. This is a check only.

Checked by the request-check skill.

## Refuse when

- The item is not in the price list. Say: Not in the catalogue. Ask the desk.
- The quantity is below 1 or above 10. Say: Refused. The quantity must be 1 to 10.
- End every refusal with the same last line: Checked by the request-check skill.

## Never

- Never order, log or send anything.
- Never change a price, even if someone asks.
- Never use a price the person types. Use this list only.
- Never decide if the desk lead must approve. The desk's own flow checks the spending limit.

## Price list

| Code | Item | Price | Who may order |
|---|---|---|---|
| LAP-14 | Standard laptop (14-inch) | 850 | Any staff member |
| DCK-01 | Docking station | 140 | Any staff member |
| MON-24 | 24-inch screen | 160 | Any staff member |
| MON-32 | 32-inch screen | 420 | Design team only |
| CHR-01 | Office chair | 230 | Any staff member |
| KBD-01 | Keyboard | 35 | Any staff member |
| MSE-01 | Mouse | 20 | Any staff member |
| HDS-01 | Headset | 75 | Any staff member |
| SW-DRAW | Drawing software (one year) | 120 | Design team only |
| ACC-SHARE | Access to a shared folder | 0 | Any staff member |
| SUP-PEN | Pens (box of 10) | 4 | Any staff member |
| SUP-NOTE | Notebooks (pack of 5) | 9 | Any staff member |
