// Public case catalog: safe to ship to the browser (no answers here).
export type Level = "Easy" | "Easy to medium" | "Medium" | "Medium to advanced" | "Advanced";
export interface CaseMeta {
  id: string;
  num: number;
  title: string;
  product: string;
  tagline: string;
  level: Level;
  plan: "free" | "pro";
  minutes: [number, number];
  skills: string[];
  kind: string; // the AI skill exercised
  data: { name: string; url: string; license: string };
  hard: string;
  solved?: boolean;
  hero?: boolean;
  accent: string;
}

export const CATALOG: CaseMeta[] = [
  {
    id: "recipe", num: 1, title: "Recipe creator", product: "PantryChef", tagline: "Turns a pantry list into a recipe with nutrition and allergen tags.",
    level: "Easy", plan: "free", minutes: [2, 3], kind: "Structured generation", skills: ["Evals as the living spec", "Error analysis"],
    data: { name: "Open recipe corpus", url: "", license: "see data card" },
    hard: "Allergen and unit errors hidden behind a clean format check", solved: true, accent: "#0F7B6C",
  },
  {
    id: "reviews", num: 2, title: "Review summarizer", product: "Gist", tagline: "Summarizes hundreds of product reviews into pros and cons.",
    level: "Easy", plan: "free", minutes: [2, 3], kind: "Summarization", skills: ["Error analysis", "Judges"],
    data: { name: "Amazon Reviews 2023 (McAuley Lab)", url: "https://amazon-reviews-2023.github.io/", license: "research use" },
    hard: "Invented claims and ignored minority complaints", accent: "#7A4B00",
  },
  {
    id: "support", num: 3, title: "Support ticket triage", product: "Routa", tagline: "Routes and tags customer emails to the right queue.",
    level: "Easy", plan: "free", minutes: [2, 3], kind: "Classification", skills: ["Doubt the number", "Error analysis"],
    data: { name: "Bitext customer support", url: "https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset", license: "CDLA-Sharing-1.0" },
    hard: "Long-tail intents and confident wrong routing", accent: "#6B3FA0",
  },
  {
    id: "listing", num: 4, title: "Photo to listing", product: "SnapSell", tagline: "Snap a product photo, get a priced marketplace listing — published for you.",
    level: "Easy to medium", plan: "free", minutes: [3, 6], kind: "Multimodal agent", skills: ["All five skills", "Human-in-the-loop"],
    data: { name: "Amazon Berkeley Objects", url: "https://amazon-berkeley-objects.s3.amazonaws.com/index.html", license: "CC BY 4.0" },
    hard: "Wrong color or material, invented specs, auto-published prices", solved: true, hero: true, accent: "#3346D3",
  },
  {
    id: "foodlabel", num: 5, title: "Food label reader", product: "LabelLens", tagline: "Reads nutrition and ingredients from package photos.",
    level: "Medium", plan: "pro", minutes: [3, 4], kind: "Vision extraction", skills: ["Error analysis", "Judges", "HITL"],
    data: { name: "Open Food Facts", url: "https://world.openfoodfacts.org", license: "ODbL / CC BY-SA" },
    hard: "Blurry photos, multilingual labels, unit mix-ups", accent: "#C23B16",
  },
  {
    id: "receipts", num: 6, title: "Receipt extraction", product: "Tallyo", tagline: "Pulls totals, tax and line items from receipt scans.",
    level: "Medium", plan: "pro", minutes: [3, 4], kind: "Document extraction", skills: ["Code checks vs judges", "Gates"],
    data: { name: "CORD v2", url: "https://huggingface.co/datasets/naver-clova-ix/cord-v2", license: "CC BY 4.0" },
    hard: "Totals that don't add up, missing line items", accent: "#B4235A",
  },
  {
    id: "sql", num: 7, title: "Text-to-SQL analyst", product: "AskData", tagline: "Answers business questions by writing SQL.",
    level: "Medium to advanced", plan: "pro", minutes: [4, 5], kind: "Code generation", skills: ["Execution checks", "Slices"],
    data: { name: "Spider", url: "https://yale-lily.github.io/spider", license: "CC BY-SA 4.0" },
    hard: "Plausible SQL that returns the wrong rows", accent: "#2B2F36",
  },
  {
    id: "contracts", num: 8, title: "Contract Q&A (RAG)", product: "ClauseFinder", tagline: "Answers clause questions with citations.",
    level: "Advanced", plan: "pro", minutes: [4, 6], kind: "RAG with citations", skills: ["Faithfulness judges", "Retrieval evals"],
    data: { name: "CUAD", url: "https://www.atticusprojectai.org/cuad", license: "CC BY 4.0" },
    hard: "Unfaithful citations, missed exceptions, retrieval misses", accent: "#0F5E8C",
  },
  {
    id: "retail", num: 9, title: "Retail support agent", product: "Refundly", tagline: "Multi-turn agent that checks orders and issues refunds.",
    level: "Advanced", plan: "pro", minutes: [5, 6], kind: "Tool-using agent", skills: ["Agent evals", "HITL", "Policy"],
    data: { name: "tau-bench retail", url: "https://github.com/sierra-research/tau-bench", license: "MIT" },
    hard: "Policy breaks, wrong tool arguments, no confirmation", accent: "#7A4B00",
  },
  {
    id: "travel", num: 10, title: "Travel booking agent", product: "Wayfare", tagline: "Searches, changes and books flights.",
    level: "Advanced", plan: "pro", minutes: [5, 6], kind: "Tool-using agent", skills: ["Irreversible actions", "Drift"],
    data: { name: "tau-bench airline", url: "https://github.com/sierra-research/tau-bench", license: "MIT" },
    hard: "Irreversible actions and drift across a conversation", accent: "#3346D3",
  },
];

export const caseMeta = (id: string) => CATALOG.find((c) => c.id === id);

export const STATIONS = [
  { n: 1, short: "Product", title: "Understand the product", skill: 0, verb: "Read the brief and predict where it breaks" },
  { n: 2, short: "Criteria", title: "Write failure criteria", skill: 0, verb: "Build the rubric: criteria, severity, and who checks what" },
  { n: 3, short: "Inputs", title: "Build targeted inputs", skill: 0, verb: "Design the test set that would catch the risky slices" },
  { n: 4, short: "Doubt", title: "Doubt the team's number", skill: 1, verb: "Find out why the dashboard's pass rate is wrong" },
  { n: 5, short: "Label", title: "Label traces and name failures", skill: 1, verb: "Label the 60-trace queue by hand" },
  { n: 6, short: "Judge", title: "Build and calibrate a judge", skill: 2, verb: "Write an LLM judge and check it against your labels" },
  { n: 7, short: "Rank", title: "Rank failures by rate × cost", skill: 4, verb: "Decide what to fix first" },
  { n: 8, short: "Fixes", title: "Run fixes and catch the regression", skill: 4, verb: "Pick fixes, re-run, and spot what got worse" },
  { n: 9, short: "Gates", title: "Gates, drift and human review", skill: 3, verb: "Set release gates, drift alerts and HITL rules" },
  { n: 10, short: "Ship", title: "Make the ship call", skill: 4, verb: "Ship, canary or hold — and write the memo" },
] as const;

export const SKILLS = [
  { id: 0, name: "Evals as the living spec", stations: [1, 2, 3] },
  { id: 1, name: "Error analysis on real traces", stations: [4, 5] },
  { id: 2, name: "Building and calibrating AI judges", stations: [6] },
  { id: 3, name: "Human-in-the-loop design", stations: [9] },
  { id: 4, name: "Launch and roadmap calls", stations: [7, 8, 10] },
];
