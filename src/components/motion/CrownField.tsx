import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  size: number;
  color: string;
  phase: number;
};

const GOLD = ["#ffe9a8", "#ffcf4d", "#f7b718", "#c98209"];
const GEMS = ["#c08bff", "#ff6f91", "#3fd6a0"];
const DUST = "#7d57ad";

/** The crown in a 0..1 box. */
const drawCrown = (ctx: CanvasRenderingContext2D, size: number) => {
  const p = (n: number) => n * size;
  ctx.beginPath();
  ctx.moveTo(p(0.05), p(0.24));
  ctx.quadraticCurveTo(p(0.17), p(0.5), p(0.31), p(0.6));
  ctx.quadraticCurveTo(p(0.44), p(0.42), p(0.5), p(0.08));
  ctx.quadraticCurveTo(p(0.56), p(0.42), p(0.69), p(0.6));
  ctx.quadraticCurveTo(p(0.83), p(0.5), p(0.95), p(0.24));
  ctx.lineTo(p(0.84), p(0.74));
  ctx.quadraticCurveTo(p(0.5), p(0.83), p(0.16), p(0.74));
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(p(0.155), p(0.78));
  ctx.quadraticCurveTo(p(0.5), p(0.87), p(0.845), p(0.78));
  ctx.lineTo(p(0.83), p(0.89));
  ctx.quadraticCurveTo(p(0.5), p(0.98), p(0.17), p(0.89));
  ctx.closePath();
  ctx.fill();
  for (const [x, y] of [[0.05, 0.2], [0.5, 0.045], [0.95, 0.2]]) {
    ctx.beginPath();
    ctx.arc(p(x), p(y), p(0.034), 0, Math.PI * 2);
    ctx.fill();
  }
};

const crownPoints = (count: number) => {
  const size = 240;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  drawCrown(ctx, size);
  const { data } = ctx.getImageData(0, 0, size, size);
  const filled: number[] = [];
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled.push((i - 3) / 4);
  return Array.from({ length: count }, () => {
    const pixel = filled[Math.floor(Math.random() * filled.length)];
    return { x: ((pixel % size) + Math.random()) / size, y: (Math.floor(pixel / size) + Math.random()) / size };
  });
};

const colorAt = (x: number, y: number) => {
  const gems = [
    [0.3, 0.855],
    [0.5, 0.88],
    [0.7, 0.855],
  ];
  const gem = gems.findIndex(([gx, gy]) => Math.hypot(x - gx, y - gy) < 0.036);
  if (gem >= 0) return GEMS[gem];
  // Light comes from the upper left; each point of the crown turns away from it on its right side.
  const facet = Math.abs(x - 0.5) < 0.19 ? (x - 0.31) / 0.38 : x < 0.5 ? x / 0.31 : (x - 0.69) / 0.26;
  const shade = facet * 2.6 + y * 0.7 + Math.random() * 0.9 - 0.4;
  return GOLD[Math.max(0, Math.min(3, Math.floor(shade)))];
};

/**
 * Gold dust that gathers into a crown under a magnifying lens. The lens follows
 * the pointer over the whole parent section and drifts on its own otherwise.
 */
