import Link from "next/link";
import Icon from "@/components/Icon";
import { PublicHeader, PublicFooter } from "@/components/public/PublicHeader";
import TypedTerminal from "@/components/public/TypedTerminal";
import HeroStream from "@/components/public/HeroStream";
import BandFx from "@/components/public/BandFx";
import Hi from "@/components/public/Hi";
import WaitlistForm from "@/components/public/WaitlistForm";
import HomeBlocks from "@/components/public/HomeBlocks";

const TICKER = "Founding beta open / discount for life / small cohorts / live launch reviews / four cases free";

export default function Landing() {
  return (
    <div style={{ background: "var(--paper)" }}>
      <div className="lp-ticker" aria-label="Founding beta open, discount for life, small cohorts, live launch reviews, four cases free">
        <div aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <span key={i}>{TICKER.split(" / ").map((t, j) => <span key={j}>{j > 0 && <i>/</i>}{t}</span>)}</span>)}</div>
      </div>
      <PublicHeader />
      <div className="lp-ruler" aria-hidden="true" />
      <main>
        <section className="lp-hero bp">
          <div className="lp-art"><HeroStream /></div>
          <div className="lp-words">
            <Link className="lp-pill lp-pill-go rise" href="/play"><b>Free, no sign-up</b> <u>Start learning now</u> <Icon name="arrow" size={12} /></Link>
            <span className="lp-tag">We teach product evals, not model evals.</span>
            <h1 className="lp-h1 rise" style={{ animationDelay: ".08s" }}>Learn <span className="hl">product evals</span> by doing, <span className="hl rd">not by watching lectures</span>.</h1>
            <p className="lp-lede rise" style={{ animationDelay: ".16s" }}><Hi t="Evals decide whether an AI product is [m:safe to ship]. Work on a [u:real AI shopping app]: find what breaks, write the rule, build the judge and [b:make the call]." /></p>
            <div className="row wrap rise" style={{ gap: 22, justifyContent: "center", marginTop: 6, animationDelay: ".24s" }}>
              <Link className="lp-start" href="/play">Start learning now <span aria-hidden="true">→</span></Link>
              <a className="btn alt cb" href="#join">Join the founding beta</a>
            </div>
            <div className="cb lp-term-wrap">
              <TypedTerminal />
            </div>
          </div>
        </section>

        <HomeBlocks />

        <div className="hm">
          <section className="hm-band hm-sand" id="join">
            <BandFx kind="ripple" />
            <div className="hm-join">
              <div>
                <h2>Join the founding beta</h2>
                <p style={{ margin: "10px 0 0", maxWidth: "52ch" }}><Hi t="A [b:price that stays], small cohorts and [u:live launch reviews]. Invites go out [m:in batches]." /></p>
                <ul>
                  <li><Hi t="All four steps of Ask Ecomz, [g:free]" /></li>
                  <li><Hi t="Judges, metrics and release calls on [m:real data]" /></li>
                  <li><Hi t="A live review of [u:your own AI feature]" /></li>
                </ul>
              </div>
              <div><WaitlistForm /></div>
            </div>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
