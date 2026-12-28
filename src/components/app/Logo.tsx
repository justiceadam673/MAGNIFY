import { cn } from "@/lib/utils";

/** The crown from the app icon, drawn flat so it stays sharp at any size. */
export const CrownMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 48 40" aria-hidden className={cn("h-7 w-auto", className)}>
    <path d="M2 8c4 8 9 13 13 15C19 18 22 10 24 1c2 9 5 17 9 22 4-2 9-7 13-15l-6 23c-9 3-23 3-32 0z" fill="hsl(43 96% 56%)" />
    <path d="M24 1c2 9 5 17 9 22 4-2 9-7 13-15l-6 23c-4.500 1.500-10 2-16 2z" fill="hsl(36 90% 46%)" />
    <path d="M8.500 33c9 3 22 3 31 0l-1 4c-8 3-21 3-29 0z" fill="hsl(43 96% 56%)" />
  </svg>
);

export const Logo = ({ className }: { className?: string }) => (
  <span className={cn("inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight", className)}>
    <CrownMark />
    Magnify
  </span>
);
