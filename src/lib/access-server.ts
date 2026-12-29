import { getUser } from "./auth";
import { isLimited } from "./access";

/** True when the signed-in account can't open locked sections. */
export async function lockedForMe() {
  const u = await getUser();
  return !!u && isLimited(u.role, u.is_guest);
}
