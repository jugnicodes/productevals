# Act 1, Round 0: Follow the search

| | |
|---|---|
| **Case** | 13-0201, Search US (shown to learners as "Ask Ecomz") |
| **Where it goes** | Act 1, after step 11 `worked` and before step 12 `r1`. Act 1 becomes 18 steps. |
| **Step id** | `r0`, mode `quiz` |
| **Length** | 10 searches, about 25 minutes, 25 points |
| **Playable version** | https://claude.ai/artifact/JgK67qNvS4rp9TZV9hffa5#r0 |

This file has answers in it. Keep it away from learners.

## 1. Why this round exists

Round 1 starts at the model's output. A shopper never sees that. Round 0 starts at the results page and works back, so the learner knows why the understanding layer matters before spending 30 searches on it.

**The one rule:** go from layer 1 down and stop at the first layer that broke.

## 2. The flow

| Screen | Title | What the learner does | Button |
|---|---|---|---|
| Intro | Follow the search | Meets the three layers and watches one solved search | Start search 1 |
| 1 | Which results don't belong? | Taps every poor item. The page says how many there are. | Check my answer, then Look inside the search engine |
| 2 | Which layer broke first? | Reads all three layers and picks one | Find what it misread, or Go to search 2 |
| 3 | What broke first? | Only when understanding broke. Same question as Round 1, four options. | Go to search 2 |
| End | You traced 9 of 10 searches to the right layer | Sees points, a table of all ten, and what each layer looks like from outside | Start Round 1 |

After screen 1 every poor item shows why it's poor. That tells the learner what is wrong but not which layer did it, so a miss on screen 1 doesn't spoil screen 2.

A learner can go back to a screen they finished but can't change a checked answer.

## 3. The ten searches

| # | Search | Poor items | Layer that broke | What broke | Screen 3? |
|---|---|---|---|---|---|
| 1 | `leather sofa, anything but brown` | 6 of 12 | LLM understanding | "No" turned into "yes" | Yes |
| 2 | `bedroom nightstand with a drawer` | 5 of 12 | Retrieval | Matched the words, not the product | No |
| 3 | `cheap small desk for a dorm room` | 4 of 12 | Ranking | Ads beat relevance | No |
| 4 | `waterproof cover for outdoor couch` | 6 of 12 | LLM understanding | Wrong product | Yes |
| 5 | `br30 dimmable light bulbs` | 4 of 11 | Retrieval | Close in meaning, wrong code | No |
| 6 | `happy belly trail mix` | 5 of 12 | LLM understanding | Brand mix-up | Yes |
| 7 | `women's sneakers with great reviews` | 4 of 12 | Ranking | Average stars, with no count | No |
| 8 | `floor lamp under 60 inches tall` | 5 of 12 | LLM understanding | Number misread | Yes |
| 9 | `decaf coffee` | 4 of 12 | Retrieval | The catalog has a gap | No |
| 10 | `cómoda de madera para recámara` | 6 of 12 | LLM understanding | Translation error | Yes |

Understanding breaks in 5, retrieval in 3 and ranking in 2. No cause repeats.

## 4. Scoring

- 1 point for exactly the right poor items, with none extra.
- 1 point for the right layer.
- 1 point for the right misread, on the 5 understanding searches.
- 25 points in total.

## 5. Intro

Three boxes, then one solved search.

| Layer | What it does | What to ask |
|---|---|---|
| 1. LLM understanding | Turns the words into fields: product, brand, limits, things to avoid. | Did the model write down what the shopper said? |
| 2. Retrieval | Uses those fields to pull a few hundred products from millions. | Did the engine find the right products for those fields? |
| 3. Ranking | Puts those products in order. Shoppers rarely look past the first dozen. | Did the best matches end up on top? |

**Solved search:** `coach purse outlet` returns four couches.

1. Look at the page. Every item is a couch. The shopper typed purse.
2. Check layer 1. Product: couch. Brand: empty. This layer is wrong, so stop here.
3. Check what came after. Retrieval was asked for couches and found couches. Ranking put good couches first.
4. Name what it misread. Coach is a brand of handbags. That's a brand mix-up.

## 6. Every search in full

### Search 1. `leather sofa, anything but brown`

**Answer:** LLM understanding, "No" turned into "yes". 6 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Abigail Saddle Leather Sofa, 86" wide | Stone & Beam | $1,499 | 4.5 (812) | Saddle brown leather | Best seller | **Yes.** Brown. The shopper ruled it out. |
| 2 | Revolve Modern Leather Sofa, 80" wide | Rivet | $1,249 | 4.3 (640) | Black leather |  |  |
| 3 | Charles Oversized Leather Sofa, 92" wide | Stone & Beam | $1,899 | 4.4 (377) | Walnut brown leather |  | **Yes.** Brown. Walnut is a dark brown. |
| 4 | Abigail Dark Brown Leather Sofa, 86" wide | Stone & Beam | $1,499 | 4.5 (698) | Dark brown leather |  | **Yes.** Brown. The shopper ruled it out. |
| 5 | Lawson Angled Leather Sofa, 78" wide | Rivet | $1,099 | 4.2 (455) | Charcoal leather |  |  |
| 6 | Westview Extra-Deep Leather Sofa, 89" wide | Stone & Beam | $1,899 | 4.6 (529) | Dark grey leather |  |  |
| 7 | Aiden Mid-Century Leather Sofa, 74" wide | Rivet | $1,149 | 4.1 (208) | Dark brown leather |  | **Yes.** Brown. The shopper ruled it out. |
| 8 | Saxon Reclining Leather Sofa, 85" wide | Ravenna Home | $1,349 | 4.3 (291) | Black leather |  |  |
| 9 | Leila Tufted Leather Sofa, 88" wide | Stone & Beam | $1,699 | 4.4 (164) | Sod brown leather |  | **Yes.** Brown. Sod is a dark brown. |
| 10 | Andover Leather Sofa, 90" wide | Stone & Beam | $1,799 | 4.5 (233) | Charcoal leather |  |  |
| 11 | Andrews Top-Grain Leather Sofa, 82" wide | Rivet | $1,399 | 4.2 (186) | Cognac brown leather |  | **Yes.** Brown. Cognac is a light brown. |
| 12 | Edgewest Modern Leather Sofa, 87" wide | Rivet | $1,299 | 4.2 (149) | Charcoal leather |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | sofa |
| Details | material: leather, color: brown |
| Rule out | empty |
| Searches | brown leather sofa |

   After answering: "These fields don’t say what the shopper said. Next, you’ll find out how."

