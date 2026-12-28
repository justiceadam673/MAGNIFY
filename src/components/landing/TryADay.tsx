import { useState } from "react";
import { motion } from "motion/react";
import { CountUp, Ring, Tick } from "@/components/motion";
import { celebrate, celebrateFrom } from "@/components/motion/confetti";
import { cn } from "@/lib/utils";

const GOALS = [
  { title: "Pray before breakfast", vision: "Personal", tone: "bg-personal" },
  { title: "Set aside my tithe", vision: "Giving", tone: "bg-giving" },
  { title: "Read one Psalm", vision: "Personal", tone: "bg-personal" },
  { title: "Put 20 in savings", vision: "Financial", tone: "bg-financial" },
];

/** A working sample of the daily tracker. Nothing here is saved. */
export const TryADay = () => {
  const [done, setDone] = useState<number[]>([0]);
  const percent = Math.round((done.length / GOALS.length) * 100);
  const toggle = (index: number, element: Element) => {
    const adding = !done.includes(index);
    setDone(adding ? [...done, index] : done.filter((item) => item !== index));
    if (!adding) return;
    if (done.length === GOALS.length - 1) celebrate(window.innerWidth / 2, window.innerHeight * 0.6, 170);
    else celebrateFrom(element, 26);
  };
  return (
    <div className="grid items-center gap-8 rounded-[2.5rem] bg-card p-5 text-card-foreground sm:p-10 lg:grid-cols-[auto_1fr] lg:gap-14">
      <div className="flex flex-col items-center gap-4">
        <Ring value={percent} size={220} stroke={24} label="Sample day">
          <span className="text-5xl font-extrabold">
            <CountUp value={percent} suffix="%" />
          </span>
        </Ring>
        <p aria-live="polite" className="text-lg font-semibold">
          {percent === 100 ? "Well done. A faithful day." : `${GOALS.length - done.length} to go`}
        </p>
      </div>
      <ul className="space-y-3">
        {GOALS.map((goal, i) => {
          const on = done.includes(i);
          return (
            <li key={goal.title}>
              <motion.button
                type="button"
                aria-pressed={on}
                whileHover={{ x: 6 }}
                whileTap={{ scale: 0.98 }}
                onClick={(event) => toggle(i, event.currentTarget.firstElementChild!)}
                className={cn("flex min-h-[4.5rem] w-full items-center gap-4 rounded-2xl p-4 text-left transition-colors", on ? "bg-gold/20" : "bg-muted")}
              >
                <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full border-2", on ? `border-transparent text-on-vision ${goal.tone}` : "border-input")}>
                  {on && <Tick />}
                </span>
                <span className="flex-1 text-lg font-semibold">{goal.title}</span>
                <span className="hidden text-muted-foreground sm:block">{goal.vision}</span>
              </motion.button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
