import { resolveSession, sessionJson } from "@/lib/api";
import { resetGame } from "@/lib/game";

export const dynamic = "force-dynamic";

export async function POST() {
  const { id, isNew } = resolveSession();
  const puzzle = resetGame(id);
  return sessionJson(id, isNew, puzzle);
}
