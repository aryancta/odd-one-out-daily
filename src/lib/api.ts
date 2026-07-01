import { NextResponse } from "next/server";
import { getSessionId, SESSION_COOKIE } from "./session";

// Wrap a JSON payload in a response and make sure the session cookie is present
// so the in-memory store can key state per browser.
export function sessionJson(sessionId: string, isNew: boolean, payload: unknown) {
  const res = NextResponse.json(payload);
  if (isNew) {
    res.cookies.set(SESSION_COOKIE, sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}

export function resolveSession() {
  return getSessionId();
}
