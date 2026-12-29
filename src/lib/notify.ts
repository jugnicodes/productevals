import "server-only";
import { q, one, id } from "./db";

/**
 * Email: with RESEND_API_KEY set, mail goes out through Resend. Otherwise every message lands in
 * the local outbox (the dev mail catcher at /dev/mail), so verification and reset links work offline.
 */
export async function sendMail(to: string, subject: string, body: string, kind = "system") {
  await q(`insert into outbox (id,to_email,subject,body,kind) values ($1,$2,$3,$4,$5)`, [id("m_"), to, subject, body, kind]);
  if (process.env.RESEND_API_KEY) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.MAIL_FROM ?? "Evals Lab <hello@productevals.co>",
          to,
          subject,
          text: body + "\n\n—\nUnsubscribe from this type of email: " + (process.env.APP_URL ?? "") + "/account#notifications",
        }),
      });
    } catch {
      /* the outbox row is the record; delivery retries are a later job */
    }
  }
}

export async function notify(
  userId: string,
  n: { kind: string; title: string; body?: string; href?: string; email?: boolean },
) {
  await q(`insert into notifications (id,user_id,kind,title,body,href) values ($1,$2,$3,$4,$5,$6)`, [
    id("n_"), userId, n.kind, n.title, n.body ?? "", n.href ?? null,
  ]);
  if (n.email) {
    const u = await one<{ email: string | null; notify: Record<string, boolean> }>("select email, notify from users where id=$1", [userId]);
    const pref: Record<string, string> = { mentor: "mentor", call: "calls", streak: "streak", tokens: "tokens", billing: "billing", review: "reviews" };
    const key = pref[n.kind] ?? n.kind;
    if (u?.email && u.notify?.[key] !== false) {
      await sendMail(u.email, n.title, `${n.body ?? ""}\n\nOpen: ${(process.env.APP_URL ?? "http://localhost:3100") + (n.href ?? "/home")}`, n.kind);
    }
  }
}

export async function audit(actorId: string | null, action: string, target: string, detail: Record<string, unknown> = {}) {
  await q(`insert into audit_log (id,actor_id,action,target,detail) values ($1,$2,$3,$4,$5)`, [id("a_"), actorId, action, target, JSON.stringify(detail)]);
}
