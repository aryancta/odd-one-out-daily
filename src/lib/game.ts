import {
  Phase,
  PublicPuzzle,
  WordEntry,
  PlayerStats,
  RevealResult,
} from "./types";
import { FEATURED_SEED, THEME_LIBRARY, SeedPuzzle } from "./seed";

// In-memory game state. In a real Devvit deployment this all lives in Reddit's
// built-in Redis keyed by post id and day. For this self-contained demo we keep
// one game per browser session so a solo judge always gets a lively, isolated
// puzzle without needing a database container.

interface InternalWord extends WordEntry {}

interface GameState {
  id: string;
  dayNumber: number;
  createdAt: number;
  theme: string;
  themeSubtitle: string;
  commentPrompt: string;
  phase: Phase;
  words: InternalWord[];
  impostorWordId: string;
  youSubmitted: boolean;
  youVotedWordId: string | null;
  reveal: RevealResult | null;
  player: PlayerStats;
}

const MIN_WORDS_TO_VOTE = 8;
const YOU = "you";

const store = new Map<string, GameState>();

function makeId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function buildFromSeed(seed: SeedPuzzle, dayNumber: number): GameState {
  const words: InternalWord[] = seed.words.map((w) => ({
    id: makeId(),
    text: w.text,
    author: w.author,
    isImpostor: Boolean(w.isImpostor),
    votes: w.votes ?? 0,
    mine: false,
  }));
  const impostor = words.find((w) => w.isImpostor) ?? words[0];
  return {
    id: makeId(),
    dayNumber,
    createdAt: Date.now(),
    theme: seed.theme,
    themeSubtitle: seed.themeSubtitle,
    commentPrompt: seed.commentPrompt,
    phase: "submit",
    words,
    impostorWordId: impostor.id,
    youSubmitted: false,
    youVotedWordId: null,
    reveal: null,
    player: {
      name: "you",
      streak: 4,
      detectiveScore: 1180,
      trickScore: 640,
      totalPoints: 1820,
      caughtToday: null,
      fooledCount: 3,
    },
  };
}

export function getGame(sessionId: string): GameState {
  let game = store.get(sessionId);
  if (!game) {
    game = buildFromSeed(FEATURED_SEED, 128);
    store.set(sessionId, game);
  }
  return game;
}

function dateLabel(dayNumber: number): string {
  // Stable, human label without leaking real dates that would drift the demo.
  return `Day ${dayNumber}`;
}

export function toPublic(game: GameState): PublicPuzzle {
  const inReveal = game.phase === "reveal";
  const words: WordEntry[] = game.words.map((w) => ({
    id: w.id,
    text: w.text,
    // Authors and impostor status stay hidden until the reveal fires.
    author: inReveal ? w.author : "anonymous",
    isImpostor: inReveal ? w.isImpostor : false,
    votes: game.phase === "submit" ? 0 : w.votes,
    mine: w.mine,
  }));
  return {
    id: game.id,
    dayNumber: game.dayNumber,
    dateLabel: dateLabel(game.dayNumber),
    theme: game.theme,
    themeSubtitle: game.themeSubtitle,
    phase: game.phase,
    words,
    minWordsToVote: MIN_WORDS_TO_VOTE,
    youSubmitted: game.youSubmitted,
    youVotedWordId: game.youVotedWordId,
    commentPrompt: game.commentPrompt,
    reveal: game.reveal,
    player: game.player,
  };
}

export function submitWord(sessionId: string, text: string): PublicPuzzle {
  const game = getGame(sessionId);
  if (game.phase !== "submit") {
    return toPublic(game);
  }
  if (game.youSubmitted) {
    return toPublic(game);
  }
  const word: InternalWord = {
    id: makeId(),
    text: text.trim(),
    author: YOU,
    isImpostor: false,
    votes: 0,
    mine: true,
  };
  game.words.push(word);
  game.youSubmitted = true;
  return toPublic(game);
}

export function castVote(sessionId: string, wordId: string): PublicPuzzle {
  const game = getGame(sessionId);
  if (game.phase !== "vote") {
    return toPublic(game);
  }
  const target = game.words.find((w) => w.id === wordId);
  if (!target) return toPublic(game);
  // Move a single vote if the player changes their mind.
  if (game.youVotedWordId) {
    const prev = game.words.find((w) => w.id === game.youVotedWordId);
    if (prev && prev.votes > 0) prev.votes -= 1;
  }
  target.votes += 1;
  game.youVotedWordId = wordId;
  return toPublic(game);
}

// Demo control: jump the puzzle forward through its phases so judges can watch a
// full submit -> vote -> reveal cycle in seconds instead of a real 24 hours.
export function advancePhase(sessionId: string): PublicPuzzle {
  const game = getGame(sessionId);
  if (game.phase === "submit") {
    game.phase = "vote";
    return toPublic(game);
  }
  if (game.phase === "vote") {
    computeReveal(game);
    game.phase = "reveal";
    return toPublic(game);
  }
  // From reveal, spin up the next day with a fresh community theme.
  return nextDay(sessionId);
}

