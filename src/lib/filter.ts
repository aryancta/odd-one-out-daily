// Lightweight guard for anonymous submissions. This is not a full moderation
// system; it just blocks obvious slurs and empty spam so the shared grid stays
// safe to display. Devvit-side apps would layer this on top of Reddit's own
// automod, but we keep a client-visible check so bad input never reaches state.
const BLOCKED = [
  "fuck",
  "shit",
  "bitch",
  "cunt",
  "nigger",
  "faggot",
  "retard",
  "rape",
];

export interface FilterResult {
  ok: boolean;
  reason?: string;
}

export function checkSubmission(raw: string): FilterResult {
  const text = raw.trim();
  if (!text) return { ok: false, reason: "Type a word or short phrase first." };
  if (text.length > 32) return { ok: false, reason: "Keep it under 32 characters." };
  if (text.length < 2) return { ok: false, reason: "That is a little too short." };
  const lower = text.toLowerCase();
  for (const bad of BLOCKED) {
    if (lower.includes(bad)) {
      return { ok: false, reason: "Let us keep the grid friendly. Try another word." };
    }
  }
  if (!/[a-z0-9]/i.test(text)) {
    return { ok: false, reason: "Use at least one letter or number." };
  }
  return { ok: true };
}
