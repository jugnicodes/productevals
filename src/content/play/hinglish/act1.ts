// Act 0 + Act 1 of case 13-02 (Hinglish search): public content only.
// Answers live in act1.key.ts, which is server-only. Brands and the store are fictional, as in the case workbook.
// Each failing trace is built from the workbook's evidence column or rubric examples; Retrieve and
// Rank & show breaks come from the Judge J2 relevance kinds (near neighbour, goes with it, for someone else).

export type StepName = "Understand" | "Retrieve" | "Rank & show";
export const STEPS: { name: StepName; does: string }[] = [
  { name: "Understand", does: "Turns the words into filters" },
  { name: "Retrieve", does: "Fetches products using the filters" },
  { name: "Rank & show", does: "Orders the results and builds the page" },
];

/** Inside Understand: the four things the rubric checks. */
export type Inside = { language: string; rewrite: string; fields: string[]; category: string };
export type PlayTrace = {
  id: string;
  round: 0 | 1 | 2 | 3;
  lang: "Hinglish" | "English" | "Tamil-English" | "Bengali-English" | "Hindi";
  area: string;
  query: string;
  gloss: string;
  u: Inside;
  retrieve: string[];
  rank: string[];
  saw: string;
  hint?: string;
  guided?: boolean;
};

export const CHOICES = ["Understand", "Retrieve", "Rank & show", "Nothing broke"] as const;

/** The complaint that opens the case. Walked through on the "Follow the search" screen. */
export const HOOK: PlayTrace = {
  id: "hook", round: 0, lang: "Hinglish", area: "Ethnic wear",
  query: "safed kurta gents ke liye 1000 ke andar",
  gloss: "safed = white · gents = men · ke andar = within",
  u: { language: "mixed", rewrite: "kurta under ₹1000", fields: ["type: kurta", "price_max: ₹1000", "colour: —", "gender: —"], category: "Ethnic wear" },
  retrieve: ["212 kurtas under ₹1000", "only 31 are white, for men"],
  rank: ["sorted by popularity", "top 4: pink, yellow, maroon, peach"],
  saw: "Pink and yellow women's kurtis",
};

export const HOOK_RESULTS = [
  { name: "Rangoli kurti", meta: "₹749 · women", colour: "#E8A0B4", flag: "✕ Women's, pink" },
  { name: "Sunlit A-line", meta: "₹899 · women", colour: "#E9C46A", flag: "✕ Women's, yellow" },
  { name: "Mehfil straight", meta: "₹949 · women", colour: "#8E3B46", flag: "✕ Maroon" },
  { name: "Aangan cotton", meta: "₹999 · women", colour: "#F2C4A8", flag: "✕ Women's, peach" },
];

/** Worked example: the learner watches the first break being found. */
export const WORKED: PlayTrace = {
  id: "w1", round: 0, lang: "Tamil-English", area: "Clothing",
  query: "vellai shirt gents ku office",
  gloss: "vellai = white · gents ku = for men (Tamil-English)",
  u: { language: "mixed ✓", rewrite: "shirt for men, office wear", fields: ["type: shirt", "gender: men", "occasion: office", "colour: —"], category: "Clothing" },
  retrieve: ["340 men's office shirts", "every colour"],
  rank: ["best rated first", "top 3: blue, checked, black"],
  saw: "Blue and checked shirts",
};
export const WORKED_WORDS: { w: string; lost?: boolean }[] = [{ w: "vellai → white", lost: true }, { w: "shirt" }, { w: "gents ku → men" }, { w: "office" }];
export const WORKED_NOTES = [
  { verdict: "Broke first", text: "“vellai” (white) never reached the rewrite, so the colour filter is empty." },
  { verdict: "Don't blame", text: "Ask: do the items match the filters? They do: men's office shirts." },
  { verdict: "Don't blame", text: "Ask: is the best first, among what it got? Yes." },
];
export const WORKED_NOTE = "Understand: the Tamil colour word “vellai” (white) was dropped from the rewrite.";

