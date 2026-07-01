import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const phases = [
  {
    name: "Submit",
    color: "primary" as const,
    points: [
      "A fresh theme drops for the whole subreddit each morning.",
      "Every redditor secretly adds one word or short phrase that fits.",
      "A rotating hidden impostor plants a word that almost belongs.",
      "One contribution per person keeps it low friction, r/place style.",
    ],
  },
  {
    name: "Vote",
    color: "accent" as const,
    points: [
      "Once enough words land, the grid flips to voting.",
      "Everything is anonymized so you judge the words, not the names.",
      "Tap the word that feels off, then argue your case in comments.",
      "You can change your pick until the reveal fires.",
    ],
  },
  {
    name: "Reveal",
    color: "success" as const,
    points: [
      "A short Phaser animation unmasks the impostor word and author.",
      "Detectives who caught it bank points and extend their streak.",
      "The planter earns trick points for everyone they fooled.",
      "A new theme is already forming for tomorrow.",
    ],
  },
];

const faqs = [
  {
    q: "Do I have to play at a set time?",
    a: "No. The whole thing is asynchronous. Submit in the morning, vote at lunch, watch the reveal whenever you check back. Reddit posts are built for staggered participation and so is this.",
  },
  {
    q: "Who writes the puzzles?",
    a: "You do. There are no developer word lists. Every grid is authored by the community, which is exactly why it never runs out of content.",
  },
  {
    q: "How do I score points?",
    a: "Catch the impostor for 150 points, or bank 20 just for voting. Plant a convincing impostor word and you earn trick points for everyone you fool. Streaks reward showing up daily.",
  },
  {
    q: "Is anything moderated?",
    a: "Submissions run through a lightweight filter that blocks empty spam and slurs before they ever hit the shared grid, on top of the subreddit's own automod.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-10">
        <Badge tone="primary">The rules in 30 seconds</Badge>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          How Odd One Out Daily works
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Three phases, one shared post, a brand new mystery every day. Here is
          the full loop from the morning theme to the evening unmasking.
        </p>
      </div>

      <div className="space-y-4">
        {phases.map((p, i) => (
          <Card key={p.name}>
            <CardContent className="grid gap-4 p-6 sm:grid-cols-[120px_1fr]">
              <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-start">
                <span className="text-4xl font-black text-primary/30">{i + 1}</span>
                <Badge tone={p.color}>{p.name}</Badge>
              </div>
              <ul className="space-y-2">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-2 text-sm text-muted-foreground">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {pt}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="my-12">
        <h2 className="mb-4 text-2xl font-bold tracking-tight">Why it hooks</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <MiniCard
            title="Daily ritual"
            body="A once-a-day shared challenge everyone discusses, the Wordle habit."
          />
          <MiniCard
            title="Collective creation"
            body="One tiny contribution builds a shared artifact, the r/place spark."
          />
          <MiniCard
            title="Spot the impostor"
            body="Deception and detection is the core fun of Among Us and Werewolf."
          />
        </div>
      </div>

      <div className="mb-12">
        <h2 className="mb-4 text-2xl font-bold tracking-tight">Common questions</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <Card key={f.q}>
              <CardContent className="p-5">
                <h3 className="font-bold">{f.q}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card className="bg-gradient-to-br from-primary/20 via-card to-accent/10">
        <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
          <h2 className="text-2xl font-bold">Ready to catch a plant?</h2>
          <p className="max-w-lg text-muted-foreground">
            Jump into today's grid, add your word, and see if you can spot the odd
            one out before the reveal.
          </p>
          <Link href="/play">
            <Button size="lg">Play today's puzzle</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function MiniCard({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <h3 className="mb-1 font-bold">{title}</h3>
        <p className="text-sm text-muted-foreground">{body}</p>
      </CardContent>
    </Card>
  );
}
