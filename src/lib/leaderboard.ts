import { LeaderboardRow, HallOfFameEntry, PlayerStats } from "./types";
import { COMMUNITY_PLAYERS, HALL_OF_FAME } from "./seed";

export function buildLeaderboard(you: PlayerStats): LeaderboardRow[] {
  const rows = COMMUNITY_PLAYERS.map((p) => ({
    name: p.name,
    points: p.points,
    streak: p.streak,
    catches: p.catches,
    fools: p.fools,
    isYou: false,
  }));
  rows.push({
    name: "you",
    points: you.totalPoints,
    streak: you.streak,
    catches: Math.round(you.detectiveScore / 150),
    fools: you.fooledCount,
    isYou: true,
  });
  rows.sort((a, b) => b.points - a.points);
  return rows.map((r, i) => ({ rank: i + 1, ...r }));
}

export function getHallOfFame(): HallOfFameEntry[] {
  return HALL_OF_FAME;
}
