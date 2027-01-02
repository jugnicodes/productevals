import type { Metadata } from "next";
import LarkbayAct1 from "@/components/play/LarkbayAct1";

export const metadata: Metadata = { title: "Ask Ecomz · Step 1" };

// Public on purpose: Step 1 is the free taster, playable without an account.
export default function Page() {
  return <LarkbayAct1 />;
}
