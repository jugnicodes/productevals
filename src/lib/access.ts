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

/**
 * Sections switched off for now. Hidden from learners, guests and signed-out visitors, and their
 * pages send them Home; mentors and admins still open them (the admin pages link in). Data and APIs
 * are untouched. To bring a section back, remove it here.
 */
export const SECTIONS_OFF = ["/cases", "/build", "/solved", "/daily", "/doubts"];

export const isStaff = (role?: string | null) => role === "mentor" || role === "admin";

export function sectionOff(href: string, role?: string | null) {
  return !isStaff(role) && SECTIONS_OFF.some((p) => href === p || href.startsWith(p + "/") || href.startsWith(p + "?"));
}
