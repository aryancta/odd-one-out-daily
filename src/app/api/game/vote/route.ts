import { NextRequest, NextResponse } from "next/server";
import { resolveSession, sessionJson } from "@/lib/api";
import { castVote } from "@/lib/game";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { id, isNew } = resolveSession();
  let body: { wordId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!body.wordId) {
    return NextResponse.json({ error: "Missing wordId." }, { status: 400 });
  }
  const puzzle = castVote(id, body.wordId);
  return sessionJson(id, isNew, puzzle);
}
