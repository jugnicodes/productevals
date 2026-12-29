import { ensureUser } from "@/lib/auth";
import { caseAccess, getLabels, mergeDraft } from "@/lib/lab";
import { json, bad, body, rateLimit } from "@/lib/http";
import { loadCase, queueTraces, type Trace } from "@/lib/cases";
import { simulateJudge, judgeStats, type JudgeRun } from "@/lib/grading";
import { callClaude, CapError, LIVE } from "@/lib/gateway";

function traceText(t: Trace) {
  return [
    `INPUT: ${t.input.text}`,
    t.input.img ? `PHOTO: ${t.input.imgAlt ?? "attached"}` : "",
    ...t.steps.map((s, i) => `STEP ${i + 1} ${s.tool}(${s.args ?? ""}) → ${s.out}`),
    `FINAL OUTPUT: ${t.output}`,
  ].filter(Boolean).join("\n");
}

/**
 * Run the learner's judge over the labeled queue.
 * mode "sim": the built-in judge simulator — free, instant, never metered.
 * mode "live": every trace goes through the metered gateway (Claude when configured, else the labeled simulator).
 *   Free plan: 20 traces taster. Pro: all 60.
 */
export async function POST(req: Request) {
  const b = await body<{ caseId: string; prompt: string; mode: "sim" | "live" }>(req);
  const pack = loadCase(b.caseId);
  if (!pack) return bad("unknown case");
  const prompt = String(b.prompt ?? "").slice(0, 6000);
  if (prompt.trim().length < 10) return bad("Write a judge prompt first.");
  const user = await ensureUser();
  const acc = await caseAccess(user, b.caseId, 6);
  if (!acc.ok) return bad(acc.message, 403, { reason: acc.reason });
  if (!(await rateLimit(`judge:${user.id}`, 20, 600))) return bad("Too many judge runs — try again in a few minutes.", 429);

  let traces = queueTraces(pack);
  let verdicts: JudgeRun["verdicts"];
  let credits = 0;
  let simulated = true;
  if (b.mode === "live") {
    if (user.plan !== "pro") traces = traces.slice(0, 20);
    const sim = simulateJudge(pack, prompt, traces);
    verdicts = {};
    try {
      const queue = [...traces];
      const worker = async () => {
        for (let t = queue.shift(); t; t = queue.shift()) {
          const r = await callClaude({
            userId: user.id, feature: "judge", maxTokens: 120,
            system: prompt,
            messages: [{ role: "user", content: `${traceText(t)}\n\nAnswer with PASS or FAIL first, then one short reason.` }],
            simulate: () => `${sim[t.id].v.toUpperCase()} ${sim[t.id].reason.replace(/^(PASS|FAIL)\s*—?\s*/, "")}`,
          });
          credits += r.credits;
          simulated = r.simulated;
          const v = /^\s*\**\s*fail/i.test(r.text) ? "fail" : "pass";
          verdicts[t.id] = { v, reason: r.text.slice(0, 240) };
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
    } catch (e) {
      if (e instanceof CapError) return bad("Token allowance used up — building and live judges are paused. Labs without Claude keep working.", 402, { meter: e.meter, partial: Object.keys(verdicts).length });
      throw e;
    }
  } else {
    verdicts = simulateJudge(pack, prompt, traces);
  }
  const run: JudgeRun = { verdicts, simulated: b.mode !== "live" || simulated, credits, at: new Date().toISOString(), prompt };
  const history = { prompt, at: run.at, mode: b.mode };
  await mergeDraft(user.id, b.caseId, 6, { prompt, run, mode: b.mode, live: LIVE, lastHistory: history });
  const labels = await getLabels(user.id, b.caseId);
  const stats = judgeStats(pack, run, labels);
  // NOTE: gold-based numbers stay sealed until submission; only learner-label comparisons go back now.
  const { gold: _g, recallGold: _r, precisionGold: _p, ...open } = stats;
  return json({ ok: true, run: { simulated: run.simulated, credits, at: run.at, n: Object.keys(verdicts).length, mode: b.mode }, stats: open, verdicts });
}
