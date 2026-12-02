// Tiny localStorage wrapper. Every access is guarded: storage can be blocked
// (private mode, disabled cookies) or hold corrupt JSON, in which case we fall
// back to the supplied default and keep working in memory for the session.
const memory = new Map<string, string>();

export function readJSON<T>(key: string, fallback: T): T {
  let raw: string | null | undefined;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    raw = memory.get(key);
  }
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try {
    window.localStorage.setItem(key, raw);
  } catch {
    // Quota exceeded or storage blocked: the in-memory copy still serves reads.
  }
}
