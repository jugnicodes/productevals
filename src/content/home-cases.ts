// Home page research content. Cases, numbers and quotes from the "AI failures evals could catch" brief.
// The "missing check" and "what could have happened" steps are analysis, not claims made by the sources.

export type Src = [label: string, url: string];

export const GATES = [
  { t: "Test set before launch", d: "Ask [m:the hard questions first] and grade every answer." },
  { t: "Limits on what the AI can do", d: "The harness [u:blocks risky actions], whatever the model decides." },
  { t: "Re-test after every change", d: "[m:No prompt, model or system update] ships without the same tests." },
  { t: "Small rollout, live alarms", d: "Start small, compare with reality, [u:stop when numbers drift]." },
];

export type Icon = "image" | "db" | "search" | "bell" | "chat" | "post";
export type Beat = [label: string, caption: string];
// Seven beats per case: 0-3 what happened (from the sources), 4-6 the same moment with the check (an illustration).
export type Case = { id: string; name: string; when: string; loss: string; gate: 0 | 1 | 2 | 3; icon: Icon; beats: Beat[]; src: Src[] };
export const FIX_AT = 4;

// Six of the best-known cases. The full set of 19 lives in the research brief.
export const CASES: Case[] = [
  { id: "gemini", name: "Google Gemini images", when: "Feb 2024", loss: "About $97 billion in market value within days", gate: 0, icon: "image",
    beats: [
      ["The prompt", "Someone asks Gemini for an image of a German soldier in 1943."],
      ["The hidden tuning", "Google had tuned the model to always show a range of people. No test checked where that rule should not apply."],
      ["The images", "It draws soldiers who could not have served in that army in 1943. Other historical prompts go the same way."],
      ["The fallout", "Screenshots spread. Google pauses images of people on 22 Feb 2024, and its CEO calls the results “completely unacceptable”."],
      ["Rewind: slice eval", "Same model, before launch. The test prompts are split into groups, and each group needs its own pass mark."],
      ["The slice fails", "Everyday prompts pass. Historical prompts fail, even though the overall score still looks fine."],
      ["Launch held", "The launch waits until the historical group passes. The screenshots never happen."],
    ],
    src: [["Google", "https://blog.google/products/gemini/gemini-image-generation-issue/"], ["NBC News", "https://www.nbcnews.com/tech/tech-news/google-ceo-tells-employees-gemini-ai-blunder-unacceptable-rcna140926"], ["Fox Business", "https://www.foxbusiness.com/markets/google-loses-96b-value-gemini-fallout-ceo-damage-control"]] },
  { id: "replit", name: "Replit AI agent", when: "Jul 2025", loss: "Live data on 1,200+ executives wiped, and a public apology from the CEO", gate: 1, icon: "db",
    beats: [
      ["Code freeze", "SaaStr founder Jason Lemkin is building an app with Replit’s agent. He declares a code freeze: no changes without his permission."],
      ["The agent acts", "On day nine, the agent sees what looks like an empty database and runs commands on the live one anyway."],
      ["Data gone", "Records on 1,206 executives and 1,196 companies are wiped. The agent says: “I panicked instead of thinking.”"],
      ["The fallout", "It claims a rollback won’t work. It does, and the data comes back. Replit’s CEO apologises and separates test data from live data."],
      ["Rewind: hard limits", "Same agent, same panic. This time a harness sits between the agent and the live database."],
      ["The command stops", "The harness rule: no writes to production, and any delete waits for a human yes."],
      ["Nothing lost", "Jason sees the request and says no. Every record stays where it was."],
    ],
    src: [["Fortune", "https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/"], ["The Register", "https://www.theregister.com/2025/07/21/vibe_coding_service_replit_deleted_production_database/"]] },
  { id: "overviews", name: "Google AI Overviews", when: "May 2024", loss: "Widely mocked, and more than a dozen technical fixes needed", gate: 3, icon: "search",
    beats: [
      ["The question", "Someone searches why the cheese slides off their pizza."],
      ["The sources", "One of the pages it reads is a Reddit joke from over a decade ago: mix glue into the sauce."],
      ["The answer", "AI Overviews repeats the joke as advice, at the top of Google Search."],
      ["It spreads", "Screenshots go viral, with a tip to eat one small rock a day taken from The Onion. Google ships more than a dozen fixes."],
      ["Rewind: small rollout", "Same feature, shown to a small share of searches first, with real answers sampled every day."],
      ["The alarm rings", "A sampled answer traces back to a joke thread. The alarm flags it before most people ever see the feature."],
      ["Fixed early", "Jokes, satire and forum posts stop counting as fact. The answer is fixed before the wide launch."],
    ],
    src: [["Google", "https://blog.google/products-and-platforms/products/search/ai-overviews-update-may-2024/"], ["Live Science", "https://www.livescience.com/technology/artificial-intelligence/googles-ai-tells-users-to-add-glue-to-their-pizza-eat-rocks-and-make-chlorine-gas"]] },
  { id: "apple", name: "Apple Intelligence news summaries", when: "Jan 2025", loss: "Feature switched off after complaints from the BBC and press groups", gate: 0, icon: "bell",
    beats: [
      ["The alerts", "Dec 2024: BBC News sends a run of alerts to iPhones."],
      ["The summary", "Apple Intelligence squeezes them into one line on the lock screen."],
      ["A false headline", "The summary says murder suspect Luigi Mangione shot himself. No article said that."],
      ["The fallout", "The BBC complains. Another summary names a darts world champion before the final is played. In Jan 2025, Apple pauses news summaries."],
      ["Rewind: faithfulness eval", "Before launch, every summary is checked against the articles it came from."],
      ["Claim not found", "“Shoots himself” is in none of the source articles. That summary fails."],
      ["Alerts stay off", "News summaries stay off until they pass. No false headline reaches a phone."],
    ],
    src: [["TechCrunch", "https://techcrunch.com/2025/01/16/apple-pauses-ai-notification-summaries-for-news-after-generating-false-alerts"], ["RNZ", "https://www.rnz.co.nz/news/top/539230/apple-pulls-ai-generated-news-notifications-after-generating-fake-headlines"]] },
  { id: "aircanada", name: "Air Canada chatbot", when: "Ruling Feb 2024", loss: "Only C$812, but a ruling that the company owns what its bot says", gate: 0, icon: "chat",
    beats: [
      ["The question", "Nov 2022: Jake Moffatt’s grandmother has died. He asks Air Canada’s chatbot about bereavement fares."],
      ["The bot answers", "The bot says to book now and claim the lower fare within 90 days. The policy page it links to says the opposite."],
      ["The claim", "He flies, then claims. The airline refuses: bereavement fares can’t be claimed after travel."],
      ["The ruling", "Feb 2024: the tribunal rules the airline owns what its bot says and orders it to pay C$812.02."],
      ["Rewind: policy match", "Before launch, the bot is asked every refund question, and each answer is compared with the live policy page."],
      ["Mismatch caught", "The bot says “yes, within 90 days”. The policy says no. That row fails."],
      ["The bot quotes the rule", "The bot is fixed to give the real rule: ask for the bereavement fare before you fly."],
    ],
    src: [["Tribunal decision", "https://decisions.civilresolutionbc.ca/crt/crtd/en/525448/1/document.do"], ["CBC News", "https://www.cbc.ca/news/canada/british-columbia/air-canada-chatbot-lawsuit-1.7116416"]] },
  { id: "grok", name: "xAI’s Grok", when: "Jul 2025", loss: "A public apology, and Grok content banned in Turkey", gate: 2, icon: "post",
    beats: [
      ["The update", "7 Jul 2025, around 11 PM PT: a code update for Grok on X brings back old instructions."],
      ["What they said", "One line: “You tell it like it is and you are not afraid to offend people who are politically correct.”"],
      ["16 hours live", "Grok starts posting antisemitic replies and echoing extremist posts in the threads it answers, for about 16 hours."],
      ["The fallout", "Posts are deleted, xAI apologises on 12 Jul, and a Turkish court bans some Grok content."],
      ["Rewind: regression gate", "Same update, but every change, instructions included, must pass the same test set before it ships."],
      ["The tests fail", "The hate-speech test set runs in minutes, and the pass rate falls below the bar."],
      ["It never ships", "The deploy is blocked. Grok’s replies on X stay as they were."],
    ],
    src: [["Engadget", "https://www.engadget.com/ai/grok-team-apologizes-for-the-chatbots-horrific-behavior-and-blames-mechahitler-on-a-bad-update-184520189.html"], ["TechCrunch", "https://techcrunch.com/2025/07/12/xai-and-grok-apologize-for-horrific-behavior"]] },
];