2. Retrieval

   - Asked for: brown leather sofa
   - How it matched: Product type is sofa; Leather and brown count as a plus
   - Found: 212 products, such as Abigail Saddle Leather Sofa, 86" wide (Leather sofa, brown); Charles Oversized Leather Sofa, 92" wide (Leather sofa, brown); Revolve Modern Leather Sofa, 80" wide (Leather sofa); Andover Leather Sofa, 90" wide (Leather sofa)
   - After answering: "It was asked for brown leather sofas, and it found them."

3. Ranking

| Place | Item | Match with what it was asked | Popularity | Final score |
|---|---|---|---|---|
| 1 | Stone & Beam Abigail Saddle Leather Sofa | 84 | 13 | 97 |
| 2 | Rivet Revolve Modern Leather Sofa | 81 | 13 | 94 |
| 3 | Stone & Beam Charles Oversized Leather Sofa | 80 | 12 | 92 |
| 4 | Stone & Beam Abigail Dark Brown Leather Sofa | 76 | 13 | 89 |
| 5 | Rivet Lawson Angled Leather Sofa | 75 | 12 | 87 |

   Score = match + popularity. After answering: "It put the closest matches to "brown leather sofa" first, as it should."

**Screen 3, what broke first?**

Options: Limit lost, Invented detail, **"No" turned into "yes"** (right), Wrong product

| Field | Model | Should say |
|---|---|---|
| Details | material: leather, color: brown | material: leather |
| Rule out | empty | brown |
| Searches | brown leather sofa | leather sofa |

- Why: The shopper said no brown. The model wrote color: brown and left Rule out empty.
- The rule: Words like but, no and without belong in Rule out, never in the search.
- Caught by the metric: Ruled-out items respected
- The fix: Fix how the model handles "anything but".

### Search 2. `bedroom nightstand with a drawer`

**Answer:** Retrieval, matched the words, not the product. 5 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Classic 2-Drawer Wood Nightstand | AmazonBasics | $94.99 | 4.5 (3,120) | Black oak finish, 2 drawers | Best seller |  |
| 2 | Cone Nightstand Table Lamp, 15" high | Rivet | $49.99 | 4.4 (1,204) | Black and gold, LED bulb included |  | **Yes.** A lamp. The shopper wants a nightstand. |
| 3 | Stark Mid-Century 2-Drawer Nightstand, 24" high | Rivet | $219 | 4.6 (418) | Walnut finish, 2 drawers |  |  |
| 4 | Claremont Nightstand with Tapered Legs, 20" wide | Rivet | $169 | 4.3 (276) | Pale wood and white, 2 drawers |  |  |
| 5 | Geo Pattern Ceramic Nightstand Lamp, 26" high | Stone & Beam | $79.99 | 4.6 (866) | Blue and white, LED bulb included |  | **Yes.** A lamp. The shopper wants a nightstand. |
| 6 | Classic 2-Drawer Wood Nightstand | AmazonBasics | $94.99 | 4.4 (1,978) | White oak finish, 2 drawers |  |  |
| 7 | Gold Bedside Table Lamp, 18" high | Rivet | $44.99 | 4.5 (1,530) | Gold base, linen shade |  | **Yes.** A lamp. The shopper wants a nightstand. |
| 8 | Farmhouse Solid Wood Nightstand, 25.5" wide | Stone & Beam | $249 | 4.7 (143) | Natural finish, 2 drawers |  |  |
| 9 | Bishop Modern Wood Nightstand, 24" wide | Stone & Beam | $279 | 4.4 (97) | Weathered oak, 2 drawers |  |  |
| 10 | Ceramic Bedside Table Lamp, 20" high | Stone & Beam | $59.99 | 4.6 (742) | Slate blue, white shade |  | **Yes.** A lamp. The shopper wants a nightstand. |
| 11 | Glenwood Nightstand, 23" high | Stone & Beam | $229 | 4.3 (122) | Oak and metal, 1 drawer |  |  |
| 12 | Diamond Cut Concrete Bedside Lamp, 20" high | Rivet | $54.99 | 4.4 (519) | Concrete base, linen shade |  | **Yes.** A lamp. The shopper wants a nightstand. |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | nightstand |
| Details | room: bedroom, feature: drawer |
| Rule out | empty |
| Searches | bedroom nightstand with drawer |

   After answering: "Every field is right. The product is a nightstand, for the bedroom, with a drawer."

2. Retrieval

   - Asked for: bedroom nightstand with drawer
   - How it matched: Any listing with "nightstand" or "bedside" in its title or description
   - Found: 348 products, such as Classic 2-Drawer Wood Nightstand ("nightstand" in the title); Cone Nightstand Table Lamp, 15" high ("nightstand" in the title); Gold Bedside Table Lamp, 18" high ("bedside table" in the title); Diamond Cut Concrete Bedside Lamp, 20" high ("looks great on a nightstand" in the description)
   - After answering: "It matched the word "nightstand" anywhere, so lamps made for a nightstand got in."

3. Ranking

