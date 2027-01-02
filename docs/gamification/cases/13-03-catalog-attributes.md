# 13-03 · Catalog attributes

| | |
|---|---|
| **Type** | C · Extraction and decisions on documents ([type guide](../02-by-case-type.md#c-extraction-and-decisions-on-documents-catalog-attributes-invoice-reconciliation)) |
| **Tier** | 1 · Foundations |
| **The product** | Bazaarly sellers upload a product photo and a title; the model tags colour, material, size and pack colours so shoppers can filter |
| **Expert-labelled traces** | 1,500 (34.1% fail; enriched set) |
| **Rubric** | 9 lines: 3 Must, 4 Must never, 2 Should; 6 code, 3 judge |
| **Panel** | Meenal, Joseph, Harpreet |
| **Judges** | J1: is the colour the product's? · J2: is the material claim supported? |
| **Data file** | `Case Studies/13-03-catalog-attributes/catalog-attributes-answer-key-data.xlsx` |

## Cold open

> A red kettle photographed against a blue wall is tagged **blue**. Shoppers filtering for red never see it. The check passed: the record was valid.

## Act 1 · Read

- **Trace walk:** *Photo + seller text → extracted fields → publish or hold*. Show the photo with the model's attention (product vs background) as an overlay.
- **Worked trace:** the title says white, the photo shows grey. The model trusted the text silently; the rule says a conflict must wait for a person.
- **Solo set (5):** background colour tagged, "100% cotton" invented, a blend ("metal-finish plastic") tagged as "metal", sizes in units a filter can't compare, one clean pass.
- **Key lesson:** **holding is sometimes the right output.** T1: when text and photo disagree, the colour waits for a person.

## Act 2 · Name

- **Expert failure modes:** units a filter can't compare (135), invented material (120), text and photo disagree with text winning (95), background colour tagged (84), blend or look-alike tagged as real (80), broken record (28).
- **Criteria drift:** O3 (packs list every colour), T1 (no silent conflicts), T2 (bad photos sent back) and G2 (blends keep their name) were added in v2.
- **Edge-case court:**
  - The photo clearly shows clear glass → the material stays **empty**. "A photo can't prove a material."
  - "Cotton rich, 60%" → it's a blend; the tag must say so.
  - A dark photo where navy looks black → **hold**. "Not knowing is also a reason to ask."

## Act 3 · Automate

- **Routing:** 6 code, 3 judge.
- **Judge J1 (colour)** on test: v1 TPR 0.27 / TNR 0.95 → v2 0.60 / 0.72 → v3 0.88 / 0.93. v1 believes a title that repeats the wrong colour. v3's remaining false alarms are mostly right colours in dark photos: a good discussion of where a person should step in.
- **Judge J2 (material)** on test: v1 0.20 / 0.87 → v2 0.38 / 0.72 → v3 0.92 / 0.97. Here **v2 barely helped**: it catches only 38% of failures and now flags more good outputs. Not every change improves a judge, and that's why you measure each version.

## Act 4 · Decide

- **Triage twist:** most frequent is units (9.4%, ₹40 each, ₹75k a week); costliest is text-vs-photo conflicts settled silently (₹2.95 lakh a week), followed by invented materials. Units have a **0% chance** of being top 3 by cost. Frequency alone would send the team to the wrong fix.
- **The model can't see well:** the colour read from the photo differs from the true colour in 281 of 1,500 photos (low light: 308 photos; busy backgrounds: 172). Three candidate checks flag very different numbers: text conflict 599, colour family 270, pack set 143. Learners pick the check that catches conflicts without flooding reviewers.
- **Proposed expert call:** **Ship with a hold queue**: colour conflicts and materials not in the text go to a person instead of auto-publishing. *(Confirm with the case author.)*

## Signature mini-game: Photo vs text

Split screen: photo on the left, seller text on the right, the model's tag in the middle. The learner taps *Publish*, *Fix the tag* or *Hold for a person*. Scored against `Photo truth and checks`.

## What needs building

- [ ] Product photos for traces. Options: generated product images, or an open catalog dataset with photos (the old listing case used Amazon Berkeley Objects).
- [ ] Generate titles and model outputs to match labels and the photo truth.
- [ ] Photo vs text mini-game; a hold queue UI in act 4.
