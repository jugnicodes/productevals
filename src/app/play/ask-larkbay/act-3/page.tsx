import type { Metadata } from "next";
import ActGate from "@/components/play/ActGate";
import LarkbayAct3 from "@/components/play/LarkbayAct3";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Ask Ecomz · Act 3" };

export default async function Page() {
  const u = await getUser();
  if (!u || u.is_guest) return <ActGate act={3} title="Automate" caseNo="13-0201" next="/play/ask-larkbay/act-3" saves="your guidelines, metrics, judge and launch call are saved" blurb="Route checks to code or an LLM judge, write your own judge, and score it against expert verdicts on a sealed final set. About 25 minutes." />;
  return <LarkbayAct3 name={u.name ?? ""} />;
}
