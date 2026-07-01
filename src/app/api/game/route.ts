import { resolveSession, sessionJson } from "@/lib/api";
import { getGame, toPublic } from "@/lib/game";

export const dynamic = "force-dynamic";

export async function GET() {
  const { id, isNew } = resolveSession();
  const game = getGame(id);
  return sessionJson(id, isNew, toPublic(game));
}
