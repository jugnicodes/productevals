import type { Metadata } from "next";
import LarkbayAct4 from "@/components/play/LarkbayAct4";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Ask Ecomz · Step 4" };

export default async function Page() {
  const u = await getUser();
  // Open without an account: signed-out players keep progress in this browser.
  const signedIn = !!u && !u.is_guest;
  return <LarkbayAct4 name={signedIn ? u.name ?? "" : ""} local={!signedIn} />;
}
