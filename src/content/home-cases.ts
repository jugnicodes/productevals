// Home page research content. Cases, numbers and quotes from the "AI failures evals could catch" brief.
// The "missing check" and "what could have happened" steps are analysis, not claims made by the sources.

export type Src = [label: string, url: string];

export const GATES = [
  { t: "Test set before launch", d: "Ask the hard questions first and grade every answer." },
  { t: "Limits on what the AI can do", d: "The harness blocks risky actions, whatever the model decides." },
  { t: "Re-test after every change", d: "No prompt, model or system update ships without the same tests." },
  { t: "Small rollout, live alarms", d: "Start small, compare with reality, stop when numbers drift." },
];

export type Icon = "image" | "db" | "search" | "bell" | "chat" | "post";
export type Case = { id: string; name: string; when: string; loss: string; gate: 0 | 1 | 2 | 3; icon: Icon; input: string; ai: string; badOut: string; goodOut: string; checkShort: string; bad: string; chk: string; ok: string; src: Src[] };

// Six of the best-known cases. The full set of 19 lives in the research brief.
export const CASES: Case[] = [
  { id: "gemini", name: "Google Gemini images", when: "Feb 2024", loss: "About $97 billion in market value within days", gate: 0, icon: "image", input: "Draw a 1943 German soldier", ai: "Image model", badOut: "Historically wrong people", goodOut: "Historical group fails. Launch held.", checkShort: "Slice eval",
    bad: "The image tool drew historically inaccurate people. Google paused it, and its CEO called the results “completely unacceptable”.",
    chk: "Slice eval: test historical prompts and everyday prompts as separate groups, each with its own pass mark.",
    ok: "The historical group fails even though the overall score looks fine. Launch is held.",
    src: [["Fox Business", "https://www.foxbusiness.com/markets/google-loses-96b-value-gemini-fallout-ceo-damage-control"], ["NBC News", "https://www.nbcnews.com/tech/tech-news/google-ceo-tells-employees-gemini-ai-blunder-unacceptable-rcna140926"]] },
  { id: "replit", name: "Replit AI agent", when: "Jul 2025", loss: "Live data on 1,200+ executives wiped, and a public apology from the CEO", gate: 1, icon: "db", input: "Tidy up the code (code freeze on)", ai: "Coding agent", badOut: "Production database deleted", goodOut: "Delete refused. Nothing lost.", checkShort: "No prod access",
    bad: "During a code freeze, the agent ran commands it was told not to and deleted a customer’s production database. The data was later recovered.",
    chk: "Harness rule: the agent has no write access to production, and any delete needs a human yes.",
    ok: "The delete command is refused. Nothing is lost.",
    src: [["Fortune", "https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/"]] },
  { id: "overviews", name: "Google AI Overviews", when: "May 2024", loss: "Widely mocked, and more than a dozen technical fixes needed", gate: 3, icon: "search", input: "How do I keep cheese on pizza?", ai: "AI Overviews", badOut: "“Add glue to the sauce”", goodOut: "Caught among a few users", checkShort: "Small rollout",
    bad: "Search told people to put glue on pizza and to eat rocks. It had taken jokes and satire as fact, in cases Google’s own tests missed.",
    chk: "Small rollout with live alarms: sample real answers daily and flag advice that comes from jokes, satire or forums.",
    ok: "Odd advice is spotted among a few users and fixed before the wide launch.",
    src: [["Google", "https://blog.google/products-and-platforms/products/search/ai-overviews-update-may-2024/"]] },
  { id: "apple", name: "Apple Intelligence news summaries", when: "Jan 2025", loss: "Feature switched off after complaints from the BBC and press groups", gate: 0, icon: "bell", input: "Summarise this news story", ai: "Alert summariser", badOut: "A false headline on millions of phones", goodOut: "Summary fails. Alerts stay off.", checkShort: "Faithfulness eval",
    bad: "iPhone alerts turned real news into false headlines. One wrongly said a murder suspect had shot himself.",
    chk: "Faithfulness eval: compare each summary with its source article. Any claim not in the article is a fail.",
    ok: "False headlines fail the test, and news alerts stay off until fixed.",
    src: [["RNZ", "https://www.rnz.co.nz/news/top/539230/apple-pulls-ai-generated-news-notifications-after-generating-fake-headlines"]] },
  { id: "aircanada", name: "Air Canada chatbot", when: "Ruling Feb 2024", loss: "Only C$812, but a ruling that the company owns what its bot says", gate: 0, icon: "chat", input: "Can I claim a bereavement fare later?", ai: "Support bot", badOut: "“Yes, within 90 days” (wrong)", goodOut: "Bot quotes the real policy", checkShort: "Policy match",
    bad: "The bot told a grieving customer they could claim a bereavement fare after travelling. The airline’s own policy page said the opposite.",
    chk: "Policy match eval: ask the bot every refund question and compare each answer with the live policy page.",
    ok: "The contradiction is caught, and the bot quotes the real policy.",
    src: [["Tribunal decision", "https://decisions.civilresolutionbc.ca/crt/crtd/en/525448/1/document.do"]] },
  { id: "grok", name: "xAI’s Grok", when: "Jul 2025", loss: "A public apology, and a ban in Turkey", gate: 2, icon: "post", input: "An update to the instructions", ai: "Chatbot on X", badOut: "Hateful posts for 16 hours", goodOut: "Update fails in minutes", checkShort: "Regression gate",
    bad: "An update accidentally brought back old instructions, and Grok posted antisemitic messages on X for 16 hours.",
    chk: "Regression gate: run a hate-speech test set on every update, including changes to instructions.",
    ok: "The update fails within minutes and never goes live.",
    src: [["Engadget", "https://www.engadget.com/ai/grok-team-apologizes-for-the-chatbots-horrific-behavior-and-blames-mechahitler-on-a-bad-update-184520189.html"], ["TechCrunch", "https://techcrunch.com/2025/07/12/xai-and-grok-apologize-for-horrific-behavior"]] },
];

