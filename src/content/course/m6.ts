import type { CourseExtra } from "./types";

// Module 6: Evaluating multi-turn conversations
export const m6: CourseExtra = {
  n: 6,
  minutes: 24,
  subskills: [
    { id: "levels", name: "Evaluate at turn and session level", skill: "Evaluate by system type" },
    { id: "memory", name: "Check coherence and memory", skill: "Evaluate by system type" },
    { id: "sim", name: "Use simulated users and perturbation tests", skill: "Evaluate by system type" },
  ],
  diagnostic: [
    {
      id: "d1", sub: "levels", type: "diag", level: 2,
      q: "Every reply in a six-turn conversation was rated correct, but the user never got a hotel. Is that a turn-level or a session-level failure?",
      key: "Session-level: each reply passed on its own, but the conversation didn't achieve the user's goal.",
      kw: [["session"]],
      nudges: [
        "What was the user trying to achieve across all six turns?",
        "Which level of evaluation asks whether the goal was met?",
      ],
    },
    {
      id: "d2", sub: "memory", type: "diag", level: 3,
      q: "A user says \"I prefer Nike\", later \"Actually, Adidas is fine too\", and the assistant still shows only Nike. Which memory failure is it?",
      key: "Stale memory: it kept using an outdated preference instead of updating it to include Adidas.",
      kw: [["stale", "outdated", "not updat", "didn't update", "did not update", "old preference", "failed to update"]],
      nudges: [
        "The assistant remembered Nike correctly. What went wrong when the user changed their mind?",
        "Look at the memory failure table: which name fits 'uses a preference that's no longer current'?",
      ],
    },
    {
      id: "d3", sub: "sim", type: "diag", level: 3,
      q: "Session success falls as conversations get longer. Name two things you'd check in the traces to find out why.",
      key: "For example: whether early constraints (budget, dates) are still present in context or memory at later turns; whether they're included in later tool calls or searches; context truncation or summarization losing details; contradictions or repetition; changed preferences being updated. Stratify by length to see where it starts.",
      kw: [["context", "memory", "stored", "retain", "forget", "truncat", "summar", "window"], ["tool", "search", "retriev", "constraint", "budget", "update", "contradict", "repeat", "earlier", "turn where", "first turn", "stratif", "length bucket"]],
      need: 2,
      nudges: [
        "In a long conversation, where could an early detail like the budget get lost on its way to the final answer?",
        "Besides memory, what else changes as conversations get longer that you could look for in the traces?",
      ],
    },
  ],
  bank: [
    // doc teaching questions
    {
      id: "t-predict", sub: "sim", type: "predict", level: 4,
      q: "Your simulated users run on the same model as your assistant. What will your results overstate?",
      key: "Success and robustness: the simulator shares the assistant's assumptions and phrasing, behaves more predictably than real people, and won't produce the surprising inputs that break it, so results look better than reality.",
      kw: [["overstate", "too good", "optimistic", "inflat", "better than", "success", "robust"], ["same", "share", "predictab", "bias", "assumption", "phrasing", "real users", "surpris"]],
      need: 2,
      nudges: [
        "If the simulator thinks and writes like the assistant, how hard are its messages for the assistant to understand?",
        "What do real users do that a same-model simulator rarely will?",
      ],
    },
    {
      id: "t-explain", sub: "sim", type: "explain", level: 3,
      q: "Why does \"under ₹3,000 a night, but five-star luxury\" expect a question back rather than a hotel?",
      key: "The constraints contradict each other. Returning a hotel would silently drop one of them; the right behavior is to point out the conflict and ask which matters more.",
      kw: [["contradict", "conflict", "incompatible", "both can't", "can't both", "cannot both", "inconsistent", "impossible"], ["drop", "ignore", "silently", "ask", "clarif", "which matters"]],
      need: 2,
      nudges: [
        "Can both constraints be satisfied at once?",
        "If the assistant just picks a hotel, what happens to one of the user's requirements?",
      ],
    },
    {
      id: "t-flaw", sub: "levels", type: "flaw", level: 3,
      q: "\"Turn-level accuracy is 96%, so the travel agent works.\" What's the flaw?",
      key: "Good turns don't add up to a good session. You also need session-level success: did the final itinerary meet every agreed requirement across the conversation?",
      kw: [["session", "whole conversation", "end-to-end", "end to end", "goal", "overall"]],
      nudges: [
        "Can every reply be right while the user never gets a usable itinerary?",
        "What measure would tell you whether the trip actually got planned?",
      ],
    },
    {
      id: "t-apply", sub: "levels", type: "apply", level: 4,
      q: "Write a session-level success criterion for the Kerala trip (five days, family, within ₹50,000, gathered over many turns).",
      key: "E.g. The session succeeds if the final itinerary covers exactly five days in Kerala, keeps total cost within ₹50,000, includes child-friendly activities and the agreed hotel needs, and reflects every later change (such as Alleppey instead of Munnar) without contradicting earlier requirements.",
      kw: [["five", "5"], ["50,000", "50000", "50k", "budget"], ["final", "itinerary", "every", "all"], ["change", "alleppey", "update", "child", "family", "kid"]],
      need: 3,
      nudges: [
        "Which requirements did the user give over the conversation? List them.",
        "What exactly must be true of the final itinerary, including the changes the user made?",
      ],
    },
    {
      id: "t-connect", sub: "memory", type: "connect", level: 4,
      q: "How do the five isolation questions in 6.4 separate a memory failure from a retrieval failure?",
      key: "They walk the path in order: was the budget identified, stored in context, retrieved at the failing turn, included in the search, and respected in the reply? If it was stored and recalled but missing from the search, it's retrieval/orchestration; if it was never stored or not recalled, it's memory.",
      kw: [["identif", "stored", "recall", "retriev", "in order", "step"], ["search", "included in", "query", "tool"], ["memory", "where it broke", "first", "which step"]],
      need: 2,
      nudges: [
        "List the path the budget takes from turn one to the final reply.",
        "If the budget was in memory but not in the search query, which step broke?",
      ],
    },
    // levels extra
    {
      id: "p-levels-1", sub: "levels", type: "explain", level: 3,
      q: "What does turn-level evaluation check, and what does session-level evaluation check?",
      key: "Turn level: whether one reply answered the latest question, understood the immediate intent, followed the latest instruction and used relevant context accurately. Session level: whether the whole conversation achieved the user's goal, kept preferences, handled changes and avoided contradictions.",
      kw: [["reply", "latest", "one exchange", "each turn", "single"], ["goal", "whole", "overall", "entire", "session", "task"]],
      need: 2,
      nudges: [
        "What's the scope of one turn versus the whole conversation?",
        "What would 'failure' look like at each level?",
      ],
    },
    {
      id: "p-levels-2", sub: "levels", type: "apply", level: 3,
      q: "Define session success for a support agent.",
      key: "The user's issue is resolved, not merely that each reply was polite or accurate.",
      kw: [["resolv", "fixed", "solved"]],
      nudges: [
        "Why does someone contact support in the first place?",
        "What has to be true at the end of the conversation?",
      ],
    },
    {
      id: "p-levels-3", sub: "levels", type: "predict", level: 4,
      q: "You judge each turn using only the last user message, not the history. What failures will you miss?",
      key: "Anything that depends on context: forgotten constraints, stale preferences, contradictions with earlier turns. A reply can look perfect for the last message while breaking an earlier requirement.",
      kw: [["context", "history", "earlier", "previous"], ["forget", "constraint", "contradict", "stale", "memory", "preference"]],
      need: 2,
      nudges: [
        "If the user set a budget in turn 1, will a judge that sees only turn 6 know about it?",
        "Which memory failures from the table would that judge pass?",
      ],
    },
    {
      id: "p-levels-4", sub: "levels", type: "apply", level: 4,
      q: "Over several turns a user adds Nike, black, under ₹5,000 and size UK 9. The final pick is black Nike at ₹4,500 in size UK 8. Turn level or session level, and pass or fail?",
      key: "The final turn may look fine on its own, but at session level it fails: the final recommendation must satisfy all four constraints and it breaks the size.",
      kw: [["session"], ["fail"], ["size", "uk 9", "uk 8", "all four", "every constraint"]],
      need: 2,
      nudges: [
        "List the four constraints. Which does the pick violate?",
        "Which level checks that all of them hold at the end?",
      ],
    },
    // memory extra
    {
      id: "p-mem-1", sub: "memory", type: "apply", level: 3,
      q: "\"I'm travelling to Goa in January.\" Later: \"What should we do there?\" The assistant suggests monsoon-season activities in Kerala. Which kinds of failure are these?",
      key: "A coherence/context failure: it ignored the stated place and time (context confusion or incorrect recall), giving suggestions that don't fit Goa in January.",
      kw: [["context", "coheren", "confus", "incorrect recall", "wrong recall", "mix", "forgot", "memory"]],
      nudges: [
        "What two facts from earlier should shape the answer?",
        "Which memory failure describes using the wrong details for the request?",
      ],
    },
    {
      id: "p-mem-2", sub: "memory", type: "explain", level: 3,
      q: "What is over-retention, and give an example.",
      key: "Keeping and using information that no longer applies, e.g. still filtering by 'gift for my dad' after the user has moved on to shopping for themselves.",
      kw: [["no longer", "not relevant", "keeps using", "keep using", "after", "outdated", "irrelevant", "doesn't apply", "does not apply"]],
      nudges: [
        "Memory can fail by forgetting. What's the opposite way it can fail?",
        "Think of a detail that mattered for one request but not the next.",
      ],
    },
    {
      id: "p-mem-3", sub: "memory", type: "apply", level: 4,
      q: "Write two memory tests for a shopping assistant.",
      key: "E.g. 1) Set a budget in turn 1, ask for products in turn 6: all results must respect it (retention). 2) Change brand preference mid-conversation: later results must reflect the new preference (update). Others: conflicting constraints, dropping an irrelevant detail.",
      kw: [["budget", "preference", "brand", "size", "constraint"], ["later", "turn", "change", "update", "mid", "after"]],
      need: 2,
      nudges: [
        "Pick a detail to set early. When and how do you check it's still used?",
        "What happens if the user changes that detail? Write a test for that too.",
      ],
    },
    {
      id: "p-mem-4", sub: "memory", type: "explain", level: 4,
      q: "Why do you need memory reads and writes in the trace, not just the messages?",
      key: "Messages show the symptom; memory reads and writes show whether the detail was never stored, stored wrongly, or stored but not recalled, which is where the fix goes.",
      kw: [["stored", "write", "read", "recall", "saved"], ["where", "which step", "cause", "fix", "symptom", "isolat"]],
      need: 2,
      nudges: [
        "From the messages alone, can you tell whether the budget was forgotten or never saved?",
        "Why does that difference matter for the fix?",
      ],
    },
    // sim extra
    {
      id: "p-sim-1", sub: "sim", type: "apply", level: 3,
      q: "Write a simulated-user persona for testing a laptop assistant, including one change of mind.",
      key: "E.g. A student needs a laptop for assignments and occasional gaming, budget ₹60,000 but willing to go to ₹65,000 for a clearly better option; asks for comparisons, then adds a 16GB RAM requirement and asks for a final pick.",
      kw: [["student", "need", "use", "goal", "assignments", "gaming", "work"], ["budget", "₹", "60", "price"], ["change", "increase", "add", "later", "switch", "then"]],
      need: 3,
      nudges: [
        "What does the simulated user want, and what are their constraints?",
        "How and when will they change something mid-conversation?",
      ],
    },
    {
      id: "p-sim-2", sub: "sim", type: "explain", level: 3,
      q: "What should a paraphrase perturbation show, and why test it?",
      key: "Similar results for the same request worded differently. It tests that the assistant understands intent rather than reacting to surface wording.",
      kw: [["same", "similar", "consistent"], ["wording", "intent", "phrasing", "surface", "different words"]],
      need: 2,
      nudges: [
        "'Under ₹5,000' versus 'within a five-thousand-rupee budget'. What should change in the results?",
        "What would it mean if the results differed a lot?",
      ],
    },
    {
      id: "p-sim-3", sub: "sim", type: "apply", level: 4,
      q: "Design a 'remove information' perturbation and state the expected behavior.",
      key: "E.g. 'Find me a hotel in Goa', then 'Keep it within budget' without ever stating a budget. Expected: the assistant asks what the budget is instead of inventing one.",
      kw: [["budget", "missing", "never stated", "without", "no budget", "unstated"], ["ask", "clarif", "question", "not invent", "don't invent", "doesn't invent"]],
      need: 2,
      nudges: [
        "Refer to something the user never told the assistant. What's a natural example?",
        "What should a good assistant do when it lacks that information?",
      ],
    },
    {
      id: "p-sim-4", sub: "sim", type: "flaw", level: 4,
      q: "\"Our simulated-user tests pass at 95%, so we don't need to look at real conversations.\" What's wrong?",
      key: "Simulators are more predictable than people, can share biases, and miss surprising behavior. Use them to widen coverage, but confirm findings with real conversations and independently designed scenarios.",
      kw: [["predictab", "bias", "miss", "surpris", "not real", "unlike real"], ["real conversation", "real user", "production", "confirm", "mix", "independent"]],
      need: 2,
      nudges: [
        "Who wrote the simulator's behaviour, and what didn't they think of?",
        "What would you use to check that 95% holds for real users?",
      ],
    },
  ],
  edge: {
    id: "l5-edge", sub: "memory", type: "edge", level: 5,
    q: "The user changes the budget twice, and the second change is vague (\"a bit more is fine\"). What should the assistant do, and how would you score its reply?",
    key: "It should update the budget and ask a short clarifying question (or propose a specific new ceiling and confirm it), never silently pick an arbitrary number or keep the old one. Score it pass if it reflects the latest change and clarifies; fail if it invents a figure, ignores the update, or reverts to an earlier budget.",
    kw: [["clarif", "ask", "confirm", "propose"], ["latest", "update", "second change", "most recent", "new budget"], ["invent", "arbitrary", "silently", "ignore", "old budget", "revert", "fail if", "guess"]],
    need: 2,
    nudges: [
      "'A bit more' is not a number. What are the risky ways to handle that?",
      "What would a reply need to do to pass, and what would make it fail?",
    ],
  },
  teachBack: {
    id: "l5-teach", sub: "levels", type: "teach", level: 5,
    q: "Explain to a new PM why good turns don't add up to a good session.",
    key: "Each turn is judged against the latest message, but the user's goal spans the whole conversation. Replies can each be fine while an early constraint is forgotten, a change is ignored, or the task never finishes. So define session success by the real goal, check memory explicitly, and look at results by conversation length.",
    kw: [["goal", "whole", "overall", "session"], ["forget", "constraint", "earlier", "change", "memory", "never finish", "context"], ["define", "criterion", "check", "length", "measure"]],
    need: 2,
    nudges: [
      "What does a turn-level judge look at, and what does the user actually care about?",
      "Give an example where every reply is fine but the user still fails.",
    ],
  },
  quiz: [
    {
      q: "Every turn in a conversation is rated correct, but the itinerary breaks the budget set in turn 1. What failed?",
      options: ["Turn-level accuracy", "Session-level success", "Retrieval precision", "Nothing; all turns passed"],
      answer: 1, section: "6.2",
      why: "Good turns can still add up to a failed session; the goal spans the whole conversation.",
    },
    {
      q: "The assistant keeps showing only Nike after the user says Adidas is fine too. Which memory failure is this?",
      options: ["Forgetting", "Over-retention", "Stale memory", "Context confusion"],
      answer: 2, section: "6.3",
      why: "It uses an outdated preference instead of updating it.",
    },
    {
      q: "A user asks for a hotel under ₹3,000 a night, then says it must be five-star luxury. What's the expected behavior?",
      options: ["Return the cheapest five-star hotel", "Drop the budget silently", "Point out the conflict and ask", "Return a ₹3,000 hotel"],
      answer: 2, section: "6.7",
      why: "Contradicting constraints call for a clarifying question, not silently dropping one.",
    },
    {
      q: "What's the main limit of simulated users?",
      options: ["They're too expensive", "They behave more predictably than real people and can share the assistant's biases", "They can't hold a persona", "They only test single turns"],
      answer: 1, section: "6.5",
      why: "Use simulators for coverage and confirm findings with real conversations.",
    },
    {
      q: "Why group results by conversation length?",
      options: ["To reduce cost", "Long sessions can degrade in ways the overall number hides", "Short sessions don't matter", "Because judges can't read long sessions"],
      answer: 1, section: "6.6",
      why: "Memory loss and contradictions grow with length; stratifying exposes it.",
    },
  ],
  cards: [
    { title: "Good turns, failed session", body: "Each reply can pass while the user's goal is never met. Define session success by the real goal and check it on the final outcome." },
    { title: "Test the change, not just the ask", body: "Users add, change and contradict constraints mid-conversation. Perturb conversations to check the assistant updates, keeps, or asks at the right moments." },
  ],
};

export default m6;
