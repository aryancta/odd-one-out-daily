import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FEATURED_SEED, COMMUNITY_PLAYERS } from "@/lib/seed";

const steps = [
  {
    tag: "Morning",
    title: "A theme drops",
    body: "One punchy prompt lands for the whole subreddit, like 'things you regret buying'.",
  },
  {
    tag: "All day",
    title: "Everyone adds a word",
    body: "Each redditor secretly submits one word that fits. A hidden impostor plants one that almost does.",
  },
  {
    tag: "Afternoon",
    title: "The room votes",
    body: "The grid flips to voting. Scan the community words, argue in comments, pick the odd one out.",
  },
  {
    tag: "Reveal",
    title: "The mask comes off",
    body: "A short animation unmasks the impostor word and its author, then hands out streak points.",
  },
];

const features = [
  {
    title: "The community is the content engine",
    body: "No developer word lists. Every puzzle is written by the players, so it never runs out and no two days repeat.",
  },
  {
    title: "One tap to contribute",
    body: "Low-friction by design. Drop a single word and you are in, the same hook that made r/place enormous.",
  },
  {
    title: "A daily social mystery",
    body: "Submit, deduce, reveal. It is Wordle's daily ritual crossed with Among Us style suspicion.",
  },
  {
    title: "Streaks that pull you back",
    body: "Catch impostors and fool the crowd to build a streak worth protecting every single day.",
  },
];

export default function HomePage() {
  const previewWords = FEATURED_SEED.words.slice(0, 8);
  const topThree = COMMUNITY_PLAYERS.slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div className="animate-fade-in space-y-6">
          <Badge tone="accent">Reddit's Games with a Hook Hackathon</Badge>
          <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            Every day the community writes the clues.
            <span className="block text-primary">You sniff out the impostor.</span>
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Odd One Out Daily is a daily social-deduction word game. A theme drops,
            everyone secretly adds a word, a hidden impostor plants one that almost
            fits, and the whole room votes on the word that does not belong.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/play">
              <Button size="lg">Play today's puzzle</Button>
            </Link>
            <Link href="/how-it-works">
              <Button size="lg" variant="outline">
                How it works
              </Button>
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Fresh theme every day
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Powered by community submissions
            </span>
          </div>
        </div>

        <div className="animate-fade-in">
          <Card className="glass">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Today's theme
                  </p>
                  <p className="text-lg font-bold">{FEATURED_SEED.theme}</p>
                </div>
                <Badge tone="primary">Day 128</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {previewWords.map((w) => (
                  <div
                    key={w.text}
                    className="rounded-xl border border-border bg-secondary/40 px-3 py-3 text-center text-sm font-medium"
                  >
                    {w.text}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                One of these was planted. Can you feel which one is off?
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-8">
        <h2 className="mb-6 text-2xl font-bold tracking-tight">
          The daily loop
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Card key={s.title} className="relative overflow-hidden">
              <CardContent className="space-y-2 p-5">
                <div className="flex items-center justify-between">
                  <Badge tone="muted">{s.tag}</Badge>
                  <span className="text-2xl font-black text-primary/30">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-bold">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-4 py-8 sm:grid-cols-2">
        {features.map((f) => (
          <Card key={f.title}>
            <CardContent className="p-6">
              <h3 className="mb-1.5 text-lg font-bold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.body}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="py-8">
        <Card className="overflow-hidden">
          <CardContent className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <h2 className="text-xl font-bold">Detectives are already climbing</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Weekly leaderboards crown the sharpest detective and the most
                deceptive word-planter. Here is today's top three.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {topThree.map((p, i) => (
                  <Badge key={p.name} tone={i === 0 ? "accent" : "muted"}>
                    #{i + 1} {p.name} - {p.points.toLocaleString()} pts
                  </Badge>
                ))}
              </div>
            </div>
            <Link href="/leaderboard">
              <Button variant="secondary" size="lg">
                See the leaderboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      <section className="py-10">
        <Card className="bg-gradient-to-br from-primary/20 via-card to-accent/10">
          <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
            <h2 className="text-balance text-2xl font-bold sm:text-3xl">
              Two minutes a day. One shared mystery.
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Add your word, cast your vote, watch the reveal. Come back tomorrow
              for a brand new theme the community wrote overnight.
            </p>
            <Link href="/play">
              <Button size="lg">Start playing</Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
