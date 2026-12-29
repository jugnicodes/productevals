import { ensureUser } from "@/lib/auth";
import { json, bad, body, rateLimit } from "@/lib/http";
import { one } from "@/lib/db";
import { courseExtra, courseDoc, findQ, gradeOffline, saveTutorState } from "@/lib/course";
import { callClaude, CapError } from "@/lib/gateway";
import { recordActivity, localDay } from "@/lib/activity";

// Socratic tutor for the course modules.
//   action "grade":  judge a free-text answer against the module's key; never returns the key
//   action "reveal": the model answer, only after 3 tries or "just tell me" (client marks it as told)
//   action "save":   persist the learner's skill map / tutor state
type Verdict = "correct" | "partial" | "wrong";

export async function POST(req: Request) {
  const b = await body<{ action: string; n: number; qid?: string; answer?: string; attempt?: number; mode?: string; state?: unknown }>(req);
  const n = Number(b.n);
  const x = await courseExtra(n);
  const doc = courseDoc(n);
  if (!x || !doc) return bad("Unknown module.", 404);
  const user = await ensureUser();

  if (b.action === "save") {
    const s = JSON.stringify(b.state ?? null);
    if (s.length > 60_000) return bad("State too large.");
    await saveTutorState(user.id, n, b.state);
    return json({ ok: true });
  }

  const t = findQ(x, String(b.qid ?? ""));
  if (!t) return bad("Unknown question.", 404);

  if (b.action === "reveal") return json({ key: t.key });

  if (b.action !== "grade") return bad("Unknown action.");
  const answer = String(b.answer ?? "").trim().slice(0, 2000);
  if (answer.length < 2) return bad("Write an answer first.");
  if (!(await rateLimit(`ctutor:${user.id}`, 150, 3600))) return bad("That's a lot of answers this hour. Take a break, the reviews will keep.", 429);

  const offline = gradeOffline(t, answer);
  const isPush = b.mode === "push";
  let verdict: Verdict = offline.verdict;
  let followup: string | null = null;
  let simulated = true;

  const system = [
    `You grade one answer for a Socratic tutor in a product-evals course (Module ${n}: ${doc.title}).`,
    isPush
      ? `The learner answered correctly, then you challenged them with: "${t.push}". Judge whether their defence holds up (they keep a correct position with a reason) — "correct" if it does, "partial" if they waver without reasons, "wrong" if they abandon a correct answer or reason badly.`
      : `Question: ${t.q}\nReference answer: ${t.key}\nGrade strictly: "correct" only if the learner states the reference's key ideas in their own words (exact wording not needed, numbers must match). Partial answers are "partial". Do not credit ideas they did not express.`,
    `If not correct, write ONE short follow-up question (max 30 words) that is narrower and exposes the gap or contradiction in THEIR answer. Never state or hint the reference answer directly. No praise, no flattery.`,
    `Reply with JSON only: {"verdict":"correct|partial|wrong","followup":"…or empty"}`,
  ].join("\n");

  try {
    const r = await callClaude({
      userId: user.id, feature: "tutor", maxTokens: 220, system,
      messages: [{ role: "user", content: `Learner's answer:\n${answer}` }],
      simulate: () => JSON.stringify({ verdict: isPush ? (answer.split(/\s+/).length >= 6 && !/\b(you'?re right|i was wrong|not sure|no idea)\b/i.test(answer) ? "correct" : "partial") : offline.verdict, followup: "" }),
    });
    simulated = r.simulated;
    const m = r.text.match(/\{[\s\S]*\}/);
    if (m) {
      const p = JSON.parse(m[0]) as { verdict?: string; followup?: string };
      if (p.verdict === "correct" || p.verdict === "partial" || p.verdict === "wrong") verdict = p.verdict;
      if (p.followup && !simulated) followup = String(p.followup).slice(0, 300);
    }
  } catch (e) {
    if (!(e instanceof CapError)) console.error("tutor grade", e);
    // tokens used up or model unavailable: keep the offline verdict so learning never stalls
  }

  if (verdict === "correct" && !isPush) {
    const day = localDay(user.timezone);
    const seen = await one(`select 1 from activity where user_id=$1 and kind='tutor' and ref=$2 and local_day=$3`, [user.id, `course:${n}`, day]);
    if (!seen) await recordActivity(user.id, "tutor", `course:${n}`);
  }
  return json({ verdict, followup, covered: offline.covered, total: offline.total, simulated });
}