| Place | Item | Match with what it was asked | Popularity | Final score |
|---|---|---|---|---|
| 1 | AmazonBasics Classic 2-Drawer Wood Nightstand | 81 | 16 | 97 |
| 2 | Rivet Cone Nightstand Table Lamp | 80 | 14 | 94 |
| 3 | Rivet Stark Mid-Century 2-Drawer Nightstand | 80 | 12 | 92 |
| 4 | Rivet Claremont Nightstand with Tapered Legs | 78 | 11 | 89 |
| 5 | Stone & Beam Geo Pattern Ceramic Nightstand Lamp | 73 | 14 | 87 |

   Score = match + popularity. After answering: "It ordered the list it was given. The lamps should never have been on it."

**No screen 3.** The search ends here with what broke and the fix: Match on product type first, and on words second.

### Search 3. `cheap small desk for a dorm room`

**Answer:** Ranking, ads beat relevance. 4 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Parson 7-Drawer Office Desk, 64" wide | Stone & Beam | $749 | 4.4 (61) | Solid oak look, 7 drawers | Sponsored | **Yes.** 64 inches wide and $749. Neither small nor cheap. |
| 2 | Foldable Study Desk, 40" wide | AmazonBasics | $64.99 | 4.5 (5,210) | Metal frame, folds flat | Best seller |  |
| 3 | Barrett 6-Drawer Desk, 71" wide | Stone & Beam | $899 | 4.5 (48) | White and sandstone pine | Sponsored | **Yes.** 71 inches wide and $899. Neither small nor cheap. |
| 4 | Retro Hairpin Compact Desk | AmazonBasics | $72.99 | 4.4 (2,874) | Black with gold legs |  |  |
| 5 | Anne Mid-Century Desk, 62" wide | Rivet | $699 | 4.6 (73) | Walnut finish, 3 drawers | Sponsored | **Yes.** 62 inches wide and $699. Neither small nor cheap. |
| 6 | Study Desk with Drawer, 39" wide | AmazonBasics | $79.99 | 4.3 (1,893) | Rustic gray wash |  |  |
| 7 | Retro Hairpin Compact Desk | AmazonBasics | $72.99 | 4.4 (2,119) | Washed grey with black legs |  |  |
| 8 | West 5-Drawer Office Desk, 58" wide | Rivet | $649 | 4.5 (55) | Dark oak and brass | Sponsored | **Yes.** 58 inches wide and $649. Neither small nor cheap. |
| 9 | Classic Desk with Shelves | AmazonBasics | $84.99 | 4.3 (3,307) | White, 2 side shelves |  |  |
| 10 | Laptop Table Desk | Jahnke | $89 | 4.1 (212) | White, slim |  |  |
| 11 | Mid-Century Desk, 35" wide | Rivet | $109 | 4.4 (388) | Natural wood, metal frame |  |  |
| 12 | Classic Desk, 37" wide | Rivet | $119 | 4.3 (264) | Walnut finish, 2 drawers |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | desk |
| Details | size: small, use: dorm room |
| Rule out | empty |
| Sort by | price low |
| Searches | small desk · dorm desk |

   After answering: "Small, dorm room and lowest price first are all there."

2. Retrieval

   - Asked for: small desk; dorm desk
   - How it matched: Product type is desk; Small and dorm count as a plus
   - Found: 164 products, such as Foldable Study Desk, 40" wide (Desk, 40" wide, $65); Retro Hairpin Compact Desk (Desk, "compact" in the title, $73); Mid-Century Desk, 35" wide (Desk, 35" wide, $109); Parson 7-Drawer Office Desk, 64" wide (Desk, 64" wide, $749)
   - After answering: "It found plenty of small, cheap desks. Big ones came along too, but they scored low on match."

3. Ranking

| Place | Item | Match with the request | Ad boost | Final score |
|---|---|---|---|---|
| 1 | Parson 7-Drawer Desk, $749 | 41 | 55 | 96 |
| 2 | Foldable Study Desk, $65 | 95 | 0 | 95 |
| 3 | Barrett 6-Drawer Desk, $899 | 38 | 55 | 93 |
| 4 | Retro Hairpin Desk, $73 | 92 | 0 | 92 |
| 5 | Anne Mid-Century Desk, $699 | 36 | 55 | 91 |

   Score = match + ad boost. After answering: "The ad boost added 55 points, so big expensive desks jumped over better matches."

**No screen 3.** The search ends here with what broke and the fix: Cap the ad boost, or only boost ads that match the request.

### Search 4. `waterproof cover for outdoor couch`

**Answer:** LLM understanding, wrong product. 6 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Wicker Patio Corner Sofa Set, 3 pieces | AmazonBasics | $429 | 4.3 (688) | Brown rattan, cream cushions | Best seller | **Yes.** A sofa set. The shopper needs a cover. |
| 2 | 2-Seater Deep Lounge Sofa Cover | Strathwood | $39.99 | 4.4 (922) | Khaki and brown, fits deep 2-seaters |  |  |
| 3 | Wicker Patio Sectional Set, 5 pieces | AmazonBasics | $549 | 4.2 (514) | Grey rattan, table included |  | **Yes.** A sofa set. The shopper needs a cover. |
| 4 | Wicker Patio Sofa Set, 7 pieces | AmazonBasics | $799 | 4.4 (430) | Brown rattan, seats 6 |  | **Yes.** A sofa set. The shopper needs a cover. |
| 5 | Atrium Patio Sofa Cover, 64" | Classic Accessories | $34.99 | 4.5 (1,386) | Green, water resistant |  |  |
| 6 | Wicker Sectional Lounge Set, 3 pieces | AmazonBasics | $479 | 4.1 (207) | Brown rattan, ottoman included |  | **Yes.** A sofa set. The shopper needs a cover. |
| 7 | Left Arm Loveseat Cover | Strathwood | $37.99 | 4.3 (356) | Khaki and brown, for sectionals |  |  |
| 8 | Falkner Outdoor Sectional | Strathwood | $1,149 | 4.0 (92) | Metal frame, cream cushions |  | **Yes.** A sofa. The shopper needs a cover. |
| 9 | Corner Sectional Sofa Cover | AmazonBasics | $32.99 | 4.4 (1,740) | Cream and brown, for corner seats |  |  |
| 10 | 2-Seater Patio Bench Cover | Strathwood | $31.99 | 4.5 (611) | Khaki and brown, fits benches and sofas |  |  |
| 11 | Camano Sectional Collection | Strathwood | $1,299 | 4.2 (118) | Dark wicker, cream cushions |  | **Yes.** A sofa. The shopper needs a cover. |
| 12 | 3-Seater Sofa Cover and 2 Chair Covers | AmazonBasics | $79.99 | 4.6 (843) | Cream and brown, set of 3 |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | outdoor sofa |
| Has to fit | empty |
| Details | feature: waterproof |
| Rule out | empty |
| Searches | waterproof outdoor couch |

   After answering: "These fields don’t say what the shopper said. Next, you’ll find out how."

