import type { CourseExtra } from "./types";

// Module 4: Collaborative evaluation and human annotation
export const m4: CourseExtra = {
  n: 4,
  minutes: 22,
  subskills: [
    { id: "kappa", name: "Measure agreement with kappa", skill: "Build checks you can trust" },
    { id: "align", name: "Run an alignment session that improves the rubric", skill: "Build checks you can trust" },
    { id: "setup", name: "Design an independent annotation workflow", skill: "Find failures" },
  ],
  diagnostic: [
    {
      id: "d1", sub: "kappa", type: "diag", level: 2,
      q: "Two reviewers agree on 90 of 100 labels. Is the rubric reliable? What would you check first?",
      key: "Not necessarily. 90% raw agreement ignores chance: if most labels are Pass, reviewers agree often by luck. Check the label distribution and a chance-adjusted metric such as Cohen's kappa, and look at the disagreements themselves.",
      kw: [["chance", "luck", "kappa", "by accident"], ["distribution", "imbalanc", "most are pass", "mostly pass", "base rate", "skew", "kappa"]],
      need: 1,
      nudges: [
        "Suppose 95 of the 100 outputs really are Pass. How often would two reviewers agree if they both just wrote Pass every time?",
        "What does raw agreement leave out that a metric like kappa puts back in?",
      ],
    },
    {
      id: "d2", sub: "kappa", type: "diag", level: 3,
      q: "Observed agreement is 0.85 and chance agreement is 0.65. What is kappa, and how would you describe it?",
      key: "κ = (0.85 − 0.65) ÷ (1 − 0.65) = 0.20 ÷ 0.35 ≈ 0.57, which is moderate agreement on the common scale (0.41–0.60).",
      kw: [["0.57", ".57", "0,57", "57"], ["moderate"]],
      need: 1,
      nudges: [
        "Kappa compares the agreement above chance with the most agreement above chance you could get. What is each of those here?",
        "You have 0.20 above chance out of a possible 0.35. What fraction is that?",
      ],
    },
    {
      id: "d3", sub: "kappa", type: "diag", level: 3,
      q: "95% of your labels are Pass. Why might kappa be low even when reviewers rarely disagree, and what would you show alongside it?",
      key: "With 95% Pass, chance agreement is already very high, so the few disagreements (often on the rare Fails) eat most of the room above chance and kappa drops. Show the confusion matrix and the label distribution, and agreement on the Fail class specifically.",
      kw: [["chance", "expected agreement", "pe"], ["confusion", "distribution", "fail class", "the fails", "per class", "matrix"]],
      need: 2,
      nudges: [
        "If 95% of labels are Pass, what is the chance agreement roughly? How much room above it is left?",
        "Where do the few disagreements probably sit: on the common Pass labels or the rare Fail ones? What table would show that?",
      ],
    },
  ],
  bank: [
    // doc teaching questions
    {
      id: "t-predict", sub: "setup", type: "predict", level: 3,
      q: "Reviewers can see each other's labels before they finish. What happens to agreement, and to what it means?",
      key: "Agreement goes up because reviewers anchor on each other, but it stops meaning the rubric is clear. It now measures copying, not independent judgment, so it hides real ambiguity.",
      kw: [["anchor", "copy", "influence", "follow", "conform", "bias"], ["inflat", "goes up", "higher", "rise", "increase"], ["meaningless", "not independent", "hide", "no longer", "doesn't mean", "doesnt mean", "misleading", "false"]],
      need: 2,
      nudges: [
        "If you can see my label before you decide, how independent is your label?",
        "Agreement is supposed to tell you whether the rubric is clear. If agreement is high because people copied, what has it actually measured?",
      ],
      push: "Are you sure that's always bad? Wouldn't showing labels help junior reviewers learn faster?",
    },
    {
      id: "t-explain", sub: "setup", type: "explain", level: 3,
      q: "Why don't three AI annotators that agree count as independent validation?",
      key: "They often share training data, model families or prompts, so they share the same blind spots and biases. Their agreement can be agreement on the same mistake. Check them against human-labeled samples.",
      kw: [["share", "same model", "same training", "same bias", "correlated", "same blind", "same prompt", "similar"], ["human", "same mistake", "wrong together", "not ground truth", "blind spot"]],
      need: 1,
      nudges: [
        "What would three copies of the same model, given the same prompt, do on a case the model gets wrong?",
        "What is missing from a set of judges that all learned from similar data?",
      ],
    },
    {
      id: "t-flaw", sub: "align", type: "flaw", level: 4,
      q: "\"Kappa was 0.45, so the reviewers who disagreed with the lead need retraining.\" What's the flaw?",
      key: "It assumes the lead is right and the disagreement is reviewer error. Low kappa usually points to a vague rubric or genuinely hard cases. Look at the disagreements in an alignment session and fix the guidelines; don't treat every disagreement as a mistake.",
      kw: [["rubric", "guideline", "criteria", "ambigu", "vague", "definition"], ["lead", "not always right", "assum", "senior", "mistake", "error", "disagreement is data"]],
      need: 1,
      nudges: [
        "What are the possible reasons two careful people label the same output differently?",
        "Why should the lead's label count as the truth here?",
      ],
    },
    {
      id: "t-apply", sub: "kappa", type: "apply", level: 3,
      q: "Two reviewers score empathy from 1 to 5. Which agreement metric do you use, and why?",
      key: "Weighted Cohen's kappa, because the scores are ordinal: a 4 vs 5 disagreement is less serious than a 1 vs 5, and weighting gives partial credit for near-misses.",
      kw: [["weighted"], ["ordinal", "order", "near", "closer", "1 vs 5", "partial", "distance", "worse than"]],
      need: 1,
      nudges: [
        "Is a 4-versus-5 disagreement as bad as a 1-versus-5 disagreement?",
        "Plain kappa treats every disagreement the same. Which variant doesn't?",
      ],
    },
    {
      id: "t-connect", sub: "align", type: "connect", level: 4,
      q: "How does an alignment session change the failure-mode rubric you wrote in Module 3?",
      key: "Disagreements show where a failure-mode definition is ambiguous. The session sharpens definitions, adds what counts and what doesn't, adds borderline examples and edge-case rules, and records the change so traces get re-labeled under the new version.",
      kw: [["definition", "sharpen", "clarif", "what counts", "criteria"], ["example", "edge", "borderline"], ["version", "record", "re-label", "relabel", "document"]],
      need: 2,
      nudges: [
        "When reviewers disagree on whether a trace is a 'constraint adherence' failure, which part of the rubric entry is at fault?",
        "After you change a definition, what happens to traces you labeled under the old one?",
      ],
    },
    // extra practice: kappa
    {
      id: "p-kappa-1", sub: "kappa", type: "apply", level: 3,
      q: "Two reviewers agree on 80% of labels. Reviewer A passes 70% of outputs and reviewer B passes 50%. What are chance agreement and kappa?",
      key: "Chance agreement = 0.7×0.5 + 0.3×0.5 = 0.50. Kappa = (0.80 − 0.50) ÷ (1 − 0.50) = 0.60.",
      kw: [["0.5", ".5", "50%", "0,5"], ["0.6", ".6", "60", "0,6"]],
      need: 2,
      nudges: [
        "How likely is it that both say Pass by chance? And both say Fail by chance?",
        "Add those two chance probabilities. Then how much of the remaining room above chance did they actually cover?",
      ],
    },
    {
      id: "p-kappa-2", sub: "kappa", type: "predict", level: 4,
      q: "Agreement stays at 85%, but the share of Pass labels rises so chance agreement goes from 0.65 to 0.70. What happens to kappa?",
      key: "It falls, from about 0.57 to 0.50, because the same observed agreement now sits closer to what chance alone would give.",
      kw: [["fall", "drop", "lower", "decrease", "down", "0.5", ".50"]],
      nudges: [
        "In κ = (Po − Pe) ÷ (1 − Pe), which part shrinks when Pe rises and Po stays the same?",
        "Compute it: (0.85 − 0.70) ÷ 0.30. Is that bigger or smaller than 0.57?",
      ],
    },
    {
      id: "p-kappa-3", sub: "kappa", type: "apply", level: 4,
      q: "Five reviewers label each trace Pass or Fail, and some traces were skipped by some reviewers. Which agreement metric fits?",
      key: "Krippendorff's alpha: it handles many reviewers, any measurement scale and missing labels. Fleiss' kappa handles many reviewers but expects complete data.",
      kw: [["krippendorff", "alpha"]],
      nudges: [
        "Cohen's kappa is for two reviewers. What else about this setup rules out the simple options?",
        "Which metric in the table is built to cope with missing labels?",
      ],
    },
    {
      id: "p-kappa-4", sub: "kappa", type: "explain", level: 4,
      q: "Why are the kappa ranges (slight, fair, moderate…) a guide rather than a pass mark?",
      key: "The level you need depends on the task, its risk, the label mix and the cost of disagreement. A safety rubric may need far more than 'moderate', while a subjective style rubric may never reach 'almost perfect'; imbalanced labels can also push kappa down.",
      kw: [["risk", "stakes", "cost of", "imbalanc", "label mix", "safety", "subjective", "use case"]],
      nudges: [
        "Would you accept the same kappa for a safety label and for a 'tone is friendly' label?",
        "What about the data itself, besides the reviewers, can push kappa down?",
      ],
    },
    // extra practice: align
    {
      id: "p-align-1", sub: "align", type: "apply", level: 3,
      q: "Before an alignment session, what do you prepare?",
      key: "Compute agreement, pull the traces with conflicting labels, group them by dimension, share the current rubric, and prepare representative and hard examples.",
      kw: [["agreement", "kappa", "score"], ["disagree", "conflict"], ["rubric", "example", "group", "dimension"]],
      need: 2,
      nudges: [
        "The session is about disagreements. Which traces do you need in the room?",
        "What should people be able to compare their labels against?",
      ],
    },
    {
      id: "p-align-2", sub: "align", type: "flaw", level: 4,
      q: "\"In the session, the senior reviewer explains their label first so everyone learns the right answer.\" What's the problem?",
      key: "It invites anchoring: others defer to seniority instead of explaining their own reasoning, so the real ambiguity in the rubric never surfaces. Each reviewer should explain their decision independently first.",
      kw: [["anchor", "defer", "sway", "influence", "authority", "senior", "hierarchy", "pressure"], ["own reasoning", "independent", "ambigu", "each reviewer", "explain their"]],
      need: 1,
      nudges: [
        "Once the most senior person has said their label, how likely is a junior reviewer to defend a different one?",
        "What information does the session lose if people stop explaining their own reasoning?",
      ],
    },
    {
      id: "p-align-3", sub: "align", type: "apply", level: 4,
      q: "Two reviewers split on whether \"I hear that work has been really stressful\" is empathetic or generic. Rewrite the rubric so the next pair would agree.",
      key: "Replace 'empathetic' with observable criteria, for example: names the specific feeling or situation the user described (not a stock phrase), and connects the reply to it. Add one example that qualifies and one stock phrase that doesn't.",
      kw: [["specific", "observable", "names the", "refers to", "their situation", "what the user said", "concrete"], ["example", "stock", "generic", "doesn't qualify", "does not qualify", "counter"]],
      need: 2,
      nudges: [
        "What would a reviewer have to see in the reply to call it 'real acknowledgment' rather than a stock phrase?",
        "How would one example of each kind help the next reviewer?",
      ],
    },
    {
      id: "p-align-4", sub: "align", type: "explain", level: 4,
      q: "Why keep the original independent labels after you've adjudicated the final ones?",
      key: "They are the record of where the rubric was ambiguous and how reliable reviewers were. You need them to measure agreement over time, audit decisions, and re-check if the rubric changes again.",
      kw: [["audit", "record", "history", "trace back", "evidence"], ["agreement", "reliab", "drift", "compare", "measure"]],
      need: 1,
      nudges: [
        "If you only keep the final labels, how would you know next month whether agreement improved?",
        "What does the original disagreement tell you about the rubric?",
      ],
    },
    // extra practice: setup
    {
      id: "p-setup-1", sub: "setup", type: "apply", level: 3,
      q: "Checking whether an extracted invoice number matches the document. One expert or several reviewers?",
      key: "One expert is enough: the task is objective, a clear rule defines right and wrong, and one person can judge it reliably.",
      kw: [["one", "single"], ["objective", "clear rule", "exact", "match", "right or wrong", "deterministic"]],
      need: 2,
      nudges: [
        "Could two careful people reasonably disagree about whether two strings match?",
        "When is a second opinion worth paying for?",
      ],
    },
    {
      id: "p-setup-2", sub: "setup", type: "explain", level: 3,
      q: "When do you need several independent reviewers rather than one expert?",
      key: "When judgment is subjective, several readings are valid, expertise varies, bias could creep in, or the result will drive an important decision.",
      kw: [["subjective", "judgment", "judgement", "interpret", "several readings"], ["bias", "important", "high-stakes", "high stakes", "decision", "expertise"]],
      need: 1,
      nudges: [
        "What kind of quality would two experts reasonably disagree about?",
        "Why does the importance of the decision matter here?",
      ],
    },
    {
      id: "p-setup-3", sub: "setup", type: "flaw", level: 4,
      q: "\"Our reviewers agree 92%, so we stopped measuring agreement after the first batch.\" What risk does this miss?",
      key: "Drift: reviewers reinterpret guidelines over time, and new kinds of outputs appear. Calibrate regularly and track agreement batch by batch.",
      kw: [["drift", "over time", "change", "reinterpret"], ["calibrat", "batch", "regular", "track", "keep measuring", "schedule"]],
      need: 1,
      nudges: [
        "Will reviewers read the guidelines the same way in month three as in week one?",
        "How would you notice if they started to diverge?",
      ],
    },
    {
      id: "p-setup-4", sub: "setup", type: "connect", level: 4,
      q: "Why should each label be recorded with its evidence, not just Pass or Fail?",
      key: "Evidence lets the alignment session see why reviewers decided differently, lets adjudicators check decisions, and turns labels into examples for the rubric and for validating automated judges later.",
      kw: [["why", "reason", "alignment", "disagree"], ["adjudic", "audit", "example", "validat", "later", "evidence"]], need: 1,
      nudges: [
        "In an alignment session, what do you need beyond the two different labels?",
        "Who else will reuse these labels later, and what will they need from them?",
      ],
    },
  ],
  edge: {
    id: "l5-edge", sub: "align", type: "edge", level: 5,
    q: "Kappa rises after an alignment session, but only because the team agreed to label every borderline case Pass. Is that progress?",
    key: "No. Agreement was bought by hiding the ambiguity, not resolving it: borderline cases are now systematically labeled Pass, which can mask real failures and inflate the pass rate. Progress means a clearer criterion that separates borderline cases, with examples, even if kappa rises less.",
    kw: [["no", "not progress", "isn't", "is not", "false"], ["hide", "mask", "bias", "inflat", "forc", "default", "systematic", "not resolv"]],
    need: 2,
    nudges: [
      "What happens to real failures that happen to look borderline under this rule?",
      "Did the session make the criterion clearer, or just make everyone answer the same way?",
    ],
  },
  teachBack: {
    id: "l5-teach", sub: "kappa", type: "teach", level: 5,
    q: "Explain to a new PM why 85% agreement can still be weak. Use numbers.",
    key: "Raw agreement includes agreement by luck. If most outputs are Pass, reviewers agree often by chance, e.g. 70% expected. Kappa removes that: (0.85 − 0.70) ÷ (1 − 0.70) = 0.50, only moderate. So check chance-adjusted agreement and the label distribution before trusting the rubric.",
    kw: [["chance", "luck"], ["kappa", "0.5", "moderate", "adjust"], ["pass", "distribution", "most", "imbalanc", "majority"]],
    need: 2,
    nudges: [
      "Where does some of that 85% come from that has nothing to do with the rubric being clear?",
      "Can you put a number on it with the kappa formula?",
    ],
  },
  quiz: [
    {
      q: "Two reviewers agree on 85 of 100 labels, and chance agreement is 0.70. What is Cohen's kappa?",
      options: ["0.85", "0.50", "0.15", "0.70"],
      answer: 1, section: "4.3",
      why: "κ = (0.85 − 0.70) ÷ (1 − 0.70) = 0.15 ÷ 0.30 = 0.50, only moderate despite 85% raw agreement.",
    },
    {
      q: "Two reviewers score empathy on a 1–5 scale. Which agreement metric fits best?",
      options: ["Percent agreement", "Cohen's kappa", "Weighted Cohen's kappa", "Fleiss' kappa"],
      answer: 2, section: "4.4",
      why: "Ordinal ratings need weighted kappa, so a 4-vs-5 split counts less than a 1-vs-5 split.",
    },
    {
      q: "Why should reviewers label independently before seeing each other's labels?",
      options: ["It's faster", "It stops anchoring, so agreement reflects how clear the rubric really is", "It raises kappa", "So the lead can grade them"],
      answer: 1, section: "4.2",
      why: "Seeing others' labels makes reviewers anchor; agreement then measures copying, not rubric clarity.",
    },
    {
      q: "Kappa is 0.45. What is the best next step?",
      options: ["Retrain the reviewers who disagreed with the lead", "Switch to percent agreement", "Hold an alignment session on the disagreements and sharpen the rubric", "Replace the reviewers with three AI annotators"],
      answer: 2, section: "4.5",
      why: "Disagreement is data: find where the rubric is ambiguous and fix the guidelines.",
    },
    {
      q: "Three AI annotators agree on 97% of labels. What can you conclude?",
      options: ["The labels are ground truth", "Little on its own: they may share the same biases, so check them against human labels", "The rubric is perfect", "Human review is no longer needed"],
      answer: 1, section: "4.6",
      why: "AI annotators aren't independent; they can agree on the same mistake.",
    },
  ],
  cards: [
    { title: "85% isn't always good", body: "Raw agreement counts lucky matches. When most outputs pass, 85% agreement can be a kappa of only 0.50, so check chance-adjusted agreement and the label mix." },
    { title: "Disagreement is data", body: "When careful reviewers split, the rubric is usually ambiguous. Run an alignment session, sharpen the definition, add examples, and record the change." },
  ],
};

export default m4;
