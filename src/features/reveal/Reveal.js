"use client";

import { useEffect, useRef } from "react";
import { createLiquid } from "./liquid";

const RADIUS = 0.3; // relatif terhadap lebar foto

// Kursor/sentuhan menyingkap lapisan peta di atas foto. Di layar tanpa hover,
// lapisan bergerak otomatis. Nonaktif jika prefers-reduced-motion.
export default function Reveal({ children, className = "" }) {
  const rootRef = useRef(null);
  const layerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const layer = layerRef.current;
    // canvas jika bisa; kalau tidak, CSS mask pada layer
    const liquid = createLiquid(canvasRef.current, "/images/portrait.svg");
    if (liquid) layer.hidden = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const noHover = window.matchMedia("(hover: none)");

    const target = { x: 0.5, y: 0.35, on: false };
    const pos = { x: 0.5, y: 0.35, r: 0 };
    let frame = 0;
    let visible = false;
    let lastInput = -Infinity;

    const draw = (time) => {
      if (liquid) return liquid.draw(pos.x, pos.y, pos.r, time);
      layer.style.setProperty("--x", `${pos.x * 100}%`);
      layer.style.setProperty("--y", `${pos.y * 100}%`);
      layer.style.setProperty("--r", `${pos.r * root.clientWidth}px`);
    };

    const tick = (time) => {
      frame = 0;
      const auto = noHover.matches && time - lastInput > 2500;
      if (auto) {
        target.x = 0.5 + 0.28 * Math.sin(time / 1700);
        target.y = 0.42 + 0.26 * Math.sin(time / 2300);
        target.on = true;
      }
      pos.x += (target.x - pos.x) * 0.16;
      pos.y += (target.y - pos.y) * 0.16;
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
      if (!frame && visible && !reduced.matches) frame = requestAnimationFrame(tick);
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
    const onMotionChange = () => {
      stop();
      pos.r = 0;
      target.on = false;
      draw(0);
      if (noHover.matches) start();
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
    reduced.addEventListener("change", onMotionChange);

    return () => {
      stop();
      liquid?.destroy();
      observer.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onMove);
      root.removeEventListener("pointerleave", onLeave);
      reduced.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    // touch-pan-y: geser vertikal tetap menggulir halaman
    <div ref={rootRef} data-reveal className={`touch-pan-y ${className}`}>
      {children}
      <div ref={layerRef} aria-hidden="true" className="reveal-layer pointer-events-none absolute inset-0 bg-surface motion-reduce:hidden">
        <div className="portrait-lines absolute inset-0 bg-accent" />
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full motion-reduce:hidden" />
    </div>
  );
}
