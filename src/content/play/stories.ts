/** Story mode: Ask Ecomz is the one story, played in four steps (see docs/gamification/cases). */
export type Act = { n: number; name: string; blurb: string; href?: string; minutes?: number; out?: string; sub?: string; does?: string[]; why?: string };
export type Story = { id: string; title: string; product: string; caseNo?: string; acts?: Act[] };

export const STORIES: Story[] = [
  {
    id: "ask-larkbay", caseNo: "13-0201", title: "Ask Ecomz (US search)", product: "A shopper typed “coach purse outlet brown leather crossbody” and the model understood a couch. The dashboard says 97.6%; experts found 67% right.",
    acts: [
      { n: 1, name: "Read", sub: "See how the model really fails.", does: ["Read 30 real outputs, field by field", "Name the first mistake in each, passes included"], why: "Every mistake you notice here becomes a check later.", blurb: "Read 30 real outputs field by field and name the first mistake, passes included.", href: "/play/ask-larkbay", minutes: 70, out: "A feel for how it fails" },
      { n: 2, name: "Define", sub: "Decide what “wrong” means.", does: ["Group 14 kinds of mistake into five metrics", "Write a definition, guideline and examples for each"], why: "If two reviewers would disagree, the metric isn't clear yet.", blurb: "Group mistakes by cause, tag them, and write the metrics and guideline a team can apply.", href: "/play/ask-larkbay/act-2", minutes: 120, out: "Five metrics and a guideline" },
      { n: 3, name: "Automate", sub: "Let an LLM judge do the checking.", does: ["Build the golden set and split it three ways", "Improve a judge until it agrees with experts, then find its blind spot"], why: "A judge is only as good as the guideline it copies.", blurb: "Write an LLM judge, score it against expert verdicts, and find its blind spot.", href: "/play/ask-larkbay/act-3", minutes: 25, out: "A judge you can trust" },
      { n: 4, name: "Decide", sub: "Make the launch call.", does: ["Spend 10 engineering days on the fixes that matter", "Set a gate for each group, then ship, hold or canary"], why: "An average can hide the one group that fails.", blurb: "Spend 10 engineering days, set gates for each group, and make the launch call.", href: "/play/ask-larkbay/act-4", minutes: 25, out: "A launch call" },
    ],
  },
];
