import type { Metadata } from "next";
import LarkbayAct3 from "@/components/play/LarkbayAct3";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Ask Ecomz · Step 3" };

export default async function Page() {
  const u = await getUser();
  // Open without an account: signed-out players keep progress in this browser.
  const signedIn = !!u && !u.is_guest;
  return <LarkbayAct3 name={signedIn ? u.name ?? "" : ""} local={!signedIn} />;
}
