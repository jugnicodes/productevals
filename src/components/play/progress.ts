/**
 * Where an act keeps its progress: the account when signed in, this browser otherwise
 * (Acts 2-4 are open without an account, like Act 1).
 */
const key = (story: string, act: number) => `evals-play:${story}-act${act}:local`;

export async function loadProgress<T = any>(story: string, act: number, local: boolean): Promise<T | null> {
  if (local) {
    try { const v = localStorage.getItem(key(story, act)); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
  }
  const r = await fetch(`/api/play/progress?story=${story}&act=${act}`);
  if (!r.ok) return null;
  const d = await r.json();
  return (d?.state ?? null) as T | null;
}

export function saveProgress(story: string, act: number, state: unknown, local: boolean) {
  if (local) { try { localStorage.setItem(key(story, act), JSON.stringify(state)); } catch {} return; }
  fetch("/api/play/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ story, act, state }) }).catch(() => {});
}
