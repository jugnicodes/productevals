/** Story mode catalogue: the gamified versions of the case studies (see docs/gamification/cases). */
export type Act = { n: number; name: string; blurb: string; href?: string; minutes?: number; account?: boolean };
export type Story = { id: string; title: string; product: string; caseNo?: string; acts?: Act[] };

export const STORIES: Story[] = [
  {
    id: "hinglish-search", caseNo: "13-02", title: "Hinglish search", product: "A shopper typed “safed kurta gents ke liye” and got pink kurtis, and the check said PASS.",
    acts: [
      { n: 1, name: "Read", blurb: "Read 27 searches in five languages, in three rounds, and find what broke first in each.", href: "/play/hinglish-search", minutes: 25 },
      { n: 2, name: "Name", blurb: "Group your notes into failure modes and learn to write rubric definitions a team applies the same way.", href: "/play/hinglish-search/act-2", minutes: 20, account: true },
      { n: 3, name: "Automate", blurb: "Route checks to code or an LLM judge, write the judge prompt, and validate it on data it hasn't seen.", href: "/play/hinglish-search/act-3", minutes: 25, account: true },
      { n: 4, name: "Decide", blurb: "Weigh cost against frequency, find the language gap, make the launch call." },
    ],
  },
  {
    id: "ask-larkbay", caseNo: "13-0201", title: "Ask Ecomz (US search)", product: "A shopper typed “coach purse outlet brown leather crossbody” and the model understood a couch. The dashboard says 97.6%; experts found 67% right.",
    acts: [
      { n: 1, name: "Read", blurb: "Read 30 real outputs field by field and name the first mistake, passes included.", href: "/play/ask-larkbay", minutes: 20 },
      { n: 2, name: "Define", blurb: "Group mistakes by fix, pick the right denominator, and write guidelines and metrics a team can apply.", href: "/play/ask-larkbay/act-2", minutes: 25, account: true },
      { n: 3, name: "Automate", blurb: "Write an LLM judge, score it against expert verdicts, and find its blind spot.", href: "/play/ask-larkbay/act-3", minutes: 25, account: true },
      { n: 4, name: "Decide", blurb: "Spend 10 engineering days, set gates for each group, and make the launch call.", href: "/play/ask-larkbay/act-4", minutes: 25, account: true },
    ],
  },
  { id: "recipe-creator", title: "Recipe creator", product: "A cook asks for a recipe in English or Hinglish; the app parses diet and allergy limits." },
  { id: "catalog-attributes", title: "Catalog attributes", product: "Sellers upload a photo and title; the model tags colour, material and size." },
  { id: "text-to-sql", title: "Text-to-SQL analyst", product: "People ask business questions in plain English; the app writes SQL and explains the number." },
  { id: "invoice-reconciliation", title: "Invoice reconciliation", product: "An accounts team scans vendor bills; the app reads fields and matches the purchase order." },
  { id: "contract-assistant", title: "Contract assistant", product: "Staff ask about customer contracts; the assistant answers with clauses and citations." },
  { id: "wellness-companion", title: "Wellness companion", product: "A chat companion for students under exam stress, in English and Hinglish." },
  { id: "shopping-agent", title: "Shopping agent", product: "A multi-turn assistant that must respect the buyer's budget, size and brand." },
  { id: "travel-booking", title: "Travel booking agent", product: "An agent that searches, books, changes and cancels trips, then confirms." },
  { id: "supply-reroute", title: "Supply reroute agent", product: "An operations agent that reroutes shipments around strikes, floods and outages." },
];