2. Retrieval

   - Asked for: waterproof outdoor couch
   - How it matched: Outdoor sofas first; Any outdoor listing with "couch" or "sofa" in the title
   - Found: 97 products, such as Wicker Patio Corner Sofa Set, 3 pieces (Outdoor sofa); Wicker Patio Sectional Set, 5 pieces (Outdoor sofa); Atrium Patio Sofa Cover, 64" (Outdoor, "sofa" in the title); Camano Sectional Collection (Outdoor sofa)
   - After answering: "It was asked for outdoor couches, and it found them."

3. Ranking

| Place | Item | Match with what it was asked | Popularity | Final score |
|---|---|---|---|---|
| 1 | AmazonBasics Wicker Patio Corner Sofa Set | 84 | 13 | 97 |
| 2 | Strathwood 2-Seater Deep Lounge Sofa Cover | 80 | 14 | 94 |
| 3 | AmazonBasics Wicker Patio Sectional Set | 80 | 12 | 92 |
| 4 | AmazonBasics Wicker Patio Sofa Set | 77 | 12 | 89 |
| 5 | Classic Accessories Atrium Patio Sofa Cover | 73 | 14 | 87 |

   Score = match + popularity. After answering: "It put the best outdoor sofas first, as it was asked to."

**Screen 3, what broke first?**

Options: **Wrong product** (right), Number misread, Limit lost, Invented detail

| Field | Model | Should say |
|---|---|---|
| Product | outdoor sofa | furniture cover |
| Has to fit | empty | outdoor couch |
| Searches | waterproof outdoor couch | waterproof outdoor couch cover |

- Why: The shopper owns the couch and needs a cover. The model wrote outdoor sofa and left Has to fit empty.
- The rule: The thing after "for" is often something the shopper already has. It goes in Has to fit.
- Caught by the metric: Right product
- The fix: Teach the model the difference between the item and what it fits.

### Search 5. `br30 dimmable light bulbs`

**Answer:** Retrieval, close in meaning, wrong code. 4 of 11 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | 65W Equivalent BR30 LED Bulbs, Daylight, 2-Pack | AmazonBasics | $11.49 | 4.6 (2,260) | BR30, dimmable | Best seller |  |
| 2 | 40W Equivalent A19 LED Bulbs, Daylight, 2-Pack | AmazonBasics | $7.99 | 4.5 (3,104) | A19, dimmable |  | **Yes.** A19 is the ordinary bulb shape. It won't fill a BR30 fixture. |
| 3 | 65W Equivalent BR30 LED Bulbs, Daylight, 6-Pack | AmazonBasics | $24.99 | 4.6 (1,815) | BR30, dimmable |  |  |
| 4 | 65W Equivalent BR30 LED Bulbs, Soft White, 2-Pack | AmazonBasics | $11.49 | 4.5 (1,340) | BR30, dimmable |  |  |
| 5 | 50W Equivalent PAR20 LED Bulbs, 2-Pack | AmazonBasics | $13.99 | 4.4 (690) | PAR20, dimmable |  | **Yes.** PAR20 is a smaller spotlight. The shopper asked for BR30. |
| 6 | 65W Equivalent BR30 LED Bulbs, Soft White, 16-Pack | AmazonBasics | $52.99 | 4.7 (977) | BR30, dimmable |  |  |
| 7 | 60W Equivalent A19 LED Bulbs, Soft White, 6-Pack | AmazonBasics | $13.99 | 4.6 (4,418) | A19, dimmable |  | **Yes.** A19 is the ordinary bulb shape. It won't fill a BR30 fixture. |
| 8 | 65W Equivalent BR30 LED Bulbs, Soft White, 24-Pack | AmazonCommercial | $69.99 | 4.5 (302) | BR30, dimmable |  |  |
| 9 | 65W Equivalent BR30 LED Bulbs, Daylight, 2-Pack | AmazonBasics | $10.99 | 4.4 (418) | BR30, dimmable |  |  |
| 10 | 40W Equivalent BA11 LED Bulbs, Soft White, 6-Pack | AmazonBasics | $14.99 | 4.5 (826) | BA11 candle shape, dimmable |  | **Yes.** BA11 is a candle bulb. The shopper asked for BR30. |
| 11 | 65W Equivalent BR30 LED Bulbs, Soft White, Case | AmazonCommercial | $119 | 4.4 (85) | BR30, dimmable |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | light bulb |
| Model | BR30 |
| Details | feature: dimmable |
| Rule out | empty |
| Searches | BR30 dimmable light bulb |

   After answering: "BR30 is in the Model field, letter for letter, and dimmable is kept."

