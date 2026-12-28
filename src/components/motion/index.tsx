import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Rises into place the first time it is scrolled to. */
export const Reveal = ({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 36 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    transition={{ duration: 0.7, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

/** Words climb out from behind their own baseline, one after another. */
export const RisingText = ({ text, delay = 0 }: { text: string; delay?: number }) => (
  <>
    {text.split(" ").map((word, i) => (
      <span key={i} className="-mb-[0.16em] inline-block overflow-hidden pb-[0.16em] align-bottom">
        <motion.span
          className="inline-block"
          initial={{ y: "115%", rotate: 7 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ duration: 0.9, delay: delay + i * 0.1, ease: EASE }}
        >
          {word}
          {"\u00a0"}
        </motion.span>
      </span>
    ))}
  </>
);

/** Leans toward the pointer, then springs back. */
export const Magnetic = ({ children, className }: { children: ReactNode; className?: string }) => {
  const still = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 14 });
  const y = useSpring(0, { stiffness: 220, damping: 14 });
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (still || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left - box.width / 2) * 0.28);
    y.set((event.clientY - box.top - box.height / 2) * 0.38);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <motion.div style={{ x, y }} onPointerMove={move} onPointerLeave={reset} className={cn("inline-block", className)}>
      {children}
    </motion.div>
  );
};

/** Tips toward the pointer in 3D, with a soft light that follows it. */
export const Tilt = ({ children, className }: { children: ReactNode; className?: string }) => {
  const still = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-8, 8]), { stiffness: 200, damping: 18 });
  const rotateX = useSpring(useTransform(py, [0, 1], [8, -8]), { stiffness: 200, damping: 18 });
  const left = useTransform(px, (v) => `${v * 100}%`);
  const top = useTransform(py, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(280px circle at ${left} ${top}, hsl(var(--gold) / 0.2), transparent)`;
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (still || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width);
    py.set((event.clientY - box.top) / box.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };
  return (
    <motion.div
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={move}
      onPointerLeave={reset}
      className={cn("group/tilt relative", className)}
    >
      {children}
      <motion.div
        aria-hidden
        style={{ background: light }}
        className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
      />
    </motion.div>
  );
};

/** Counts from the last value to the new one. */
export const CountUp = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const inView = useInView(ref, { once: true });
  const still = useReducedMotion();
  useEffect(() => {
    if (!inView) return;
    const controls = animate(shown.current, value, {
      duration: still ? 0 : 0.9,
      ease: EASE,
      onUpdate: (current) => {
        shown.current = current;
        if (ref.current) ref.current.textContent = `${Math.round(current)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [value, suffix, inView, still]);
  return (
    <span className="tabular-nums">
      <span ref={ref} aria-hidden>
        0{suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
};

/** A circular progress meter. Children sit in the middle. */
export const Ring = ({
  value,
  size = 120,
  stroke = 12,
  color = "hsl(var(--gold))",
  track = "hsl(var(--muted))",
  label,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  label: string;
  children?: ReactNode;
}) => {
  const r = (size - stroke) / 2;
  return (
    <div
      role="img"
      aria-label={`${label}: ${value}%`}
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: value / 100, opacity: value > 0 ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 60, damping: 15 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
};

/** A bar that springs to its new length. */
export const Meter = ({ value, color, label }: { value: number; color: string; label: string }) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuenow={value}
    aria-valuemin={0}
    aria-valuemax={100}
    className="h-2.5 overflow-hidden rounded-full bg-muted"
  >
    <motion.div
      className="h-full rounded-full"
      style={{ background: color }}
      initial={{ width: 0 }}
      animate={{ width: `${value}%` }}
      transition={{ type: "spring", stiffness: 70, damping: 16 }}
    />
  </div>
);

/** A tick that draws itself. */
export const Tick = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={cn("h-5 w-5", className)}>
    <motion.path
      d="M5 12.5l4.500 4.500L19 7.500"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.28 }}
    />
  </svg>
);
