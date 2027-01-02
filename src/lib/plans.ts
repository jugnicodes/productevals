// Plans and entitlements. Entitlements are computed on the server from the plan on every request;
// the browser never decides what is unlocked.

export type PlanId = "free" | "pro";

export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    credits: 300, // a small taster: live judge on ~20 traces
    doubtsPerMonth: 3,
    freezesPerWeek: 1,
    judges: 3,
    callsIncluded: 0,
    buildStudio: false,
    allCases: false,
    allSolved: false,
    cohorts: false,
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceMonthly: 29,
    priceYearly: 249,
    credits: 6000, // $6 of model spend
    doubtsPerMonth: Infinity,
    freezesPerWeek: 2,
    judges: Infinity,
    callsIncluded: 1,
    buildStudio: true,
    allCases: true,
    allSolved: true,
    cohorts: true,
  },
} as const;

export const PRICES = {
  pro_monthly: { usd: 29, inr: 999, label: "$29 / month" },
  pro_yearly: { usd: 249, inr: 8499, label: "$249 / year" },
  topup: { usd: 10, credits: 1500, label: "$10 top-up · 1,500 tokens credit" },
  call: { usd: 79, label: "1:1 mentor call · 45 min · $79" },
};

/** 1 credit = $0.001 of model spend. */
export const CREDIT_USD = 0.001;

export function entitlements(plan: PlanId | string) {
  const p = plan === "pro" ? PLANS.pro : PLANS.free;
  return p;
}

export function canOpenCase(plan: string, casePlan: "free" | "pro") {
  return casePlan === "free" || plan === "pro";
}

// Model prices, $ per million tokens (checked against Anthropic's list, Nov 2026).
export const MODELS = {
  "claude-haiku-5-5": { label: "Haiku 5.5", in: 0.1, out: 0.5, cacheRead: 0.01 },
  "claude-sonnet-5-5": { label: "Sonnet 5.5", in: 2, out: 10, cacheRead: 0.1 },
  "claude-opus-5-5": { label: "Opus 5.5", in: 4, out: 20, cacheRead: 0.2 },
} as const;
export type ModelId = keyof typeof MODELS;
export const DEFAULT_MODELS: Record<string, ModelId> = {
  judge: "claude-haiku-5-5",
  inputs: "claude-haiku-5-5",
  build: "claude-sonnet-5-5",
  run: "claude-haiku-5-5",
  tutor: "claude-haiku-5-5",
  review: "claude-sonnet-5-5",
};

export function costUsd(model: string, input: number, output: number, cacheRead = 0) {
  const m = MODELS[model as ModelId] ?? MODELS["claude-sonnet-5-5"];
  return (input * m.in + output * m.out + cacheRead * m.cacheRead) / 1_000_000;
}
export const usdToCredits = (usd: number) => Math.max(1, Math.ceil(usd / CREDIT_USD));
/** rough: 4 chars per token */
export const estTokens = (s: string) => Math.ceil(s.length / 4);
