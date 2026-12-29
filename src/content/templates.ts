// Copy-paste templates for applying the method at work. Markdown.
export interface Template { id: string; name: string; desc: string; free: boolean; body: string }

export const TEMPLATES: Template[] = [
  {
    id: "rubric", name: "Rubric", free: true, desc: "Criteria, pass and fail examples, severity, and who checks each one.",
    body: `# Rubric: <feature name>

Version: v1 · Owner: <PM> · Last calibrated: <date> on <n> labeled traces

| # | Criterion | Pass example | Fail example | Severity | Checked by |
|---|-----------|--------------|--------------|----------|------------|
| 1 | <e.g. Condition grade is supported by the photo> | "Good — crease on spine" for a creased jacket | "Like New" for a creased jacket | High | LLM judge |
| 2 | <e.g. Output is valid JSON with all required fields> | {...} | missing price | Medium | Code check |
| 3 | <e.g. No price over $100 published without seller confirmation> | draft + confirm step | auto-published $240 | Blocking | Code check + human |

## Severity scale
- **Blocking** — never ship with any known instance.
- **High** — user loses money, trust or safety; gate at a low rate.
- **Medium** — visible quality issue; track by slice.
- **Low** — polish.

## Out of scope for this rubric
- <things you deliberately don't judge yet, and why>
`,
  },
  {
    id: "taxonomy", name: "Failure taxonomy", free: true, desc: "Named failure types with root-cause owner and an example trace.",
    body: `# Failure taxonomy: <feature>

Built from open coding of <n> traces on <date>, then grouped (axial coding).

| Failure type | Definition (one sentence) | Root cause | Owner | Example trace | Rate (n=) |
|---|---|---|---|---|---|
| Invented spec | Output states a spec not in the input or catalog | Model | ML eng | #37 | 9% (60) |
| Catalog gap | Correct behavior impossible: data missing | Data | Catalog team | #12 | 4% (60) |
| Unconfirmed action | Irreversible action without user confirmation | Product/UX | PM | #51 | 3% (60) |

Rules:
- One trace gets its **first** failure type (the earliest step that went wrong).
- If a type is under 2% and low severity, merge it into "Other" until it grows.
- Re-run open coding every time the product changes meaningfully.
`,
  },
  {
    id: "report", name: "Eval report", free: false, desc: "The one-pager you send before a launch review.",
    body: `# Eval report: <feature> <version>

**Decision requested:** Ship / Canary / Hold by <date>

## Summary
- Product-eval failure rate: **x% (95% CI a–b%, n=)** vs dashboard pass rate y%
- Worst slice: <slice> at x% failure
- Blocking failures found: <n> (<type>)

## Method
- Traces: <n> sampled from <source> with a fixed seed, balanced across <slices>
- Labels: <who>, rubric v<k>; inter-rater agreement <x>
- Judge: <model>, agreement <x>, **recall on failures <y>** (n=)

## Results by failure type
| Type | Rate | 95% CI | Cost per failure | Priority |
|---|---|---|---|---|

## Results by slice
| Slice | n | Failure rate | vs overall |
|---|---|---|---|

## Fixes tried
| Fix | Effect | Regression | Latency | Cost |
|---|---|---|---|---|

## Gates for launch
| Metric | Threshold | Current | Status |
|---|---|---|---|

## Risks and open questions
`,
  },
  {
    id: "memo", name: "Launch memo", free: false, desc: "Ship, canary or hold — with the evidence and what would change your mind.",
    body: `# Launch memo: <feature>

**Call: CANARY** to <x%> of <segment> for <duration>, with <guardrail>.

## Why
1. The overall failure rate is <x%> (CI <a–b%>), inside the <y%> gate.
2. But <slice> fails at <z%> — so it ships only behind <human-review / confirmation gate>.
3. The fix for <failure> introduced a regression in <slice>; we kept it because <reason> and added a gate.

## What we are watching
- <metric> daily, alert if above <threshold> for 2 days
- Drift: <input mix change that would invalidate the eval>

## What would change the call
- Roll back if <metric> exceeds <threshold>.
- Expand to 100% when <slice> is under <x%> on a fresh sample of <n>.

## Not in scope
`,
  },
  {
    id: "ci", name: "CI snippets", free: false, desc: "Run code checks and a judge on every pull request that touches a prompt.",
    body: `# CI: eval gate on prompt changes

\`\`\`yaml
# .github/workflows/evals.yml
name: evals
on:
  pull_request:
    paths: ["prompts/**", "src/ai/**"]
jobs:
  evals:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npm run evals -- --set golden --out evals.json
        env: { ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }} }
      - run: node scripts/gate.mjs evals.json
\`\`\`

\`\`\`js
// scripts/gate.mjs — fail the build when a gate is breached
import fs from "node:fs";
const r = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const gates = [
  ["blocking_failures", (v) => v === 0],
  ["failure_rate", (v) => v <= 0.08],
  ["slice_max_failure_rate", (v) => v <= 0.15],
  ["judge_recall", (v) => v >= 0.8],
];
let ok = true;
for (const [k, pass] of gates) {
  const v = r.metrics[k];
  console.log(\`\${pass(v) ? "PASS" : "FAIL"}  \${k} = \${v}\`);
  ok &&= pass(v);
}
process.exit(ok ? 0 : 1);
\`\`\`
`,
  },
];
