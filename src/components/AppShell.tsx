import Link from "next/link";
import { getUser, type User } from "@/lib/auth";
import { getMeter } from "@/lib/gateway";
import { getStreak } from "@/lib/activity";
import { q, one } from "@/lib/db";
import SideNav from "./SideNav";
import Icon from "./Icon";
import NotificationBell from "./NotificationBell";
import BillingBanner from "./BillingBanner";

export interface Crumb { label: string; href?: string }

/**
 * Learner / mentor / admin chrome: sidebar, token meter, streak, notifications.
 * Pages call it with the already-loaded user (or let it load one).
 */
export default async function AppShell({
  children, crumbs = [], user: given, wide = false, flush = false,
}: { children: React.ReactNode; crumbs?: Crumb[]; user?: User | null; wide?: boolean; flush?: boolean }) {
  const user = given === undefined ? await getUser() : given;
  const [meter, streak, unread, nextCall, openDoubts] = user
    ? await Promise.all([
        getMeter(user.id),
        getStreak(user.id),
        q<any>(`select id,kind,title,body,href,read,created_at from notifications where user_id=$1 order by created_at desc limit 12`, [user.id]),
        one<{ starts_at: string }>(`select starts_at from calls where user_id=$1 and status='booked' and starts_at > now() order by starts_at limit 1`, [user.id]),
        user.role !== "learner" ? one<{ n: number }>(`select count(*)::int n from doubts where status='open'`) : Promise.resolve(null),
      ])
    : [null, null, [], null, null];

  const initials = (user?.name || "G").split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="shell">
      <SideNav
        role={user?.role ?? "learner"}
        plan={user?.plan ?? "free"}
        guest={!user || user.is_guest}
        openDoubts={openDoubts?.n ?? 0}
        nextCall={nextCall?.starts_at ? new Date(nextCall.starts_at).toISOString() : null}
        tz={user?.timezone ?? "UTC"}
      />
      <div className="main dots">
        <header className="topbar">
          <div className="row" style={{ gap: 10, minWidth: 0 }}>
            <label htmlFor="nav-toggle" className="btn ghost sm burger" aria-label="Open menu"><Icon name="menu" /></label>
            <nav aria-label="Breadcrumb" className="crumbs">
              {crumbs.map((c, i) => (
                <span key={i} className="row" style={{ gap: 6 }}>
                  {i > 0 && <span aria-hidden>/</span>}
                  {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </span>
              ))}
            </nav>
          </div>
          <div className="row wrap" style={{ gap: 10 }}>
            {user && meter && (
              <Link href="/account#tokens" className="meter-pill hide-m" title={`${meter.left.toLocaleString()} of ${meter.limit.toLocaleString()} tokens left · resets ${meter.resetsOn}`}>
                <span className="xs b">Tokens</span>
                <span className="bar" style={{ width: 84 }}><i className={meter.pct >= 100 ? "bad" : meter.pct >= 80 ? "warn" : ""} style={{ width: `${Math.max(2, 100 - meter.pct)}%` }} /></span>
                <span className="mono xs">{meter.left.toLocaleString()} left</span>
              </Link>
            )}
            {user && streak && (
              <Link href="/profile#activity" className={`chip ${streak.current > 0 ? "warn" : ""}`} style={{ gap: 6, textDecoration: "none" }} title={streak.today ? "Today counts" : "Do one qualifying action today to keep it"}>
                <span className="flame" style={{ color: "inherit" }}><Icon name="flame" size={14} /></span>
                {streak.current}-day streak{!streak.today && streak.current > 0 ? " · at risk" : ""}
              </Link>
            )}
            {user && !user.is_guest && <NotificationBell items={JSON.parse(JSON.stringify(unread))} />}
            {user && !user.is_guest ? (
              <Link href="/profile" className="avatar soft" aria-label="Your profile">{initials}</Link>
            ) : (
              <>
                <Link href="/signin" className="btn alt sm">Sign in</Link>
                <Link href="/signup" className="btn acc sm">Sign up free</Link>
              </>
            )}
          </div>
        </header>
        {user && !user.is_guest && <div style={{ margin: "0 32px", paddingTop: 0 }} className="billing-slot"><BillingBanner userId={user.id} /></div>}
        {user?.is_guest && (
          <div className="notice warn" style={{ margin: "16px 32px 0", display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <Icon name="alert" /> <span><b>You're trying Evals Lab without an account.</b> Your work is saved on this browser only. Sign up and it all moves into your account.</span>
            <Link href="/signup" className="btn acc sm" style={{ marginLeft: "auto" }}>Keep my work</Link>
          </div>
        )}
        <div className={`content ${wide ? "wide" : ""}`} style={flush ? { padding: 0, maxWidth: "none" } : undefined}>{children}</div>
      </div>
    </div>
  );
}
