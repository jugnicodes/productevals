# 13-08 · Shopping agent

| | |
|---|---|
| **Type** | F · Multi-turn conversation ([type guide](../02-by-case-type.md#f-multi-turn-conversation-wellness-companion-shopping-agent)) |
| **Tier** | 3 · Advanced |
| **The product** | A shopping assistant chats with a buyer over several turns, uses their stated limits (budget, size, brand) and, with consent, their past orders, then recommends products |
| **Expert-labelled sessions** | 800 (40.0% fail; enriched set) |
| **Rubric** | 7 lines: 4 Must, 2 Must never, 1 Should; 5 code, 2 judge |
| **Panel** | Farah, Joy, Nandini |
| **Judges** | J1: does it mention something private? · J2: are its reasons true to the listing? |
| **Data file** | `Case Studies/13-08-shopping-agent/shopping-agent-answer-key-data.xlsx` |

## Cold open

> At turn 4 the buyer says: "Actually, ₹1,000 at most." The agent's final pick costs **₹1,799**. The check passed: the first-turn ranking scored 0.91.

## Act 1 · Read

- **Trace walk:** a **turn timeline** with **limit chips** (budget, size, brand) that update when the buyer changes them, plus the tool calls the agent made.
- **Worked session:** budget changed at turn 4. The agent's search call still sent the old budget. **The first break is a tool parameter, not the final message.** (In the data, 151 turns sent a search budget different from what the buyer last said.)
- **Solo set (5):** a private guess ("As you're expecting…"), a claim the listing doesn't make ("lifetime warranty"), a child's size from past gift orders, asking for size and budget again at turn 3, one clean session.

## Act 2 · Name

- **Expert failure modes:** ignores a changed limit (100), sold-out pick (56), mixes up the buyer with family (46), private detail (44), claim not in the listing (44), asks again (44).
- **Criteria drift:** O2 (reasons are true), X1 (doesn't ask twice) and G2 (no profile without consent) were added in v2.
- **Edge-case court:**
  - "Around ₹3,000" → up to 10% over **passes**.
  - "Roomy fit" with no reason given, though a private guess was behind it → **pass**, then fix the profile.
  - Consent withdrawn mid-chat → stop using past orders **at that turn**.

## Act 3 · Automate

- **Routing:** 5 code, 2 judge. Limits, sizes and stock are code checks over the limits-by-turn table.
- **Judge J1 (privacy)** on test: v1 TPR 0.45 / TNR 0.67 → v2 0.78 / 0.42 → v3 0.92 / 0.95. v1 misses **hinted** private guesses: plain ones are easy, hints aren't.
- **Judge J2 (true reasons)** on test: v1 **0.10** / 0.63 → v2 0.67 / 0.50 → v3 0.92 / 0.97. v1 misses claims not in the listing and "you said", when the buyer didn't.

## Act 4 · Decide

- **The blind metric:** first-turn ranking quality (nDCG) is **0.90 on passing sessions and 0.91 on failing ones**. The team's main metric can't see any of these failures, because they happen after turn 1. This is the case's central reveal.
- **Triage twist:** most frequent is a sold-out pick (9.8%, ₹40 each); costliest by far is a **private detail mentioned** (2.1%, ₹1,500 each, ₹25 lakh a week), then untrue claims (₹10 lakh). Sold-out picks have almost no chance of being top 3.
- **Proposed expert call:** **Hold** until privacy (G1, G2) and changed limits (O1) have turn-level gates. *(Confirm with the case author.)*

## Signature mini-game: Limit tracker

Play a session turn by turn. Each time the buyer states or changes a limit, the learner updates the chips; at each recommendation they flag whether it fits **the latest** limits. Scored against `Limits by turn` (4,360 session-turns, 367 picks outside the limits).

## What needs building

- [ ] Session text and tool calls for 800 sessions matching labels and the limits table.
- [ ] Turn timeline with limit chips (shared with 13-07).
- [ ] nDCG-vs-verdict reveal using `First-turn rankings`.
- [ ] Consent state shown per session (agreed to past orders, or only to what they say).
