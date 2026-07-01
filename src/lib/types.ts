export type Phase = "submit" | "vote" | "reveal";

export interface WordEntry {
  id: string;
  text: string;
  author: string;
  isImpostor: boolean;
  votes: number;
  mine: boolean;
}

export interface PlayerStats {
  name: string;
  streak: number;
  detectiveScore: number;
  trickScore: number;
  totalPoints: number;
  caughtToday: boolean | null;
  fooledCount: number;
}

export interface RevealResult {
  impostorWordId: string;
  impostorWord: string;
  impostorAuthor: string;
  youVotedWordId: string | null;
  youWereRight: boolean | null;
  detectivesCount: number;
  totalVoters: number;
  pointsAwarded: number;
}

export interface PublicPuzzle {
  id: string;
  dayNumber: number;
  dateLabel: string;
  theme: string;
  themeSubtitle: string;
  phase: Phase;
  words: WordEntry[];
  minWordsToVote: number;
  youSubmitted: boolean;
  youVotedWordId: string | null;
  commentPrompt: string;
  reveal: RevealResult | null;
  player: PlayerStats;
}

export interface LeaderboardRow {
  rank: number;
  name: string;
  points: number;
  streak: number;
  catches: number;
  fools: number;
  isYou: boolean;
}

export interface HallOfFameEntry {
  word: string;
  theme: string;
  author: string;
  fooledPercent: number;
}
