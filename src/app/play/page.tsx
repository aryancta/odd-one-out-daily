"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { RevealStage } from "@/components/reveal-stage";
import type { PublicPuzzle } from "@/lib/types";
import {
  fetchPuzzle,
  submitWord,
  castVote,
  advancePhase,
  resetGame,
  generateTheme,
  loadKeys,
} from "@/lib/client";

const phaseMeta: Record<string, { label: string; tone: "primary" | "accent" | "success" }> = {
  submit: { label: "Submission phase", tone: "primary" },
  vote: { label: "Voting phase", tone: "accent" },
  reveal: { label: "Reveal", tone: "success" },
};

export default function PlayPage() {
  const { toast } = useToast();
  const [puzzle, setPuzzle] = useState<PublicPuzzle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const p = await fetchPuzzle();
      setPuzzle(p);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load today's puzzle.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    setHasKey(Boolean(loadKeys().openai));
  }, [load]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!word.trim() || busy) return;
    setBusy(true);
    try {
      const p = await submitWord(word.trim());
      setPuzzle(p);
      setWord("");
      toast("Your word joined the grid. Nice and sneaky.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not submit.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function onVote(id: string) {
    if (busy || !puzzle || puzzle.phase !== "vote") return;
    setBusy(true);
    try {
      const p = await castVote(id);
      setPuzzle(p);
      toast("Vote locked in. Defend it in the comments.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not vote.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function onAdvance() {
    if (busy) return;
    setBusy(true);
    try {
      const p = await advancePhase();
      setPuzzle(p);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not advance.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function onReset() {
    if (busy) return;
    setBusy(true);
    try {
      const p = await resetGame();
      setPuzzle(p);
      toast("Puzzle reset to today's opener.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not reset.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function onGenerateTheme() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await generateTheme();
      setPuzzle(res.puzzle);
      if (res.source === "live") {
        toast("Fresh theme generated from your live key.", "success");
      } else if (res.error) {
        toast(res.error, "error");
      } else {
        toast("Rotated to a fresh demo theme.");
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not rotate theme.", "error");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-64 rounded-lg bg-secondary" />
          <div className="h-40 rounded-2xl bg-secondary" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-secondary" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !puzzle) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Card>
          <CardContent className="space-y-4 p-8">
            <h2 className="text-xl font-bold">We could not load today's puzzle</h2>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button onClick={load}>Try again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const meta = phaseMeta[puzzle.phase];
  const submittedCount = puzzle.words.length;
  const progress = Math.min(100, Math.round((submittedCount / puzzle.minWordsToVote) * 100));
  const canOpenVote = submittedCount >= puzzle.minWordsToVote;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1fr_300px]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge tone={meta.tone}>{meta.label}</Badge>
              <span className="text-xs text-muted-foreground">{puzzle.dateLabel}</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {puzzle.theme}
            </h1>
            <p className="text-sm text-muted-foreground">{puzzle.themeSubtitle}</p>
          </div>
          <Button variant="outline" size="sm" onClick={onGenerateTheme} disabled={busy}>
            {hasKey ? "Generate live theme" : "Shuffle theme"}
          </Button>
        </div>

        {!hasKey && (
          <div className="rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
            Demo themes are on by default.{" "}
            <Link href="/settings" className="font-semibold text-primary hover:underline">
              Add your OpenAI key in Settings
            </Link>{" "}
            to generate brand new themes live.
          </div>
        )}

        {puzzle.phase === "submit" && (
          <Card>
            <CardContent className="space-y-4 p-6">
              <div>
                <h2 className="text-lg font-bold">Add one word that fits</h2>
                <p className="text-sm text-muted-foreground">
                  Watch out: an impostor is hiding among us, planting a word that
                  almost belongs. Blend in.
                </p>
              </div>
              <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
                <input
                  name="word"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  disabled={puzzle.youSubmitted || busy}
                  maxLength={32}
                  placeholder={
                    puzzle.youSubmitted ? "You already contributed today" : "e.g. Panini press"
                  }
                  className="h-12 flex-1 rounded-lg border border-border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
                  aria-label="Your word"
                />
                <Button type="submit" size="lg" disabled={puzzle.youSubmitted || busy}>
                  {puzzle.youSubmitted ? "Submitted" : "Add my word"}
                </Button>
              </form>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {submittedCount} words in the pot - need {puzzle.minWordsToVote} to open voting
                  </span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <WordGrid puzzle={puzzle} onVote={onVote} busy={busy} />

        {puzzle.phase === "reveal" && puzzle.reveal && <RevealPanel puzzle={puzzle} />}

        <CommentPrompt
          prompt={puzzle.commentPrompt}
          onDiscuss={() =>
            toast("Opening the comment thread. Rally your case before the reveal.")
          }
        />

        <DemoControls
          phase={puzzle.phase}
          canOpenVote={canOpenVote}
          busy={busy}
          onAdvance={onAdvance}
          onReset={onReset}
        />
      </div>

      <StatsSidebar puzzle={puzzle} />
    </div>
  );
}

function WordGrid({
  puzzle,
  onVote,
  busy,
}: {
  puzzle: PublicPuzzle;
  onVote: (id: string) => void;
  busy: boolean;
}) {
  const isVote = puzzle.phase === "vote";
  const isReveal = puzzle.phase === "reveal";
  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">The community grid</h2>
          <Badge tone="muted">{puzzle.words.length} words</Badge>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {puzzle.words.map((w) => {
            const voted = puzzle.youVotedWordId === w.id;
            const impostor = isReveal && w.isImpostor;
            return (
              <button
                key={w.id}
                type="button"
                disabled={!isVote || busy}
                onClick={() => onVote(w.id)}
                className={[
                  "group relative rounded-xl border px-3 py-4 text-left transition-all",
                  isVote
                    ? "cursor-pointer hover:border-primary hover:bg-secondary/60"
                    : "cursor-default",
                  voted && !isReveal
                    ? "border-primary bg-primary/15"
                    : "border-border bg-secondary/30",
                  impostor ? "border-accent bg-accent/15" : "",
                  isReveal && !impostor ? "opacity-60" : "",
                ].join(" ")}
              >
                <span className="block text-sm font-semibold">{w.text}</span>
                <span className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{w.mine ? "you" : isReveal ? w.author : "anonymous"}</span>
                  {(isVote || isReveal) && <span>{w.votes} votes</span>}
                </span>
                {voted && !isReveal && (
                  <span className="absolute right-2 top-2 text-primary">
                    <VoteDot />
                  </span>
                )}
                {impostor && (
                  <span className="absolute right-2 top-2">
                    <Badge tone="accent">impostor</Badge>
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {isVote && (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Tap the word you think was planted. You can change your pick until the reveal.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function RevealPanel({ puzzle }: { puzzle: PublicPuzzle }) {
  const r = puzzle.reveal!;
  const words = puzzle.words.map((w) => ({ id: w.id, text: w.text }));
  return (
    <Card className="overflow-hidden border-accent/30">
      <CardContent className="space-y-5 p-6">
        <RevealStage reveal={r} words={words} />
        <div className="grid gap-3 sm:grid-cols-3">
          <ResultTile
            label="Impostor word"
            value={`"${r.impostorWord}"`}
            sub={`planted by ${r.impostorAuthor}`}
          />
          <ResultTile
            label="Detectives who caught it"
            value={`${r.detectivesCount}`}
            sub={`of ${r.totalVoters} voters`}
          />
          <ResultTile
            label={
              r.youWereRight === null
                ? "Your round"
                : r.youWereRight
                  ? "You nailed it"
                  : "Fooled this time"
            }
            value={
              r.youWereRight === null
                ? "No vote cast"
                : r.youWereRight
                  ? "Correct"
                  : "Missed"
            }
            sub={`+${r.pointsAwarded} points`}
            tone={r.youWereRight ? "success" : r.youWereRight === false ? "danger" : "muted"}
          />
        </div>
        {r.youWereRight === true && (
          <p className="rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            Streak extended. Come back tomorrow to keep it alive.
          </p>
        )}
        {r.youWereRight === false && (
          <p className="rounded-lg bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            The impostor slipped past you. A fresh theme lands tomorrow for redemption.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function ResultTile({
  label,
  value,
  sub,
  tone = "muted",
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "muted" | "success" | "danger";
}) {
  const color =
    tone === "success"
      ? "text-emerald-300"
      : tone === "danger"
        ? "text-rose-300"
        : "text-foreground";
  return (
    <div className="rounded-xl border border-border bg-secondary/30 p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-1 text-lg font-bold ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function CommentPrompt({ prompt, onDiscuss }: { prompt: string; onDiscuss: () => void }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold">Take it to the thread</h3>
          <p className="text-sm text-muted-foreground">{prompt}</p>
        </div>
        <Button variant="secondary" onClick={onDiscuss}>
          Discuss in comments
        </Button>
      </CardContent>
    </Card>
  );
}

function DemoControls({
  phase,
  canOpenVote,
  busy,
  onAdvance,
  onReset,
}: {
  phase: string;
  canOpenVote: boolean;
  busy: boolean;
  onAdvance: () => void;
  onReset: () => void;
}) {
  const nextLabel =
    phase === "submit"
      ? "Open voting"
      : phase === "vote"
        ? "Run the reveal"
        : "Start the next day";
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">Demo fast-forward</p>
          <p className="text-xs text-muted-foreground">
            A real round runs across a day. Jump the phases here to see the full
            submit, vote, and reveal cycle in seconds.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={onAdvance}
            disabled={busy || (phase === "submit" && !canOpenVote)}
            variant="accent"
          >
            {nextLabel}
          </Button>
          <Button onClick={onReset} disabled={busy} variant="ghost">
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StatsSidebar({ puzzle }: { puzzle: PublicPuzzle }) {
  const p = puzzle.player;
  const stats = [
    { label: "Daily streak", value: `${p.streak} days`, tone: "accent" as const },
    { label: "Detective score", value: p.detectiveScore.toLocaleString() },
    { label: "Trickster score", value: p.trickScore.toLocaleString() },
    { label: "Total points", value: p.totalPoints.toLocaleString() },
  ];
  return (
    <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
      <Card>
        <CardContent className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/20 text-lg font-black text-primary">
              {p.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="font-bold">Your detective card</p>
              <p className="text-xs text-muted-foreground">
                {p.caughtToday === true
                  ? "Caught today's impostor"
                  : p.caughtToday === false
                    ? "Missed today's impostor"
                    : "Round in progress"}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-secondary/30 p-3">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`text-lg font-bold ${s.tone === "accent" ? "text-accent" : ""}`}>
                  {s.value}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-2 p-5">
          <p className="text-sm font-bold">Scoring</p>
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            <li>+150 for catching the impostor.</li>
            <li>+20 for showing up and voting.</li>
            <li>Fool the crowd as impostor for bonus trick points.</li>
            <li>Miss a day and the streak resets.</li>
          </ul>
          <Link href="/leaderboard" className="block pt-1">
            <Button variant="outline" size="sm" className="w-full">
              View weekly leaderboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </aside>
  );
}

function VoteDot() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="7" fill="currentColor" opacity="0.2" />
      <path
        d="M4.5 8.2l2.2 2.2 4.8-4.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
