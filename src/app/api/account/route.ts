import { cookies } from "next/headers";
import crypto from "node:crypto";
import { q, one } from "@/lib/db";
import { getUser, hashPassword, verifyPassword, SESSION_COOKIE } from "@/lib/auth";
import { json, bad, body, rateLimit } from "@/lib/http";
import { normEmail, passwordProblem, sendVerifyEmail, validEmail } from "@/lib/authflow";
import { originOf } from "@/lib/billing";
import { audit } from "@/lib/notify";

const COLORS = ["#3346D3", "#C23B16", "#0F7B6C", "#7A4B00", "#6B3FA0", "#15171A", "#B4235A", "#0F5E8C"];
const NOTIFY_KEYS = ["mentor", "calls", "streak", "tokens", "billing", "reviews"];

/** One endpoint for account settings: { action, ...fields }. */
export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in first", 401);
  const b = await body<Record<string, any>>(req);
  if (!(await rateLimit(`account:${u.id}`, 60, 600))) return bad("Slow down a little.", 429);

  switch (b.action) {
    case "profile": {
      const name = String(b.name ?? "").trim().slice(0, 80);
      if (!name) return bad("Name can't be empty.", 400, { field: "name" });
      let tz = String(b.timezone ?? u.timezone);
      try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch { return bad("Unknown timezone.", 400, { field: "timezone" }); }
      const color = COLORS.includes(b.avatar_color) ? b.avatar_color : u.avatar_color;
      await q(`update users set name=$2, job_role=$3, company=$4, timezone=$5, avatar_color=$6 where id=$1`, [
        u.id, name, String(b.job_role ?? "").slice(0, 80) || null, String(b.company ?? "").slice(0, 80) || null, tz, color,
      ]);
      return json({ ok: true });
    }
    case "visibility": {
      await q(`update users set public_portfolio=coalesce($2, public_portfolio), show_heatmap=coalesce($3, show_heatmap) where id=$1`, [
        u.id, typeof b.public_portfolio === "boolean" ? b.public_portfolio : null, typeof b.show_heatmap === "boolean" ? b.show_heatmap : null,
      ]);
      return json({ ok: true });
    }
    case "notify": {
      const next: Record<string, boolean> = { ...(u.notify ?? {}) };
      for (const k of NOTIFY_KEYS) if (typeof b.notify?.[k] === "boolean") next[k] = b.notify[k];
      await q(`update users set notify=$2 where id=$1`, [u.id, JSON.stringify(next)]);
      return json({ ok: true, notify: next });
    }
    case "email": {
      const email = normEmail(b.email);
      if (!validEmail(email)) return bad("Enter a valid email.", 400, { field: "email" });
      if (u.password_hash && !verifyPassword(String(b.password ?? ""), u.password_hash)) return bad("Your current password is wrong.", 401, { field: "password" });
      if (await one(`select 1 from users where email=$1 and id<>$2`, [email, u.id])) return bad("Another account uses that email.", 409, { field: "email" });
      await q(`update users set email=$2, email_verified=false where id=$1`, [u.id, email]);
      await sendVerifyEmail(u.id, email, originOf(req));
      await audit(u.id, "account.email_change", u.id, { from: u.email, to: email });
      return json({ ok: true });
    }
    case "password": {
      if (u.password_hash && !verifyPassword(String(b.current ?? ""), u.password_hash)) return bad("Your current password is wrong.", 401, { field: "current" });
      const p = passwordProblem(b.password);
      if (p) return bad(p, 400, { field: "password" });
      await q(`update users set password_hash=$2 where id=$1`, [u.id, hashPassword(b.password)]);
      // end every other session, keep this one
      const t = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
      const mine = crypto.createHash("sha256").update(t).digest("hex");
      await q(`delete from sessions where user_id=$1 and id<>$2`, [u.id, mine]);
      await audit(u.id, "account.password_change", u.id);
      return json({ ok: true });
    }
    case "disconnect": {
      const n = await one<{ n: number }>(`select count(*)::int n from oauth_accounts where user_id=$1`, [u.id]);
      if (!u.password_hash && (n?.n ?? 0) <= 1) return bad("Set a password first, or you won't be able to sign in.", 400);
      await q(`delete from oauth_accounts where user_id=$1 and provider=$2`, [u.id, String(b.provider)]);
      return json({ ok: true });
    }
    case "revoke_session": {
      await q(`delete from sessions where user_id=$1 and id=$2`, [u.id, String(b.session)]);
      return json({ ok: true });
    }
    case "confidence": {
      const v = Math.max(1, Math.min(5, Math.round(Number(b.value) || 0)));
      const list = [...(u.confidence ?? []), { at: new Date().toISOString(), value: v, when: String(b.when ?? "check-in").slice(0, 40) }];
      await q(`update users set confidence=$2 where id=$1`, [u.id, JSON.stringify(list)]);
      return json({ ok: true });
    }
    case "delete": {
      if (b.confirm !== "DELETE") return bad("Type DELETE to confirm.", 400, { field: "confirm" });
      if (u.role === "admin") {
        const admins = await one<{ n: number }>(`select count(*)::int n from users where role='admin'`);
        if ((admins?.n ?? 0) <= 1) return bad("You're the only admin. Make someone else an admin first.", 400);
      }
      await audit(u.id, "account.delete", u.id, { email: u.email });
      await q(`delete from users where id=$1`, [u.id]); // cascades to every learner table
      (await cookies()).delete(SESSION_COOKIE);
      return json({ ok: true, redirect: "/?deleted=1" });
    }
    default:
      return bad("Unknown action");
  }
}
