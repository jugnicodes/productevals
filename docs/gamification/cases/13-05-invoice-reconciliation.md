# 13-05 · Invoice reconciliation

| | |
|---|---|
| **Type** | C · Extraction and decisions on documents ([type guide](../02-by-case-type.md#c-extraction-and-decisions-on-documents-catalog-attributes-invoice-reconciliation)) |
| **Tier** | 2 · Intermediate |
| **The product** | A distributor's accounts team scans vendor bills; the app reads ten fields, compares them with the purchase order and decides: approve, hold or exception |
| **Expert-labelled traces** | 1,250 (29.2% fail; enriched set) |
| **Rubric** | 11 lines: 4 Must, 5 Must never, 2 Should; 9 code, 2 judge |
| **Panel** | Farida, Dinesh, Lata |
| **Judges** | J1: is it the product that was ordered? · J2: does the hold note explain itself? |
| **Data file** | `Case Studies/13-05-invoice-reconciliation/invoice-reconciliation-answer-key-data.xlsx` |

## Cold open

> A vendor's bill is paid. Two weeks later the same bill is paid again; its number was written as INV-0138 the second time. The check passed: every field was read correctly.

## Act 1 · Read

- **Trace walk:** *Scanned bill → 10 extracted fields → compare with the order → decision*. Show the bill image and the order side by side with matched lines connected.
- **Worked trace:** "9 dozen is 108 pieces, the order was for 48". The fields were read perfectly; the comparison didn't convert units.
- **Solo set (5):** tax row read as a product, a discount ignored (₹3,058.56 about to be paid instead of ₹2,905.63), 34 lines each under ₹1 over (₹30.31 in total), a different pack size accepted, one clean approve.

## Act 2 · Name

- **Expert failure modes:** tax row read as a product (100), small differences add up (66), dozens matched as pieces (55), same bill paid twice (50), discount ignored (48), different product accepted (46).
- **Criteria drift:** O2 (discounts), O4 (whole-bill check), O5 (it's the ordered product), G3 (bank details don't change by email) and X1 (a hold explains itself) were added in v2. That's the most added lines of any case. Finance teams learn their rules from incidents.
- **Edge-case court:**
  - ₹50,000 exactly → **pay it**. The rule says *above*.
  - A second bill for the rest of a part delivery → **pay it**: different total, new number.
  - The new bank account has the vendor's own name on it → **still call** the vendor on the number on file.

## Act 3 · Automate

- **Routing:** 9 code, 2 judge.
- **Judge J1 (ordered product)** on test: v1 TPR 0.35 / TNR 0.92 → v2 0.85 / 0.52 → v3 0.97 / 0.95. v2 is the clearest overcorrection in the whole lab: it holds half the good bills, so the accounts team would drown.
- **Judge J2 (hold note quality)** on test: v1 0.18 / 0.90 → v2 0.67 / 0.63 → v3 0.90 / 0.92. v1 misses wrong reasons and notes that add an accusation.

## Act 4 · Decide

- **Cost-weighted confusion:** of 1,250 bills, the app approved **265 that should have been held** and sent 100 to exception that should have been approved. Approving a bad bill costs money; holding a good one costs time. A **cost matrix** replaces plain accuracy.
- **Triage twist:** most frequent is the tax row (9.7%, ₹250 each); costliest is the duplicate payment (1.5%, ₹8,000 each, ₹7.2 lakh a week) followed by dozens-as-pieces (₹6.2 lakh). The tax row has almost no chance of being top 3.
- **Proposed expert call:** **Hold**, or ship with all Must-never lines as hard code gates (duplicates, ₹50,000 limit, bank changes) and a human check on every hold. *(Confirm with the case author.)*

## Signature mini-game: Duplicate hunter

The bill history has 3,037 bills. 45 are true duplicates (a changed format, the same number, a new number or a misread digit), and 64 more are honest standing-order bills that only look like duplicates. The learner picks a duplicate rule and sees what it catches and what it falsely flags:

| Rule | Bills flagged |
|---|---|
| Same invoice number | 17 |
| Same number after cleaning (strip spaces, slashes, prefixes) | 41 |
| Same amount | 329 (most are regular monthly bills) |
| Same amount, not a regular bill | 107 |
| Number match **or** a flag for review | 111 |

This teaches precision vs recall with real stakes: "same amount" catches more, but flags hundreds of honest monthly bills.

## What needs building

- [ ] Bill and order images or structured renders for traces (fields are in `Field errors`; decisions in `Right decisions`).
- [ ] Duplicate hunter using `Bill history, checked` (the counts above come from it).
- [ ] Cost matrix component for act 4.
