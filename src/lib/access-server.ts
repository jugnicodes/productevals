import { getUser } from "./auth";
import { redirect } from "next/navigation";
import { isLimited, isStaff } from "./access";

/** True when the signed-in account can't open locked sections. */
export async function lockedForMe() {
  const u = await getUser();
  return !!u && isLimited(u.role, u.is_guest);
}

/** Layout guard for a switched-off section: staff pass, everyone else goes Home (or to Story mode when signed out). */
export async function guardSectionOff() {
  const u = await getUser();
  if (!u || !isStaff(u.role)) redirect(u && !u.is_guest ? "/home" : "/play");
}
