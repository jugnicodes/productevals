import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { bad } from "@/lib/http";

/** "Download everything": every row we hold about the user, as one JSON file (GDPR / DPDP access right). */
const TABLES: [string, string][] = [
  ["station_work", "user_id"], ["labels", "user_id"], ["positions", "user_id"], ["bookmarks", "user_id"], ["notes", "user_id"],
  ["activity", "user_id"], ["freezes", "user_id"], ["tutor_messages", "user_id"], ["reviews", "user_id"], ["daily_answers", "user_id"],
  ["solved_progress", "user_id"], ["ratings", "user_id"], ["certificates", "user_id"], ["problem_reports", "user_id"],
  ["doubts", "user_id"], ["calls", "user_id"], ["notifications", "user_id"], ["usage_ledger", "user_id"], ["top_ups", "user_id"],
  ["subscriptions", "user_id"], ["purchases", "user_id"], ["prototypes", "user_id"], ["oauth_accounts", "user_id"],
];

export async function GET() {
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in first", 401);
  const { password_hash: _p, ...profile } = u as any;
  const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), profile };
  for (const [t, col] of TABLES) {
    out[t] = await q(`select * from ${t} where ${col}=$1`, [u.id]).catch(() => []);
  }
  out.doubt_messages = await q(`select m.* from doubt_messages m join doubts d on d.id=m.doubt_id where d.user_id=$1`, [u.id]);
  out.prototype_versions = await q(`select v.* from prototype_versions v join prototypes p on p.id=v.prototype_id where p.user_id=$1`, [u.id]);
  out.proto_inputs = await q(`select i.* from proto_inputs i join prototypes p on p.id=i.prototype_id where p.user_id=$1`, [u.id]);
  out.runs = await q(`select r.* from runs r join prototypes p on p.id=r.prototype_id where p.user_id=$1`, [u.id]);
  out.run_outputs = await q(`select o.* from run_outputs o join runs r on r.id=o.run_id join prototypes p on p.id=r.prototype_id where p.user_id=$1`, [u.id]);
  out.sessions = (await q(`select user_agent, created_at, expires_at from sessions where user_id=$1`, [u.id]));
  return new Response(JSON.stringify(out, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="evals-lab-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
