import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Flame, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heatmap } from "@/components/app/Heatmap";
import { LoadError } from "@/components/app/LoadError";
import { Loading } from "@/components/app/Loading";
import { CrownMark } from "@/components/app/Logo";
import { TrackRow } from "@/components/app/TrackRow";
import { CountUp, Meter, Reveal, Ring, Tilt } from "@/components/motion";
import { celebrate } from "@/components/motion/confetti";
import { useEntries, useProfile, useVisions } from "@/hooks/useWorkspace";
import { today } from "@/lib/dates";
import { verseOfTheDay } from "@/lib/verses";
import { cn } from "@/lib/utils";
import { currentStreak, entryFor, VISION_TYPES, visionProgress } from "@/lib/visions";

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
};

const Dashboard = () => {
  const visions = useVisions();
  const entries = useEntries();
  const { firstName } = useProfile();
  const verse = verseOfTheDay();
  const day = today();

  const rows = (visions.data ?? []).flatMap((vision) =>
    vision.goals
      .filter((goal) => !goal.completed)
      .map((goal) => ({
        goal,
        vision,
        entry: entryFor(entries.data ?? [], goal.id, vision.tracker_frequency ?? "daily", day),
      })),
  );
  const doneCount = rows.filter((row) => row.entry?.status === "done").length;
  const percent = rows.length ? Math.round((doneCount / rows.length) * 100) : 0;

  // Celebrate when the last goal is ticked here, not when a finished day is opened again.
  const loaded = !!visions.data && !!entries.data;
  const lastPercent = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (percent === 100 && lastPercent.current !== null && lastPercent.current < 100) {
      celebrate(window.innerWidth / 2, window.innerHeight * 0.6, 170);
    }
    lastPercent.current = percent;
  }, [loaded, percent]);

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

  const streak = currentStreak(entries.data);

  if (!visions.data.length) {
    return (
      <section className="mx-auto max-w-2xl py-8 text-center sm:py-16">
        <motion.div
          initial={{ y: -60, rotate: -14, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 130, damping: 9, delay: 0.15 }}
          className="inline-block"
        >
          <CrownMark className="h-28" />
        </motion.div>
        <h1 className="mt-8 text-4xl sm:text-5xl">Welcome, {firstName}</h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-muted-foreground">
          A vision is something you want to steward well: your giving, your habits or your money. Name one, add a few
          goals, and tick them off as you go.
        </p>
        <Button asChild size="lg" variant="gold" className="mt-8">
          <Link to="/app/onboarding">
            Write your first vision <ArrowRight aria-hidden />
          </Link>
        </Button>
        <p className="mt-12 text-muted-foreground">
          {verse.text} <span className="whitespace-nowrap font-semibold">{verse.ref}</span>
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-14">
      <section className="grid overflow-hidden rounded-[2rem] bg-night text-white lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col justify-between gap-8 p-6 sm:p-10">
          <div>
            <h1 className="text-4xl sm:text-5xl">
              {greeting()}, {firstName}
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/75">
              {verse.text} <span className="whitespace-nowrap font-semibold text-gold">{verse.ref}</span>
            </p>
          </div>
          <div className="flex items-center gap-5 sm:gap-6">
            <Ring value={percent} size={128} stroke={14} track="hsl(var(--night-soft))" label="Done today">
              <span className="text-3xl font-extrabold">
                <CountUp value={percent} suffix="%" />
              </span>
            </Ring>
            <div className="min-w-0">
              <p aria-live="polite" className="text-lg font-semibold">
                {!rows.length
                  ? "Every goal is complete"
                  : percent === 100
                    ? "All done. A faithful day."
                    : `${doneCount} of ${rows.length} goals done`}
              </p>
              <p className="mt-2 flex items-center gap-2 text-white/75">
                <motion.span
                  animate={streak ? { scale: [1, 1.18, 1], rotate: [0, -6, 5, 0] } : {}}
                  transition={{ duration: 1.8, repeat: Infinity }}
                >
                  <Flame aria-hidden className={cn("h-6 w-6", streak ? "fill-gold text-gold" : "text-white/50")} />
                </motion.span>
                {streak ? `${streak} ${streak === 1 ? "day" : "days"} in a row` : "Finish a goal to start a streak"}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card p-4 text-card-foreground sm:p-6 lg:m-2 lg:rounded-[1.6rem]">
          <div className="mb-4 flex items-center justify-between gap-4 px-2">
            <h2 className="text-2xl">Today</h2>
            <Link to="/app/tracker" className="flex min-h-11 items-center font-semibold text-primary hover:underline">
              Notes and past days
            </Link>
          </div>
          {rows.length ? (
            <ul className="max-h-[25rem] space-y-2 overflow-y-auto">
              {rows.map((row) => (
                <TrackRow key={row.goal.id} {...row} day={day} />
              ))}
            </ul>
          ) : (
            <p className="px-2 pb-4 text-muted-foreground">
              Nothing is left to track. Add a goal to one of your visions to keep going.
            </p>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-3xl">Your visions</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visions.data.map((vision, i) => {
            const type = VISION_TYPES[vision.type];
            const progress = visionProgress(vision.goals);
            const complete = vision.goals.filter((goal) => goal.completed).length;
            return (
              <Reveal key={vision.id} delay={Math.min(i, 5) * 0.07}>
                <Tilt className="h-full">
                  <Link
                    to={`/app/visions/${vision.id}`}
                    className="panel flex h-full min-h-60 flex-col overflow-hidden transition-colors hover:border-gold"
                  >
                    <span className={cn("flex items-center gap-2 px-6 py-3.5 font-semibold text-on-vision", type.bg)}>
                      <type.icon aria-hidden className="h-5 w-5" />
                      {type.label}
                    </span>
                    <span className="flex flex-1 flex-col p-6">
                      <span className="font-display text-2xl font-bold leading-tight [overflow-wrap:anywhere]">
                        {vision.title}
                      </span>
                      {vision.description && (
                        <span className="mt-2 line-clamp-2 text-muted-foreground">{vision.description}</span>
                      )}
                      <span className="mt-auto block pt-6">
                        <span className="mb-2 flex justify-between text-[0.95rem]">
                          <span className="text-muted-foreground">
                            {complete} of {vision.goals.length} goals complete
                          </span>
                          <span className="font-bold">
                            <CountUp value={progress} suffix="%" />
                          </span>
                        </span>
                        <Meter value={progress} color={type.color} label={`${vision.title} progress`} />
                      </span>
                    </span>
                  </Link>
                </Tilt>
              </Reveal>
            );
          })}
          <Link
            to="/app/onboarding"
            className="group grid min-h-60 place-items-center rounded-3xl border-2 border-dashed border-input p-6 text-center font-semibold text-muted-foreground transition-colors hover:border-gold hover:text-foreground"
          >
            <span>
              <Plus
                aria-hidden
                className="mx-auto mb-3 h-9 w-9 transition-transform duration-500 group-hover:rotate-180 group-hover:scale-125"
              />
              Add a vision
            </span>
          </Link>
        </div>
      </section>

      <Reveal>
        <section className="panel p-6 sm:p-8">
          <h2 className="mb-5 text-3xl">Your faithfulness so far</h2>
          <Heatmap entries={entries.data} />
        </section>
      </Reveal>
    </div>
  );
};

export default Dashboard;
