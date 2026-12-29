/**
 * Signed-in learner accounts see only these sections. Mentors and admins see
 * everything; guests and signed-out visitors keep the open "try it" flow.
 * To reopen a section, add its path here.
 */
export const LEARNER_OPEN = ["/home", "/play", "/learn", "/profile", "/pricing"];

export function isLimited(role: string, guest: boolean) {
  return role === "learner" && !guest;
}

export function learnerCanOpen(href: string) {
  return LEARNER_OPEN.some((p) => href === p || href.startsWith(p + "/"));
}
