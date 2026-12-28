import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Tick } from "@/components/motion";
import { celebrateFrom } from "@/components/motion/confetti";
import { cn } from "@/lib/utils";

/** Three jars that fill when tapped. */
const Jars = () => {
  const [levels, setLevels] = useState([72, 44, 26]);
  return (
    <div className="flex items-end justify-center gap-4 sm:gap-7">
      {["Tithe", "Offering", "Gifts"].map((name, i) => (
        <button
          key={name}
          type="button"
          aria-label={`Add to ${name}, now ${levels[i]}% full`}
          onClick={() => setLevels((all) => all.map((level, j) => (j === i ? (level >= 100 ? 12 : Math.min(100, level + 14)) : level)))}
          className="w-1/3 max-w-32 text-center font-semibold"
        >
          <span aria-hidden className="mx-auto block h-3.5 w-4/5 rounded-t-lg bg-gold" />
          <span aria-hidden className="relative block h-44 overflow-hidden rounded-[1.75rem] border-4 border-white/85 bg-white/10 sm:h-60">
            <motion.span
              className="absolute inset-x-0 bottom-0 bg-gold"
              initial={{ height: 0 }}
              whileInView={{ height: `${levels[i]}%` }}
              animate={{ height: `${levels[i]}%` }}
              transition={{ type: "spring", stiffness: 90, damping: 9, delay: 0.05 * i }}
            >
              <motion.span
                className="absolute -top-2 left-0 h-4 w-[200%] rounded-[50%] bg-[#ffe08a]"
                animate={{ x: ["0%", "-50%", "0%"] }}
                transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.span>
            <span className="absolute bottom-4 left-2.5 top-4 w-2 rounded-full bg-white/50" />
          </span>
          <span className="mt-3 block">{name}</span>
        </button>
      ))}
    </div>
  );
};