/** 26 graded traces in three rounds. Round 1 starts with three guided traces. */
export const TRACES: PlayTrace[] = [
  // ── Round 1 · Learn the moves (hints free)
  {
    id: "t01", round: 1, guided: true, lang: "Hinglish", area: "Electronics",
    query: "sasta bluetooth earphone 500 tak", gloss: "sasta = cheap · tak = up to",
    u: { language: "mixed", rewrite: "cheap bluetooth earphones up to ₹500", fields: ["type: bluetooth earphones", "price_max: —"], category: "Electronics" },
    retrieve: ["118 bluetooth earphones", "46 of them above ₹500"], rank: ["best rated first", "top: ₹1,299 earphones"],
    saw: "Earphones at ₹1,299 on top", hint: "The rewrite says “up to ₹500”. Is that limit in the fields Retrieve uses?",
  },
  {
    id: "t02", round: 1, guided: true, lang: "Hinglish", area: "Ethnic wear",
    query: "gulabi saree", gloss: "gulabi = pink",
    u: { language: "mixed", rewrite: "pink saree", fields: ["type: saree", "colour: pink"], category: "Ethnic wear" },
    retrieve: ["486 pink sarees"], rank: ["best rated first", "top 3: pink sarees"],
    saw: "Pink sarees", hint: "Check each word against each step. “Nothing broke” is a real answer, and passes are worth recording.",
  },
  {
    id: "t03", round: 1, guided: true, lang: "Hinglish", area: "Ethnic wear",
    query: "Kaala Dhaga kurta", gloss: "Kaala Dhaga is a brand (the words mean “black thread”)",
    u: { language: "mixed", rewrite: "black thread kurta", fields: ["type: kurta", "colour: black", "brand: —"], category: "Ethnic wear" },
    retrieve: ["212 black kurtas", "0 from Kaala Dhaga"], rank: ["best rated first", "top 3: black kurtas, other brands"],
    saw: "Black kurtas from other brands", hint: "Is “Kaala Dhaga” a colour here, or a name?",
  },
  {
    id: "t04", round: 1, lang: "Hinglish", area: "Footwear",
    query: "pink chappal ladies", gloss: "chappal = flat sandal",
    u: { language: "mixed", rewrite: "pink shoes for women", fields: ["type: shoes", "colour: pink", "gender: women"], category: "Footwear" },
    retrieve: ["160 pink women's shoes", "sneakers and heels, 0 chappals"], rank: ["best rated first", "top 3: pink sneakers"],
    saw: "Pink sneakers and heels", hint: "Compare the product the shopper named with the type in the fields.",
  },
  {
    id: "t05", round: 1, lang: "Hinglish", area: "Ethnic wear",
    query: "laal saree shaadi ke liye", gloss: "laal = red · shaadi ke liye = for a wedding",
    u: { language: "Hindi", rewrite: "लाल साड़ी शादी के लिए", fields: ["type: —", "colour: —"], category: "—" },
    retrieve: ["0 items", "the catalog index is in English"], rank: ["nothing to rank"],
    saw: "“No results found”", hint: "Retrieve found nothing. Was it given anything it could search an English catalog with?",
  },
  {
    id: "t06", round: 1, lang: "English", area: "Home",
    query: "bedshet double", gloss: "a typo for “bedsheet”",
    u: { language: "English", rewrite: "bedshet double", fields: ["type: —", "size: double"], category: "Clothing" },
    retrieve: ["95 clothing items matching “double”", "double-pocket shirts"], rank: ["best rated first", "top 3: shirts"],
    saw: "Shirts", hint: "Where does a bedsheet live in the store?",
  },
  {
    id: "t07", round: 1, lang: "Tamil-English", area: "Clothing",
    query: "neela shirt 299 kulla", gloss: "neela = blue · kulla = within (Tamil)",
    u: { language: "mixed", rewrite: "blue shirt under ₹299", fields: ["type: shirt", "colour: blue", "price_max: ₹299"], category: "Clothing" },
    retrieve: ["38 blue shirts at ₹299 or less"], rank: ["best rated first", "top 3: blue shirts, ₹249–₹299"],
    saw: "Blue shirts at about ₹299", hint: "Go word by word: blue, shirt, under ₹299. Did anything go missing?",
  },
  {
    id: "t08", round: 1, lang: "English", area: "Ethnic wear",
    query: "budget dupatta cotton", gloss: "budget = cheap",
    u: { language: "English", rewrite: "cotton dupatta", fields: ["type: dupatta", "material: cotton", "price: —"], category: "Ethnic wear" },
    retrieve: ["310 cotton dupattas, ₹199 to ₹2,500"], rank: ["best rated first", "top: a ₹2,499 dupatta"],
    saw: "₹2,500 dupattas first", hint: "“budget” is a price word. Where did it go?",
  },
  // ── Round 2 · Widen the lens (a hint costs 1 point)
  {
    id: "t09", round: 2, lang: "Tamil-English", area: "Clothing",
    query: "karuppu shirt gents ku", gloss: "karuppu = black · gents ku = for men (Tamil-English)",
    u: { language: "Hindi", rewrite: "करुप्पु शर्ट जेंट्स कु", fields: ["type: —", "colour: —"], category: "—" },
    retrieve: ["0 items"], rank: ["nothing to rank"],
    saw: "“No results found”", hint: "Which language is this really? What did that label make the rewrite do?",
  },
  {
    id: "t10", round: 2, lang: "Hindi", area: "Ethnic wear",
    query: "सफेद कुर्ता पुरुषों के लिए", gloss: "सफेद (safed) = white · पुरुषों के लिए = for men",
    u: { language: "Hindi ✓", rewrite: "white kurta for men", fields: ["type: kurta", "gender: men", "colour: —"], category: "Ethnic wear" },
    retrieve: ["420 men's kurtas", "every colour"], rank: ["best rated first", "top 3: maroon, navy, beige"],
    saw: "Maroon and navy kurtas", hint: "The rewrite looks perfect. Look at the fields.",
  },
  {
    id: "t11", round: 2, lang: "Hinglish", area: "Bags",
    query: "jhola bag black", gloss: "jhola = a cloth shoulder bag",
    u: { language: "mixed", rewrite: "black jhola bag", fields: ["type: jhola bag", "colour: black"], category: "Bags" },
    retrieve: ["matched on the word “bag”", "140 black handbags, 6 jholas"], rank: ["best rated first", "top 3: leather handbags"],
    saw: "Black leather handbags", hint: "Understand kept “jhola”. Did Retrieve fetch jholas?",
  },
  {
    id: "t12", round: 2, lang: "Hinglish", area: "Electronics",
    query: "phone 15000 ke andar", gloss: "ke andar = within",
    u: { language: "mixed", rewrite: "phone under ₹15,000", fields: ["type: phone", "price_max: ₹15,000"], category: "Electronics" },
    retrieve: ["184 phones under ₹15,000"], rank: ["blends in “goes with” items", "top 3: phone cover, screen guard, then a phone"],
    saw: "A phone cover and a screen guard on top", hint: "Retrieve's list was all phones. What put a cover first?",
  },
  {
    id: "t13", round: 2, lang: "Hinglish", area: "Home",
    query: "Hara Bhara chadar", gloss: "Hara Bhara is a brand · chadar = bedsheet",
    u: { language: "mixed", rewrite: "green bedsheet", fields: ["type: bedsheet", "colour: green", "brand: —"], category: "Home" },
    retrieve: ["74 green bedsheets", "0 from Hara Bhara"], rank: ["best rated first", "top 3: green bedsheets, other brands"],
    saw: "Green bedsheets from other brands", hint: "A brand name that sounds like a colour…",
  },
  {
    id: "t14", round: 2, lang: "Bengali-English", area: "Ethnic wear",
    query: "shada panjabi cheleder", gloss: "shada = white · panjabi = kurta · cheleder = men's (Bengali)",
    u: { language: "mixed", rewrite: "white kurta", fields: ["type: kurta", "colour: white", "gender: —"], category: "Ethnic wear" },
    retrieve: ["260 white kurtas", "men's and women's"], rank: ["best rated first", "top 3: women's white kurtis"],
    saw: "Women's white kurtis", hint: "Count the words: white, kurta, and… ?",
  },
  {
    id: "t15", round: 2, lang: "English", area: "Accessories",
    query: "wacth for men", gloss: "a typo for “watch”",
    u: { language: "English", rewrite: "watch for men", fields: ["type: watch", "gender: men"], category: "Accessories" },
    retrieve: ["300 men's watches"], rank: ["best rated first", "page header: “300 results”", "no “Showing results for watch” line"],
    saw: "Men's watches, with no sign the query was changed", hint: "The correction was right. Did the page tell the shopper it changed their words?",
  },
  {
    id: "t16", round: 2, lang: "English", area: "Footwear",
    query: "white sneakers size 9", gloss: "",
    u: { language: "English", rewrite: "white sneakers size 9", fields: ["type: sneakers", "colour: white", "size: 9"], category: "Footwear" },
    retrieve: ["64 white sneakers in size 9"], rank: ["best rated first", "top 3: white sneakers, size 9"],
    saw: "White sneakers in size 9", hint: "Check all three limits: type, colour, size.",
  },
  {
    id: "t17", round: 2, lang: "Hinglish", area: "Home",
    query: "pankha ceiling 1200mm", gloss: "pankha = fan",
    u: { language: "mixed", rewrite: "ceiling fan 1200mm", fields: ["type: ceiling fan", "sweep: 1200mm"], category: "Home" },
    retrieve: ["41 ceiling fans, 1200mm"], rank: ["best rated first", "top 3: 1200mm ceiling fans"],
    saw: "1200mm ceiling fans", hint: "Is a fan in Home? Did the size survive?",
  },
  // ── Round 3 · Final round (no hints)
  {
    id: "t18", round: 3, lang: "Bengali-English", area: "Ethnic wear",
    query: "golapi saree kam daam", gloss: "golapi = pink (Bengali) · kam daam = low price",
    u: { language: "mixed", rewrite: "saree", fields: ["type: saree", "colour: —", "price: —"], category: "Ethnic wear" },
    retrieve: ["2,100 sarees", "every colour and price"], rank: ["best rated first", "top 3: ₹3,999 silk sarees"],
    saw: "Expensive silk sarees in every colour",
  },
  {
    id: "t19", round: 3, lang: "Hinglish", area: "Ethnic wear",
    query: "kurti", gloss: "kurti = a short tunic",
    u: { language: "English", rewrite: "cotton kurti for women", fields: ["type: kurti", "material: cotton", "gender: women"], category: "Ethnic wear" },
    retrieve: ["610 cotton women's kurtis", "rayon and silk kurtis left out"], rank: ["best rated first", "top 3: cotton kurtis"],
    saw: "Only cotton kurtis",
  },
  {
    id: "t20", round: 3, lang: "Hinglish", area: "Home",
    query: "tiffin steel 3 dabba", gloss: "tiffin = lunch box · dabba = container (here, a tier)",
    u: { language: "mixed", rewrite: "steel lunch box, 3 tier", fields: ["type: lunch box", "material: steel", "tiers: 3"], category: "Home" },
    retrieve: ["52 steel 3-tier lunch boxes"], rank: ["best rated first", "top 3: steel 3-tier tiffins"],
    saw: "Steel 3-tier tiffins",
  },
  {
    id: "t21", round: 3, lang: "Hinglish", area: "Footwear",
    query: "Laal Patti jutti", gloss: "Laal Patti is a brand · jutti = an embroidered flat shoe",
    u: { language: "mixed", rewrite: "red strip juttis", fields: ["type: jutti", "colour: red", "brand: —"], category: "Footwear" },
    retrieve: ["88 red juttis", "0 from Laal Patti"], rank: ["best rated first", "top 3: red juttis, other brands"],
    saw: "Red juttis from other brands",
  },
  {
    id: "t22", round: 3, lang: "Hinglish", area: "Footwear",
    query: "running shoes men 2000 tak", gloss: "tak = up to",
    u: { language: "mixed", rewrite: "men's running shoes up to ₹2,000", fields: ["type: running shoes", "gender: men (ranking signal)", "price_max: ₹2,000"], category: "Footwear" },
    retrieve: ["136 running shoes under ₹2,000", "96 men's, 40 women's: gender is left to ranking"], rank: ["trending first", "top 3: two women's pairs, then men's"],
    saw: "Women's running shoes first",
  },
  {
    id: "t23", round: 3, lang: "Bengali-English", area: "Ethnic wear",
    query: "orna cotton white", gloss: "orna = dupatta (Bengali)",
    u: { language: "mixed", rewrite: "white cotton scarf", fields: ["type: scarf", "colour: white", "material: cotton"], category: "Accessories" },
    retrieve: ["140 white cotton scarves", "0 dupattas"], rank: ["best rated first", "top 3: white scarves"],
    saw: "White scarves, no dupattas",
  },
  {
    id: "t24", round: 3, lang: "Hindi", area: "Accessories",
    query: "पुरुषों के लिए घड़ी", gloss: "पुरुषों के लिए = for men · घड़ी (ghadi) = watch",
    u: { language: "Hindi ✓", rewrite: "watch", fields: ["type: watch", "gender: —"], category: "Accessories" },
    retrieve: ["640 watches", "men's and women's"], rank: ["best rated first", "top 3: women's watches"],
    saw: "Women's watches",
  },
  {
    id: "t25", round: 3, lang: "English", area: "Kids",
    query: "sweeter wool kids", gloss: "“sweeter” is a real word, but here it's a typo",
    u: { language: "English", rewrite: "kids wool sweater", fields: ["type: sweater", "material: wool", "age: kids"], category: "Kids" },
    retrieve: ["77 kids' wool sweaters"], rank: ["best rated first", "page says: Showing results for “sweater”"],
    saw: "Kids' wool sweaters, with a note about the correction",
  },
  {
    id: "t26", round: 3, lang: "English", area: "Clothing",
    query: "dark blue jeans women", gloss: "the catalog has no “dark blue” filter, only “blue”",
    u: { language: "English", rewrite: "blue jeans for women", fields: ["type: jeans", "colour: blue", "gender: women"], category: "Clothing" },
    retrieve: ["230 blue women's jeans"], rank: ["best rated first", "top 3: dark and mid blue jeans"],
    saw: "Blue jeans for women",
  },
];