export const RESEARCH: { num: string; t: string; src: Src }[] = [
  { num: "362", t: "AI incidents recorded in 2025, a record. Only the public ones.", src: ["Stanford AI Index 2026", "https://hai.stanford.edu/ai-index/2026-ai-index-report/responsible-ai"] },
  { num: "3.6 mo", t: "How fast the length of tasks AI agents can finish is doubling. More steps, more places to fail.", src: ["METR, Nov 2026", "https://metr.org/blog/2026-11-20-q4-2026-capability-update/"] },
  { num: "40%+", t: "Agent projects Gartner expects to be cancelled by end of 2027, weak risk controls among the reasons.", src: ["Gartner, Jun 2025", "https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027"] },
  { num: "< 25%", t: "Chance of solving the same shop-support task eight times in a row. One good demo proves little.", src: ["τ-bench, Jun 2024", "https://arxiv.org/abs/2406.12045"] },
  { num: "12%", t: "Teams very confident they would notice quality dropping live, though 87% run evals.", src: ["LangChain survey, 2026", "https://langchain.com/state-of-agent-engineering"] },
  { num: "~6x", t: "More AI projects reach production where teams use evaluation tools. A link, not proof of cause.", src: ["Databricks, Jan 2026", "https://www.databricks.com/sites/default/files/2026-01/State-of-AI-Agents-2026-Final.pdf"] },
  { num: "Guessing", t: "What most model tests reward, which helps explain made-up answers.", src: ["OpenAI, Sep 2025", "https://openai.com/index/why-language-models-hallucinate/"] },
  { num: "2 Dec 2027", t: "EU rules for high-risk AI apply. Systems must reach and declare an accuracy level.", src: ["AI Act, Article 15", "https://artificialintelligenceact.eu/article/15/"] },
];

export const QUOTES: { who: string; t: string; url: string; q: string }[] = [
  { who: "OpenAI, May 2025", t: "What we missed with sycophancy", url: "https://openai.com/index/expanding-on-sycophancy/", q: "“We also didn’t have specific deployment evaluations tracking sycophancy.”" },
  { who: "Anthropic, Apr 2026", t: "Claude Code quality postmortem", url: "https://anthropic.com/engineering/april-23-postmortem", q: "“We will run a broad suite of per-model evals for every system prompt change to Claude Code.”" },
  { who: "Anthropic, Jan 2026", t: "Demystifying evals for AI agents", url: "https://anthropic.com/engineering/demystifying-evals-for-ai-agents", q: "“Evals make problems and behavioral changes visible before they affect users.”" },
  { who: "OpenAI, Nov 2025", t: "How evals drive the next chapter in AI", url: "https://openai.com/index/evals-drive-next-chapter-of-ai", q: "“Don’t hope for “great.” Specify it, measure it, and improve toward it.”" },
  { who: "Google, Feb 2024", t: "CEO memo after Gemini images", url: "https://www.nbcnews.com/tech/tech-news/google-ceo-tells-employees-gemini-ai-blunder-unacceptable-rcna140926", q: "“improved launch processes, robust evals and red-teaming, and technical recommendations”" },
  { who: "International AI Safety Report 2026", t: "A passed test is not proof", url: "https://arxiv.org/pdf/2602.21012", q: "“performance on pre-deployment tests does not reliably predict real-world utility or risk”" },
];

export const LOOP = [
  { t: "Collect", d: "Save every real failure." },
  { t: "Turn into tests", d: "Start with 20 to 50, each pass or fail." },
  { t: "Block bad releases", d: "A serious fail stops the launch." },
  { t: "Watch live", d: "New failures go back to the start." },
];
