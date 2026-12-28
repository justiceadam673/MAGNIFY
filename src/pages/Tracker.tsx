import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { MessageSquarePlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AddAmount } from "@/components/app/AddAmount";
import { LoadError } from "@/components/app/LoadError";
import { Loading } from "@/components/app/Loading";
import { TrackRow } from "@/components/app/TrackRow";
import { useEntries, useTrack, useVisions, type EntryStatus } from "@/hooks/useWorkspace";
import { lastDays, showDay, today } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { entryFor, formatAmount, VISION_TYPES, type Entry, type Goal, type Vision } from "@/lib/visions";

const RowTools = ({ goal, vision, entry, day }: { goal: Goal; vision: Vision; entry?: Entry; day: string }) => {
  const track = useTrack();
  const [writing, setWriting] = useState(false);
  const [note, setNote] = useState("");
  const date = entry?.date ?? day;

  const save = () =>
    track.mutate(
      { goalId: goal.id, date, status: entry!.status as EntryStatus, note: note.trim() || null },
      {
        onSuccess: () => {
          setWriting(false);
          toast.success("Note saved");
        },
      },
    );

  return (
    <div className="space-y-3 px-3 pb-3 sm:pl-16">
      {entry?.note && !writing && <p className="[overflow-wrap:anywhere]">{entry.note}</p>}
      {writing && entry && (
        <div className="space-y-2">
          <Textarea
            autoFocus
            aria-label={`Note for ${goal.title}`}
            placeholder="What did you learn? How did God move?"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={save} disabled={track.isPending}>
              Save note
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setWriting(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {entry && !writing && (
          <Button
            variant="ghost"
            onClick={() => {
              setNote(entry.note ?? "");
              setWriting(true);
            }}
          >
            <MessageSquarePlus aria-hidden /> {entry.note ? "Edit note" : "Add a note"}
          </Button>
        )}
        {!entry && (
          <Button variant="ghost" onClick={() => track.mutate({ goalId: goal.id, date, status: "skipped" })}>
            Skip {vision.tracker_frequency === "weekly" ? "this week" : "this day"}
          </Button>
        )}
        {entry?.status === "skipped" && (
          <Button variant="ghost" onClick={() => track.mutate({ goalId: goal.id, date, status: null })}>
            Undo skip
          </Button>
        )}
        {!!goal.target_value && (
          <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
            <span className="text-[0.95rem] tabular-nums text-muted-foreground">
              {formatAmount(goal.current_value)} of {formatAmount(goal.target_value)}
            </span>
            <AddAmount goal={goal} />
          </div>
        )}
      </div>
    </div>
  );
};

const Tracker = () => {
  const visions = useVisions();
  const entries = useEntries();
  const [day, setDay] = useState(today);

  if (visions.isError || entries.isError) {
    return (
      <LoadError
        onRetry={() => {
          visions.refetch();
          entries.refetch();
        }}
      />
    );
  }
  if (!visions.data || !entries.data) return <Loading />;

  const active = visions.data
    .map((vision) => ({ vision, goals: vision.goals.filter((goal) => !goal.completed) }))
    .filter(({ goals }) => goals.length);
  const isDone = (goal: Goal, vision: Vision, on: string) =>
    entryFor(entries.data, goal.id, vision.tracker_frequency ?? "daily", on)?.status === "done";
  const total = active.reduce((sum, { goals }) => sum + goals.length, 0);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-4xl sm:text-5xl">{day === today() ? "Today's tracker" : showDay(day, "EEEE, MMMM d")}</h1>
      <p className="mt-3 text-lg text-muted-foreground">Tap a goal when it is done. Each tap saves by itself.</p>

      <div role="group" aria-label="Choose a day" className="my-8 grid grid-cols-7 gap-1.5 sm:gap-3">
        {lastDays(7).map((option) => {
          const selected = option === day;
          const done = active.reduce(
            (sum, { vision, goals }) => sum + goals.filter((goal) => isDone(goal, vision, option)).length,
            0,
          );
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              aria-label={`${showDay(option, "EEEE, MMMM d")}, ${done} of ${total} done`}
              onClick={() => setDay(option)}
              className={cn(
                "relative rounded-2xl py-3 text-center transition-colors",
                selected ? "text-gold-foreground" : "bg-card hover:bg-accent",
              )}
            >
              {selected && (
                <motion.span
                  layoutId="day"
                  className="absolute inset-0 rounded-2xl bg-gold"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative block text-[0.82rem]">{showDay(option, "EEE")}</span>
              <span className="relative block text-xl font-extrabold sm:text-2xl">{showDay(option, "d")}</span>
              <span
                aria-hidden
                className={cn("relative mx-auto mt-1.5 block h-1.5 w-3/5 overflow-hidden rounded-full", selected ? "bg-night/20" : "bg-muted")}
              >
                <motion.span
                  className={cn("block h-full rounded-full", selected ? "bg-night" : "bg-primary")}
                  animate={{ width: `${total ? (done / total) * 100 : 0}%` }}
                />
              </span>
            </button>
          );
        })}
      </div>

      {active.length ? (
        <div className="space-y-8">
          {active.map(({ vision, goals }) => {
            const type = VISION_TYPES[vision.type];
            return (
              <section key={vision.id} className="panel p-4 sm:p-6">
                <h2 className="mb-4 flex items-center gap-3 px-1 text-xl sm:text-2xl">
                  <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full text-on-vision", type.bg)}>
                    <type.icon aria-hidden className="h-5 w-5" />
                  </span>
                  <Link to={`/app/visions/${vision.id}`} className="[overflow-wrap:anywhere] hover:underline">
                    {vision.title}
                  </Link>
                </h2>
                <ul className="space-y-2">
                  {goals.map((goal) => {
                    const entry = entryFor(entries.data, goal.id, vision.tracker_frequency ?? "daily", day);
                    return (
                      <TrackRow key={goal.id} goal={goal} vision={vision} entry={entry} day={day}>
                        <RowTools key={day} goal={goal} vision={vision} entry={entry} day={day} />
                      </TrackRow>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="panel p-8 text-center sm:p-12">
          <h2 className="text-2xl">Nothing to track yet</h2>
          <p className="mt-2 text-muted-foreground">Goals that are still open show up here every day.</p>
          <Button asChild className="mt-6">
            <Link to="/app/onboarding">Write a vision</Link>
          </Button>
        </div>
      )}
    </div>
  );
};

export default Tracker;
