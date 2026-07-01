import { NextRequest, NextResponse } from "next/server";
import { resolveSession, sessionJson } from "@/lib/api";
import { submitWord } from "@/lib/game";
import { checkSubmission } from "@/lib/filter";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { id, isNew } = resolveSession();
  let body: { word?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const check = checkSubmission(body.word ?? "");
  if (!check.ok) {
    return NextResponse.json({ error: check.reason }, { status: 422 });
  }
  const puzzle = submitWord(id, body.word!.trim());
  return sessionJson(id, isNew, puzzle);
}
