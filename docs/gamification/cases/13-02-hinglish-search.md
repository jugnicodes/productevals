# 13-02 · Hinglish search

| | |
|---|---|
| **Type** | B · Query understanding and ranking ([type guide](../02-by-case-type.md#b-query-understanding-and-ranking-hinglish-search)) |
| **Tier** | 1 · Foundations. This is the case the canvas's *Query understanding* flow already prototypes. |
| **The product** | Shoppers search a store in English, Hinglish, Hindi, Tamil-English or Bengali-English; the system rewrites the query, extracts fields (type, colour, gender, price), retrieves and ranks |
| **Expert-labelled traces** | 2,000 (25.6% fail; enriched set) |
| **Rubric** | 10 lines: 6 Must, 3 Must never, 1 Should; 8 code, 2 judge |
| **Panel** | Asha, Imran, Revathi |
| **Judges** | J1: does the rewrite keep every attribute? · J2: is each result really what was asked for? |
| **Data file** | `Case Studies/13-02-hinglish-search/hinglish-search-answer-key-data.xlsx` |

## Cold open

Use the canvas's existing hook structure (the shopper's query, the wrong results, the PASS, launch in 3 days) with a case trace, e.g. a Hinglish query that was **read as Hindi, turned into Devanagari and returned zero results**, because the English index can't match it. The check passed: the category was right.

## Act 1 · Read

- **Trace walk:** *Understand → Retrieve → Rank*, exactly as in the canvas (keep its animations: scan beam, red wire, "don't blame" on later steps).
- **Worked trace:** a colour word lost in Understand ("vellai", Tamil for white, dropped), so Retrieve and Rank faithfully serve every colour.
- **Solo set (5):** a lost price word ("sasta"), a translated brand name, a product type swapped ("tiffin" → another product), mixed language read as Hindi with zero results, and one clean pass.

## Act 2 · Name

- **Expert failure modes:** wrong category (139), colour or gender lost (133), mixed language read as Hindi (137), product type changes (96), price word ignored (59), brand translated (50).
- **Criteria drift:** O3 (price words), T1 (mixed language called mixed) and G1 (brand names stay names) were added in v2.
- **Edge-case court:**
  - "tiffin" becomes "lunch box" → **pass** (the shopper wouldn't change a filter).
  - Right category, wrong product → passes O4 but **fails** O1. "This is why O4 alone misleads."
  - "kurti" becomes "women's kurti" → **fails** T2 (nothing added), even though most kurtis are for women.
- **Dashboard autopsy:** the team's dashboard shows category accuracy (O4), which looks fine while products, colours and languages fail underneath.

## Act 3 · Automate

- **Routing:** 8 code, 2 judge (product type and "nothing added" need meaning).
- **Judge J1 (attributes kept)** on test: v1 TPR 0.27 / TNR 0.95 → v2 0.57 / 0.82 → v3 0.82 / 0.98. v1 misses Tamil-English and Bengali-English losses most: the judge itself has a language gap.
- **Judge J2 (result relevance)** on test: v1 0.40 / 0.93 → v2 0.83 / 0.63 → v3 0.93 / 0.97. v1 passes near neighbours and "goes with it, but isn't it" (a phone cover for a phone).

## Act 4 · Decide

- **Triage twist:** most frequent is a lost colour or gender word (5.6%), but **mixed language read as Hindi** (5.5%, ₹20 each, ₹11 lakh a week) costs most, because zero results means zero sales. "Product type changes" (0.31) and "brand translated" (0.59) are coin-flips.
- **Slice parity reveal:** the same intent passes **97% in English** but only **69% in Hinglish**, 72% in Tamil-English, 69% in Bengali-English and 84% in Hindi (Devanagari).
- **Metric reveal:** the judged lists average nDCG 0.82; against true relevance it's 0.59, and 24 of 200 queries return nothing.
- **Trap fix:** "Upgrade to a bigger model". The real fixes are a language detector that allows "mixed" (T1) and attribute-preservation tests per language.
- **Proposed expert call:** **Canary in English only, hold the other languages** until parity is within a few points. *(Confirm with the case author.)*

## Signature mini-game: Query surgeon

The learner sees a mixed-language query word by word and taps what the system lost (colour, gender, price, brand, type). Fast, visual and multilingual. It reuses J1's kinds.

## What needs building

- [ ] Port the canvas *Query understanding* flow into the app as the template for every case's act 1.
- [ ] Generate trace text (query, rewrite, fields, results) for 2,000 traces matching labels.
- [ ] Slice parity chart from `Same intent, scored` (200 intents × 5 languages).
- [ ] nDCG comparison from `Judged results` (200 traces).
- [ ] Query surgeon mini-game.
