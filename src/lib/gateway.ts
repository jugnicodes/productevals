import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { q, one, id } from "./db";
import { costUsd, usdToCredits, estTokens, MODELS, DEFAULT_MODELS, PLANS, type ModelId } from "./plans";
import { notify } from "./notify";

/**
 * The one gateway for every model call (v5 pattern):
 *   1. estimate → reserve credits (refuse if it would pass the cap)
 *   2. call Claude (or the labeled simulator when no credentials are configured)
 *   3. charge the real cost, or release the reservation on failure
 * Every row lands in the append-only usage_ledger.
 */

export const LIVE = !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.CLAUDE_LIVE === "1");
let client: Anthropic | null = null;
const claude = () => (client ??= new Anthropic());

export interface Meter {
  plan: string;
  allowance: number;
  topups: number;
  limit: number;
  used: number;
  reserved: number;
  left: number;
  pct: number;
  resetsOn: string;
  capSource: "plan" | "global" | "user";
}

function periodStart(d = new Date()) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}
function nextReset(d = new Date()) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
}

export async function getMeter(userId: string): Promise<Meter> {
  const u = await one<{ plan: string }>("select plan from users where id=$1", [userId]);
  const plan = u?.plan ?? "free";
  const caps = await q<{ scope: string; key: string; credits: number }>(
    `select * from token_caps where (scope='global' and key='default') or (scope='plan' and key=$1) or (scope='user' and key=$2)`,
    [plan, userId],
  );
  const userCap = caps.find((c) => c.scope === "user");
  const planCap = caps.find((c) => c.scope === "plan");
  const globalCap = caps.find((c) => c.scope === "global");
  let allowance: number = plan === "pro" ? PLANS.pro.credits : PLANS.free.credits;
  let capSource: Meter["capSource"] = "plan";
  if (globalCap) { allowance = globalCap.credits; capSource = "global"; }
  if (planCap) { allowance = planCap.credits; capSource = "plan"; }
  if (userCap) { allowance = userCap.credits; capSource = "user"; }
  const start = periodStart();
  const t = await one<{ c: number }>(`select coalesce(sum(credits),0)::int c from top_ups where user_id=$1 and created_at >= $2`, [userId, start]);
  const s = await one<{ used: number; reserved: number }>(
    `select coalesce(sum(credits) filter (where status='charged'),0)::int used,
            coalesce(sum(credits) filter (where status='reserved'),0)::int reserved
       from usage_ledger where user_id=$1 and created_at >= $2`,
    [userId, start],
  );
  const topups = t?.c ?? 0;
  const limit = allowance + topups;
  const used = s?.used ?? 0;
  const reserved = s?.reserved ?? 0;
  const left = Math.max(0, limit - used - reserved);
  return {
    plan, allowance, topups, limit, used, reserved, left,
    pct: limit ? Math.min(100, Math.round(((used + reserved) / limit) * 100)) : 100,
    resetsOn: nextReset().toISOString().slice(0, 10),
    capSource,
  };
}

export class CapError extends Error {
  constructor(public meter: Meter, public need: number) {
    super("token_cap");
  }
}

export interface CallOpts {
  userId: string;
  feature: "judge" | "inputs" | "build" | "run" | "tutor" | "review";
  model?: ModelId;
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  maxTokens?: number;
  /** Deterministic stand-in used when no Claude credentials are configured. Results are labeled simulated. */
  simulate: () => string;
}

export interface CallResult {
  text: string;
  simulated: boolean;
  credits: number;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

export function estimateCredits(model: string, system: string, user: string, maxOut = 600) {
  return usdToCredits(costUsd(model, estTokens(system) + estTokens(user) + 20, maxOut));
}

export async function callClaude(o: CallOpts): Promise<CallResult> {
  const model = o.model ?? DEFAULT_MODELS[o.feature];
  const maxTokens = o.maxTokens ?? 800;
  const userText = o.messages.map((m) => m.content).join("\n");
  const est = estimateCredits(model, o.system, userText, Math.min(maxTokens, 600));

  const meter = await getMeter(o.userId);
  if (meter.left < est) throw new CapError(meter, est);

  const rowId = id("u_");
  await q(
    `insert into usage_ledger (id,user_id,feature,model,credits,status,simulated) values ($1,$2,$3,$4,$5,'reserved',$6)`,
    [rowId, o.userId, o.feature, model, est, !LIVE],
  );

  try {
    let text: string, inTok: number, outTok: number, cacheRead = 0;
    if (LIVE) {
      const res = await claude().messages.create({
        model,
        max_tokens: maxTokens,
        system: [{ type: "text", text: o.system, cache_control: { type: "ephemeral" } }],
        messages: o.messages,
      });
      if (res.stop_reason === "refusal") {
        text = "The model declined this request. Try rephrasing it, or ask a mentor.";
      } else {
        text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
      }
      inTok = res.usage.input_tokens + (res.usage.cache_creation_input_tokens ?? 0);
      outTok = res.usage.output_tokens;
      cacheRead = res.usage.cache_read_input_tokens ?? 0;
    } else {
      text = o.simulate();
      inTok = estTokens(o.system) + estTokens(userText);
      outTok = estTokens(text);
    }
    const usd = costUsd(model, inTok, outTok, cacheRead);
    const credits = usdToCredits(usd);
    await q(
      `update usage_ledger set status='charged', credits=$2, cost_usd=$3, input_tokens=$4, output_tokens=$5, cache_read_tokens=$6 where id=$1`,
      [rowId, credits, usd, inTok, outTok, cacheRead],
    );
    await warnThresholds(o.userId, meter, credits);
    return { text, simulated: !LIVE, credits, model, inputTokens: inTok, outputTokens: outTok };
  } catch (e) {
    await q(`update usage_ledger set status='released', credits=0 where id=$1`, [rowId]);
    throw e;
  }
}

/** Warn once per threshold crossing: 50%, 80% (also email), 100%. */
async function warnThresholds(userId: string, before: Meter, spent: number) {
  const prev = ((before.used + before.reserved) / before.limit) * 100;
  const now = ((before.used + before.reserved + spent) / before.limit) * 100;
  for (const t of [50, 80, 100]) {
    if (prev < t && now >= t) {
      await notify(userId, {
        kind: "tokens",
        title: t === 100 ? "Token allowance used up" : `You've used ${t}% of this month's tokens`,
        body:
          t === 100
            ? "Building is paused until your allowance resets or you add a top-up. Labs that don't need Claude keep working."
            : `Resets on ${before.resetsOn}. You can add a $10 top-up any time.`,
        href: "/account#tokens",
        email: t >= 80,
      });
    }
  }
}

export function modelLabel(m: string) {
  return MODELS[m as ModelId]?.label ?? m;
}