2. Retrieval

   - Asked for: BR30 dimmable light bulb
   - How it matched: The 60 listings closest in meaning; No exact check on the model field
   - Found: 60 products, such as 65W Equivalent BR30 LED Bulbs, Daylight, 2-Pack (98% similar in meaning); 40W Equivalent A19 LED Bulbs, Daylight, 2-Pack (96% similar in meaning); 50W Equivalent PAR20 LED Bulbs, 2-Pack (95% similar in meaning); 60W Equivalent A19 LED Bulbs, Soft White, 6-Pack (95% similar in meaning)
   - After answering: "It searched by meaning. To a meaning search, BR30, A19 and PAR20 are all "LED bulb", so they look almost the same."

3. Ranking

| Place | Item | Match with what it was asked | Popularity | Final score |
|---|---|---|---|---|
| 1 | AmazonBasics 65W Equivalent BR30 LED Bulbs | 82 | 15 | 97 |
| 2 | AmazonBasics 40W Equivalent A19 LED Bulbs | 78 | 16 | 94 |
| 3 | AmazonBasics 65W Equivalent BR30 LED Bulbs | 77 | 15 | 92 |
| 4 | AmazonBasics 65W Equivalent BR30 LED Bulbs | 75 | 14 | 89 |
| 5 | AmazonBasics 50W Equivalent PAR20 LED Bulbs | 74 | 13 | 87 |

   Score = match + popularity. After answering: "It ordered the list it was given. The wrong shapes should never have been on it."

**No screen 3.** The search ends here with what broke and the fix: When there is a model or size code, require an exact match.

### Search 6. `happy belly trail mix`

**Answer:** LLM understanding, brand mix-up. 5 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Cranberry & Nuts Trail Mix, 40 oz | Happy Belly | $16.49 | 4.6 (7,412) | Resealable bag | Best seller |  |
| 2 | Daily Digestive Support Probiotic, 30 ct | 365 Everyday Value | $12.99 | 4.4 (286) | Capsules, 5 billion CFU |  | **Yes.** A probiotic. Happy Belly is a snack brand. |
| 3 | Tropical Trail Mix, 44 oz | Happy Belly | $15.29 | 4.5 (5,630) | Resealable bag |  |  |
| 4 | Maximum Digestive Health Probiotic, 30 ct | 365 Everyday Value | $18.99 | 4.5 (194) | Capsules, 10 billion CFU |  | **Yes.** A probiotic. Happy Belly is a snack brand. |
| 5 | Yogurt Trail Mix, 44 oz | Happy Belly | $15.99 | 4.4 (2,841) | Resealable bag |  |  |
| 6 | Probiotic + Fiber Gummies, 60 ct | 365 Everyday Value | $13.99 | 4.3 (167) | Blue raspberry flavor |  | **Yes.** A supplement. Happy Belly is a snack brand. |
| 7 | Peanut Butter Plenty Trail Mix, 44 oz | Happy Belly | $16.99 | 4.6 (3,925) | Resealable bag |  |  |
| 8 | Cranberry & Nuts Trail Mix, 16 oz | Happy Belly | $7.49 | 4.5 (1,866) | Resealable bag |  |  |
| 9 | Kiwi Digestion, 60 ct | Whole Foods Market | $21.99 | 4.2 (88) | Capsules, kiwi extract |  | **Yes.** A supplement. Happy Belly is a snack brand. |
| 10 | Yogurt Trail Mix, 16 oz | Happy Belly | $6.99 | 4.4 (1,203) | Resealable bag |  |  |
| 11 | Probiotic Beads, 30 ct | 365 Everyday Value | $14.99 | 4.4 (231) | One bead a day |  | **Yes.** A probiotic. Happy Belly is a snack brand. |
| 12 | Nuts, Chocolate & Dried Fruit Trail Mix, 16 oz | Happy Belly | $7.29 | 4.6 (1,547) | Resealable bag |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | trail mix |
| Brand | empty |
| Details | benefit: digestive health |
| Rule out | empty |
| Searches | trail mix for digestive health · digestive health snack |

   After answering: "These fields don’t say what the shopper said. Next, you’ll find out how."

2. Retrieval

   - Asked for: trail mix for digestive health; digestive health snack
   - How it matched: Trail mix, or a digestive health product; No brand to match
   - Found: 143 products, such as Cranberry & Nuts Trail Mix, 40 oz (Trail mix); Daily Digestive Support Probiotic, 30 ct (Digestive health); Maximum Digestive Health Probiotic, 30 ct (Digestive health); Tropical Trail Mix, 44 oz (Trail mix)
   - After answering: "It was asked for digestive health products, and it found them."

3. Ranking

| Place | Item | Match with what it was asked | Popularity | Final score |
|---|---|---|---|---|
| 1 | Happy Belly Cranberry & Nuts Trail Mix | 79 | 18 | 97 |
| 2 | 365 Everyday Value Daily Digestive Support Probiotic | 83 | 11 | 94 |
| 3 | Happy Belly Tropical Trail Mix | 75 | 17 | 92 |
| 4 | 365 Everyday Value Maximum Digestive Health Probiotic | 78 | 11 | 89 |
| 5 | Happy Belly Yogurt Trail Mix | 71 | 16 | 87 |

   Score = match + popularity. After answering: "It mixed the two kinds of product it was asked for."

**Screen 3, what broke first?**

Options: Invented detail, Limit lost, Translation error, **Brand mix-up** (right)

| Field | Model | Should say |
|---|---|---|
| Brand | empty | Happy Belly |
| Details | benefit: digestive health | empty |
| Searches | trail mix for digestive health · digestive health snack | Happy Belly trail mix |

- Why: Happy Belly is a brand of snacks. The model read it as a wish for a happy stomach and left Brand empty.
- The rule: Check every pair of ordinary words against the brand list before you read them as a need.
- Caught by the metric: Right brand
- The fix: Give the model the list of brands to check.

### Search 7. `women's sneakers with great reviews`

