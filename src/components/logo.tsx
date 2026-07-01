import { cn } from "@/lib/utils";

export function Logo({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="3" y="3" width="19" height="19" rx="5" fill="hsl(262 83% 66%)" />
        <rect x="26" y="3" width="19" height="19" rx="5" fill="hsl(262 60% 40%)" />
        <rect x="3" y="26" width="19" height="19" rx="5" fill="hsl(262 60% 40%)" />
        <rect x="26" y="26" width="19" height="19" rx="5" fill="hsl(38 92% 58%)" />
        <circle cx="35.5" cy="35.5" r="5" fill="hsl(250 40% 10%)" />
        <circle cx="34" cy="34" r="1.6" fill="hsl(38 92% 75%)" />
      </svg>
      <span className="text-base font-extrabold tracking-tight">
        Odd One Out <span className="text-accent">Daily</span>
      </span>
    </span>
  );
}
