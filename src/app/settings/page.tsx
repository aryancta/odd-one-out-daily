"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { loadKeys, saveKeys, clearKeys } from "@/lib/client";

export default function SettingsPage() {
  const { toast } = useToast();
  const [openai, setOpenai] = useState("");
  const [saved, setSaved] = useState(false);
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    const keys = loadKeys();
    if (keys.openai) {
      setOpenai(keys.openai);
      setSaved(true);
    }
  }, []);

  function onSave() {
    saveKeys({ openai: openai.trim() || undefined });
    setSaved(Boolean(openai.trim()));
    toast(
      openai.trim() ? "Key saved to this browser only." : "Cleared. Demo mode is active.",
      "success",
    );
  }

  function onClear() {
    clearKeys();
    setOpenai("");
    setSaved(false);
    toast("All keys removed from this browser.");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8">
        <Badge tone="primary">Settings</Badge>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Bring your own key</h1>
        <p className="mt-2 text-muted-foreground">
          Odd One Out Daily runs fully in demo mode with no keys required. If you
          want the theme generator to invent brand new prompts live, add your own
          OpenAI key below. It stays in this browser and is never sent to our
          servers or logged.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">OpenAI</h2>
              <p className="text-sm text-muted-foreground">
                Optional. Powers live theme generation on the Play page.
              </p>
            </div>
            <Badge tone={saved ? "success" : "muted"}>
              {saved ? "Key set" : "Demo mode"}
            </Badge>
          </div>

          <div className="space-y-2">
            <label htmlFor="openai" className="text-sm font-medium">
              API key
            </label>
            <div className="flex gap-2">
              <input
                id="openai"
                name="openai"
                type={reveal ? "text" : "password"}
                value={openai}
                onChange={(e) => setOpenai(e.target.value)}
                placeholder="sk-..."
                autoComplete="off"
                className="h-11 flex-1 rounded-lg border border-border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => setReveal((r) => !r)}
              >
                {reveal ? "Hide" : "Show"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Get a free-tier key at{" "}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary hover:underline"
              >
                platform.openai.com/api-keys
              </a>
              . Leave this blank to keep the built-in rotating demo themes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={onSave}>Save key</Button>
            <Button variant="ghost" onClick={onClear}>
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6 border-dashed">
        <CardContent className="p-6">
          <h2 className="text-lg font-bold">Platform services</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The game itself is built for Reddit's Devvit Web platform, which is
            sponsored by the hackathon. Devvit provides hosting, user identity,
            the built-in Redis store for daily puzzle state, and the scheduler for
            phase transitions. No key needed here, it is handled by Reddit when the
            app is installed to a subreddit.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="muted">Devvit Web - sponsored, no key</Badge>
            <Badge tone="muted">Phaser 3 - bundled, no key</Badge>
          </div>
          <a
            href="https://developers.reddit.com/docs/quickstart"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Read the Devvit quickstart
          </a>
        </CardContent>
      </Card>

      <div className="mt-8 rounded-xl border border-border bg-secondary/40 p-5 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">How your keys are handled</p>
        <ul className="mt-2 space-y-1.5">
          <li>Stored only in this browser under a namespaced localStorage entry.</li>
          <li>Sent directly to the provider from a request header, never persisted server-side.</li>
          <li>Never written to logs, never committed to the repository.</li>
        </ul>
        <Link href="/play" className="mt-4 inline-block">
          <Button variant="secondary" size="sm">
            Back to the game
          </Button>
        </Link>
      </div>
    </div>
  );
}
