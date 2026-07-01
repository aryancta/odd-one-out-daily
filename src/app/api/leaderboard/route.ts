import { resolveSession, sessionJson } from "@/lib/api";
import { getGame } from "@/lib/game";
import { buildLeaderboard, getHallOfFame } from "@/lib/leaderboard";

export const dynamic = "force-dynamic";

export async function GET() {
  const { id, isNew } = resolveSession();
  const game = getGame(id);
  return sessionJson(id, isNew, {
    leaderboard: buildLeaderboard(game.player),
    hallOfFame: getHallOfFame(),
  });
}
