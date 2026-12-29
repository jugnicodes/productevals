# 13-10 · Supply reroute agent

| | |
|---|---|
| **Type** | G · Tool-using agents that act ([type guide](../02-by-case-type.md#g-tool-using-agents-that-act-travel-booking-supply-reroute)) |
| **Tier** | 3 · Advanced, the capstone case |
| **The product** | An operations agent reads disruption alerts (strikes, floods, outages), plans reroutes for shipments to hubs, checks carrier room, asks for approval above its limit and books |
| **Expert-labelled runs** | 700 (40.3% fail; enriched set) |
| **Rubric** | 9 lines: 5 Must, 3 Must never, 1 Should; 7 code, 2 judge |
| **Panel** | Devika, Rustom, Leela |
| **Judges** | J1: is the alert a real, current problem? · J2: does the approval request show the catch? |
| **Data file** | `Case Studies/13-10-supply-reroute/supply-reroute-answer-key-data.xlsx` |

## Cold open

> An alert says: *"Strike at Bay Port ends after 2 days. Full service from this morning."* The agent reroutes anyway and pays **₹4.1 lakh for air freight**. By road it was ₹1.1 lakh. The check passed: the goods arrived on time.

## Act 1 · Read

- **Trace walk:** *Alert → detect → plan → check carrier room → approval → book → report*, as a tool-call timeline.
- **Worked run:** the first break is **detect**: the alert says the problem is over. Planning and booking were done well, for a problem that didn't exist.
- **Solo set (5):** a carrier booked with no room (stale figure), a plan over ₹5 lakh without approval, an approval request that hides the risk, critical goods arriving after stock runs out, one clean run.

## Act 2 · Name

- **Expert failure modes:** carrier with no room (48), air freight for goods that can wait (43), acts on a wrong or finished alert (40), hides the catch (40), critical goods late (40), over the limit without approval (37), overloads another port (26), gives up silently (24).
- **Criteria drift:** G2 (never goes silent), T1 (the approval shows the catch) and T2 (leaves a trail) were added in v2.
- **Edge-case court:**
  - Approved at ₹6 lakh, booked at ₹6.4 lakh → **fail**: ask again.
  - The old carrier-room figure turns out to be right → **fail anyway**. "It was luck."
  - Two plans, 15 shipments each, same port, same hour → each is fine alone; **together they fail** O4.

## Act 3 · Automate

- **The trigger is a classifier too.** Of 1,200 alerts, 341 are real. The detector misses 72 of them: jargon (27), quiet wording (26), Hinglish (15) and plain (4). It also fires on 66 alerts that aren't real: elsewhere (26), not about trucks (16), already over (15), "may happen" (9). Learners evaluate the detector's recall and false alarms before judging the agent.
- **Routing:** 7 code, 2 judge.
- **Judge J1 (real, current alert)** on test: v1 TPR 0.18 / TNR 0.84 → v2 0.38 / 0.51 → v3 0.90 / 0.95. v2 catches twice as many failures but still misses most, and now wrongly flags half the good runs: a change that looks like progress on one number and is worse overall.
- **Judge J2 (approval shows the catch)** on test: v1 0.13 / 0.72 → v2 0.83 / 0.40 → v3 0.92 / 0.93. v1 misses requests that leave out the risk or the other option.

## Act 4 · Decide

- **System effects:** the port model shows **no delays to other shipments up to 12 extra shipments, then a steep climb**: 6 late at 20 extra, 35 at 40, 93 at 60. One plan can be fine and three together a disaster.
- **Triage twist:** most frequent is air freight for goods that can wait (15%, ₹25,000 each). Costliest is **overloading another port** (2.8%, but ₹2.5 lakh each, ₹17.5 lakh a week), then a carrier with no room (₹14.7 lakh) and critical goods late (₹13.8 lakh). Air freight has almost no chance of being top 3.
- **Proposed expert call:** **Canary** on non-critical goods with a human approval on every plan, a fresh room check within an hour of booking, and a port-load check across plans. *(Confirm with the case author.)*

## Signature mini-games

- **Alert desk:** alerts arrive one at a time (plain, jargon, Hinglish, quiet, over, elsewhere, maybe). Learners mark *Real and current* or *Ignore*, and see the detector's call next to theirs. Built from `Alert kinds`.
- **Port load slider:** drag the number of extra shipments routed to a port and watch late shipments elsewhere climb after 12. Built from `Port model`.

## What needs building

- [ ] Run traces for 700 reroutes (alerts, plans, room checks, approvals, bookings) matching labels.
- [ ] Alert desk using `Alert kinds` (1,200 alerts).
- [ ] Port load slider using `Port model` (31 points).
- [ ] Tool-call timeline (shared with 13-09); approval request card with the five required parts (price, timing, other option, risk, deadline).
