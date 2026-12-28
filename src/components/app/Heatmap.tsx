import { useEffect, useMemo, useRef } from "react";
import { motion } from "motion/react";
import { fromDay, shiftDay, showDay, today, weekOf } from "@/lib/dates";
import type { Entry } from "@/lib/visions";

const WEEKS = 26;
const LEVELS = ["hsl(var(--muted))", "hsl(var(--gold) / 0.4)", "hsl(var(--gold) / 0.7)", "hsl(var(--gold))"];

/** Half a year of finished goals, one column a week. */
export const Heatmap = ({ entries }: { entries: Entry[] }) => {
  const scroller = useRef<HTMLDivElement>(null);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of entries) if (entry.status === "done") map.set(entry.date, (map.get(entry.date) ?? 0) + 1);
    return map;
  }, [entries]);

  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, []);

  const now = today();
  const first = shiftDay(weekOf(now), -(WEEKS - 1) * 7);
  const total = [...counts].reduce((sum, [day, count]) => (day >= first ? sum + count : sum), 0);

  return (
    <div>
      <div ref={scroller} className="overflow-x-auto pb-2" tabIndex={0} role="img" aria-label={`${total} goals done in the last ${WEEKS} weeks`}>
        <div className="grid min-w-[600px] gap-1" style={{ gridTemplateColumns: `repeat(${WEEKS}, minmax(0, 1fr))` }}>
          {Array.from({ length: WEEKS }, (_, week) => {
            const start = shiftDay(first, week * 7);
            const newMonth = week === 0 || fromDay(start).getMonth() !== fromDay(shiftDay(start, -7)).getMonth();
            return (
              <motion.div
                key={start}
                className="grid gap-1"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: week * 0.018, duration: 0.4 }}
              >
                <span className="h-5 whitespace-nowrap text-[0.8rem] text-muted-foreground">
                  {newMonth && showDay(start, "MMM")}
                </span>
                {Array.from({ length: 7 }, (_, weekday) => {
                  const day = shiftDay(start, weekday);
                  const count = counts.get(day) ?? 0;
                  return (
                    <span
                      key={day}
                      title={`${showDay(day)}: ${count} done`}
                      className="aspect-square rounded-[5px]"
                      style={{ background: LEVELS[Math.min(count, 3)], visibility: day > now ? "hidden" : undefined }}
                    />
                  );
                })}
              </motion.div>
            );
          })}
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {total === 1 ? "1 goal done" : `${total} goals done`} in the last {WEEKS} weeks. Brighter days had more.
      </p>
    </div>
  );
};
