const COLORS = ["#ffcf4d", "#ffe9a8", "#c08bff", "#ff6f91", "#3fd6a0"];

/** One burst of confetti from a point on the screen. Cleans up after itself. */
export const celebrate = (x = innerWidth / 2, y = innerHeight / 2, count = 70) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:100";
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  document.body.append(canvas);
  const ctx = canvas.getContext("2d")!;
  const bits = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const speed = 6 + Math.random() * 11;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      w: 5 + Math.random() * 6,
      h: 8 + Math.random() * 7,
      turn: Math.random() * 6,
      spin: (Math.random() - 0.5) * 0.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  });
  const start = performance.now();
  let last = start;
  const tick = (now: number) => {
    const step = Math.min((now - last) / 16.7, 3);
    const age = (now - start) / 1700;
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (age >= 1) return canvas.remove();
    ctx.globalAlpha = Math.min(1, (1 - age) * 2.5);
    for (const bit of bits) {
      bit.vy += 0.38 * step;
      bit.vx *= 0.985;
      bit.x += bit.vx * step;
      bit.y += bit.vy * step;
      bit.turn += bit.spin * step;
      ctx.save();
      ctx.translate(bit.x, bit.y);
      ctx.rotate(bit.turn);
      ctx.scale(1, Math.cos(bit.turn * 2));
      ctx.fillStyle = bit.color;
      ctx.fillRect(-bit.w / 2, -bit.h / 2, bit.w, bit.h);
      ctx.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

export const celebrateFrom = (element: Element, count?: number) => {
  const box = element.getBoundingClientRect();
  celebrate(box.left + box.width / 2, box.top + box.height / 2, count);
};
