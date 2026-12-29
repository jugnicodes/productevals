import { randomBytes } from "node:crypto";
import type { Db } from "./db";
import { hashPassword } from "./passwords";

/**
 * First-boot seed. Creates the mentor/admin accounts, a demo learner, and a small cohort of
 * clearly-marked demo learners (users.demo = true) so the admin portal has something to show.
 * Remove them any time from Admin → Learners → "Delete demo data".
 */
const rid = (p: string) => p + Math.random().toString(36).slice(2, 12);
const dayStr = (offset: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};

export async function seed(db: Db) {
  const pw = (s: string) => hashPassword(s);
  const insUser = (u: Record<string, unknown>) => {
    const keys = Object.keys(u);
    return db.query(
      `insert into users (${keys.join(",")}) values (${keys.map((_, i) => "$" + (i + 1)).join(",")}) on conflict do nothing`,
      keys.map((k) => (typeof u[k] === "object" && u[k] !== null ? JSON.stringify(u[k]) : u[k])),
    );
  };

  await insUser({
    id: "usr_admin", email: process.env.ADMIN_EMAIL ?? "admin@evalslab.local", name: "Digvijay (Admin)", handle: "digvijay",
    password_hash: pw(process.env.ADMIN_PASSWORD ?? (process.env.VERCEL ? randomBytes(18).toString("hex") : "evalslab-admin")), role: "admin", email_verified: true,
    avatar_color: "#15171A", job_role: "Mentor", timezone: "Asia/Kolkata", plan: "pro",
  });
  await insUser({
    id: "usr_mentor", email: "mentor@evalslab.local", name: "Asha Rao", handle: "asha-mentor",
    password_hash: pw("evalslab-mentor"), role: "mentor", email_verified: true, avatar_color: "#0F7B6C",
    job_role: "Teaching assistant", timezone: "Asia/Kolkata", plan: "pro",
  });
  await insUser({
    id: "usr_demo", email: "learner@evalslab.local", name: "Maya Chen", handle: "maya-chen",
    password_hash: pw("evalslab-learner"), role: "learner", email_verified: true, avatar_color: "#3346D3",
    job_role: "Consumer PM moving into AI", company: "Shoply", timezone: "Asia/Kolkata", plan: "pro", public_portfolio: true,
    onboarding: { done: true, goal: "ship", role: "pm" },
  });
  await db.query(
    `insert into subscriptions (user_id, customer_id, subscription_id, plan, interval, status, current_period_end, amount_usd)
     values ('usr_demo','cus_demo','sub_demo','pro','month','active', now() + interval '20 days', 29) on conflict do nothing`,
  );

  // Demo learner: 9 weeks of mixed activity so the heatmap and streak are meaningful.
  const kinds = ["station", "labels10", "daily", "review", "tutor"];
  let seedN = 11;
  const rnd = () => ((seedN = (seedN * 9301 + 49297) % 233280) / 233280);
  for (let i = -62; i <= -1; i++) {
    const r = rnd();
    if (i > -13 || r > 0.35) {
      const n = 1 + Math.floor(rnd() * 5);
      for (let k = 0; k < n; k++) {
        await db.query(`insert into activity (id,user_id,kind,ref,local_day,created_at) values ($1,'usr_demo',$2,'listing',$3, now() + ($4 || ' days')::interval)`, [
          rid("ac_"), kinds[Math.floor(rnd() * kinds.length)], dayStr(i), String(i),
        ]);
      }
    }
  }

  // Demo cohort for the admin portal.
  const demo = [
    ["Rohan Mehta", "pro", "AI engineer", 4.1], ["Sara Lindqvist", "pro", "Shipping PM", 7.9], ["Kenji Watanabe", "free", "Career switcher", 0.2],
    ["Amara Okafor", "pro", "Builder", 3.2], ["Luis Ortega", "free", "Shipping PM", 0.25], ["Priya Nair", "pro", "Shipping PM", 1.4],
    ["Tom Becker", "free", "AI engineer", 0.1], ["Fatima Zahra", "pro", "Career switcher", 15.6], ["Ana Souza", "free", "Builder", 0.18],
    ["Ivan Petrov", "pro", "AI engineer", 2.2], ["Mei Lin", "free", "Shipping PM", 0], ["Noah Williams", "pro", "Builder", 5.1],
  ] as const;
  const features = ["judge", "build", "run", "inputs", "tutor"];
  const models = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-haiku-5-5", "claude-haiku-5-5", "claude-haiku-5-5"];
  for (let i = 0; i < demo.length; i++) {
    const [name, plan, role, spend] = demo[i];
    const uid = `usr_d${i}`;
    await insUser({
      id: uid, email: `${name.split(" ")[0].toLowerCase()}@example.com`, name, handle: name.toLowerCase().replace(/ /g, "-") + "-d",
      password_hash: null, role: "learner", email_verified: true, job_role: role, timezone: "UTC", plan, demo: true,
    });
    await db.query(`update users set created_at = now() - ($2 || ' days')::interval, last_active_at = now() - ($3 || ' hours')::interval where id=$1`, [
      uid, String(10 + i * 6), String(i * 7),
    ]);
    if (plan === "pro") {
      await db.query(
        `insert into subscriptions (user_id, customer_id, subscription_id, plan, interval, status, current_period_end, amount_usd)
         values ($1,$2,$3,'pro',$4,$5, now() + interval '12 days', $6) on conflict do nothing`,
        [uid, "cus_d" + i, "sub_d" + i, i % 3 === 0 ? "year" : "month", i === 9 ? "past_due" : "active", i % 3 === 0 ? 249 : 29],
      );
      await db.query(`insert into purchases (id,user_id,kind,amount_usd,ref,created_at) values ($1,$2,'subscription',$3,'in_demo', now() - interval '9 days')`, [
        rid("p_"), uid, i % 3 === 0 ? 249 : 29,
      ]);
    }
    // spread the user's spend across ~20 calls this month
    const calls = 20;
    for (let c = 0; c < calls; c++) {
      const usd = Number(spend) / calls;
      const f = c % features.length;
      await db.query(
        `insert into usage_ledger (id,user_id,feature,model,input_tokens,output_tokens,credits,cost_usd,status,simulated,created_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,'charged',true, now() - ($9 || ' hours')::interval)`,
        [rid("u_"), uid, features[f], models[f], 1800 + c * 40, 420, Math.max(0, Math.ceil(usd / 0.001)), usd, String(c * 9 + i)],
      );
    }
    for (let k = 0; k < 6 + i * 2; k++) {
      await db.query(`insert into activity (id,user_id,kind,ref,local_day) values ($1,$2,$3,'listing',$4)`, [rid("ac_"), uid, kinds[k % 5], dayStr(-((k * 3 + i) % 40))]);
    }
  }

  // Doubts from the demo cohort, so the mentor inbox has real-looking work.
  const doubts: [string, string, number, string, string, string][] = [
    ["usr_d1", "listing", 5, "listing-037", "Is a creased dust jacket a condition failure or a photo-quality issue?", "The photo is dim and I can see a crease on the spine. The model graded it Like New. I labeled it 'invented condition grade' but the expert key might call it a data gap. Which is it?"],
    ["usr_d3", "listing", 6, "", "My judge has 88% agreement but my recall is terrible. Which number do I trust?", "Agreement looks great but it's mostly agreeing on passes. Should I gate on recall instead?"],
    ["usr_d5", "support", 4, "", "How do I estimate the true failure rate from a 60-trace sample?", "Dashboard says 94% routing accuracy. I found 11 failures in 60. Is it fair to say 18% ± something?"],
    ["usr_d7", "listing", 10, "", "Canary vs hold when only the $100+ slice fails?", "The overall rate is fine after the fix but the high-value slice still fails 1 in 8. I want to canary with a confirmation gate. Is that defensible?"],
    ["usr_d0", "recipe", 2, "", "Can a code check catch allergen errors or does it need a judge?", "I want to put allergen checks in the code-check column but the ingredient names vary a lot (e.g. 'ghee')."],
  ];
  for (let i = 0; i < doubts.length; i++) {
    const [uid, caseId, st, trace, title, body] = doubts[i];
    const did = "dbt_seed" + i;
    await db.query(
      `insert into doubts (id,user_id,case_id,station,trace_id,title,status,context,created_at,updated_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8, now() - ($9 || ' hours')::interval, now() - ($9 || ' hours')::interval)`,
      [did, uid, caseId, st, trace || null, title, i === 4 ? "answered" : "open",
        JSON.stringify({ draft: i === 0 ? { verdict: "fail", failure: "invented_condition", note: "Crease visible; graded Like New." } : {} }), String(3 + i * 11)],
    );
    await db.query(`insert into doubt_messages (id,doubt_id,author_id,body,created_at) values ($1,$2,$3,$4, now() - ($5 || ' hours')::interval)`, [
      rid("dm_"), did, uid, body, String(3 + i * 11),
    ]);
    if (i === 4) {
      await db.query(`insert into doubt_messages (id,doubt_id,author_id,body) values ($1,$2,'usr_admin',$3)`, [
        rid("dm_"), did,
        "Split it. A code check with a synonym list catches the obvious ones (milk, butter, ghee, cream → dairy). Use a judge only for the residue: hidden allergens in sub-recipes like 'pesto' or 'worcestershire'. Measure the code check's recall on your labeled set first; if it's above 90% you may not need the judge at all.",
      ]);
      await db.query(`update doubts set is_public=true where id=$1`, [did]);
    }
  }

  // A booked call for the demo learner.
  await db.query(`insert into calls (id,user_id,starts_at,topic,status,meet_url) values ('call_seed1','usr_demo', now() + interval '3 days 4 hours','Review my ship memo for Photo to listing','booked','https://cal.com/evals-lab/30min')`);
  await db.query(`insert into calls (id,user_id,starts_at,topic,status,notes) values ('call_seed2','usr_d1', now() - interval '6 days','Judge calibration on case 4','done','Walked through recall vs agreement. Sent the rubric template.')`);

  await db.query(`insert into saved_replies (id,title,body) values
    ('sr1','Classify before you fix','Before changing the prompt, classify the root cause: is it a data or catalog gap, a model hallucination, or UX friction? Each has a different fix and a different owner. Tag three traces and tell me which bucket dominates.'),
    ('sr2','Agreement vs recall','Overall agreement is dominated by the easy passes. For a gate, look at recall on real failures (and its confidence interval). A judge that agrees 88% but misses 40% of failures can''t be your release gate yet.'),
    ('sr3','Sample size and CI','With n traces and p failure rate, the 95% interval is roughly p ± 1.96·√(p(1−p)/n). At n=60 that is wide — say so in the memo, and plan a bigger sample for the risky slice.')
    on conflict do nothing`);

  await db.query(`insert into token_caps (scope,key,credits) values ('plan','free',300),('plan','pro',6000) on conflict do nothing`);
  await db.query(`insert into coupons (code,percent_off,note) values ('FOUNDING40',40,'Founding beta, for life'),('STUDENT50',50,'Students') on conflict do nothing`);
  await db.query(`insert into settings (key,value) values ('spend_alert_usd','50'),('mentor_bio','"Digvijay has shipped AI features used by millions and now teaches teams how to evaluate them."') on conflict do nothing`);
  await db.query(`insert into waitlist (id,email,role,building,created_at) values
    ('w1','jordan@example.com','Consumer PM moving into AI','Visual search for a fashion marketplace', now() - interval '4 days'),
    ('w2','li.wei@example.com','AI PM','Support agent that issues refunds', now() - interval '2 days'),
    ('w3','sam@example.com','Founder or student','', now() - interval '20 hours') on conflict do nothing`);
}
