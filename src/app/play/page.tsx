import Link from "next/link";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { STORIES } from "@/content/play/stories";
import { isLimited } from "@/lib/access";

const OPEN_STORY = "ask-larkbay";

export const metadata: Metadata = { title: "Story mode" };

const NAVY = "#1E2A44", MUTED = "#5C554A", SERIF = "'Fraunces', Georgia, serif";

// Public: story acts are playable without an account.
export default async function StoryMode() {
  const user = await getUser();
  const limited = !!user && isLimited(user.role, user.is_guest);
  // Ask Ecomz leads; on limited accounts every other story is locked.
  const live = STORIES.filter((s) => s.acts).sort((a, b) => Number(b.id === OPEN_STORY) - Number(a.id === OPEN_STORY));
  const rest = STORIES.filter((s) => !s.acts);
  return (
    <AppShell crumbs={[{ label: "Story mode" }]} user={user}>
      <div className="col g4">
        <span className="lbl">Play the cases · new</span>
        <h1>Story mode</h1>
        <p className="mut" style={{ maxWidth: 680 }}>The case labs as short illustrated stories. Each case plays in four acts: read traces, name the failures, automate the checks, make the launch call. You learn evals by doing them, on realistic examples. Act 1 needs no sign-up.</p>
      </div>

      {live.map((lead) => {
      const shut = limited && lead.id !== OPEN_STORY;
      return (
      <section key={lead.id} className="card" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 16, background: shut ? "#F6F3EC" : "radial-gradient(circle at 95% -20%, #FFFBF3, #F3EADA 60%)", borderColor: shut ? undefined : NAVY, opacity: shut ? 0.8 : 1 }}>
        <div className="col g4">
          <div className="row between wrap" style={{ gap: 8 }}>
            <span className="mono xs" style={{ color: MUTED, letterSpacing: ".1em" }}>{shut ? "LOCKED" : "NOW PLAYING"} · CASE {lead.caseNo}</span>
            {shut && <span className="chip"><Icon name="lock" size={11} />Locked on your account</span>}
          </div>
          <h2 style={{ fontFamily: SERIF, fontSize: 26, color: NAVY }}>{lead.title}</h2>
          <span className="small" style={{ color: MUTED, maxWidth: 640 }}>{lead.product}</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12 }}>
          {lead.acts!.map((a) => {
            const href = shut ? undefined : a.href;
            const body = (
              <>
                <div className="row between">
                  <span className="mono xs" style={{ color: MUTED }}>ACT {a.n}</span>
                  {href ? <span className="chip free">{a.account ? "Free account · " : ""}{a.minutes} min</span> : <span className="chip"><Icon name="lock" size={11} />{shut ? "Locked" : "Coming soon"}</span>}
                </div>
                <h3 style={{ fontFamily: SERIF, fontSize: 19, color: NAVY }}>{a.name}</h3>
                <span className="small" style={{ color: MUTED }}>{a.blurb}</span>
                {href && <span className="btn acc sm" style={{ marginTop: "auto", alignSelf: "flex-start" }}>Play act {a.n} <Icon name="arrow" size={13} /></span>}
              </>
            );
            const style = { padding: 16, display: "flex", flexDirection: "column" as const, gap: 8, background: href ? "#FFFBF3" : "rgba(255,251,243,.5)", opacity: href ? 1 : 0.75 };
            return href
              ? <Link key={a.n} href={href} className="card cbh" style={{ ...style, borderColor: NAVY }}>{body}</Link>
              : <div key={a.n} className="card" style={style}>{body}</div>;
          })}
        </div>
      </section>
      );
      })}

      <div className="col g4">
        <h3>More stories on the way</h3>
        <span className="mut small">Every case lab will get its own story.</span>
      </div>
      <div className="grid g3">
        {rest.map((s) => (
          <div key={s.id} className="card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="row between"><h3 style={{ fontSize: 18 }}>{s.title}</h3><span className="chip">{limited && <Icon name="lock" size={11} />}{limited ? "Locked" : "Coming soon"}</span></div>
            <span className="mut small">{s.product}</span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
