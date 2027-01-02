"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import Logo from "./Logo";
import { isLimited, learnerCanOpen, sectionOff } from "@/lib/access";

const LEARN = [
  { href: "/home", label: "Home", icon: "home" },
  { href: "/play", label: "Story mode", icon: "play" },
  { href: "/learn", label: "Learn", icon: "grad" },
  { href: "/cases", label: "Case labs", icon: "flask" },
  { href: "/build", label: "Build Studio", icon: "wand" },
  { href: "/solved", label: "Solved cases", icon: "check" },
  { href: "/daily", label: "Daily Trace", icon: "sun" },
  { href: "/resources", label: "Resources", icon: "book" },
];
const ME = [
  { href: "/doubts", label: "My doubts", icon: "chat" },
  { href: "/profile", label: "Profile", icon: "user" },
  { href: "/pricing", label: "Plans", icon: "tag" },
];
const PORTAL = [
  { href: "/admin", label: "Overview", icon: "gauge", admin: false },
  { href: "/admin/inbox", label: "Doubts inbox", icon: "inbox", admin: false, badge: true },
  { href: "/admin/calls", label: "Calls", icon: "calendar", admin: false },
  { href: "/admin/learners", label: "Learners", icon: "users", admin: false },
  { href: "/admin/capstones", label: "Capstones", icon: "flask", admin: false },
  { href: "/admin/tokens", label: "Tokens & cost", icon: "coin", admin: true },
  { href: "/admin/billing", label: "Billing", icon: "chart", admin: true },
  { href: "/admin/content", label: "Content", icon: "layers", admin: true },
  { href: "/admin/waitlist", label: "Waitlist", icon: "users", admin: true },
  { href: "/admin/audit", label: "Audit log", icon: "shield", admin: true },
];

export default function SideNav({ role, plan, guest, openDoubts, nextCall, tz }: { role: string; plan: string; guest: boolean; openDoubts: number; nextCall: string | null; tz: string }) {
  const path = usePathname();
  const on = (h: string) => (h === "/admin" ? path === "/admin" : path === h || path.startsWith(h + "/"));
  const limited = isLimited(role, guest);
  const locked = (h: string) => limited && !learnerCanOpen(h);
  const close = () => { const el = document.getElementById("nav-toggle") as HTMLInputElement | null; if (el) el.checked = false; };
  let callLabel = "";
  if (nextCall) {
    try { callLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date(nextCall)); } catch { callLabel = nextCall.slice(0, 16); }
  }
  return (
    <>
      <input type="checkbox" id="nav-toggle" className="sr" aria-hidden tabIndex={-1} />
      <style>{`#nav-toggle:checked ~ .side{left:0}`}</style>
      <nav aria-label="Main" className="side" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}>
        <div style={{ padding: "4px 10px 16px" }}><Logo href="/home" /></div>
        {LEARN.filter((n) => !sectionOff(n.href, role)).map((n) => (
          <Link key={n.href} href={n.href} className={`ni ${on(n.href) ? "on" : ""} ${n.href === "/build" && !locked(n.href) ? "ni-glow" : ""} ${locked(n.href) ? "ni-lock" : ""}`} title={locked(n.href) ? "Locked on your account" : undefined}><Icon name={n.icon} />{n.label}{(locked(n.href) || (n.href === "/build" && plan !== "pro")) && <Icon name="lock" size={13} style={{ marginLeft: "auto", opacity: .6 }} />}</Link>
        ))}
        <div className="sect">You</div>
        {ME.filter((n) => !sectionOff(n.href, role)).map((n) => (
          <Link key={n.href} href={n.href} className={`ni ${on(n.href) ? "on" : ""} ${locked(n.href) ? "ni-lock" : ""}`} title={locked(n.href) ? "Locked on your account" : undefined}><Icon name={n.icon} />{n.label}{locked(n.href) && <Icon name="lock" size={13} style={{ marginLeft: "auto", opacity: .6 }} />}</Link>
        ))}
        {(role === "mentor" || role === "admin") && (
          <>
            <div className="sect">{role === "admin" ? "Admin portal" : "Mentor portal"}</div>
            {PORTAL.filter((p) => role === "admin" || !p.admin).map((n) => (
              <Link key={n.href} href={n.href} className={`ni ${on(n.href) ? "on" : ""}`}>
                <Icon name={n.icon} />{n.label}{n.badge && openDoubts > 0 && <span className="count">{openDoubts}</span>}
              </Link>
            ))}
          </>
        )}
        <div className="card" style={{ padding: 14, marginTop: "auto", display: "flex", flexDirection: "column", gap: 8, animation: "none" }}>
          {guest ? (
            <>
              <span className="lbl">Trying it out</span>
              <span className="small">Sign up free to keep your work on every device.</span>
              <Link className="btn acc sm" href="/signup">Sign up free</Link>
            </>
          ) : (
            <>
              <span className="lbl">{plan === "pro" ? "Pro plan" : "Free plan"}</span>
              {plan === "pro" ? (
                <span className="small">{nextCall ? <>Next call: {callLabel}</> : "1 mentor call included this month"}</span>
              ) : (
                <span className="small">{limited ? "Pro unlocks every story and mentor calls." : (sectionOff("/cases", role) ? "Pro unlocks every story and mentor calls." : "4 cases free. Pro unlocks all 10, Build Studio and mentor calls.")}</span>
              )}
              {!(plan === "pro" && sectionOff("/doubts", role)) && <Link className="btn alt sm" href={plan === "pro" ? "/doubts/new" : "/pricing"}>{plan === "pro" ? "Ask a mentor" : "See Pro"}</Link>}
            </>
          )}
        </div>
      </nav>
    </>
  );
}
