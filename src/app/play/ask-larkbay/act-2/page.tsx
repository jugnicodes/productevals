import type { Metadata } from "next";
import ActGate from "@/components/play/ActGate";
import LarkbayAct2 from "@/components/play/LarkbayAct2";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Ask Ecomz · Act 2" };

// Acts 2–4 need a free account (progress is saved to it). Act 1 stays public.
export default async function Page() {
  const u = await getUser();
  if (!u || u.is_guest) return <ActGate act={2} title="Define" caseNo="13-0201" next="/play/ask-larkbay/act-2" saves="your answers, guidelines, metrics and first judge are saved" blurb="Sort errors by cause, tag them, trace metrics back to errors, then write your own metrics and a reviewer guideline. Claude reviews them and you take home a Markdown file. About two hours, in breaks." />;
  return <LarkbayAct2 name={u.name ?? ""} />;
}
