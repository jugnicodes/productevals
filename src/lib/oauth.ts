import "server-only";

/** OAuth 2.0 authorization-code flow for Google and GitHub, without extra dependencies. */
export type Provider = "google" | "github";

export interface ProviderConfig {
  clientId?: string;
  clientSecret?: string;
  authUrl: string;
  tokenUrl: string;
  scope: string;
}

export const PROVIDERS: Record<Provider, ProviderConfig> = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scope: "openid email profile",
  },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    authUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    scope: "read:user user:email",
  },
};

export const isProvider = (p: string): p is Provider => p === "google" || p === "github";
export const providerEnabled = (p: Provider) => !!(PROVIDERS[p].clientId && PROVIDERS[p].clientSecret);
export const enabledProviders = () => ({ google: providerEnabled("google"), github: providerEnabled("github") });

export function redirectUri(origin: string, p: Provider) {
  return `${process.env.APP_URL ?? origin}/api/auth/oauth/${p}/callback`;
}

export function authorizeUrl(p: Provider, origin: string, state: string) {
  const c = PROVIDERS[p];
  const u = new URL(c.authUrl);
  u.searchParams.set("client_id", c.clientId!);
  u.searchParams.set("redirect_uri", redirectUri(origin, p));
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", c.scope);
  u.searchParams.set("state", state);
  if (p === "google") u.searchParams.set("prompt", "select_account");
  return u.toString();
}

export interface OAuthProfile { id: string; email: string | null; emailVerified: boolean; name: string }

export async function exchangeAndProfile(p: Provider, code: string, origin: string): Promise<OAuthProfile> {
  const c = PROVIDERS[p];
  const tokRes = await fetch(c.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      client_id: c.clientId!,
      client_secret: c.clientSecret!,
      code,
      redirect_uri: redirectUri(origin, p),
      grant_type: "authorization_code",
    }),
  });
  const tok = await tokRes.json();
  if (!tok.access_token) throw new Error("OAuth token exchange failed");
  const auth = { Authorization: `Bearer ${tok.access_token}`, "User-Agent": "EvalsLab" };
  if (p === "google") {
    const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: auth });
    const u = await r.json();
    return { id: String(u.sub), email: u.email ?? null, emailVerified: !!u.email_verified, name: u.name ?? "" };
  }
  const r = await fetch("https://api.github.com/user", { headers: auth });
  const u = await r.json();
  let email: string | null = null;
  let verified = false;
  const er = await fetch("https://api.github.com/user/emails", { headers: auth });
  if (er.ok) {
    const list: { email: string; primary: boolean; verified: boolean }[] = await er.json();
    const prim = list.find((e) => e.primary && e.verified) ?? list.find((e) => e.verified);
    if (prim) { email = prim.email; verified = true; }
  }
  return { id: String(u.id), email, emailVerified: verified, name: u.name ?? u.login ?? "" };
}