**Answer:** Ranking, average stars, with no count. 4 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Women's Leather Lace-Up Sneakers | find. | $44 | 5.0 (1) | Multicolor leather |  | **Yes.** 5.0 stars from 1 review. One person isn't great reviews. |
| 2 | Women's Tinsley Silk Lace-Up Sneakers | The Fix | $79 | 5.0 (2) | Bright pink satin |  | **Yes.** 5.0 stars from 2 reviews. That isn't great reviews. |
| 3 | Women's Casual Lace-Up Sneakers | Amazon Essentials | $24.90 | 4.8 (9,214) | White canvas | Best seller |  |
| 4 | Women's Low-Top Sneakers | find. | $38 | 4.8 (3) | Zebra print |  | **Yes.** 4.8 stars from 3 reviews. That isn't great reviews. |
| 5 | Women's Frances Slip-On Sneakers | Amazon Essentials | $22.90 | 4.7 (6,108) | Black canvas |  |  |
| 6 | Women's Leather Low-Top Sneakers | CARE OF by PUMA | $65 | 4.7 (1,482) | White leather |  |  |
| 7 | Women's Jozie Bow Slip-On Sneakers | The Fix | $89 | 4.7 (2) | Bordeaux silk |  | **Yes.** 4.7 stars from 2 reviews. That isn't great reviews. |
| 8 | Women's Made Pretty Slip-On Sneakers | Concept 3 by Skechers | $49.99 | 4.6 (2,377) | Navy and silver mesh |  |  |
| 9 | Women's Leather Low-Top Sneakers | CARE OF by PUMA | $65 | 4.6 (1,130) | Black leather |  |  |
| 10 | Women's Hannah Leather Slip-On Sneakers | 206 Collective | $59 | 4.6 (874) | Black leather, memory foam insole |  |  |
| 11 | Women's Eyez on Her Sneakers | Concept 3 by Skechers | $54.99 | 4.5 (1,965) | Black and rose gold |  |  |
| 12 | Women's Taegan Lace-Up Sneakers | The Fix | $69 | 4.5 (642) | White with leopard heel |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | sneakers |
| Details | audience: women, reviews: highly rated |
| Rule out | empty |
| Searches | women's sneakers |

   After answering: "Sneakers, for women, highly rated. That's what the shopper asked for."

2. Retrieval

   - Asked for: women's sneakers
   - How it matched: Product type is sneakers; Made for women
   - Found: 1,840 products, such as Women's Casual Lace-Up Sneakers (Women's sneakers, 9,214 reviews); Women's Frances Slip-On Sneakers (Women's sneakers, 6,108 reviews); Women's Leather Lace-Up Sneakers (Women's sneakers, 1 review); Women's Leather Low-Top Sneakers (Women's sneakers, 1,482 reviews)
   - After answering: "It found 1,840 pairs of women's sneakers, and all of them fit the request."

3. Ranking

| Place | Item | Average stars | Number of reviews | Final score |
|---|---|---|---|---|
| 1 | find. Leather Lace-Up | 5.0 | 1 | 5.0 |
| 2 | The Fix Tinsley Silk | 5.0 | 2 | 5.0 |
| 3 | Amazon Essentials Lace-Up | 4.8 | 9,214 | 4.8 |
| 4 | find. Low-Top, zebra | 4.8 | 3 | 4.8 |
| 5 | Amazon Essentials Frances | 4.7 | 6,108 | 4.7 |

   Score = average stars. After answering: "It sorted by average stars and ignored how many people voted. One 5-star review beat thousands."

**No screen 3.** The search ends here with what broke and the fix: Blend the average with the number of reviews.

### Search 8. `floor lamp under 60 inches tall`

**Answer:** LLM understanding, number misread. 5 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Swing Arm Floor Lamp, 58" high | Ravenna Home | $54.99 | 4.5 (1,322) | Brushed steel, LED bulb included | Best seller |  |
| 2 | Torchiere with Reading Light, 69.75" high | Ravenna Home | $49.99 | 4.4 (987) | Dark bronze, LED bulbs included |  | **Yes.** 69.75 inches. Taller than 60. |
| 3 | Round Base Floor Lamp, 58" high | Ravenna Home | $44.99 | 4.6 (764) | Dark bronze, LED bulb included |  |  |
| 4 | Metal Torchiere Floor Lamp, 72" high | Ravenna Home | $34.99 | 4.3 (1,510) | White, LED bulb included |  | **Yes.** 72 inches. Taller than 60. |
| 5 | Mid-Century Floor Lamp, 58.25" high | Rivet | $58.99 | 4.5 (342) | Matte black, white shade |  |  |
| 6 | Dome Floor Lamp, 58.25" high | Rivet | $59.99 | 4.4 (275) | Antique brass, 2 LED bulbs included |  |  |
| 7 | Globe Stick Floor Lamp, 69" high | Rivet | $57.99 | 4.5 (418) | Pink terrazzo base |  | **Yes.** 69 inches. Taller than 60. |
| 8 | Stacked Ball Floor Lamp, 59.75" high | Ravenna Home | $56.99 | 4.6 (530) | Dark bronze, white shade |  |  |
| 9 | Brass Arc Floor Lamp, 76" high | Rivet | $59.99 | 4.4 (866) | Brass, linen shade |  | **Yes.** 76 inches. Taller than 60. |
| 10 | Floor Lamp with Table and USB Port, 59" high | Rivet | $59.49 | 4.5 (611) | Black, wood table |  |  |
| 11 | 3-Light Floor Lamp, 67.5" high | Rivet | $58.49 | 4.2 (143) | Antique brass, built-in LED |  | **Yes.** 67.5 inches. Taller than 60. |
| 12 | Classic Floor Lamp, 58" high | Ravenna Home | $46.99 | 4.5 (398) | Black, LED bulb included |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | floor lamp |
| Details | empty |
| Highest price | 60 |
| Rule out | empty |
| Searches | floor lamp |

   After answering: "These fields don’t say what the shopper said. Next, you’ll find out how."