function computeReveal(game: GameState): void {
  const impostor = game.words.find((w) => w.id === game.impostorWordId)!;
  const totalVoters = game.words.reduce((sum, w) => sum + w.votes, 0);
  const detectivesCount = impostor.votes;
  const youVoted = game.youVotedWordId;
  const youWereRight = youVoted ? youVoted === game.impostorWordId : null;

  let pointsAwarded = 0;
  if (youWereRight === true) {
    pointsAwarded = 150;
    game.player.detectiveScore += 150;
    game.player.streak += 1;
    game.player.caughtToday = true;
  } else if (youWereRight === false) {
    pointsAwarded = 20;
    game.player.detectiveScore += 20;
    game.player.streak = 0;
    game.player.caughtToday = false;
  }
  // If the player also planted a word this round and dodged the crowd, reward
  // the deception a little. In the seeded demo the player is a detective, so
  // this stays at zero unless they contributed the impostor in a later round.
  game.player.totalPoints = game.player.detectiveScore + game.player.trickScore;

  game.reveal = {
    impostorWordId: impostor.id,
    impostorWord: impostor.text,
    impostorAuthor: impostor.author,
    youVotedWordId: youVoted,
    youWereRight,
    detectivesCount,
    totalVoters,
    pointsAwarded,
  };
}

export function nextDay(sessionId: string): PublicPuzzle {
  const prev = store.get(sessionId);
  const nextNumber = (prev?.dayNumber ?? 128) + 1;
  // Pick a fresh theme from the rotation and seed a smaller starter grid so the
  // new day invites contribution while still looking active.
  const themeIndex = nextNumber % THEME_LIBRARY.length;
  const t = THEME_LIBRARY[themeIndex];
  const starterWords = pickStarterWords(themeIndex);
  const seed: SeedPuzzle = {
    theme: t.theme,
    themeSubtitle: t.themeSubtitle,
    commentPrompt: t.commentPrompt,
    words: starterWords,
  };
  const fresh = buildFromSeed(seed, nextNumber);
  // Carry the player's running stats across days for streak continuity.
  if (prev) {
    fresh.player = { ...prev.player, caughtToday: null };
  }
  store.set(sessionId, fresh);
  return toPublic(fresh);
}

function pickStarterWords(themeIndex: number) {
  const packs: { text: string; author: string; isImpostor?: boolean; votes?: number }[][] = [
    [
      { text: "NFT ape", author: "quietWaffle", votes: 2 },
      { text: "Ab roller", author: "mossyRiver", votes: 1 },
      { text: "Emergency kayak", author: "static_owl", isImpostor: true, votes: 4 },
      { text: "Fondue set", author: "echoPine", votes: 1 },
      { text: "Panini press", author: "velvetMoth", votes: 0 },
      { text: "Treadmill rack", author: "coldBrewKid", votes: 2 },
      { text: "Soda stream", author: "paperKite88", votes: 1 },
      { text: "Waffle iron", author: "grumpyFern", votes: 0 },
    ],
    [
      { text: "Keeps a lock", author: "grumpyFern", votes: 1 },
      { text: "No door", author: "velvetMoth", votes: 2 },
      { text: "Firm handshake", author: "paperKite88", isImpostor: true, votes: 5 },
      { text: "Dishes pile up", author: "coldBrewKid", votes: 1 },
      { text: "Never home", author: "static_owl", votes: 0 },
      { text: "Loud calls at 3am", author: "echoPine", votes: 2 },
      { text: "Borrows cash", author: "mossyRiver", votes: 1 },
      { text: "Six cats", author: "driftwoodJo", votes: 0 },
    ],
    [
      { text: "Almost done", author: "lunar_otter", votes: 1 },
      { text: "On my way", author: "driftwoodJo", votes: 2 },
      { text: "Team synergy", author: "velvetMoth", isImpostor: true, votes: 4 },
      { text: "Quick call", author: "quietWaffle", votes: 0 },
      { text: "Looks great", author: "grumpyFern", votes: 1 },
      { text: "Circle back", author: "coldBrewKid", votes: 2 },
      { text: "Five minutes out", author: "paperKite88", votes: 1 },
      { text: "Working on it", author: "echoPine", votes: 0 },
    ],
    [
      { text: "Times Square", author: "static_owl", votes: 2 },
      { text: "The Mona Lisa", author: "lunar_otter", isImpostor: true, votes: 5 },
      { text: "Hollywood sign", author: "echoPine", votes: 1 },
      { text: "Leaning tower", author: "mossyRiver", votes: 0 },
      { text: "Wall Street bull", author: "quietWaffle", votes: 1 },
      { text: "Little Mermaid statue", author: "velvetMoth", votes: 2 },
      { text: "Hollywood Walk", author: "coldBrewKid", votes: 0 },
      { text: "Checkpoint Charlie", author: "grumpyFern", votes: 1 },
    ],
    [
      { text: "Cold pizza crust", author: "grumpyFern", isImpostor: true, votes: 4 },
      { text: "Peanut butter spoon", author: "paperKite88", votes: 1 },
      { text: "Leftover fries", author: "coldBrewKid", votes: 2 },
      { text: "Cereal handful", author: "driftwoodJo", votes: 1 },
      { text: "String cheese", author: "static_owl", votes: 0 },
      { text: "Ice cream tub", author: "echoPine", votes: 2 },
      { text: "Instant noodles", author: "mossyRiver", votes: 1 },
      { text: "Chip crumbs", author: "lunar_otter", votes: 0 },
    ],
  ];
  return packs[themeIndex % packs.length];
}

// Replace the current puzzle's theme (used when a live theme is generated via an
// optional API key from Settings). Keeps existing words so the grid stays alive.
export function setTheme(
  sessionId: string,
  theme: string,
  themeSubtitle: string,
): PublicPuzzle {
  const game = getGame(sessionId);
  game.theme = theme.trim();
  game.themeSubtitle = themeSubtitle.trim();
  return toPublic(game);
}

export function resetGame(sessionId: string): PublicPuzzle {
  const fresh = buildFromSeed(FEATURED_SEED, 128);
  store.set(sessionId, fresh);
  return toPublic(fresh);
}

export { MIN_WORDS_TO_VOTE };