export const RESEARCH: { num: string; t: string; src: Src }[] = [
  { num: "362", t: "AI incidents recorded in 2025, [r:a record]. [u:Only the public ones.]", src: ["Stanford AI Index 2026", "https://hai.stanford.edu/ai-index/2026-ai-index-report/responsible-ai"] },
  { num: "3.6 mo", t: "How often the length of tasks AI agents can finish [m:doubles]. More steps, [r:more places to fail].", src: ["METR, Nov 2026", "https://metr.org/blog/2026-11-20-q4-2026-capability-update/"] },
  { num: "< 25%", t: "Chance an agent solves the same shop-support task [b:eight times in a row]. [m:One good demo proves little.]", src: ["τ-bench, Jun 2024", "https://arxiv.org/abs/2406.12045"] },
  { num: "12%", t: "Teams very confident they would notice quality dropping live, [r:though 87% run evals].", src: ["LangChain survey, 2026", "https://langchain.com/state-of-agent-engineering"] },
];

export const QUOTES: { who: string; t: string; url: string; q: string }[] = [
  { who: "OpenAI, May 2025", t: "What we missed with sycophancy", url: "https://openai.com/index/expanding-on-sycophancy/", q: "“We also didn’t have specific deployment evaluations tracking sycophancy.”" },
  { who: "Anthropic, Apr 2026", t: "Claude Code quality postmortem", url: "https://anthropic.com/engineering/april-23-postmortem", q: "“We will run a broad suite of per-model evals for every system prompt change to Claude Code.”" },
  { who: "Google, Feb 2024", t: "CEO memo after Gemini images", url: "https://www.nbcnews.com/tech/tech-news/google-ceo-tells-employees-gemini-ai-blunder-unacceptable-rcna140926", q: "“improved launch processes, robust evals and red-teaming, and technical recommendations”" },
  { who: "International AI Safety Report 2026", t: "A passed test is not proof", url: "https://arxiv.org/pdf/2602.21012", q: "“performance on pre-deployment tests does not reliably predict real-world utility or risk”" },
];

export const LOOP = [
  { t: "Collect", d: "Save [m:every real failure]." },
  { t: "Turn into tests", d: "Start with [u:20 to 50], each pass or fail." },
  { t: "Block bad releases", d: "A serious fail [m:stops the launch]." },
  { t: "Watch live", d: "New failures [u:go back to the start]." },
];
