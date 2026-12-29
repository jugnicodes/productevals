import type { CourseExtra } from "./types";

// Module 7: Evaluating retrieval-augmented generation
const m7: CourseExtra = {
  n: 7,
  minutes: 16,
  subskills: [
    { id: "retrieval", name: "Measure retrieval: Precision@k, Recall@k, MRR, NDCG and chunking", skill: "Evaluate by system type" },
    { id: "generation", name: "Judge generation: faithfulness, relevance, abstention", skill: "Evaluate by system type" },
    { id: "testset", name: "Build and filter a hard RAG question set", skill: "Build test data" },
  ],
  diagnostic: [
    {
      id: "d1", sub: "retrieval", type: "diag", level: 2,
      q: "A query retrieves 5 chunks and 3 of them are relevant. What is Precision@5?",
      key: "Precision@5 = relevant results in the top 5 ÷ 5 = 3 ÷ 5 = 0.60.",
      kw: [["0.6", "60%", "60 %", "3/5", "3 / 5", "3 ÷ 5", "three fifths", "3 out of 5"]],
      nudges: ["Precision asks: of what you returned, how much was useful? How many did you return, and how many were useful?", "So what is 3 divided by 5?"],
    },
    {
      id: "d2", sub: "retrieval", type: "diag", level: 3,
      q: "Three queries have their first relevant result at ranks 1, 3 and 2. What is MRR?",
      key: "Reciprocal ranks are 1, 1/3 and 1/2. Their average is (1 + 0.333 + 0.5) ÷ 3 ≈ 0.611.",
      kw: [["0.61", "0.611", "61%", "0.6111", "11/18"]],
      nudges: ["MRR averages 1 ÷ rank of the first relevant result. What is 1 ÷ rank for each of the three queries?", "You have 1, 0.333 and 0.5. What is their average?"],
    },
    {
      id: "d3", sub: "generation", type: "diag", level: 3,
      q: "An answer is wrong. Using only the trace, how do you tell whether retrieval or generation failed?",
      key: "Check whether the information needed to answer was in the retrieved context. If it was missing, retrieval failed. If it was there and the answer misread or contradicted it, generation failed.",
      kw: [["retriev", "context", "chunk"], ["missing", "not retrieved", "wasn't retrieved", "was not", "never", "present", "there", "contain"], ["misread", "contradict", "ignored", "misuse", "generation", "model"]],
      need: 2,
      nudges: ["What does the trace show you between the question and the answer?", "If the right clause appears in the retrieved chunks and the answer is still wrong, which part is to blame?"],
    },
  ],
  bank: [
    // retrieval
    {
      id: "r-predict-chunk", sub: "retrieval", type: "predict", level: 3,
      q: "You double chunk size from 512 to 1,024 tokens. What happens to recall, to precision and to token cost?",
      key: "Recall tends to rise because each chunk carries more surrounding context. Precision tends to fall because each chunk brings more irrelevant text. Token cost rises because more text goes to the model.",
      kw: [["recall"], ["precision"], ["token", "cost"], ["up", "rise", "increase", "higher", "more"], ["down", "fall", "drop", "lower", "noise", "less precise"]],
      need: 4,
      nudges: ["A bigger chunk holds more text around the clause. Is the clause more or less likely to be inside some retrieved chunk?", "And what else comes along inside that bigger chunk?", "Who pays for every extra token sent to the model?"],
      push: "Are you sure recall always rises? What could happen to ranking when every chunk is a long mix of topics?",
    },
    {
      id: "r-recall", sub: "retrieval", type: "apply", level: 2,
      q: "There are 10 relevant chunks for a question, and 6 of them appear in the top 10 results. What is Recall@10, and what does it tell you?",
      key: "Recall@10 = 6 ÷ 10 = 0.60. It says 40% of the needed information never reached the model, which matters when missing information is costly.",
      kw: [["0.6", "60%", "6/10", "6 ÷ 10", "6 out of 10"], ["missing", "missed", "coverage", "never reached", "not found", "didn't", "40%", "four"]],
      need: 1,
      nudges: ["Recall asks: of everything relevant, how much did you find? What fraction is that here?", "What happens to an answer that needs one of the 4 chunks you didn't find?"],
    },
    {
      id: "r-ndcg", sub: "retrieval", type: "explain", level: 3,
      q: "When would you report NDCG@k rather than MRR?",
      key: "When relevance has levels and the order of the whole list matters. MRR only looks at the first relevant result; NDCG rewards putting the most relevant items highest across the top k.",
      kw: [["order", "ranking", "rank", "position"], ["levels", "graded", "more relevant", "degrees", "some are more", "whole list", "all results", "entire"], ["first", "only one", "mrr"]],
      need: 2,
      nudges: ["MRR looks at how many results in each list?", "If the exact clause is at rank 3 and a loosely related clause is at rank 1, does MRR notice anything wrong?"],
    },
    {
      id: "r-comps", sub: "retrieval", type: "apply", level: 4,
      q: "In Photo-to-Listing the comps lookup returns a $240 Rookie Parallel sale for a $38 base card. What retrieval check would catch this, and where would you fix it?",
      key: "Measure Precision@k on comps that match the same card and edition. It's an entity-specific retrieval failure, so fix the lookup's metadata filter for edition and variant, not the price writer.",
      kw: [["precision", "relevan"], ["edition", "same card", "variant", "parallel", "entity", "exact card"], ["filter", "metadata", "lookup", "retriev", "query"]],
      need: 2,
      nudges: ["Is the $240 sale a relevant comp for this card? What makes a comp relevant?", "Which step chose that sale: the comps lookup or the step that wrote the price?", "What field could the lookup filter on to exclude other editions?"],
    },
    // generation
    {
      id: "g-flaw-recall", sub: "generation", type: "flaw", level: 3,
      q: "Find the flaw: \"Recall@10 rose from 0.60 to 0.85, so our answers are better now.\"",
      key: "Retrieval scores don't prove answer quality. The model can still misread or ignore the right context, and more chunks can add noise. Measure answer correctness and faithfulness on the same questions before claiming improvement.",
      kw: [["answer", "generation", "end to end", "end-to-end", "downstream"], ["measure", "check", "evaluate", "faithful", "correct", "doesn't guarantee", "not guarantee", "doesn't prove", "not prove", "doesn't mean"]],
      nudges: ["What does Recall@10 measure: the chunks or the answer?", "Could the model have the right chunk and still answer wrongly?", "So what would you have to measure to say answers are better?"],
      push: "Suppose answer correctness also rose. Is there anything else that could have got worse with 10 chunks instead of 5?",
    },
    {
      id: "g-faithful", sub: "generation", type: "explain", level: 2,
      q: "The context says \"Either party may terminate this agreement by providing 30 days' written notice.\" The answer says \"Either party can terminate immediately without notice.\" Which generation dimension fails, and why?",
      key: "Faithfulness: the answer contradicts the retrieved context, so its claim is not supported by the evidence it was given. Retrieval worked; generation failed.",
      kw: [["faithful", "grounded", "groundedness", "unsupported", "not supported", "contradict"]],
      nudges: ["Was the right clause retrieved?", "Is the answer's claim supported by that clause? Which metric checks whether claims are supported by the context?"],
    },
    {
      id: "g-abstain", sub: "generation", type: "apply", level: 3,
      q: "A user asks \"What is the penalty for early termination?\" and the contract names no penalty. What should a good answer do, and which metric scores it?",
      key: "It should say the contract doesn't specify a penalty instead of inventing one. That is scored by abstention accuracy (declining when the context can't support an answer).",
      kw: [["doesn't specify", "does not specify", "not specified", "no penalty", "say", "decline", "abstain", "not mentioned", "doesn't mention", "not in the contract", "don't know", "can't find", "cannot find"], ["abstention", "abstain", "refus", "hallucination", "declin"]],
      need: 2,
      nudges: ["If the contract is silent, what is the honest answer?", "What do we call it when a RAG system correctly declines because the context isn't enough? There is a metric for it."],
    },
    {
      id: "g-amendment", sub: "generation", type: "connect", level: 4,
      q: "The contract assistant cites the original agreement's 30-day notice and misses the amendment that changed it to 60 days. The answer is faithful to what it retrieved. Which part failed, and which metric shows it?",
      key: "Retrieval failed: the amendment never reached the model, so faithfulness passes while correctness fails. Context recall (or Recall@k on the needed documents) shows it; fix retrieval with version metadata and amendment-aware search.",
      kw: [["retriev", "context recall", "recall"], ["amendment", "version", "missing", "never", "didn't fetch", "not fetch", "not retrieved"]],
      need: 2,
      nudges: ["Did the model misread anything it was given?", "So where did the 60-day information get lost?", "Which metric checks whether the needed information was retrieved at all?"],
    },
    // test set
    {
      id: "t-unanswerable", sub: "testset", type: "explain", level: 3,
      q: "Why include questions your knowledge base can't answer?",
      key: "They test whether the system abstains instead of hallucinating. Without them you never measure hallucination resistance, and real users will ask such questions.",
      kw: [["hallucinat", "invent", "make up", "made up", "fabricat"], ["abstain", "decline", "say it doesn't know", "admit", "refus", "not in", "no answer", "can't answer"]],
      need: 1,
      nudges: ["What does a fluent model tend to do when the answer isn't in its context?", "If every test question is answerable, can you ever see that behavior?"],
    },
    {
      id: "t-hard", sub: "testset", type: "apply", level: 3,
      q: "Turn \"What is the termination notice period?\" into one multi-hop question and one temporal question.",
      key: "Multi-hop: \"What is the termination notice period, and what happens if neither party gives notice before renewal?\" Temporal: \"What was the original notice period, and how did the latest amendment change it?\"",
      kw: [["and", "also", "then", "plus", "both"], ["amend", "original", "changed", "before", "after", "latest", "previous", "over time", "version", "when", "date", "year"]],
      need: 2,
      nudges: ["A multi-hop question needs two facts to be combined. What second fact could you pair with the notice period?", "A temporal question asks how something changed over time. What in a contract changes over time?"],
    },
    {
      id: "t-connect", sub: "testset", type: "connect", level: 3,
      q: "How is a synthetic question set like the evaluation tuples from Module 3, and what extra check does it need?",
      key: "Both link an input to the expected behavior so you can compare it with what happened. Synthetic pairs are written by a model, so each question and reference answer must be verified against the source document before it counts as ground truth.",
      kw: [["expected", "input", "tuple", "reference"], ["verif", "check against", "validate", "source", "human review", "ground truth", "review"]],
      nudges: ["What does a tuple hold besides the input?", "Who wrote the reference answers in a synthetic set, and can they be wrong?"],
    },
    {
      id: "t-flaw-synth", sub: "testset", type: "flaw", level: 2,
      q: "Find the flaw: \"We generated 2,000 Q&A pairs with an LLM, so we can use them as ground truth right away.\"",
      key: "Generated pairs can be unsupported, ambiguous, duplicated or wrong. Validate each one against the source and with human review, filter for coverage and difficulty, and only then treat them as ground truth. Quality beats size.",
      kw: [["verif", "validat", "review", "filter", "spot-check", "audit"], ["unsupported", "ambiguous", "duplicat", "error", "hallucin", "incorrect", "against the source", "not grounded", "made up"]], need: 1,
      nudges: ["Who wrote the reference answers?", "What happens to your scores if 5% of those answers are wrong?"],
    },
  ],
  edge: {
    id: "l5-edge", sub: "generation", type: "edge", level: 5,
    q: "Two versions of a contract give different notice periods: the original says 30 days, a later amendment says 60. What should the system answer, and how would you score it?",
    key: "It should answer from the version in force (the latest amendment, 60 days), cite it, and ideally note that the original said 30 days. Score it on correctness against the effective version, citation accuracy, and whether it surfaced the conflict instead of silently picking one or blending them.",
    kw: [["amend", "latest", "current", "effective", "most recent", "newer", "60"], ["cite", "citation", "source"], ["conflict", "both", "note", "flag", "mention", "original", "30"]],
    need: 2,
    nudges: ["Which document governs today: the original or the amendment?", "How would the user know where the number came from?", "Should the answer hide that the number changed?"],
  },
  teachBack: {
    id: "l5-teach", sub: "retrieval", type: "teach", level: 5,
    q: "Explain to a new PM why a high retrieval score doesn't prove the answers are right. Use an example.",
    key: "Retrieval metrics only say the right chunks were fetched. The model can still misread, ignore or contradict them, or answer without enough context, so you also score generation: correctness, faithfulness, citations and abstention. Example: the termination clause is retrieved at rank 1, but the answer says notice isn't required.",
    kw: [["retriev", "fetch", "chunk", "found"], ["misread", "ignore", "contradict", "generation", "model", "answer"], ["faithful", "correct", "groundedness", "citation", "measure", "score", "abstain"]],
    need: 3,
    nudges: ["What exactly does a retrieval metric look at?", "What can still go wrong after the right chunk arrives?", "What would you measure on the answer itself?"],
  },
  quiz: [
    { q: "Of the top 5 results, 3 are relevant. What is Precision@5?", options: ["0.30", "0.60", "0.75", "Can't tell without total relevant count"], answer: 1, why: "Precision@k = relevant in top k ÷ k = 3 ÷ 5 = 0.60. Recall would need the total relevant count.", section: "7.5" },
    { q: "First relevant results appear at ranks 1, 2 and 4 across three queries. What is MRR?", options: ["0.583", "0.333", "0.700", "2.33"], answer: 0, why: "(1 + 0.5 + 0.25) ÷ 3 = 0.583.", section: "7.5" },
    { q: "The right clause was retrieved, but the answer contradicts it. Which part failed?", options: ["Retrieval", "Chunking", "Generation", "The question set"], answer: 2, why: "The evidence reached the model and was misused: a faithfulness (generation) failure.", section: "7.9" },
    { q: "What does increasing chunk overlap mainly protect against?", options: ["High token cost", "A key sentence being split across two chunks", "Unanswerable questions", "Duplicate documents"], answer: 1, why: "Overlap lets a sentence like the termination clause survive whole in at least one chunk.", section: "7.7" },
    { q: "The contract names no early-termination penalty. The assistant states a 10% fee. Which metric catches this most directly?", options: ["Precision@k", "Abstention accuracy and faithfulness", "NDCG@k", "Latency"], answer: 1, why: "It should have declined; inventing a fee is an unsupported claim.", section: "7.4" },
  ],
  cards: [
    { title: "Find it, then use it", body: "A RAG answer can fail twice: fetching the wrong text, or misusing the right text. Score retrieval and generation separately so you fix the part that broke." },
    { title: "Know when not to answer", body: "When the source is silent, the right answer is \"it doesn't say\". Unanswerable questions in your test set are how you measure that." },
  ],
};

export default m7;
