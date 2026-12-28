"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { createLiquid } from "./liquid";

const RADIUS = 0.27; // relatif terhadap lebar gambar
const { base, reveal } = site.hero;
const HEAD_X = base.head.x / base.width;
const HEAD_Y = (base.head.top + base.head.chin) / 2 / base.height;

// Kursor/sentuhan menyingkap lapisan kedua di atas foto. Di layar tanpa hover,
// lapisan bergerak otomatis. Dimuat setelah halaman diam; tidak dimuat sama
// sekali jika prefers-reduced-motion.
function setup(root, canvas) {
  const noHover = window.matchMedia("(hover: none)");
  const liquid = createLiquid(canvas, root.querySelector("img"), base, reveal);
  if (!liquid) return null;

  const target = { x: HEAD_X, y: HEAD_Y, on: false };
  const pos = { x: HEAD_X, y: HEAD_Y, r: 0 };
  let frame = 0;
  let visible = false;
  let lastInput = performance.now();

  const draw = (time) => liquid.draw(pos.x, pos.y, pos.r, time);

  const tick = (time) => {
    frame = 0;
    if (noHover.matches && time - lastInput > 2500) {
      target.x = HEAD_X + 0.2 * Math.sin(time / 1700);
      target.y = HEAD_Y + 0.12 + 0.14 * Math.sin(time / 2300);
      target.on = true;
    }
    pos.x += (target.x - pos.x) * 0.12;
    pos.y += (target.y - pos.y) * 0.12;
    pos.r += ((target.on ? RADIUS : 0) - pos.r) * 0.1;
    draw(time);
    // berhenti saat sudah tertutup dan tidak ada input
    if (visible && (noHover.matches || target.on || pos.r > 0.002)) frame = requestAnimationFrame(tick);
    else if (!target.on) {
      pos.r = 0;
      draw(time);
    }
  };

  const start = () => {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const onMove = (e) => {
    const rect = root.getBoundingClientRect();
    target.x = (e.clientX - rect.left) / rect.width;
    target.y = (e.clientY - rect.top) / rect.height;
    target.on = true;
    lastInput = performance.now();
    start();
  };
  const onLeave = () => {
    // di layar sentuh animasi otomatis mengambil alih lagi
    if (noHover.matches) return;
    target.on = false;
    start();
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) stop();
    else if (noHover.matches || target.on) start();
  });

  observer.observe(root);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerdown", onMove);
  root.addEventListener("pointerleave", onLeave);

  return () => {
    stop();
    pos.r = 0;
    draw(0);
    liquid.destroy();
    observer.disconnect();
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerdown", onMove);
    root.removeEventListener("pointerleave", onLeave);
  };
}

export default function Reveal({ children, className = "" }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let destroy = null;
    let timer = 0;

    const init = () => {
      if (!destroy && !reduced.matches) destroy = setup(rootRef.current, canvasRef.current);
    };
    const schedule = () => {
      timer = window.setTimeout(init, 1500);
    };
    const onMotionChange = () => {
      if (!reduced.matches) return init();
      destroy?.();
      destroy = null;
    };

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    reduced.addEventListener("change", onMotionChange);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", schedule);
      reduced.removeEventListener("change", onMotionChange);
      destroy?.();
    };
  }, []);

  return (
    // touch-pan-y: geser vertikal tetap menggulir halaman
    <div ref={rootRef} data-reveal className={`touch-pan-y ${className}`}>
      {children}
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full motion-reduce:hidden" />
    </div>
  );
}
