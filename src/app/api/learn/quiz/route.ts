import { ensureUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { json, bad, body } from "@/lib/http";
import { learnById } from "@/content/learn";
import { recordActivity, localDay } from "@/lib/activity";
import { courseExtra, courseDoc } from "@/lib/course";

const LADDER = [1, 3, 7, 21];

export async function POST(req: Request) {
  const b = await body<{ id: string; answers: number[] }>(req);
  const rawId = String(b.id);
  const cm = /^m(\d{1,2})$/.exec(rawId);
  const cx = cm ? await courseExtra(Number(cm[1])) : null;
  const m = cx ? { id: rawId, title: courseDoc(cx.n)!.title, quiz: cx.quiz } : learnById(rawId);
  if (!m) return bad("Unknown module.", 404);
  const answers = Array.isArray(b.answers) ? b.answers : [];
  if (answers.length !== m.quiz.length) return bad("Answer every question.");
  const results = m.quiz.map((qq, i) => ({ correct: answers[i] === qq.answer, answer: qq.answer, why: qq.why }));
  const score = results.filter((r) => r.correct).length;
  const passed = score >= Math.ceil(m.quiz.length * 0.66);
  const u = await ensureUser();
  const item = `learn:${m.id}`;
  let nextDue: string | null = null;
  if (passed) {
    const prev = await one<{ interval_days: number; streak: number; due_day: string | Date }>(`select interval_days, streak, due_day from reviews where user_id=$1 and item_id=$2`, [u.id, item]);
    const today = localDay(u.timezone);
    const step = prev ? Math.min(LADDER.length - 1, LADDER.indexOf(prev.interval_days) + 1) : 0;
    const interval = LADDER[Math.max(0, step)];
    const due = new Date(today + "T00:00:00Z");
    due.setUTCDate(due.getUTCDate() + interval);
    nextDue = due.toISOString().slice(0, 10);
    await q(
      `insert into reviews (user_id,item_id,due_day,interval_days,streak) values ($1,$2,$3,$4,1)
       on conflict (user_id,item_id) do update set due_day=$3, interval_days=$4, streak=reviews.streak+1`,
      [u.id, item, nextDue, interval],
    );
    const already = await one(`select 1 from activity where user_id=$1 and kind='review' and ref=$2 and local_day=$3`, [u.id, item, today]);
    if (!already) await recordActivity(u.id, "review", item);
  } else {
    // a miss brings the review back tomorrow
    await q(`update reviews set due_day = current_date + 1, interval_days=1 where user_id=$1 and item_id=$2`, [u.id, item]);
  }
  return json({ score, total: m.quiz.length, passed, results, nextDue });
}
