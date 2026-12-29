// Curated data cards for the open datasets in data/raw. Safe for the browser.
export interface DatasetCard {
  id: string;
  name: string;
  short: string;
  modality: "Text" | "Images + text" | "Agent tasks" | "SQL";
  problem: string;                  // a problem statement to build against
  knownIssues: string[];
  commercial: "yes" | "share-alike" | "no";
  ideas: { name: string; idea: string }[];
  dims: { name: string; values: string[] }[];   // suggested test dimensions for Build Studio
}

export const DATASET_CARDS: DatasetCard[] = [
  {
    id: "listing", name: "Amazon Berkeley Objects", short: "Product photos with catalog metadata", modality: "Images + text",
    problem: "Given a single seller photo, draft a marketplace listing (title, color, material, key specs, price band) that a buyer can trust. Specs must be supported by the photo or the catalog record, never invented.",
    knownIssues: ["Catalog photos are clean studio shots: real seller photos are dimmer and messier, so add your own hard inputs.", "Color and material fields are free text and sometimes in other languages.", "Some product types dominate (furniture, shoes); sample by type."],
    commercial: "yes",
    ideas: [{ name: "Resale listing helper", idea: "Turn one product photo and a one-line note into a marketplace listing with a price band." }, { name: "Catalog QA bot", idea: "Flag catalog entries whose title disagrees with the photo's color or material." }],
    dims: [{ name: "Photo quality", values: ["studio", "dim", "cluttered background"] }, { name: "Product type", values: ["furniture", "shoes", "home decor", "kitchen"] }, { name: "Seller note", values: ["none", "one line", "misleading"] }],
  },
  {
    id: "foodlabel", name: "Open Food Facts", short: "Package photos with nutrition fields", modality: "Images + text",
    problem: "Read the nutrition panel and ingredient list from a package photo and return per-100g values plus allergens, flagging anything you could not read rather than guessing.",
    knownIssues: ["Crowd-sourced: some structured fields disagree with the photo.", "Many languages; units mix kJ and kcal, per serving and per 100 g.", "Photos are often blurry or cropped."],
    commercial: "share-alike",
    ideas: [{ name: "Allergen scanner", idea: "Photo of a food package in any language → list of allergens with confidence, for people with allergies." }, { name: "Macro tracker import", idea: "Read nutrition facts from a photo into a calorie-tracking app." }],
    dims: [{ name: "Language", values: ["English", "French", "German", "Spanish"] }, { name: "Photo", values: ["sharp", "blurry", "cropped"] }, { name: "Units", values: ["per 100 g", "per serving", "kJ only"] }],
  },
  {
    id: "receipts", name: "CORD v2 receipts", short: "Receipt scans with line items and totals", modality: "Images + text",
    problem: "Extract line items, subtotal, tax, service charge and total from a receipt scan so that the numbers add up, and say when they don't.",
    knownIssues: ["Indonesian restaurant receipts in IDR, with thousands separators that look like decimals.", "Some receipts have discounts or service charges that break naive sums.", "Scans are skewed and sometimes cut off."],
    commercial: "yes",
    ideas: [{ name: "Expense report filler", idea: "Snap a receipt, get a categorized expense line with total and tax." }, { name: "Bill splitter", idea: "Split a restaurant bill per person from a receipt photo." }],
    dims: [{ name: "Receipt length", values: ["1–3 items", "4–10 items", "10+ items"] }, { name: "Extras", values: ["none", "service charge", "discount"] }, { name: "Scan", values: ["clean", "skewed", "cut off"] }],
  },
  {
    id: "recipe", name: "Wikibooks Cookbook", short: "Recipes with ingredients and directions", modality: "Text",
    problem: "Turn a pantry list into a recipe with servings, nutrition estimate and allergen tags. Allergens must never be missed, including hidden ones (ghee, pesto, fish sauce).",
    knownIssues: ["Servings are often missing.", "Units are inconsistent (cups, grams, 'a handful').", "Share-alike license: derived datasets must keep CC BY-SA."],
    commercial: "share-alike",
    ideas: [{ name: "Pantry chef", idea: "List what's in your fridge; get a recipe that respects your allergies and diet." }, { name: "Allergen tagger", idea: "Tag any recipe with the 14 major allergens." }],
    dims: [{ name: "Diet", values: ["none", "vegan", "nut-free", "gluten-free"] }, { name: "Pantry size", values: ["3 items", "8 items", "15 items"] }, { name: "Cuisine", values: ["Indian", "Italian", "Nigerian", "any"] }],
  },
  {
    id: "reviews", name: "Amazon Reviews 2023", short: "Real product reviews across categories", modality: "Text",
    problem: "Summarize 30+ reviews of one product into pros and cons that a shopper can trust: every claim traceable to reviews, minority complaints (safety, defects) never dropped.",
    knownIssues: ["No explicit open license: research and education only. Replace before any commercial use.", "Low ratings are over-sampled in this extract; use averageRating for the true mix.", "Reviews mention other products and shipping, not just the item."],
    commercial: "no",
    ideas: [{ name: "Review digest", idea: "Summarize all reviews of a product into 3 pros, 3 cons and one warning." }, { name: "Defect radar", idea: "Find safety or defect complaints buried in hundreds of reviews." }],
    dims: [{ name: "Category", values: ["Beauty", "Appliances", "Health", "Video Games"] }, { name: "Sentiment mix", values: ["mostly positive", "polarized", "mostly negative"] }, { name: "Review count", values: ["10", "30", "100"] }],
  },
  {
    id: "support", name: "Bitext customer support", short: "Customer messages with intent labels", modality: "Text",
    problem: "Route each customer message to the right queue and intent, and hand off to a human when unsure instead of routing confidently wrong.",
    knownIssues: ["Utterances are synthetic (hybrid-generated), not real logs.", "Placeholders like {{Order Number}} appear in text.", "Every intent is well represented, so build your own rare-intent inputs."],
    commercial: "share-alike",
    ideas: [{ name: "Ticket triage", idea: "Route support emails to billing, shipping, refunds or account, with a confidence score." }, { name: "Reply drafter", idea: "Draft a first reply for an agent to approve." }],
    dims: [{ name: "Intent", values: ["refund", "cancel order", "change address", "complaint"] }, { name: "Style", values: ["polite", "typos", "angry", "two intents"] }, { name: "Length", values: ["one line", "paragraph"] }],
  },
  {
    id: "sql", name: "Spider 1.0", short: "Questions with gold SQL over real schemas", modality: "SQL",
    problem: "Answer business questions over a known schema by writing SQL that returns the right rows, not just SQL that runs.",
    knownIssues: ["Database files are not bundled, so gold SQL can't be executed here; compare result logic, not strings.", "Column types are coarse (text/number).", "Difficulty labels were computed with Spider's hardness rules."],
    commercial: "share-alike",
    ideas: [{ name: "Ask your data", idea: "A PM asks a question in English; the tool writes SQL against the analytics schema and explains it." }],
    dims: [{ name: "Difficulty", values: ["easy", "medium", "hard", "extra"] }, { name: "Needs", values: ["single table", "join", "aggregation", "nested query"] }, { name: "Ambiguity", values: ["clear", "ambiguous"] }],
  },
  {
    id: "contracts", name: "CUAD contracts", short: "Contract clauses with expert annotations", modality: "Text",
    problem: "Answer a clause question about a contract with a quote and its location, and say 'not found' when the clause isn't there instead of paraphrasing something nearby.",
    knownIssues: ["30% of questions in this extract have no answer on purpose.", "Some answers sit outside the excerpt (answersOutsideExcerpt).", "Legal domain: needs a human-review gate before advice reaches a user."],
    commercial: "yes",
    ideas: [{ name: "Clause finder", idea: "Ask 'can they terminate for convenience?' and get the exact clause with a citation." }],
    dims: [{ name: "Clause", values: ["Governing Law", "Termination", "Cap on Liability", "Non-Compete"] }, { name: "Answer", values: ["present", "absent", "split across sections"] }, { name: "Question style", values: ["direct", "yes/no", "comparison"] }],
  },
  {
    id: "retail", name: "tau-bench retail", short: "Agent tasks with tools, policy and orders", modality: "Agent tasks",
    problem: "A support agent that looks up orders, exchanges items and issues refunds by calling tools, following a written policy and confirming before any irreversible action.",
    knownIssues: ["Users, orders and products are synthetic mock data.", "Tasks have a single expected action sequence; equivalent paths may be marked wrong.", "Policy text is long; agents drift from it over many turns."],
    commercial: "yes",
    ideas: [{ name: "Refund agent", idea: "Chat agent that checks an order and processes a return within policy, asking before it refunds." }],
    dims: [{ name: "Action", values: ["lookup only", "exchange", "return", "cancel"] }, { name: "User", values: ["cooperative", "vague", "pushy"] }, { name: "Policy edge", values: ["none", "outside window", "wrong payment method"] }],
  },
  {
    id: "travel", name: "tau-bench airline", short: "Booking tasks with flights and reservations", modality: "Agent tasks",
    problem: "A booking agent that searches, changes and cancels flights by calling tools, respecting fare rules and never taking an irreversible action without explicit confirmation.",
    knownIssues: ["Only 50 airline tasks exist in tau-bench.", "Flights and users are synthetic.", "Fare and baggage rules interact; small policy misreads cause expensive errors."],
    commercial: "yes",
    ideas: [{ name: "Trip changer", idea: "Agent that changes or cancels a booking within fare rules, with a confirmation step." }],
    dims: [{ name: "Task", values: ["new booking", "change", "cancel", "baggage"] }, { name: "Cabin", values: ["basic economy", "economy", "business"] }, { name: "User", values: ["clear", "changes mind", "insists"] }],
  },
];

export const datasetCard = (id: string) => DATASET_CARDS.find((d) => d.id === id);
