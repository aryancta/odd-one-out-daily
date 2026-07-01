import { resolveSession, sessionJson } from "@/lib/api";
import { advancePhase } from "@/lib/game";

export const dynamic = "force-dynamic";

export async function POST() {
  const { id, isNew } = resolveSession();
  const puzzle = advancePhase(id);
  return sessionJson(id, isNew, puzzle);
}
