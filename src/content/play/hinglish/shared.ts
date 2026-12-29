// Shared, public content for the Hinglish search story (case 13-02).
// Figures come from Case Studies/13-02-hinglish-search/hinglish-search-answer-key-data.xlsx unless marked illustrative.

export const STORE_NAME = "Bazaarly";


/** Impact sheet: weekly cost works out only at 1,000,000 searches a week (0.056 × ₹12 × 1,000,000 = ₹6.72 lakh). */
export const VOLUME = { perWeek: 1_000_000, perDay: Math.round(1_000_000 / 7) };

export const SPREAD = {
  rate: 0.056, // Impact F1: "A color or gender word is lost"
  slices: [ // Same intent, scored: 200 intents × 5 languages
    { name: "English", pass: 0.97 },
    { name: "Hindi (Devanagari)", pass: 0.845 },
    { name: "Tamil-English", pass: 0.72 },
    { name: "Hinglish", pass: 0.685 },
    { name: "Bengali-English", pass: 0.685 },
  ],
};

/** Concept deck: plain-words cards unlocked as the learner plays. `act` and `at` say where each unlocks. */
export type Concept = { id: string; term: string; plain: string; example: string; act: number; at: string };
export const CONCEPTS: Concept[] = [
  { id: "trace", term: "Trace", plain: "A saved record of every step the AI took for one request.", example: "For “vellai shirt gents ku office” you saw what Understand, Retrieve and Rank & show each did.", act: 1, at: "worked" },
  { id: "step", term: "Pipeline step", plain: "One box in the system with one job. Search here has three: Understand, Retrieve, Rank & show.", example: "Understand turns words into filters; Retrieve fetches; Rank & show orders the page.", act: 1, at: "worked" },
  { id: "first", term: "First failure", plain: "Read top to bottom and stop at the first step that went wrong. That is the one to fix.", example: "“vellai” vanished in Understand, so every later step looked guilty but wasn't.", act: 1, at: "worked" },
  { id: "downstream", term: "Don't blame downstream", plain: "A step that did its job well on bad input isn't the cause.", example: "Retrieve found nothing for a Devanagari rewrite: it searched exactly what it was given.", act: 1, at: "r1" },
  { id: "passes", term: "Record passes", plain: "Note the searches that worked too, so you know how often the system works, not only when it fails.", example: "“gulabi saree” → pink sarees. Nothing broke, and that's worth writing down.", act: 1, at: "r1" },
  { id: "open", term: "Open coding", plain: "Writing a short note in your own words for each trace, before you have categories.", example: "“Brand became a colour” and “jhola became handbag” are open codes.", act: 1, at: "r2" },
  { id: "axial", term: "Axial coding", plain: "Grouping your open-coded notes into a few named failure modes.", example: "“chappal → shoes” and “orna → scarf” go together as “product type changes”.", act: 2, at: "wall" },
  { id: "saturation", term: "Saturation", plain: "The point where reading more traces stops turning up new kinds of failure. That's when you can stop.", example: "New modes per 10 failures went 5, 1, 0, 0: stop after batch 3.", act: 2, at: "saturation" },
  { id: "mode", term: "Failure mode", plain: "A named, countable kind of failure, named by its cause, not its symptom.", example: "“Mixed language read as Hindi”, not “zero results”.", act: 2, at: "merge" },
  { id: "rubric", term: "Rubric", plain: "A set of metrics, one per error pattern you found, each defined in detail so anyone checking gives the same verdict.", example: "Six patterns became six metrics: O1, O2, O3, O4, T1, G1.", act: 2, at: "metrics" },
  { id: "rubricline", term: "Rubric line (a metric)", plain: "One written check: a rule, what counts, what doesn't, examples on both sides, and a ruling on the hard case.", example: "O2 · Colour and gender survive.", act: 2, at: "anatomy" },
  { id: "binary", term: "Binary criterion", plain: "A check with only two answers: pass or fail. Reviewers agree far more often than on a 1–5 scale.", example: "“Every colour word reaches the fields”, not “rate attribute quality 1–5”.", act: 2, at: "qualities" },
  { id: "levels", term: "Must · Must never · Should", plain: "How hard a line is. Must never is a hard line; Should is nice to have.", example: "O1 product type: Must never. X1 misspellings: Should.", act: 2, at: "levels" },
  { id: "severity", term: "Severity", plain: "How much a failure hurts, 1 to 4. It weights what you fix first.", example: "O5 (an empty page) is severity 4: zero results means zero sales.", act: 2, at: "levels" },
  { id: "edge", term: "Edge ruling", plain: "A hard case decided once, in advance, and written into the rubric line.", example: "“tiffin” → “lunch box” passes.", act: 2, at: "court" },
  { id: "drift", term: "Criteria drift", plain: "Your rubric changes after you read real outputs. That's normal, and it's why you read first.", example: "Price words, mixed language and brand names were only added in v2.", act: 2, at: "drift" },
  { id: "agreement", term: "Inter-reviewer agreement", plain: "How often reviewers give the same verdict. Sharper definitions raise it.", example: "The panel went from 88% to 95.7% to 100% across three rounds.", act: 2, at: "reviewers" },
  { id: "enriched", term: "Enriched set", plain: "A test set loaded with hard cases on purpose. Its failure rate is not the production rate.", example: "25.6% of the labelled set fails; production is 2–6% per mode.", act: 2, at: "autopsy" },
  { id: "routing", term: "Code or judge", plain: "Send each rubric line to the cheapest checker that can do it. Code for exact checks, an LLM judge only where meaning is needed.", example: "8 of 10 lines run as code. O1 and T2 need a judge.", act: 3, at: "route" },
  { id: "targeted", term: "Targeted inputs", plain: "A test set written on purpose to cover every line and every slice, instead of random logs.", example: "200 intents × 5 languages, plus typos, brands and price words.", act: 3, at: "inputs" },
  { id: "judgeprompt", term: "Judge prompt", plain: "Instructions for an LLM that checks one rubric line: one job, labelled inputs, the definition, what not to count, examples, reason first, a fixed PASS/FAIL output.", example: "Your rubric line is most of your judge prompt.", act: 3, at: "janatomy" },
  { id: "tprtnr", term: "Catch rate and pass rate", plain: "Catch rate (TPR): how many real failures the judge flags. Pass rate (TNR): how many good outputs it lets through. You need both.", example: "v1 passed 95% of good rewrites but caught only 27% of failures.", act: 3, at: "results" },
  { id: "confusion", term: "Confusion matrix", plain: "Four counts comparing the judge with the experts: failures caught, failures missed, good outputs passed, good outputs flagged.", example: "v3 on dev: 155 caught, 25 missed, 171 passed, 9 flagged.", act: 3, at: "results" },
  { id: "leak", term: "Answer leak", plain: "The expected answer sneaks into the judge's input. It scores perfectly in testing and fails in production.", example: "“EXPERT LABEL: {label}” in the prompt.", act: 3, at: "bugs" },
  { id: "splits", term: "Dev, validation, test", plain: "Tune on dev. Check on validation. Open test once, at the end, and report that number.", example: "J1: 360 dev, 120 validation, 120 test.", act: 3, at: "splits" },
  { id: "variance", term: "Run-to-run noise", plain: "The same judge on the same items can give different verdicts. Small changes in a rate may be noise.", example: "35 of 600 J1 verdicts flipped between two identical runs.", act: 3, at: "flip" },
];

/* Generic question items, graded on the server by id. */
export type Ctx =
  | { type: "query"; lang: string; words: string[]; rewrite: string }
  | { type: "pair"; a: string; b: string }
  | { type: "def"; text: string; note?: string }
  | { type: "case"; line: string; text: string }
  | { type: "review"; line: string; what: string; votes: { reviewer: string; verdict: string; critique: string }[] }
  | { type: "trace"; lang: string; query: string; gloss?: string; language: string; rewrite: string; fields: string[]; category: string; saw: string }
  | { type: "text"; text: string }
  | { type: "prompt"; label: string; text: string }
  | { type: "doctor"; line: string; note?: string; query: string; out: string; votes: { reviewer: string; verdict: string; says: string }[] };
export type Item = { id: string; prompt: string; ctx?: Ctx; options: string[]; wager?: boolean };
