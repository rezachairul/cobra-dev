"use client";

import { useEffect, useRef } from "react";
import { photo } from "@/content/photo";
import { createLiquid } from "./liquid";

const RADIUS = 0.3; // relatif terhadap lebar foto

// Kursor/sentuhan menyingkap lapisan peta di atas foto. Di layar tanpa hover,
// lapisan bergerak otomatis. Dimuat setelah halaman diam; tidak dimuat sama
// sekali jika prefers-reduced-motion.
function setup(root, layer, canvas) {
  const noHover = window.matchMedia("(hover: none)");
  const mask = layer.firstElementChild;
  // canvas jika bisa; kalau tidak, CSS mask pada layer
  const liquid = createLiquid(canvas, photo.lines, root.querySelector("img"));
  if (!liquid) {
    layer.style.maskImage = `url(${photo.src})`;
    mask.firstElementChild.style.maskImage = `url(${photo.lines})`;
    layer.hidden = false;
  }

  const target = { x: 0.5, y: 0.35, on: false };
  const pos = { x: 0.5, y: 0.35, r: 0 };
  let frame = 0;
  let visible = false;
  let lastInput = performance.now();

  const draw = (time) => {
    if (liquid) return liquid.draw(pos.x, pos.y, pos.r, time);
    mask.style.setProperty("--x", `${pos.x * 100}%`);
    mask.style.setProperty("--y", `${pos.y * 100}%`);
    mask.style.setProperty("--r", `${pos.r * root.clientWidth}px`);
  };

  const tick = (time) => {
    frame = 0;
    if (noHover.matches && time - lastInput > 2500) {
      target.x = 0.5 + 0.28 * Math.sin(time / 1700);
      target.y = 0.5 + 0.26 * Math.sin(time / 2300);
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
    liquid?.destroy();
    observer.disconnect();
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerdown", onMove);
    root.removeEventListener("pointerleave", onLeave);
  };
}

export default function Reveal({ children, className = "" }) {
  const rootRef = useRef(null);
  const layerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let destroy = null;
    let timer = 0;

    const init = () => {
      if (!destroy && !reduced.matches) destroy = setup(rootRef.current, layerRef.current, canvasRef.current);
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
      {/* fallback CSS, hanya diaktifkan bila canvas tidak tersedia */}
      <div ref={layerRef} hidden aria-hidden="true" className="silhouette pointer-events-none absolute inset-0 motion-reduce:hidden">
        <div className="reveal-layer absolute inset-0 bg-surface">
          <div className="portrait-lines absolute inset-0 bg-accent" />
        </div>
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full motion-reduce:hidden" />
    </div>
  );
}
