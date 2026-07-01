# Odd One Out Daily

![Odd One Out Daily](public/hero.svg)

> Every day the community writes the clues. Your job: sniff out the one word that does not belong.

Odd One Out Daily is a daily social-deduction word game that lives inside a Reddit post. A theme drops each morning, every redditor secretly adds one word that fits, a hidden impostor plants a word that almost belongs, and then the whole room votes on the odd one out. A short animated reveal unmasks the impostor and hands out streak points. Because the players author every puzzle, it never runs out of content and every round is a fresh social mystery.

We built this for Reddit's Games with a Hook Hackathon.

## Why we built it

We kept noticing the same thing about the games people actually return to every day: the community is part of the machine, not just the audience. r/place showed that one tiny action per person can build something huge. Wordle showed that a shared daily challenge sparks endless comment-section arguing. Among Us showed that spotting a hidden impostor never gets old. We wanted one game that stacks all three into a single tight loop, so we made the community write the puzzle and play detective at the same time.

## The 60-second demo

1. Open the post and see today's theme with a clean prompt: add a word that fits, but watch out, an impostor is hiding among us.
2. Type one word and it joins the growing community grid.
3. Hit "Open voting" and the post flips to voting mode. Scan the anonymized grid and tap the word that feels off.
4. Hit "Run the reveal" and a Phaser animation unmasks the impostor word and who planted it, then awards a streak point.
5. Check the weekly leaderboard and the Best Impostor Hall of Fame, then come back tomorrow for a brand new theme.

The submit-vote-reveal cycle normally runs across a full day. For judging we added a demo fast-forward on the Play page so you can watch the whole cycle in seconds.

## Features

- Daily theme drop with a rotating library of punchy, community-flavored prompts.
- Secret one-word submission with a lightweight safety filter on anonymous input.
- Community voting round on an anonymized grid, with vote-change until the reveal.
- Dramatic Phaser 3 unmasking animation for the daily payoff moment.
- Streaks plus detective and trickster scores that give a personal reason to return.
- Comment-thread nudge so players argue their guesses before the mask comes off.
- Weekly leaderboard and Best Impostor Hall of Fame for longer-horizon bragging rights.

## Tech stack

- Next.js 14 (App Router) and TypeScript for the interactive post UI and backend.
- Tailwind CSS for a cohesive dark, detective-themed design system.
- Phaser 3 for the daily reveal animation.
- Node route handlers running the submit-vote-reveal state machine, session-scoped so a solo player always gets a lively puzzle.
- Designed to drop onto Devvit Web with Reddit's built-in Redis and scheduler for a live subreddit deployment.

## Architecture overview

The app is a single evolving daily puzzle modeled as a small state machine with three phases: submit, vote, and reveal.

- `src/lib/game.ts` holds the in-memory game engine: building a puzzle from seed data, accepting submissions, tallying votes, computing the reveal, and rolling over to the next day. In a Devvit deployment this same logic maps directly onto Reddit's Redis keyed by post id and day.
- `src/lib/seed.ts` provides realistic community submissions, a theme library, leaderboard players, and the Hall of Fame so a fresh install already looks like a busy post.
- `src/lib/filter.ts` is a small guard that blocks empty spam and slurs before anonymous words hit the shared grid.
- `src/app/api/*` exposes the endpoints the UI calls: fetch puzzle, submit, vote, advance phase, reset, generate theme, and leaderboard.
- `src/components/reveal-stage.tsx` builds the Phaser scene entirely inside a client effect so the library never runs during server rendering.

State is scoped per browser session via a cookie, which keeps each player's puzzle isolated during the demo without needing an external database container.

## Bring your own key

The game runs fully in demo mode with no keys required. If you want the theme generator to invent brand new prompts live, add your own OpenAI key on the Settings page. Keys are stored only in your browser under a namespaced localStorage entry, sent directly to the provider from a request header, and never persisted server-side or logged. The core Reddit platform services (Devvit Web, Redis, scheduler) and Phaser need no key.

## Run it locally

The app builds and runs in a single container:

```bash
docker build -t app .
docker run -p 3000:3000 app
```

Then open http://localhost:3000.

To run with Node directly:

```bash
npm install --no-audit --no-fund --legacy-peer-deps
npm run build
npm start
```

## Credits

Built by Aryan Choudhary for Reddit's Games with a Hook Hackathon. Design and game engine by the team. Reveal animation powered by Phaser 3, platform target Devvit Web.

The design leans on public research: the r/place collective-dynamics studies on low-friction shared creation, and social-deduction work on asynchronous deception and detection. Reddit posts are inherently asynchronous, which is exactly why a staggered-participation deduction game feels native here rather than bolted on.