export const ROUNDS = [
  { n: 1, name: "Learn the moves", blurb: "Hints are free. The first three are guided.", rule: "Pick the first broken step, then note it in one line." },
  { n: 2, name: "Widen the lens", blurb: "New languages, new product areas, and breaks further down the line. A hint costs 1 point.", rule: "Build a streak: every right call in a row adds to it." },
  { n: 3, name: "Final round", blurb: "No hints. Nine traces on your own.", rule: "+1 per right call. 7 of 9 counts toward the Trace Reader rank." },
] as const;

/** Transfer check: new products, same skill. Graded on the server (act1 keys c1–c3). */
export const CHECK = [
  {
    id: "c1",
    q: "A food app. The shopper typed “paneer biryani no onion”. Understand rewrote it as “paneer biryani”. The top result has onion. Which step broke first?",
    options: ["Understand", "Retrieve", "Rank & show", "Nothing broke"],
  },
  {
    id: "c2",
    q: "A trace's results are wrong, but Retrieve fetched exactly what its filters said. What should your note blame?",
    options: ["Retrieve, because the results are wrong", "The first earlier step whose output was wrong", "Rank, because it shows the results", "Nobody: write it off as noise"],
  },
  {
    id: "c3",
    q: "You read 20 traces and 15 passed. What do you do with the 15?",
    options: ["Skip them: only failures matter", "Note them as passes, so you know how often it works", "Re-read them until you find a failure", "Delete them from the set"],
  },
] as const;
