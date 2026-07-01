import Link from "next/link";
import { Logo } from "@/components/logo";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Logo size={26} />
          <p className="max-w-sm text-sm text-muted-foreground">
            A daily social-deduction word game where the community writes the
            puzzle and everyone plays detective.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/play" className="text-muted-foreground hover:text-foreground">
            Play today
          </Link>
          <Link href="/leaderboard" className="text-muted-foreground hover:text-foreground">
            Leaderboard
          </Link>
          <Link href="/how-it-works" className="text-muted-foreground hover:text-foreground">
            How it works
          </Link>
          <Link href="/settings" className="text-muted-foreground hover:text-foreground">
            Settings
          </Link>
        </nav>
      </div>
      <div className="border-t border-border/50 py-4 text-center text-xs text-muted-foreground">
        Built for Reddit's Games with a Hook Hackathon. Made with Devvit Web and
        Phaser 3.
      </div>
    </footer>
  );
}