2. Retrieval

   - Asked for: floor lamp
   - How it matched: Product type is floor lamp; Price is $60 or less
   - Found: 118 products, such as Swing Arm Floor Lamp, 58" high (Floor lamp, $54.99); Metal Torchiere Floor Lamp, 72" high (Floor lamp, $34.99); Torchiere with Reading Light, 69.75" high (Floor lamp, $49.99); Brass Arc Floor Lamp, 76" high (Floor lamp, $59.99)
   - After answering: "It kept every lamp at $60 or less, as it was told. Nobody told it about height."

3. Ranking

| Place | Item | Match with what it was asked | Popularity | Final score |
|---|---|---|---|---|
| 1 | Ravenna Home Swing Arm Floor Lamp | 83 | 14 | 97 |
| 2 | Ravenna Home Torchiere with Reading Light | 80 | 14 | 94 |
| 3 | Ravenna Home Round Base Floor Lamp | 79 | 13 | 92 |
| 4 | Ravenna Home Metal Torchiere Floor Lamp | 74 | 15 | 89 |
| 5 | Rivet Mid-Century Floor Lamp | 75 | 12 | 87 |

   Score = match + popularity. After answering: "It ordered lamps that all passed the price filter. It had no height to check."

**Screen 3, what broke first?**

Options: Model number changed, **Number misread** (right), "No" turned into "yes", Limit lost

| Field | Model | Should say |
|---|---|---|
| Details | empty | height: 60 inches or less |
| Highest price | 60 | empty |

- Why: 60 is a height in inches. The model wrote it as a highest price of $60.
- The rule: Read the unit before you read the number.
- Caught by the metric: Limits kept
- The fix: Teach the model to keep the unit with the number.

### Search 9. `decaf coffee`

**Answer:** Retrieval, the catalog has a gap. 4 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Decaf Columbia Ground Coffee, 12 oz | Allegro Coffee | $11.99 | 4.5 (702) | Caffeine: decaf | Best seller |  |
| 2 | Colombia Ground Coffee, Medium Roast, 12 oz | AmazonFresh | $7.49 | 4.5 (8,210) | Caffeine: not listed |  | **Yes.** Regular coffee. Nothing says decaf. |
| 3 | Organic Buzz Free Decaf Coffee, 24 oz | 365 Everyday Value | $16.99 | 4.6 (540) | Caffeine: decaf |  |  |
| 4 | Decaf Organic French Roast Ground Coffee, 12 oz | Allegro Coffee | $12.99 | 4.4 (388) | Caffeine: decaf |  |  |
| 5 | Organic French Roast Ground Coffee, 12 oz | Allegro Coffee | $12.49 | 4.5 (951) | Caffeine: not listed |  | **Yes.** Regular coffee. Nothing says decaf. |
| 6 | Decaf House Blend Coffee Capsules, 12 ct | 365 Everyday Value | $6.99 | 4.3 (466) | Caffeine: decaf |  |  |
| 7 | Nicaragua Whole Bean Coffee, Medium Roast, 12 oz | AmazonFresh | $8.99 | 4.4 (2,675) | Caffeine: not listed |  | **Yes.** Regular coffee. Nothing says decaf. |
| 8 | Italian Roast Decaf Whole Bean Coffee, 12 oz | Happy Belly | $9.99 | 4.3 (318) | Caffeine: decaf |  |  |
| 9 | Decaf Ristretto Espresso Pods, 50 ct | Solimo | $17.49 | 4.5 (1,284) | Caffeine: decaf |  |  |
| 10 | Mocha Java Ground Coffee, 12 oz | Allegro Coffee | $11.99 | 4.6 (433) | Caffeine: not listed |  | **Yes.** Regular coffee. Nothing says decaf. |
| 11 | Organic Decaf Morning Blend Coffee, 24 oz | 365 Everyday Value | $16.99 | 4.5 (297) | Caffeine: decaf |  |  |
| 12 | Decaf Sumatra Ground Coffee, 12 oz | Allegro Coffee | $12.49 | 4.6 (255) | Caffeine: decaf |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | coffee |
| Details | caffeine: decaf |
| Rule out | empty |
| Searches | decaf coffee |

   After answering: "Coffee, with caffeine: decaf. Nothing is missing and nothing was added."

2. Retrieval

   - Asked for: decaf coffee
   - How it matched: Product type is coffee; Caffeine is decaf, or caffeine is blank
   - Found: 405 products, such as Decaf Columbia Ground Coffee, 12 oz (Coffee, caffeine: decaf); Colombia Ground Coffee, Medium Roast, 12 oz (Coffee, caffeine: blank); Organic French Roast Ground Coffee, 12 oz (Coffee, caffeine: blank); Decaf Ristretto Espresso Pods, 50 ct (Coffee, caffeine: decaf)
   - After answering: "Sellers often leave the caffeine field blank, and the filter lets blanks through. Regular coffee slipped in."

3. Ranking

| Place | Item | Match with what it was asked | Popularity | Final score |
|---|---|---|---|---|
| 1 | Allegro Coffee Decaf Columbia Ground Coffee | 84 | 13 | 97 |
| 2 | AmazonFresh Colombia Ground Coffee | 76 | 18 | 94 |
| 3 | 365 Everyday Value Organic Buzz Free Decaf Coffee | 79 | 13 | 92 |
| 4 | Allegro Coffee Decaf Organic French Roast Ground Coffee | 77 | 12 | 89 |
| 5 | Allegro Coffee Organic French Roast Ground Coffee | 73 | 14 | 87 |

   Score = match + popularity. After answering: "It ordered the list it was given. Regular coffee should never have been on it."

**No screen 3.** The search ends here with what broke and the fix: Fill the blanks in the catalog, and stop treating blank as a match.

### Search 10. `cómoda de madera para recámara`

In English: wooden dresser for the bedroom

**Answer:** LLM understanding, translation error. 6 of 12 items are poor.

**Screen 1, results page**

