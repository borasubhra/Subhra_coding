const KEY = "ft-recent-tools";
const MAX = 8;

export function readRecents(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function recordRecent(slug: string) {
  if (typeof window === "undefined") return;
  try {
    const list = [slug, ...readRecents().filter((s) => s !== slug)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage unavailable (private mode etc.) — recents are a nicety only
  }
}
