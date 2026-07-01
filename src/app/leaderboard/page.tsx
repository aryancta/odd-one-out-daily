"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { fetchLeaderboard, type LeaderboardResponse } from "@/lib/client";

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const d = await fetchLeaderboard();
        setData(d);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load the leaderboard.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="accent">This week</Badge>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Leaderboard</h1>
          <p className="text-muted-foreground">
            Points reset every Monday. Sharpest detective and most deceptive
            planter take the crown.
          </p>
        </div>
        <Link href="/play">
          <Button>Play today's puzzle</Button>
        </Link>
      </div>

      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-secondary" />
          ))}
        </div>
      )}

      {error && !loading && (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            {error}
          </CardContent>
        </Card>
      )}

      {data && !loading && (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-[40px_1fr_repeat(3,minmax(0,64px))] gap-2 border-b border-border px-5 py-3 text-xs uppercase tracking-wide text-muted-foreground">
                <span>#</span>
                <span>Player</span>
                <span className="text-right">Pts</span>
                <span className="text-right">Catch</span>
                <span className="text-right">Fool</span>
              </div>
              <ul>
                {data.leaderboard.map((row) => (
                  <li
                    key={row.name + row.rank}
                    className={[
                      "grid grid-cols-[40px_1fr_repeat(3,minmax(0,64px))] items-center gap-2 border-b border-border/60 px-5 py-3 text-sm",
                      row.isYou ? "bg-primary/10" : "",
                    ].join(" ")}
                  >
                    <span className="font-bold text-muted-foreground">
                      {row.rank <= 3 ? ["1st", "2nd", "3rd"][row.rank - 1] : row.rank}
                    </span>
                    <span className="flex items-center gap-2 font-semibold">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-xs">
                        {row.name.slice(0, 1).toUpperCase()}
                      </span>
                      {row.isYou ? "You" : row.name}
                      {row.streak >= 15 && <Badge tone="accent">hot streak</Badge>}
                    </span>
                    <span className="text-right font-bold">{row.points.toLocaleString()}</span>
                    <span className="text-right text-muted-foreground">{row.catches}</span>
                    <span className="text-right text-muted-foreground">{row.fools}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardContent className="p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold">Best Impostor Hall of Fame</h2>
                  <Badge tone="primary">all time</Badge>
                </div>
                <ul className="space-y-3">
                  {data.hallOfFame.map((h, i) => (
                    <li
                      key={h.word}
                      className="rounded-xl border border-border bg-secondary/30 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">&ldquo;{h.word}&rdquo;</span>
                        <span className="text-xs font-semibold text-accent">
                          {h.fooledPercent}% fooled
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {h.theme} - planted by {h.author}
                      </p>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-background">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${h.fooledPercent}%` }}
                        />
                      </div>
                      {i === 0 && (
                        <p className="mt-2 text-xs text-accent">Reigning champion planter</p>
                      )}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