/** A week of habits that can be ticked. */
const Week = () => {
  const [done, setDone] = useState(() => new Set(["0-0", "0-1", "0-2", "0-3", "1-0", "1-2", "1-3", "2-1", "2-2"]));
  const flip = (key: string, element: Element) => {
    if (!done.has(key)) celebrateFrom(element, 18);
    setDone((all) => {
      const next = new Set(all);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  };
  return (
    <div className="space-y-6">
      {["Morning prayer", "Read a chapter", "Call someone"].map((habit, row) => (
        <div key={habit}>
          <p className="mb-2 text-lg font-semibold">{habit}</p>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day, column) => {
              const key = `${row}-${column}`;
              const on = done.has(key);
              return (
                <motion.button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${habit}, ${day}`}
                  whileTap={{ scale: 0.75 }}
                  whileHover={{ y: -4 }}
                  onClick={(event) => flip(key, event.currentTarget)}
                  className={cn("grid aspect-square place-items-center rounded-full", on ? "bg-white text-[#b3173f]" : "bg-white/20")}
                >
                  {on ? <Tick className="h-1/2 w-1/2" /> : <span className="text-sm font-semibold">{day[0]}</span>}
                </motion.button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

/** A plant that grows with a slider. */
const Growth = () => {
  const [amount, setAmount] = useState(60);
  const leaves = [
    { at: 16, x: 160, y: 196, turn: -28, flip: 1 },
    { at: 30, x: 160, y: 168, turn: 28, flip: -1 },
    { at: 45, x: 160, y: 138, turn: -28, flip: 1 },
    { at: 60, x: 160, y: 110, turn: 28, flip: -1 },
    { at: 76, x: 160, y: 82, turn: -28, flip: 1 },
  ];
  const spring = { type: "spring", stiffness: 150, damping: 11 } as const;
  return (
    <div>
      <svg viewBox="0 0 320 290" aria-hidden className="mx-auto w-full max-w-sm">
        <motion.path d="M160 232V50" stroke="#b8f0c8" strokeWidth="9" strokeLinecap="round" initial={false} animate={{ pathLength: 0.12 + amount / 114 }} transition={spring} />
        {leaves.map((leaf) => (
          <g key={leaf.at} transform={`translate(${leaf.x} ${leaf.y}) scale(${leaf.flip} 1) rotate(${leaf.turn})`}>
            <motion.g style={{ originX: 0, originY: 0.5 }} initial={false} animate={{ scale: amount >= leaf.at ? 1 : 0 }} transition={spring}>
              <path d="M0 0C18-36 62-38 88-12 62 14 24 20 0 0z" fill="#7be0a0" />
              <path d="M0 0C24 20 62 14 88-12 56-8 28-4 0 0z" fill="#46bd7a" />
            </motion.g>
          </g>
        ))}
        <motion.g style={{ originX: 0.5, originY: 0.5 }} initial={false} animate={{ scale: amount >= 98 ? 1 : 0, rotate: amount >= 98 ? 0 : -90 }} transition={spring}>
          {[0, 60, 120, 180, 240, 300].map((turn) => (
            <ellipse key={turn} cx="160" cy="24" rx="12" ry="21" fill="#ffcf4d" transform={`rotate(${turn} 160 46)`} />
          ))}
          <circle cx="160" cy="46" r="12" fill="#c98209" />
        </motion.g>
        <path d="M104 226h112l-14 56a8 8 0 0 1-8 6h-68a8 8 0 0 1-8-6z" fill="#f7b718" />
        <path d="M160 226h56l-14 56a8 8 0 0 1-8 6h-34z" fill="#d99409" />
        <path d="M96 214h128v18H96z" fill="#ffcf4d" />
      </svg>
      <label className="mx-auto mt-5 block max-w-sm font-semibold">
        <span className="flex justify-between">
          <span>Emergency fund</span>
          <span className="tabular-nums">{amount}%</span>
        </span>
        <input type="range" min={0} max={100} value={amount} onChange={(event) => setAmount(Number(event.target.value))} className="mt-2 h-11 w-full cursor-grab accent-[#ffcf4d] active:cursor-grabbing" />
      </label>
    </div>
  );
};

const PANELS: { name: string; text: string; tryIt: string; ground: string; toy: ReactNode }[] = [
  {
    name: "Giving",
    text: "Set what you want to give in tithes, offerings and gifts, then add to each one as you go. You always know where you stand.",
    tryIt: "Tap a jar to fill it.",
    ground: "bg-[#6420a8]",
    toy: <Jars />,
  },
  {
    name: "Personal",
    text: "Build habits that shape your character. Tick off each day, leave a note about what God is teaching you, and watch your streak grow.",
    tryIt: "Tap a day to tick it.",
    ground: "bg-[#b3173f]",
    toy: <Week />,
  },
  {
    name: "Financial",
    text: "Give every goal an amount and a date. Pay down a debt or build a fund, one honest step at a time.",
    tryIt: "Drag the slider to grow it.",
    ground: "bg-[#0c5a41]",
    toy: <Growth />,
  },
];

const WIDE = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const useWide = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE).matches,
  );

const Panel = ({ panel, index, progress }: { panel: (typeof PANELS)[number]; index: number; progress: MotionValue<number> }) => {
  // Panels only pile up on wide screens, so only there do the covered ones shrink and tip back.
  const flat = !useWide() || index === PANELS.length - 1;
  const covering = [Math.min(index / (PANELS.length - 1), 0.99), 1];
  const scale = useTransform(progress, covering, [1, flat ? 1 : 0.9 + index * 0.03]);
  const rotate = useTransform(progress, covering, [0, flat ? 0 : index % 2 ? 2 : -2]);
  return (
    <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:min-h-[640px] lg:items-center" style={{ paddingTop: index * 14 }}>
      <motion.article
        style={{ scale, rotate }}
        className={cn("mb-5 grid w-full items-center gap-10 rounded-[2.5rem] p-7 text-white sm:p-12 lg:mb-0 lg:h-[78vh] lg:min-h-[560px] lg:grid-cols-2 lg:p-16", panel.ground)}
      >
        <div>
          <h3 className="text-5xl sm:text-6xl lg:text-7xl">{panel.name}</h3>
          <p className="mt-6 max-w-md text-xl leading-relaxed text-white/90">{panel.text}</p>
          <p className="mt-6 font-semibold text-[#ffcf4d]">{panel.tryIt}</p>
        </div>
        {panel.toy}
      </motion.article>
    </div>
  );
};

/** Full-height panels that pile up on each other as the page scrolls. */
export const VisionStack = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className="page max-w-7xl">
      {PANELS.map((panel, index) => (
        <Panel key={panel.name} panel={panel} index={index} progress={scrollYProgress} />
      ))}
    </div>
  );
};
