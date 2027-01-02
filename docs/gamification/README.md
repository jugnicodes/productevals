# Gamified case labs: design docs

How we turn each case study into a game that actually teaches product evals.

| Doc | What it covers |
|---|---|
| [01 · Gamification framework](01-gamification-framework.md) | The skills we teach, what the research says, the four acts (Read, Name, Automate, Decide), the core loop, scoring (Eval Sense, confidence wager, stars, ranks), animation rules, anti-patterns, open decisions |
| [02 · Adapting by case type](02-by-case-type.md) | Seven types of AI system and how the game changes for each: trace shape, what "first break" means, cost model, signature mini-game, difficulty tiers |
| [03 · Build plan](03-build-plan.md) | What the new data gives us and what's missing, workstreams, phases, decisions needed |

## Per-case plans

| Case | Type | Tier |
|---|---|---|
| [13-01 Recipe creator](cases/13-01-recipe-creator.md) | Constrained generation | 1 |
| [13-02 Hinglish search](cases/13-02-hinglish-search.md) | Query understanding and ranking | 1 |
| [13-03 Catalog attributes](cases/13-03-catalog-attributes.md) | Extraction and decisions | 1 |
| [13-04 Text-to-SQL analyst](cases/13-04-text-to-sql.md) | Analytics | 2 |
| [13-05 Invoice reconciliation](cases/13-05-invoice-reconciliation.md) | Extraction and decisions | 2 |
| [13-06 Contract assistant](cases/13-06-contract-assistant.md) | Grounded answers (RAG) | 2 |
| [13-07 Wellness companion](cases/13-07-wellness-companion.md) | Multi-turn conversation | 3 |
| [13-08 Shopping agent](cases/13-08-shopping-agent.md) | Multi-turn conversation | 3 |
| [13-09 Travel booking agent](cases/13-09-travel-booking.md) | Tool-using agent | 3 |
| [13-10 Supply reroute agent](cases/13-10-supply-reroute.md) | Tool-using agent | 3 |

**Sources of truth:** the answer-key workbooks in `Case Studies/` and the "Eval case files" design canvas (the *Query understanding* flow). All numbers in these docs were computed from the workbooks.