export const CrownField = ({ className, centered = false }: { className?: string; centered?: boolean }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const stage = canvas.parentElement!;
    let width = 0;
    let height = 0;
    let crown = { x: 0, y: 0, size: 0 };
    let particles: Particle[] = [];
    let frame = 0;
    let visible = true;
    let pointer: { x: number; y: number } | null = null;
    const lens = { x: 0, y: 0, r: 90 };

    const layout = () => {
      const oldWidth = width;
      width = stage.clientWidth;
      height = stage.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const wide = width >= 1024 && !centered;
      const size = wide ? Math.min(width * 0.46, height * 0.84, 700) : Math.min(width * 0.84, height * (centered ? 0.7 : width >= 640 ? 0.54 : 0.44), centered || width >= 640 ? 600 : 460);
      crown = wide
        ? { size, x: width * 0.74 - size / 2, y: height * 0.52 - size / 2 }
        : { size, x: (width - size) / 2, y: centered ? (height - size) * 0.42 : 76 };
      lens.r = width >= 480 ? 104 : 62;
      // Phones resize the viewport as their toolbar hides; only a new width calls for new dust.
      if (width === oldWidth) return;
      const count = width >= 480 ? 3800 : 1500;
      const dust = wide ? 260 : 110;
      const scale = size / 560;
      particles = [
        ...crownPoints(count).map(({ x, y }) => ({
          x: Math.random() * width,
          y: Math.random() * height * 1.3,
          vx: 0,
          vy: 0,
          homeX: x,
          homeY: y,
          size: (1.3 + Math.random() * 2.5) * Math.max(scale, 0.62),
          color: colorAt(x, y),
          phase: Math.random() * 6.28,
        })),
        ...Array.from({ length: dust }, () => {
          const x = (Math.random() * width - crown.x) / size;
          const y = (Math.random() * height - crown.y) / size;
          return {
            x: x * size + crown.x,
            y: y * size + crown.y,
            vx: 0,
            vy: 0,
            homeX: x,
            homeY: y,
            size: 0.8 + Math.random() * 1.5,
            color: DUST,
            phase: Math.random() * 6.28,
          };
        }),
      ];
      lens.x = crown.x + size * 0.5;
      lens.y = crown.y + size * 0.4;
    };

    const draw = (time: number, settle = false) => {
      ctx.clearRect(0, 0, width, height);
      const t = time / 1000;
      const goal = pointer ?? {
        x: crown.x + crown.size * (0.5 + 0.4 * Math.sin(t * 0.45)),
        y: crown.y + crown.size * (0.5 + 0.3 * Math.sin(t * 0.7 + 1)),
      };
      lens.x += (goal.x - lens.x) * (pointer ? 0.16 : 0.03);
      lens.y += (goal.y - lens.y) * (pointer ? 0.16 : 0.03);

      ctx.fillStyle = "rgba(255, 214, 110, 0.07)";
      ctx.beginPath();
      ctx.arc(lens.x, lens.y, lens.r, 0, Math.PI * 2);
      ctx.fill();

      for (const p of particles) {
        const homeX = crown.x + p.homeX * crown.size + Math.sin(t * 0.9 + p.phase) * 1.6;
        const homeY = crown.y + p.homeY * crown.size + Math.cos(t * 0.8 + p.phase) * 1.6;
        if (settle) {
          p.x = homeX;
          p.y = homeY;
        } else {
          p.vx = (p.vx + (homeX - p.x) * 0.012) * 0.86;
          p.vy = (p.vy + (homeY - p.y) * 0.012) * 0.86;
          p.x += p.vx;
          p.y += p.vy;
        }
        let x = p.x;
        let y = p.y;
        let size = p.size;
        const dx = x - lens.x;
        const dy = y - lens.y;
        const distance = Math.hypot(dx, dy);
        if (distance < lens.r) {
          // A convex lens: what is near the middle spreads out and grows.
          const depth = 1 - distance / lens.r;
          const push = 1 + depth * 1.15;
          x = lens.x + dx * push;
          y = lens.y + dy * push;
          size *= 1 + depth * 2.1;
        }
        ctx.fillStyle = p.color;
        if (size > 2.6) {
          ctx.beginPath();
          ctx.arc(x, y, size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }

      ctx.lineWidth = lens.r * 0.055;
      ctx.strokeStyle = "#ffcf4d";
      ctx.beginPath();
      ctx.arc(lens.x, lens.y, lens.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineCap = "round";
      ctx.lineWidth = lens.r * 0.03;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
      ctx.beginPath();
      ctx.arc(lens.x, lens.y, lens.r * 0.86, Math.PI * 1.08, Math.PI * 1.38);
      ctx.stroke();
      ctx.lineWidth = lens.r * 0.17;
      ctx.strokeStyle = "#f7b718";
      ctx.beginPath();
      ctx.moveTo(lens.x + lens.r * 0.76, lens.y + lens.r * 0.76);
      ctx.lineTo(lens.x + lens.r * 1.34, lens.y + lens.r * 1.34);
      ctx.stroke();
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (still) draw(0, true);
      else if (visible) frame = requestAnimationFrame(loop);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const leave = () => (pointer = null);

    layout();
    run();
    const resize = new ResizeObserver(() => {
      layout();
      if (still) draw(0, true);
    });
    resize.observe(stage);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    seen.observe(stage);
    if (!still) {
      stage.addEventListener("pointermove", move);
      stage.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [still, centered]);

  return <canvas ref={ref} aria-hidden className={className} />;
};