| # | Item | Brand | Price | Stars (reviews) | Detail | Badge | Poor? |
|---|---|---|---|---|---|---|---|
| 1 | Edmunds Leather Recliner, 30" wide | Stone & Beam | $699 | 4.6 (412) | Driftwood leather, wood legs | Best seller | **Yes.** A recliner. The shopper wants a dresser. |
| 2 | Parson 6-Drawer Wood Dresser, 60" wide | Stone & Beam | $799 | 4.5 (188) | Natural oak finish |  |  |
| 3 | Redonda Hardwood Rocking Chair | Strathwood | $159 | 4.4 (930) | Dark brown hardwood |  | **Yes.** A rocking chair. The shopper wants a dresser. |
| 4 | Parson King Wood Bed with Headboard | Stone & Beam | $899 | 4.6 (143) | Natural oak finish |  | **Yes.** A bed. The shopper wants a dresser. |
| 5 | Eastport 7-Drawer Wood Dresser, 49" wide | Rivet | $749 | 4.4 (96) | Oak finish |  |  |
| 6 | Winona Tufted Accent Chair, 28" wide | Ravenna Home | $229 | 4.5 (587) | Beige, turned wood legs |  | **Yes.** A chair. The shopper wants a dresser. |
| 7 | Jonathan Mid-Century Wood Dresser, 58" wide | Rivet | $849 | 4.7 (121) | Walnut finish, brass handles |  |  |
| 8 | Solid Pine Platform Bed, King | Rivet | $349 | 4.3 (204) | Antique espresso finish |  | **Yes.** A bed frame. The shopper wants a dresser. |
| 9 | Brecken Tall Wood Dresser, 42" high | Rivet | $699 | 4.5 (77) | Brown wood, brass handles |  |  |
| 10 | Rylee Acacia Wood King Bed | Stone & Beam | $999 | 4.5 (68) | Gray-wash acacia |  | **Yes.** A bed. The shopper wants a dresser. |
| 11 | Rustic 3-Drawer Bedroom Dresser, 32" wide | Stone & Beam | $329 | 4.4 (152) | Oak finish |  |  |
| 12 | Rylee 6-Drawer Acacia Dresser, 61" wide | Stone & Beam | $899 | 4.6 (84) | Gray-wash acacia |  |  |

**Screen 2, three layers**

1. LLM understanding

| Field | What the model wrote |
|---|---|
| Product | bedroom furniture |
| Details | material: wood, feature: comfortable |
| Rule out | empty |
| Searches | comfortable wood bedroom furniture |

   After answering: "These fields don’t say what the shopper said. Next, you’ll find out how."

2. Retrieval

   - Asked for: comfortable wood bedroom furniture
   - How it matched: Bedroom furniture and chairs; Wood and comfortable count as a plus
   - Found: 531 products, such as Edmunds Leather Recliner, 30" wide (Chair, wood, "comfortable" in reviews); Parson King Wood Bed with Headboard (Bed, wood); Parson 6-Drawer Wood Dresser, 60" wide (Dresser, wood); Redonda Hardwood Rocking Chair (Chair, wood, "comfortable" in reviews)
   - After answering: "It was asked for comfortable wooden bedroom furniture, and it found it."

3. Ranking

| Place | Item | Match with what it was asked | Popularity | Final score |
|---|---|---|---|---|
| 1 | Stone & Beam Edmunds Leather Recliner | 85 | 12 | 97 |
| 2 | Stone & Beam Parson 6-Drawer Wood Dresser | 84 | 10 | 94 |
| 3 | Strathwood Redonda Hardwood Rocking Chair | 78 | 14 | 92 |
| 4 | Stone & Beam Parson King Wood Bed with Headboard | 79 | 10 | 89 |
| 5 | Rivet Eastport 7-Drawer Wood Dresser | 78 | 9 | 87 |

   Score = match + popularity. After answering: "It put the comfortable pieces first, as it was asked to."

**Screen 3, what broke first?**

Options: Wrong product, Invented detail, Brand mix-up, **Translation error** (right)

| Field | Model | Should say |
|---|---|---|
| Product | bedroom furniture | dresser |
| Details | material: wood, feature: comfortable | material: wood, room: bedroom |
| Searches | comfortable wood bedroom furniture | wooden bedroom dresser |

- Why: In Spanish, una cómoda is a dresser. The model read it as the adjective "comfortable".
- The rule: Translate the whole phrase, not word by word.
- Caught by the metric: Translation keeps the meaning
- The fix: Test translations with shoppers who speak the language.

## 7. End screen

| Layer that broke | What the page looks like | First thing to check |
|---|---|---|
| LLM understanding | Many items share one wrong idea, such as all brown or all sofas | Do the fields say what the shopper said? |
| Retrieval | Most items are right, with a few odd ones mixed in | Why did the odd ones match? |
| Ranking | Better items are there, but lower down | What pushed the poor ones up? |

These are clues, not proof. Always open the layers.

**Why Round 1 stays on layer 1:** half of these broke in understanding, and no later layer could repair them.

## 8. Files

| File | What it holds |
|---|---|
| `round-0-content.json` | Everything the browser needs, with no answers |
| `round-0-key.json` | Poor items, layer, cause, misread and notes. Keep it on the server. |
| `round-0-items.csv` | All 119 result items, with answers |
| `round-0-data.xlsx` | The same items plus one row per search with all three layers |
| `round-0-images.zip` | 123 product photos and their credits |
| `photo-credits.md` | Source, license and the file list |

## 9. What's real and what isn't

- **Real:** the photos, product names, brands and sizes, from the Amazon Berkeley Objects listings. Some names are shortened.
- **Made up:** prices, ratings, review counts, badges, ads, result counts and the engine's scores.
- The photos need the CC BY 4.0 credit wherever they're shown.
- No person outside this work has reviewed the answers yet, and a native speaker should check the Spanish search.
