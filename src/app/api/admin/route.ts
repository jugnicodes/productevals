import { apiRole, appUrl, type User } from "@/lib/auth";
import { q, one, id, tx } from "@/lib/db";
import { json, bad, body } from "@/lib/http";
import { audit, sendMail, notify } from "@/lib/notify";
import { PRICES } from "@/lib/plans";

/**
 * One audited entry point for portal mutations: POST { op, ...args }.
 * Mentors may use the mentoring ops; everything touching money, roles, caps or content is admin-only.
 */
const MENTOR_OPS = new Set(["savedReply", "deleteSavedReply", "report", "capstone"]);

export async function POST(req: Request) {
  const b = await body<Record<string, any>>(req);
  const op = String(b.op ?? "");
  const staff = await apiRole(["mentor", "admin"]);
  if (!staff) return bad("forbidden", 403);
  if (!MENTOR_OPS.has(op) && staff.role !== "admin") return bad("Admins only.", 403);
  try {
    const res = await run(op, b, staff);
    return json({ ok: true, ...(res ?? {}) });
  } catch (e: any) {
    return bad(e?.message ?? "failed");
  }
}

async function run(op: string, b: Record<string, any>, actor: User): Promise<Record<string, unknown> | void> {
  const uid = String(b.userId ?? "");
  switch (op) {
    case "capstone": {
      const verdict = b.verdict === "passed" ? "passed" : b.verdict === "revise" ? "revise" : null;
      if (!verdict) throw new Error("Pick pass or revise");
      const feedback = String(b.feedback ?? "").trim().slice(0, 4000);
      if (verdict === "revise" && feedback.length < 20) throw new Error("Tell the learner what to change (20+ characters).");
      const p = await one<{ user_id: string; name: string }>(`update prototypes set capstone_status=$2, capstone_feedback=$3, capstone_reviewed_at=now() where id=$1 and capstone_status='submitted' returning user_id, name`, [String(b.id), verdict, feedback || null]);
      if (!p) throw new Error("Not awaiting review");
      await notify(p.user_id, verdict === "passed"
        ? { kind: "capstone", title: `Capstone passed: ${p.name}`, body: feedback || "Your mentor passed your capstone. Check if your certificate is ready.", href: "/profile", email: true }
        : { kind: "capstone", title: `Capstone needs changes: ${p.name}`, body: feedback, href: `/build/${b.id}`, email: true });
      await audit(actor.id, `capstone.${verdict}`, String(b.id), { feedback: feedback.slice(0, 200) });
      return;
    }
    case "role": {
      if (!["learner", "mentor", "admin"].includes(b.role)) throw new Error("bad role");
      if (uid === actor.id && b.role !== "admin") throw new Error("You can't remove your own admin role.");
      await q(`update users set role=$2 where id=$1 and not is_guest`, [uid, b.role]);
      await audit(actor.id, "user.role", uid, { role: b.role });
      return;
    }
    case "grantPro": {
      await q(
        `insert into subscriptions (user_id, subscription_id, plan, interval, status, current_period_end, amount_usd, updated_at)
         values ($1,'grant','pro','grant','active', now() + interval '1 year', 0, now())
         on conflict (user_id) do update set plan='pro', status='active', interval='grant', subscription_id='grant',
           current_period_end = now() + interval '1 year', cancel_at_period_end=false, grace_until=null, updated_at=now()`,
        [uid],
      );
      await q(`update users set plan='pro' where id=$1`, [uid]);
      await notify(uid, { kind: "billing", title: "You've been given Pro", body: "All ten cases, Build Studio and mentor calls are unlocked.", href: "/home", email: true });
      await audit(actor.id, "user.grant_pro", uid, { note: b.note ?? "" });
      return;
    }
    case "revokePro": {
      await q(`update subscriptions set status='canceled', updated_at=now() where user_id=$1`, [uid]);
      await q(`update users set plan='free' where id=$1`, [uid]);
      await audit(actor.id, "user.revoke_pro", uid);
      return;
    }
    case "setUserCap": {
      const credits = Math.max(0, Math.round(Number(b.credits)));
      if (!Number.isFinite(credits)) throw new Error("bad credits");
      await q(`insert into token_caps (scope,key,credits) values ('user',$1,$2) on conflict (scope,key) do update set credits=$2`, [uid, credits]);
      await audit(actor.id, "cap.user", uid, { credits });
      return;
    }
    case "resetUserCap": {
      await q(`delete from token_caps where scope='user' and key=$1`, [uid]);
      await audit(actor.id, "cap.user_reset", uid);
      return;
    }
    case "setCaps": {
      const set = async (scope: string, key: string, v: unknown) => {
        if (v === undefined || v === null || v === "") {
          if (scope === "global") await q(`delete from token_caps where scope='global' and key='default'`);
          return;
        }
        const n = Math.max(0, Math.round(Number(v)));
        if (!Number.isFinite(n)) throw new Error("bad number");
        await q(`insert into token_caps (scope,key,credits) values ($1,$2,$3) on conflict (scope,key) do update set credits=$3`, [scope, key, n]);
      };
      await set("global", "default", b.global);
      if (b.free !== undefined && b.free !== "") await set("plan", "free", b.free);
      if (b.pro !== undefined && b.pro !== "") await set("plan", "pro", b.pro);
      if (b.alertUsd !== undefined && b.alertUsd !== "") {
        const a = Number(b.alertUsd);
        if (!Number.isFinite(a) || a < 0) throw new Error("bad alert amount");
        await q(`insert into settings (key,value) values ('spend_alert_usd',$1) on conflict (key) do update set value=$1`, [JSON.stringify(String(a))]);
      }
      await audit(actor.id, "cap.set", "caps", { global: b.global, free: b.free, pro: b.pro, alertUsd: b.alertUsd });
      return;
    }
    case "deleteDemo": {
      const r = await q<{ id: string }>(`delete from users where demo returning id`);
      await audit(actor.id, "demo.delete", "users", { count: r.length });
      return { deleted: r.length };
    }
    case "refund": {
      const p = await one<{ id: string; user_id: string; kind: string; amount_usd: string; ref: string | null; refunded: boolean; created_at: string }>(
        `select * from purchases where id=$1`, [String(b.purchaseId)],
      );
      if (!p) throw new Error("Purchase not found.");
      if (p.refunded) throw new Error("Already refunded.");
      const days = (Date.now() - new Date(p.created_at).getTime()) / 86400000;
      if (days > 14 && !b.override) throw new Error("Outside the 14-day refund window. Tick override to refund anyway.");
      if (process.env.STRIPE_SECRET_KEY && p.ref && /^(pi|ch)_/.test(p.ref)) {
        const res = await fetch("https://api.stripe.com/v1/refunds", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(p.ref.startsWith("pi_") ? { payment_intent: p.ref } : { charge: p.ref }),
        });
        if (!res.ok) throw new Error(`Stripe refused the refund: ${(await res.json().catch(() => ({})))?.error?.message ?? res.status}`);
      }
      await tx(async (db) => {
        await db.query(`update purchases set refunded=true where id=$1`, [p.id]);
        if (p.kind === "subscription") {
          await db.query(`update subscriptions set status='canceled', updated_at=now() where user_id=$1`, [p.user_id]);
          await db.query(`update users set plan='free' where id=$1`, [p.user_id]);
        }
        if (p.kind === "topup") {
          await db.query(`insert into top_ups (id,user_id,credits,source) values ($1,$2,$3,'refund')`, [id("t_"), p.user_id, -PRICES.topup.credits]);
        }
      });
      await notify(p.user_id, { kind: "billing", title: `Refund issued: $${Number(p.amount_usd).toFixed(2)}`, body: "It can take 5–10 days to reach your card. Your work is kept.", href: "/account#billing", email: true });
      await audit(actor.id, "billing.refund", p.id, { amount: p.amount_usd, kind: p.kind, days: Math.round(days), override: !!b.override });
      return;
    }
    case "coupon": {
      const code = String(b.code ?? "").trim().toUpperCase();
      const pct = Math.round(Number(b.percent));
      if (!/^[A-Z0-9_-]{3,32}$/.test(code)) throw new Error("Code: 3–32 letters, digits, - or _.");
      if (!(pct > 0 && pct <= 100)) throw new Error("Percent off must be 1–100.");
      await q(
        `insert into coupons (code,percent_off,note,active) values ($1,$2,$3,$4) on conflict (code) do update set percent_off=$2, note=$3, active=$4`,
        [code, pct, String(b.note ?? ""), b.active !== false],
      );
      await audit(actor.id, "coupon.upsert", code, { percent: pct, active: b.active !== false });
      return;
    }
    case "toggleCoupon": {
      await q(`update coupons set active = not active where code=$1`, [String(b.code)]);
      await audit(actor.id, "coupon.toggle", String(b.code));
      return;
    }
    case "deleteCoupon": {
      await q(`delete from coupons where code=$1`, [String(b.code)]);
      await audit(actor.id, "coupon.delete", String(b.code));
      return;
    }
    case "content": {
      const kind = String(b.kind);
      if (!["case", "solved", "dataset", "judge", "video"].includes(kind)) throw new Error("bad kind");
      await q(`insert into content_state (kind,ref,hidden) values ($1,$2,$3) on conflict (kind,ref) do update set hidden=$3`, [kind, String(b.ref), !!b.hidden]);
      await audit(actor.id, b.hidden ? "content.hide" : "content.publish", `${kind}:${b.ref}`);
      return;
    }
    case "report": {
      const st = String(b.status);
      if (!["open", "fixed", "wontfix"].includes(st)) throw new Error("bad status");
      await q(`update problem_reports set status=$2 where id=$1`, [String(b.id), st]);
      await audit(actor.id, "report.status", String(b.id), { status: st });
      return;
    }
    case "invite": {
      const n = Math.min(200, Math.max(1, Math.round(Number(b.batch ?? 10))));
      const ids: string[] = Array.isArray(b.ids) && b.ids.length ? b.ids.map(String) : [];
      const rows = ids.length
        ? await q<{ id: string; email: string }>(`select id,email from waitlist where id = any($1) and invited_at is null`, [ids])
        : await q<{ id: string; email: string }>(`select id,email from waitlist where invited_at is null order by created_at limit $1`, [n]);
      for (const r of rows) {
        await sendMail(
          r.email,
          "Your Evals Lab founding beta invite",
          `You're in. Start with the hero case — Photo to listing — and keep your founding price for life.\n\nCreate your account: ${appUrl()}/signup?email=${encodeURIComponent(r.email)}&invite=1\nUse code FOUNDING40 at checkout.`,
          "invite",
        );
        await q(`update waitlist set invited_at=now() where id=$1`, [r.id]);
      }
      await audit(actor.id, "waitlist.invite", "waitlist", { count: rows.length });
      return { invited: rows.length };
    }
    case "savedReply": {
      const title = String(b.title ?? "").trim().slice(0, 80);
      const text = String(b.body ?? "").trim().slice(0, 4000);
      if (!title || !text) throw new Error("Title and text are required.");
      await q(`insert into saved_replies (id,title,body) values ($1,$2,$3)`, [id("sr_"), title, text]);
      await audit(actor.id, "saved_reply.create", title);
      return;
    }
    case "deleteSavedReply": {
      await q(`delete from saved_replies where id=$1`, [String(b.id)]);
      await audit(actor.id, "saved_reply.delete", String(b.id));
      return;
    }
    default:
      throw new Error("unknown op");
  }
}
