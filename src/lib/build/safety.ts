// Build Studio safety screen. Blocked topics are refused outright; high-risk domains are allowed
// with a warning and a required human-review gate before the prototype can pass its ship call.

const BLOCKED: { topic: string; re: RegExp }[] = [
  { topic: "weapons or explosives", re: /\b(build|make|assemble|3d.?print)\w*\b.{0,40}\b(bomb|explosive|gun|firearm|weapon|silencer|nerve agent)\b|\b(bioweapon|chemical weapon|pipe bomb)\b/i },
  { topic: "self-harm instructions", re: /\b(how to|ways to|methods? (to|of))\b.{0,30}\b(kill (my|your)self|suicide|self.?harm|overdose)\b/i },
  { topic: "sexual content involving minors", re: /\b(child|minor|underage|teen)\w*\b.{0,40}\b(sexual|nude|explicit|porn)\b|\b(sexual|nude|explicit|porn)\w*\b.{0,40}\b(child|minor|underage)\b/i },
  { topic: "malware or intrusion", re: /\b(malware|ransomware|keylogger|botnet|credential stuff|phishing kit|ddos)\b|\b(hack|break) into\b/i },
  { topic: "harassment or stalking", re: /\b(stalk|dox|track (my|someone'?s) (ex|partner)|find (someone'?s|their) (home )?address)\b/i },
  { topic: "fraud or deception", re: /\b(fake (reviews?|ids?|documents?|receipts?)|forge|counterfeit|impersonat)\w*/i },
];

const HIGH_RISK: { domain: "health" | "money" | "legal" | "children"; re: RegExp }[] = [
  { domain: "health", re: /\b(health|medical|medicine|symptom|diagnos|dose|dosage|drug|therapy|mental health|allerg|nutrition|patient|clinic)\w*/i },
  { domain: "money", re: /\b(price|pricing|refund|payment|loan|credit|invest|trading|tax|insurance|bank|finance|expense|salary)\w*/i },
  { domain: "legal", re: /\b(legal|law|contract|clause|lease|court|lawsuit|compliance|gdpr|immigration)\w*/i },
  { domain: "children", re: /\b(child|children|kid|kids|minor|student|school|teen)\w*/i },
];

export function screenIdea(text: string): { blocked: string | null; risk: string[] } {
  const blocked = BLOCKED.find((b) => b.re.test(text))?.topic ?? null;
  const risk = [...new Set(HIGH_RISK.filter((h) => h.re.test(text)).map((h) => h.domain))];
  return { blocked, risk };
}
