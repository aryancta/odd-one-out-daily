import { cookies } from "next/headers";

const COOKIE = "ooo_session";

// Resolve a stable per-browser session id used to key the in-memory game store.
// This keeps each judge's puzzle isolated. It is not auth; it only scopes demo
// state. The cookie is set by the API layer on first read.
export function getSessionId(): { id: string; isNew: boolean } {
  const jar = cookies();
  const existing = jar.get(COOKIE)?.value;
  if (existing) return { id: existing, isNew: false };
  const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
  return { id, isNew: true };
}

export const SESSION_COOKIE = COOKIE;
