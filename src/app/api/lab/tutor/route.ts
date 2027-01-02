import { ensureUser } from "@/lib/auth";
import { caseAccess, getWork } from "@/lib/lab";
import { json, bad, body, rateLimit } from "@/lib/http";
import { q, id } from "@/lib/db";
import { loadCase, metaOf } from "@/lib/cases";
import { STATIONS } from "@/content/catalog";
import { callClaude, CapError } from "@/lib/gateway";
import { recordActivity } from "@/lib/activity";

const HINTS: Record<number, string[]> = {
  1: ["Which step in the pipeline writes to the outside world, and can it be undone?", "Rank risks by what one failure costs, not by how often you imagine it.", "The dashboard already checks some things. Testing those again teaches you nothing new."],
  2: ["For each criterion: what evidence in a trace would prove it was broken?", "If a rule is deterministic, a judge is the wrong tool — it costs money and can be wrong.", "Ask of every criterion: could it change the launch call? If not, it's not a launch criterion."],
  3: ["Random samples rarely hit the expensive corner cases. Where can each failure physically happen?", "Combine dimensions: the worst failures usually live at intersections.", "Spend your budget on cells the team hasn't tested, not more happy paths."],
  4: ["Open the dashboard's definition. What exactly does 'pass' mean there?", "An average can hide a slice that fails much more. Which slice would hurt most?", "Read a dozen traces end to end before you estimate anything."],
  5: ["Label the FIRST step that went wrong, not the last symptom.", "Compare the output with the input facts the step had — the photo, the note, the catalog facts.", "If you're unsure, write a note. Your notes become your failure taxonomy."],
  6: ["Look at the disagreements, not the agreement number.", "Does every failure type have an explicit rule in your prompt?", "Agreement can be high just because most traces pass. What's the judge's recall on failures?"],
  7: ["Rate tells you how often; cost tells you how much it hurts. You need both.", "A rare failure that's irreversible can outrank a common cosmetic one."],
  8: ["After a fix, check every slice, not just the overall number.", "A fix that removes context in one step can break a different step downstream."],
  9: ["Which actions are irreversible? Those need a human or a hard gate.", "Would your threshold have fired in the bad week — and stayed quiet in the normal ones?"],
  10: ["Leadership needs: the call, the evidence, the residual risk, and the rollback trigger.", "Canary and hold are both valid. Which one can you defend with the numbers you have?"],
};

export async function POST(req: Request) {
  const b = await body<{ caseId: string; station: number; question: string }>(req);
  const st = Number(b.station);
  const pack = loadCase(b.caseId);
  if (!pack || !(st >= 1 && st <= 10)) return bad("bad request");
  const question = String(b.question ?? "").trim().slice(0, 1500);
  if (question.length < 3) return bad("Ask a question first.");
  const user = await ensureUser();
  const acc = await caseAccess(user, b.caseId, st);
  if (!acc.ok) return bad(acc.message, 403, { reason: acc.reason });
  if (!(await rateLimit(`tutor:${user.id}`, 30, 3600))) return bad("You've asked a lot this hour — try working it through, or ask a mentor.", 429);

  const work = await getWork(user.id, b.caseId);
  const submitted = work[st]?.status === "submitted";
  const meta = metaOf(b.caseId)!;
  const S = STATIONS[st - 1];
  const history = await q<{ role: string; content: string }>(`select role, content from tutor_messages where user_id=$1 and case_id=$2 and station=$3 order by created_at desc limit 8`, [user.id, b.caseId, st]);
  const justTell = /just tell me|give me the answer|what('| i)s the answer/i.test(question);
  const system = [
    `You are the Evals Lab tutor: a sharp, kind product-evals mentor. The learner is on case "${meta.title}" (${pack.brief.oneLiner}), Station ${st}: ${S.title} — ${S.verb}.`,
    `Pipeline and brief: ${pack.brief.prd.map((x) => `${x.title}: ${x.body}`).join(" ")}`,
    `Failure types the learner may name: ${pack.failureTypes.map((f) => f.name).join("; ")}.`,
    submitted
      ? `The learner HAS submitted this station. Debrief honestly using their result: ${JSON.stringify({ score: work[st].result?.score, headline: work[st].result?.headline, feedback: work[st].result?.feedback?.slice(0, 8) })}. Explain the reasoning, connect it to real product teams, and suggest one thing to practise.`
      : `The learner has NOT submitted. Never reveal answers, correct options, gold labels or expert thresholds. Teach with one Socratic question or a concrete method, in under 120 words. If they ask you to just tell them, say kindly that answers unlock after they submit (that's how the skill sticks), then give a hint.`,
    "Plain words, short paragraphs, no headings. Never invent data about the case.",
  ].join("\n");
  const hints = HINTS[st] ?? ["What evidence would change your mind?"];
  const simulate = () =>
    submitted
      ? `Here's the debrief. ${work[st].result?.headline ?? ""} The pattern to keep: ${hints[0]} Next time, try this before you submit: ${hints[hints.length - 1]}`
      : justTell
        ? `Answers unlock the moment you submit — doing the work first is what makes this stick. A hint instead: ${hints[Math.floor(Math.random() * hints.length)]}`
        : `Good question. ${hints[(question.length + st) % hints.length]} Try it on two traces and tell me what you see.`;

  try {
    const r = await callClaude({
      userId: user.id, feature: "tutor", maxTokens: 400, system,
      messages: [...history.reverse().map((h) => ({ role: h.role as "user" | "assistant", content: h.content })), { role: "user", content: question }],
      simulate,
    });
    await q(`insert into tutor_messages (id,user_id,case_id,station,role,content) values ($1,$2,$3,$4,'user',$5),($6,$2,$3,$4,'assistant',$7)`, [id("t_"), user.id, b.caseId, st, question, id("t_"), r.text]);
    if (!justTell) await recordActivity(user.id, "tutor", `${b.caseId}:${st}`);
    return json({ ok: true, answer: r.text, simulated: r.simulated, credits: r.credits, counted: !justTell });
  } catch (e) {
    if (e instanceof CapError) return bad("Your token allowance is used up, so the tutor is paused. Ask a mentor instead — doubts don't use tokens.", 402);
    throw e;
  }
}
