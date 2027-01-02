import Link from "next/link";
import Logo from "@/components/Logo";
import { getUser } from "@/lib/auth";
import "./landing.css";

export async function PublicHeader() {
  const u = await getUser();
  const signedIn = u && !u.is_guest;
  return (
    <header className="lp-head">
      <Logo />
      <nav aria-label="Site">
        <a href="/#how" className="hide-s">How it works</a>
        <a href="/#cases" className="hide-s">Cases</a>
        <Link href="/pricing" className="hide-s">Pricing</Link>
        {signedIn ? (
          <Link className="btn cb" href={u.role === "learner" ? "/home" : "/admin"}>Go to app</Link>
        ) : (
          <>
            <Link href="/signin">Sign in</Link>
            <a className="btn cb" href="/#join">Join the beta</a>
          </>
        )}
      </nav>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="lp-foot">
      <div className="lp-wrap row wrap between">
        <span className="mono xs" style={{ letterSpacing: ".1em" }}>EVALS LAB · PRODUCTEVALS.CO</span>
        <nav className="row wrap" style={{ gap: 18 }} aria-label="Legal">
          <Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/cookies">Cookies</Link><Link href="/resources">Datasets & licenses</Link>
        </nav>
      </div>
    </footer>
  );
}
