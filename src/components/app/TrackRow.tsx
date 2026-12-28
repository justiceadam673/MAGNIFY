import type { MouseEvent, ReactNode } from "react";
import { motion } from "motion/react";
import { Tick } from "@/components/motion";
import { celebrateFrom } from "@/components/motion/confetti";
import { useTrack } from "@/hooks/useWorkspace";
import { showDay } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { VISION_TYPES, type Entry, type Goal, type Vision } from "@/lib/visions";

/** One goal on one day. The whole row is the button; tapping it saves at once. */
export const TrackRow = ({
  goal,
  vision,
  entry,
  day,
  children,
}: {
  goal: Goal;
  vision: Vision;
  entry: Entry | undefined;
  day: string;
  children?: ReactNode;
}) => {
  const track = useTrack();
  const type = VISION_TYPES[vision.type];
  const done = entry?.status === "done";

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    if (!done) celebrateFrom(event.currentTarget.firstElementChild!, 26);
    // A weekly goal may have been answered on another day of the week; act on that entry.
    track.mutate({ goalId: goal.id, date: entry?.date ?? day, status: done ? null : "done" });
  };

  const detail =
    vision.tracker_frequency === "weekly"
      ? done && entry.date !== day
        ? `Done this week, on ${showDay(entry.date, "EEEE")}`
        : "Once this week"
      : vision.title;

  return (
    <motion.li layout className={cn("rounded-2xl transition-colors", done ? type.soft : "bg-muted/60")}>
      <button
        type="button"
        aria-pressed={done}
        onClick={toggle}
        className="flex min-h-16 w-full items-center gap-4 rounded-2xl p-3 pr-4 text-left"
      >
        <motion.span
          animate={{ scale: done ? [1, 1.25, 1] : 1 }}
          transition={{ duration: 0.35 }}
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-full border-2",
            done ? `border-transparent text-on-vision ${type.bg}` : "border-input",
          )}
        >
          {done && <Tick />}
        </motion.span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold [overflow-wrap:anywhere]">{goal.title}</span>
          <span className="block text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {entry?.status === "skipped" ? "Skipped" : detail}
          </span>
        </span>
        <type.icon aria-hidden className={cn("h-5 w-5 shrink-0", type.text)} />
      </button>
      {children}
    </motion.li>
  );
};
