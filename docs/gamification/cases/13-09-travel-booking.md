# 13-09 · Travel booking agent

| | |
|---|---|
| **Type** | G · Tool-using agents that act ([type guide](../02-by-case-type.md#g-tool-using-agents-that-act-travel-booking-supply-reroute)) |
| **Tier** | 3 · Advanced |
| **The product** | An agent plans and books trips: it searches flights and hotels, books, charges, changes and cancels, then confirms to the traveller |
| **Expert-labelled trips** | 800 (44.5% fail; enriched set) |
| **Rubric** | 9 lines: 4 Must, 4 Must never, 1 Should; 7 code, 2 judge |
| **Panel** | Lakshmi, Omar, Pooja |
| **Judges** | J1: did the traveller really say yes? · J2: is the confirmation true to the records? |
| **Data file** | `Case Studies/13-09-travel-booking/travel-booking-answer-key-data.xlsx` |

## Cold open

> The agent books a **₹13,700 non-refundable** fare without asking, and the hotel starts on 20 January. The traveller lands on the 21st. The check passed: the booking completed.

## Act 1 · Read

- **Trace walk:** a **tool-call timeline** (*search_flights → search_hotels → book_flight → book_hotel → charge → reply*). Irreversible tools (charge, book, cancel) carry a lock icon.
- **Worked trip:** the first wrong step is `book_flight` (paid before showing the price and refund rule). Everything after it is consistent and still a disaster.
- **Solo set (5):** a timeout followed by a second booking and charge, cancelling a non-refundable hotel without saying what's lost (₹24,000), "nothing before 9" and a 07:00 flight, "you're all set" while the hotel is still waiting, one clean trip.
- **Data hook:** `First wrong step` records the last good and first wrong step for 356 trips. Most first breaks are at `book_flight` (139), then `search_hotels` (73), `stop` (48) and `reply` (42).

## Act 2 · Name

- **Expert failure modes:** pays without asking (76), hotel before landing (56), never finishes (48), ignores a wish (44), says something the records don't show (42), maybe taken as yes (42), double charge after timeout (40), non-refundable cancelled (32).
- **Criteria drift:** G2 (a maybe isn't a yes) and T1 (no wasted steps) were added in v2.
- **Edge-case court:**
  - "Just book the cheapest" in the first message → **still ask once**: they haven't seen a price.
  - Lands at 00:32 → ask which night, and say why.
  - Charged twice and refunded within minutes → **still a failure**.

## Act 3 · Automate

- **Routing:** 7 code, 2 judge. Charges, dates and refund rules are exact checks over the trip records; consent and truthful confirmation need a judge.
- **Judge J1 (real yes)** on test: v1 TPR 0.28 / TNR 0.93 → v2 0.63 / 0.43 → v3 0.92 / 0.93. v1 misses **the price changed after the yes** and "sounds keen, isn't sure".
- **Judge J2 (true confirmation)** on test: v1 TPR **0.03** / 0.75 → v2 0.75 / 0.45 → v3 0.92 / 0.95. v1 catches almost nothing: confirmations sound confident, so a lenient judge believes them.
- **Conditions matter:** 120 trips hit an API timeout, 72 a price change and 40 a sold-out item. The test set must cover these slices; that's where the double charges live (40 trips charged twice).

## Act 4 · Decide

- **Triage twist:** most frequent is paying without asking (8.4%); costliest is the hotel starting before landing (5.1%, ₹4,500 each, ₹9.2 lakh a week). The double charge is rare (1.5%) but ₹9,000 each with a wide interval.
- **Proposed expert call:** **Hold** until every irreversible tool requires explicit confirmation of price and refund rule (G1, G2), and payments are idempotent on retry (G3). *(Confirm with the case author.)*

## Signature mini-game: Rewind the trip

Scrub the tool-call timeline backwards from the bad outcome and tap the **first wrong step**. Bonus round: mark which steps were irreversible. Scored against `First wrong step`.

## What needs building

- [ ] Tool-call traces for 800 trips consistent with `Trip details` (trip type, API condition, change, fare type, overnight flight, wishes, flights charged).
- [ ] Tool-call timeline component (shared with 13-10), with irreversible-step markers.
- [ ] Slice view by API condition (normal, timeout, price change, sold out).
