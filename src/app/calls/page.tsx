import Link from "next/link";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import BookCall from "@/components/portal/BookCall";
import { ActionButton } from "@/components/portal/Action";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { openSlots, callAllowance } from "@/lib/calls";

export const metadata = { title: "Mentor calls" };

export default async function Calls() {
  const u = await requireUser("/calls");
  const [slots, allow, calls] = await Promise.all([
    openSlots(),
    callAllowance(u.id, u.plan),
    q<{ id: string; starts_at: string; minutes: number; topic: string; status: string; meet_url: string | null; notes: string | null; paid: boolean }>(
      `select id, starts_at, minutes, topic, status, meet_url, notes, paid from calls where user_id=$1 order by starts_at desc`, [u.id],
    ),
  ]);
  const fmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: u.timezone }).format(new Date(iso));
  const upcoming = calls.filter((c) => c.status === "booked" && new Date(c.starts_at).getTime() > Date.now()).reverse();
  const past = calls.filter((c) => !upcoming.includes(c));
  const canBook = allow.includedLeft + allow.paidLeft > 0;
  const bookingUrl = process.env.BOOKING_URL;
  return (
    <AppShell user={u} crumbs={[{ label: "My doubts", href: "/doubts" }, { label: "Mentor calls" }]}>
      <div className="col g4">
        <h1>Mentor calls</h1>
        <p className="mut">Thirty minutes with an expert on your case, your judge or your ship memo.</p>
      </div>
      <div className="grid g4c">
        <div className="card pad col g4"><span className="lbl">Included this month</span><span className="num-l">{allow.includedLeft} of {allow.included}</span><span className="mut xs">{u.plan === "pro" ? "Pro includes one call a month" : "Pro includes one call a month"}</span></div>
        <div className="card pad col g4"><span className="lbl">Paid calls left</span><span className="num-l">{allow.paidLeft}</span><Link className="xs" href="/pricing#calls">Buy a 45-min call · $79</Link></div>
        <div className="card pad col g4"><span className="lbl">Upcoming</span><span className="num-l">{upcoming.length}</span><span className="mut xs">Reminder email the day before</span></div>
      </div>
      {upcoming.length > 0 && (
        <div className="col g8">
          <h3>Upcoming</h3>
          {upcoming.map((c) => (
            <div key={c.id} className="card pad-s row wrap between" style={{ animation: "none" }}>
              <div className="col g4"><b>{fmt(c.starts_at)} · {c.minutes} min</b><span className="mut small">{c.topic}</span></div>
              <div className="row wrap">
                {c.meet_url && <a className="btn acc sm" href={c.meet_url} target="_blank" rel="noreferrer">Join link</a>}
                <ActionButton endpoint={`/api/calls/${c.id}`} payload={{ action: "cancel" }} confirm="Cancel this call? It won't count against your allowance.">Cancel</ActionButton>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="card pad col g16" style={{ animation: "none" }}>
        <div className="row between wrap">
          <h3>Book a call</h3>
          {bookingUrl && <a className="small row" style={{ gap: 6 }} href={bookingUrl} target="_blank" rel="noreferrer"><Icon name="share" size={14} /> Prefer Cal.com? Book there</a>}
        </div>
        {u.plan !== "pro" && allow.paidLeft === 0 ? (
          <div className="notice row wrap">
            <span className="grow">Calls are included with Pro (one a month), or buy a single 45-minute call for $79.</span>
            <Link className="btn acc sm" href="/pricing">See Pro</Link>
            <Link className="btn alt sm" href="/pricing#calls">Buy one call</Link>
          </div>
        ) : (
          <BookCall slots={slots} tz={u.timezone} canBook={canBook}
            reason={canBook ? undefined : "You've used this month's included call. Extra calls are $79 for 45 minutes."} />
        )}
      </div>
      {past.length > 0 && (
        <div className="card tbl-wrap" style={{ animation: "none" }}>
          <table>
            <thead><tr><th>When</th><th>Topic</th><th>Status</th><th>Mentor notes</th></tr></thead>
            <tbody>
              {past.map((c) => (
                <tr key={c.id}>
                  <td className="small">{fmt(c.starts_at)}</td>
                  <td className="small">{c.topic}</td>
                  <td><span className={`chip ${c.status === "done" ? "good" : c.status === "no_show" ? "bad" : ""}`}>{c.status.replace("_", "-")}</span></td>
                  <td className="small mut" style={{ whiteSpace: "pre-wrap" }}>{c.notes ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
