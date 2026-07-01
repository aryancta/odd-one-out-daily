"use client";

import type { LeaderboardRow, HallOfFameEntry, PublicPuzzle } from "./types";

export const STORAGE_KEY = "oddoneoutdaily_api_keys";

export interface ApiKeys {
  openai?: string;
}

export function loadKeys(): ApiKeys {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ApiKeys) : {};
  } catch {
    return {};
  }
}

export function saveKeys(keys: ApiKeys): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
}

export function clearKeys(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

async function parse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    throw new Error((data && data.error) || "Something went wrong.");
  }
  return data as T;
}

export async function fetchPuzzle(): Promise<PublicPuzzle> {
  const res = await fetch("/api/game", { cache: "no-store" });
  return parse<PublicPuzzle>(res);
}

export async function submitWord(word: string): Promise<PublicPuzzle> {
  const res = await fetch("/api/game/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ word }),
  });
  return parse<PublicPuzzle>(res);
}

export async function castVote(wordId: string): Promise<PublicPuzzle> {
  const res = await fetch("/api/game/vote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wordId }),
  });
  return parse<PublicPuzzle>(res);
}

export async function advancePhase(): Promise<PublicPuzzle> {
  const res = await fetch("/api/game/advance", { method: "POST" });
  return parse<PublicPuzzle>(res);
}

export async function resetGame(): Promise<PublicPuzzle> {
  const res = await fetch("/api/game/reset", { method: "POST" });
  return parse<PublicPuzzle>(res);
}

export interface ThemeResponse {
  source: "demo" | "live";
  error?: string;
  puzzle: PublicPuzzle;
}

export async function generateTheme(): Promise<ThemeResponse> {
  const keys = loadKeys();
  const headers: Record<string, string> = {};
  if (keys.openai) headers["x-user-openai-key"] = keys.openai;
  const res = await fetch("/api/theme", { method: "POST", headers });
  return parse<ThemeResponse>(res);
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardRow[];
  hallOfFame: HallOfFameEntry[];
}

export async function fetchLeaderboard(): Promise<LeaderboardResponse> {
  const res = await fetch("/api/leaderboard", { cache: "no-store" });
  return parse<LeaderboardResponse>(res);
}
