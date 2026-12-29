import type { CourseExtra } from "./types";

const m12: CourseExtra = {
  n: 12,
  minutes: 20,
  subskills: [
    { id: "fix", name: "Picking the fix for the failure type", skill: "Improve" },
    { id: "compare", name: "Comparing variants without regressions", skill: "Improve" },
    { id: "cost", name: "Cutting cost: models, tokens, caching, cascades", skill: "Improve" },
  ],
  diagnostic: [
    {
      id: "d1", sub: "fix", type: "diag", level: 2,
      q: "Instructions are misunderstood, but the model clearly can do the task. Where do you start?",
      key: "Prompt refinement: clearer instructions, role, constraints, output format and examples. It's the lowest-effort fix and the model already has the capability.",
      kw: [["prompt refin", "refine the prompt", "refining the prompt", "clarif", "clearer", "rewrite", "reword", "instruction", "few-shot", "example", "role", "constraint", "improve the prompt", "better prompt", "prompt engineering", "prompting", "change the prompt", "edit the prompt"]],
      nudges: ["If the model can do it, is the capability the problem?", "Which lever in the low-effort tier changes how instructions are understood?"],
    },
    {
      id: "d2", sub: "cost", type: "diag", level: 3,
      q: "A smaller model cuts cost per call by 40%, but success falls from 90% to 70%. Did cost per successful task improve? Would you ship it?",
      key: "Yes on cost: 0.6c ÷ 0.7 ≈ 0.86c per success versus c ÷ 0.9 ≈ 1.11c, about 23% lower. But don't ship on cost alone: 20 points more failures hurt users, and failures may need retries or human cleanup that the per-call cost hides. Check the quality bar first.",
      kw: [["yes", "improv", "lower", "cheaper", "0.86", "0.857", "23"], ["quality", "failures", "users", "bar", "don't ship", "dont ship", "not ship", "wouldn't", "would not", "retry", "harm"]],
      nudges: ["Work it out: what is cost ÷ success rate for each option?", "Now that you have the number, what about the 20% more users who get a failed task?"],
      push: "What if each failure triggers a retry on the big model? Does the saving survive?",
    },
    {
      id: "d3", sub: "cost", type: "diag", level: 3,
      q: "A cascade's small model answers 80% of requests itself. Which two numbers tell you whether that's good?",
      key: "False acceptance: how often the small model keeps a request it got wrong (end-to-end success on the requests it kept), and routing/escalation accuracy, together with final task success and average cost.",
      kw: [["false accept", "wrong", "kept", "accuracy of the small", "success on"], ["routing", "escalat", "cost", "final", "end-to-end", "overall success"]],
      need: 2,
      nudges: ["If the small model keeps 80%, how many of those does it get wrong?", "What do you need to know about the 20% it escalates, or the total bill?"],
    },
  ],
  bank: [
    // doc teaching questions
    {
      id: "t-predict", sub: "cost", type: "predict", level: 3,
      q: "You move the customer's query to the top of the prompt, above the system instructions. What happens to the cache hit rate?",
      key: "It collapses. Caching reuses a stable prefix; with the changing query first, the prefix differs on every request, so the stable instructions after it can't be reused.",
      kw: [["drop", "fall", "collapse", "zero", "lower", "miss", "worse", "breaks"], ["prefix", "stable", "first", "changes", "dynamic", "every request"]],
      need: 1,
      nudges: ["Caching reuses which part of the prompt: the beginning or the end?", "If the very first tokens differ on every request, what can be reused?"],
    },
    {
      id: "t-explain", sub: "cost", type: "explain", level: 3,
      q: "Why is cost per successful task a better measure than cost per call?",
      key: "It counts whether the work got done. Cheap calls that fail, retry or need several calls per task can cost more per success, so per-call cost can make a worse system look cheaper.",
      kw: [["success", "done", "complet", "fail"], ["retry", "several calls", "multiple", "per task", "cheaper", "misleading", "hide"]],
      need: 1,
      nudges: ["What does a cheap call that fails cost you?", "If a task needs four calls, what does the per-call price miss?"],
    },
    {
      id: "t-flaw", sub: "fix", type: "flaw", level: 3,
      q: "Find the flaw: \"Retrieval is irrelevant, so let's fine-tune a bigger model.\"",
      key: "The fix doesn't reach the cause. Irrelevant retrieval is a retrieval problem: improve chunking, embeddings, hybrid search, reranking or metadata filters first; a bigger model can't use information it was never given.",
      kw: [["retriev", "rerank", "chunk", "embedding", "filter", "search"], ["cause", "not the model", "won't help", "can't use", "never given", "high effort", "expensive", "wrong lever"]],
      need: 1,
      nudges: ["Which component produced the irrelevant results?", "Can a better model answer well from the wrong documents?"],
    },
    {
      id: "t-apply", sub: "cost", type: "apply", level: 4,
      q: "In Photo-to-Listing, which steps could a smaller model handle, and which need a stronger one?",
      key: "Smaller: formatting the listing, simple categorization, edition or field extraction from clear text, checks like 'price over $100'. Stronger (or a vision-capable model): judging condition from the photo and pricing from comps; deterministic code for the price gate. Decide by measured accuracy per step.",
      kw: [["format", "title", "categor", "extract", "simple", "field"], ["condition", "photo", "vision", "pric", "comp", "judg"], ["measur", "accuracy", "test", "code", "deterministic"]],
      need: 2,
      nudges: ["Which steps are close to classification or formatting?", "Which step needs fine visual judgment that has gone wrong before?"],
    },
    {
      id: "t-connect", sub: "fix", type: "connect", level: 4,
      q: "How does the strategy table in 12.11 depend on the failure taxonomy from Module 3?",
      key: "The table maps a failure type and its root cause to a lever, so you need the taxonomy and root-cause analysis first; without knowing whether a failure is instructions, retrieval, tools or capability, you can't pick the lowest-effort fix that reaches it.",
      kw: [["failure type", "taxonomy", "category", "root cause", "cause"], ["lever", "fix", "strategy", "choose", "pick", "map"]],
      need: 2,
      nudges: ["The left column of the table is a list of what?", "Where in the course did you learn to name those problems?"],
    },
    // extra practice: fix
    {
      id: "x-fix-workflow", sub: "fix", type: "apply", level: 3,
      q: "The shopping agent keeps losing the budget between steps and calls the catalog API three times per query. Which tier of fix do you reach for, and what specifically?",
      key: "Medium effort, workflow changes: better memory/state for constraints, a deterministic validation step that checks price before accepting output, and orchestration to remove unnecessary tool calls.",
      kw: [["workflow", "orchestrat", "architecture", "medium"], ["validat", "check", "memory", "state", "deterministic"], ["tool call", "remove", "fewer", "unnecessary", "redundant"]],
      need: 2,
      nudges: ["Is this a single-prompt problem, or something that repeats across steps?", "What could check the budget without trusting the LLM?"],
    },
    {
      id: "x-fix-model", sub: "fix", type: "explain", level: 4,
      q: "When is a model-level change (a different model, fine-tuning) the right fix?",
      key: "When the failure is a missing capability that prompts and workflow changes can't reach, such as code-mixed language understanding, and you have quality training data, evaluation sets and capacity to maintain it.",
      kw: [["capabil", "can't do", "cannot do", "missing", "domain", "language"], ["prompt", "workflow", "simpler", "tried", "can't reach", "not enough"]],
      need: 2,
      nudges: ["What has to be true about cheaper fixes first?", "What kind of failure can't a better prompt solve?"],
    },
    // compare
    {
      id: "x-cmp-baseline", sub: "compare", type: "explain", level: 3,
      q: "Why must every variant be judged on the same evaluation set as the baseline?",
      key: "Otherwise differences could come from the data rather than the change. The same set makes the comparison fair and exposes regressions on cases that used to pass.",
      kw: [["same set", "same eval", "same data", "same test", "same question", "same input", "fair", "apples", "confound", "not the change", "rather than the change"], ["regress", "used to pass", "previously pass", "baseline"]], need: 1,
      nudges: ["If version B is tested on easier inputs, what does its higher score prove?", "How would you notice a case that used to pass and now fails?"],
    },
    {
      id: "x-cmp-total", sub: "compare", type: "flaw", level: 3,
      q: "Find the flaw: \"The new prompt fixed 30 failures and the total went from 80% to 80.5%, so it's a small win; ship it.\"",
      key: "A flat total with 30 fixes means about 29 new failures appeared: regressions are hiding in the total. Compare per input, find which cases broke and in which slice, before shipping.",
      kw: [["regress", "new failures", "broke", "hidden", "hiding", "worse"], ["per input", "per case", "slice", "which", "case by case", "compare"]],
      need: 2,
      nudges: ["If 30 cases got fixed but the total barely moved, what else happened?", "How would you find the cases that newly fail?"],
    },
    {
      id: "x-cmp-cost", sub: "compare", type: "apply", level: 4,
      q: "You compare prompt A and a shorter prompt B. List what you'd measure to decide, beyond accuracy.",
      key: "Task success and constraint satisfaction, regressions per slice, safety, tokens per request, latency, and cost per successful task, all on the same set.",
      kw: [["token", "length"], ["latency", "speed"], ["cost per success", "cost"], ["regress", "slice", "safety", "constraint"]],
      need: 3,
      nudges: ["What did shortening the prompt probably save?", "What might it have broken that accuracy alone doesn't show?"],
    },
    {
      id: "x-cmp-distill", sub: "compare", type: "predict", level: 4,
      q: "A distilled student matches the teacher's attribute extraction on the test set. What could still go wrong once it ships?",
      key: "It may fail on unseen products, incomplete descriptions or rarer categories the training data didn't cover, and it may have copied teacher mistakes. Test on unseen and varied examples and against human-reviewed references.",
      kw: [["unseen", "new", "rare", "coverage", "incomplete", "robust"], ["teacher", "mistake", "error", "human", "reference"]],
      need: 1,
      nudges: ["Where did the student's training labels come from?", "What inputs might production send that the test set lacks?"],
    },
    {
      id: "x-cmp-regsuite", sub: "compare", type: "connect", level: 4,
      q: "After a cost optimization saves 35%, what must run before you deploy, and why does Module 9 care?",
      key: "The full regression suite (quality, safety, constraint and slice checks) through the CI quality gates, because savings must not cost quality or safety; Module 9's gates block changes that break critical thresholds.",
      kw: [["regression", "suite", "full"], ["gate", "ci", "threshold", "safety", "quality"]],
      need: 2,
      nudges: ["What protects what used to work?", "Which mechanism from Module 9 blocks a release automatically?"],
    },
    // cost extra
    {
      id: "x-cost-tokens", sub: "cost", type: "apply", level: 3,
      q: "A support agent sends 15,000 tokens of history with every reply. What do you change, and what must you check afterwards?",
      key: "Summarize the history (to around 1,500 tokens) keeping the issue, troubleshooting so far and relevant preferences; then check task success and context retention didn't drop, alongside tokens, cost and latency.",
      kw: [["summar", "compress", "trim", "shorten", "only relevant"], ["retention", "success", "quality", "didn't lose", "drop", "critical"]],
      need: 2,
      nudges: ["Does the reply need every word of every earlier turn?", "How would you know the summary dropped something important?"],
    },
  ],
  edge: {
    id: "l5-edge", sub: "compare", type: "edge", level: 5,
    q: "Edge case: a distilled student matches the teacher on your test set, but the teacher was wrong on 5% of those examples. How would you detect that the student learned the errors?",
    key: "Score both against independent human-verified labels rather than against the teacher: if the student agrees with the teacher exactly where the teacher is wrong, it inherited the errors. Check error overlap on the 5%, and test on unseen examples.",
    kw: [["human", "independent", "ground truth", "verified", "reference"], ["overlap", "same mistakes", "where the teacher", "agree", "inherit", "copied", "5%"]],
    need: 2,
    nudges: ["If you grade the student against the teacher, can you ever see the teacher's mistakes?", "On the 5% where the teacher is wrong, what would a copying student do?"],
  },
  teachBack: {
    id: "l5-teach", sub: "fix", type: "teach", level: 5,
    q: "Teach-back: explain to a new PM why the cheapest fix that reaches the cause beats the most powerful one.",
    key: "Fixes that don't reach the root cause waste effort and often don't work (a bigger model can't fix missing retrieval). The lowest-effort fix that reaches the cause is faster, cheaper, less risky and easy to measure; escalate to bigger changes only when evidence shows it's needed.",
    kw: [["cause", "root"], ["cheap", "effort", "fast", "risk"], ["measur", "evidence", "escalat", "only when"]],
    need: 2,
    nudges: ["What happens if a powerful fix targets the wrong component?", "What do you gain by trying the small fix first?"],
  },
  quiz: [
    {
      q: "Output format is inconsistent, but the content is right. Where do you start?",
      options: ["Fine-tune the model", "Structured outputs and validation", "A model cascade", "A bigger model"],
      answer: 1, why: "The strategy table maps inconsistent formats to structured outputs and validation.", section: "12.11",
    },
    {
      q: "A smaller model costs 40% less per call, but success drops from 90% to 70%. What happens to cost per successful task?",
      options: ["It rises by about 30%", "It's unchanged", "It falls by about 23% (0.6c/0.7 vs c/0.9), though quality got worse", "It falls by 40%"],
      answer: 2, why: "0.857c vs 1.111c per success is about 23% lower, but 20 points more failures is a quality question you still have to answer.", section: "12.3",
    },
    {
      q: "To maximize prompt-cache hits, how should you order a prompt?",
      options: ["User query first, then instructions", "Stable instructions and tool definitions first, dynamic content after", "Randomize the order", "Put retrieved documents first"],
      answer: 1, why: "Caching reuses a stable prefix, so stable content goes first.", section: "12.6",
    },
    {
      q: "In a model cascade, what's 'false acceptance'?",
      options: ["The large model refusing a request", "The small model keeping a request it got wrong instead of escalating", "A user accepting a bad answer", "A cache returning an old answer"],
      answer: 1, why: "Weak routing lets the small model answer hard requests badly.", section: "12.9",
    },
    {
      q: "What's the recommended order of attack?",
      options: ["Fine-tune, then prompt, then analyze", "Analyze traces, fix data and deterministic logic, refine prompts, improve retrieval and workflow, then model choice and cost levers", "Switch to the biggest model first", "Cut cost first, then fix accuracy"],
      answer: 1, why: "Start with the lowest-effort change that reliably reaches the root cause.", section: "12.11",
    },
  ],
  cards: [
    { title: "The cheapest fix that reaches the cause", body: "Name the failing component first, then pick the lowest-effort lever that touches it. A bigger model can't fix retrieval it never saw." },
    { title: "Cost per success, not per call", body: "Divide cost by tasks that actually succeeded. A 40% cheaper call that drops success from 90% to 70% is ~23% cheaper per success, but you've still traded away quality." },
  ],
};

export default m12;
