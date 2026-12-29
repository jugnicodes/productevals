import type { Metadata } from "next";
import ActGate from "@/components/play/ActGate";
import LarkbayAct4 from "@/components/play/LarkbayAct4";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Ask Ecomz · Act 4" };

export default async function Page() {
  const u = await getUser();
  if (!u || u.is_guest) return <ActGate act={4} title="Decide" caseNo="13-0201" next="/play/ask-larkbay/act-4" saves="your guidelines, metrics, judge and launch call are saved" blurb="Spend 10 engineering days, find the group the average hides, set gates and make the launch call. About 25 minutes." />;
  return <LarkbayAct4 name={u.name ?? ""} />;
}
