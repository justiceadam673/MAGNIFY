import { HandHeart, Sprout, UserRound, type LucideIcon } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import { shiftDay, today, weekOf } from "@/lib/dates";

export type Goal = Tables<"goals">;
export type Vision = Tables<"visions"> & { goals: Goal[] };
export type Entry = Tables<"tracker_entries">;
export type Journal = Tables<"journals">;
export type VisionType = Vision["type"];
export type Frequency = "daily" | "weekly";

export const VISION_TYPES: Record<
  VisionType,
  { label: string; blurb: string; icon: LucideIcon; text: string; bg: string; soft: string; color: string }
> = {
  "gods-will": {
    label: "Giving",
    blurb: "Tithes, offerings and gifts to God",
    icon: HandHeart,
    text: "text-giving",
    bg: "bg-giving",
    soft: "bg-giving/10",
    color: "hsl(var(--giving))",
  },
  personal: {
    label: "Personal",
    blurb: "Habits, character and daily life",
    icon: UserRound,
    text: "text-personal",
    bg: "bg-personal",
    soft: "bg-personal/10",
    color: "hsl(var(--personal))",
  },
  financial: {
    label: "Financial",
    blurb: "Savings, debts and milestones",
    icon: Sprout,
    text: "text-financial",
    bg: "bg-financial",
    soft: "bg-financial/10",
    color: "hsl(var(--financial))",
  },
};

/** 0 to 100. A goal with a target moves with its amount; one without is either done or not. */
export const goalProgress = (goal: Goal) => {
  if (goal.completed) return 100;
  if (!goal.target_value || goal.target_value <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(((goal.current_value ?? 0) / goal.target_value) * 100)));
};

export const visionProgress = (goals: Goal[]) =>
  goals.length ? Math.round(goals.reduce((sum, goal) => sum + goalProgress(goal), 0) / goals.length) : 0;

/** The entry that answers for a goal on a day. A weekly goal is answered once for the whole week. */
export const entryFor = (entries: Entry[], goalId: string, frequency: Frequency, day: string) =>
  entries.find(
    (entry) =>
      entry.goal_id === goalId && (frequency === "weekly" ? weekOf(entry.date) === weekOf(day) : entry.date === day),
  );

/** Days in a row with at least one goal done. An unfinished today does not break the streak. */
export const currentStreak = (entries: Entry[]) => {
  const done = new Set(entries.filter((entry) => entry.status === "done").map((entry) => entry.date));
  let day = today();
  if (!done.has(day)) day = shiftDay(day, -1);
  let streak = 0;
  while (done.has(day)) {
    streak += 1;
    day = shiftDay(day, -1);
  }
  return streak;
};

export const formatAmount = (value: number | null) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value ?? 0);

/** Reads a typed amount. Returns null when empty and NaN when it is not a usable number. */
export const parseAmount = (text: string) => {
  if (!text.trim()) return null;
  const value = Number(text.replace(/,/g, ""));
  return Number.isFinite(value) && value >= 0 ? value : NaN;
};
