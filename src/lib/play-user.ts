import { getUser } from "./auth";

/** Shared account that signed-out players' judge runs and reviews count against. */
export const OPEN_PLAY_ACCOUNT = "usr_demo";

/** The player for Ask Ecomz routes: the signed-in account, or the shared demo account when signed out. */
export async function playUser(): Promise<{ id: string; anon: boolean }> {
  const u = await getUser();
  return u && !u.is_guest ? { id: u.id, anon: false } : { id: OPEN_PLAY_ACCOUNT, anon: true };
}
