// Seed content so a fresh install (or a solo judge) sees a puzzle that already
// feels like a busy community post. Nothing here is developer-authored trivia:
// it mimics words that redditors would drop into a themed thread.

export interface SeedWord {
  text: string;
  author: string;
  isImpostor?: boolean;
  votes?: number;
}

export interface SeedPuzzle {
  theme: string;
  themeSubtitle: string;
  commentPrompt: string;
  words: SeedWord[];
}

// A rotating library of daily themes. Punchy, community-flavored, safe for work.
export const THEME_LIBRARY: { theme: string; themeSubtitle: string; commentPrompt: string }[] = [
  {
    theme: "Things you regret buying",
    themeSubtitle: "The impulse purchases collecting dust right now.",
    commentPrompt: "Defend your vote in the comments. Which word smells like a plant?",
  },
  {
    theme: "Red flags in a new roommate",
    themeSubtitle: "One word that would make you cancel the lease.",
    commentPrompt: "Argue it out below before the mask comes off.",
  },
  {
    theme: "Lies we tell at work",
    themeSubtitle: "The little fibs that keep the meeting moving.",
    commentPrompt: "Call out the odd one and say why in the thread.",
  },
  {
    theme: "Overrated tourist traps",
    themeSubtitle: "Places that were mostly a queue and a gift shop.",
    commentPrompt: "Post your suspect and your reasoning below.",
  },
  {
    theme: "Snacks that hit at 2am",
    themeSubtitle: "Midnight fridge energy, one word each.",
    commentPrompt: "Which one does not belong in the pantry? Debate it.",
  },
];

// The featured seed puzzle that the demo opens on. Deliberately fun and a little
// spicy so the odd word is arguable, not obvious.
export const FEATURED_SEED: SeedPuzzle = {
  theme: "Things you regret buying",
  themeSubtitle: "The impulse purchases collecting dust right now.",
  commentPrompt: "Defend your vote in the comments. Which word smells like a plant?",
  words: [
    { text: "NFT ape", author: "quietWaffle", votes: 3 },
    { text: "Ab roller", author: "mossyRiver", votes: 1 },
    { text: "Bread maker", author: "lunar_otter", votes: 2 },
    { text: "Second blender", author: "tinCanhero", votes: 0 },
    { text: "Vibrating gym belt", author: "paperKite88", votes: 4 },
    { text: "Neck massager", author: "grumpyFern", votes: 1 },
    { text: "Emergency kayak", author: "static_owl", isImpostor: true, votes: 5 },
    { text: "Foot spa", author: "velvetMoth", votes: 2 },
    { text: "Standing desk", author: "coldBrewKid", votes: 1 },
    { text: "Fondue set", author: "echoPine", votes: 2 },
    { text: "Karaoke mic", author: "driftwoodJo", votes: 0 },
  ],
};

// Named community members for the leaderboard and reveal flavor.
export const COMMUNITY_PLAYERS: {
  name: string;
  points: number;
  streak: number;
  catches: number;
  fools: number;
}[] = [
  { name: "static_owl", points: 4120, streak: 23, catches: 61, fools: 18 },
  { name: "paperKite88", points: 3980, streak: 19, catches: 58, fools: 21 },
  { name: "lunar_otter", points: 3675, streak: 31, catches: 44, fools: 12 },
  { name: "grumpyFern", points: 3410, streak: 8, catches: 52, fools: 9 },
  { name: "velvetMoth", points: 3190, streak: 14, catches: 39, fools: 16 },
  { name: "quietWaffle", points: 2980, streak: 5, catches: 47, fools: 7 },
  { name: "coldBrewKid", points: 2740, streak: 11, catches: 33, fools: 14 },
  { name: "echoPine", points: 2515, streak: 3, catches: 29, fools: 10 },
  { name: "mossyRiver", points: 2280, streak: 6, catches: 26, fools: 5 },
  { name: "driftwoodJo", points: 1990, streak: 2, catches: 22, fools: 8 },
];

export const HALL_OF_FAME = [
  { word: "Emergency kayak", theme: "Things you regret buying", author: "static_owl", fooledPercent: 71 },
  { word: "Firm handshake", theme: "Red flags in a new roommate", author: "paperKite88", fooledPercent: 68 },
  { word: "Team synergy", theme: "Lies we tell at work", author: "velvetMoth", fooledPercent: 63 },
  { word: "The Mona Lisa", theme: "Overrated tourist traps", author: "lunar_otter", fooledPercent: 59 },
  { word: "Cold pizza crust", theme: "Snacks that hit at 2am", author: "grumpyFern", fooledPercent: 55 },
];
