"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { createLiquid } from "./liquid";

const { reveal, face } = site.hero;
const SWEEP_MS = 1800;
const SWEEP_EVERY_MS = 6000; // layar sentuh

// Kursor/sentuhan menyingkap lapisan kedua di atas foto. Sekali saat dibuka ada
// sapuan otomatis; di layar tanpa hover sapuan diulang berkala.
function setup(root, canvas) {
  const noHover = window.matchMedia("(hover: none)");
  const liquid = createLiquid(canvas, root.querySelector("img"), reveal.src);
  if (!liquid) return null;

  const target = { x: face.x, y: face.y, on: false };
  const pos = { x: face.x, y: face.y, strength: 0 };
  let frame = 0;
  let visible = false;
  let sweep = null; // waktu mulai sapuan
  let swept = false;
  let timer = 0;

  const tick = (time) => {
    frame = 0;
    if (!swept && liquid.ready()) {
      swept = true;
      sweep = time;
      pos.x = face.x - 0.3;
      pos.y = face.y;
    }
    let { x, y, on } = target;
    if (sweep !== null) {
      const t = (time - sweep) / SWEEP_MS;
      if (t >= 1) sweep = null;
      else {
        x = face.x - 0.3 + 0.6 * t;
        y = face.y + 0.05 * Math.sin(t * Math.PI * 2);
        on = true;
      }
    }
    pos.x += (x - pos.x) * 0.14;
    pos.y += (y - pos.y) * 0.14;
    pos.strength += ((on ? 1 : 0) - pos.strength) * 0.12;
    const showing = liquid.draw(pos.x, pos.y, pos.strength, time);
    if (visible && (!swept || on || showing)) frame = requestAnimationFrame(tick);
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
    sweep = null;
    start();
  };
  // pointercancel terjadi saat sentuhan berubah menjadi scroll
  const onLeave = () => {
    target.on = false;
    start();
  };
  const onUp = (e) => e.pointerType !== "mouse" && onLeave();

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  observer.observe(root);

  const events = { pointermove: onMove, pointerdown: onMove, pointerup: onUp, pointerleave: onLeave, pointercancel: onLeave };
  Object.entries(events).forEach(([name, handler]) => root.addEventListener(name, handler));

  timer = window.setInterval(() => {
    if (!noHover.matches || target.on) return;
    sweep = performance.now();
    start();
  }, SWEEP_EVERY_MS);

  return () => {
    stop();
    window.clearInterval(timer);
    liquid.destroy();
    observer.disconnect();
    Object.entries(events).forEach(([name, handler]) => root.removeEventListener(name, handler));
  };
}

export default function Reveal({ children, labels }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  // cadangan (reduced motion atau canvas gagal): crossfade lewat tombol
  const [fallback, setFallback] = useState(false);
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let destroy = null;
    let timer = 0;
    let idle = 0;

    const apply = () => {
      destroy?.();
      destroy = reduced.matches ? null : setup(rootRef.current, canvasRef.current);
      setFallback(!destroy);
      if (destroy) setSwapped(false);
    };
    const schedule = () => {
      // tunggu halaman selesai memuat supaya sapuan pertama tidak menghambat
      timer = window.setTimeout(() => {
        if (window.requestIdleCallback) idle = window.requestIdleCallback(apply, { timeout: 1500 });
        else apply();
      }, 2500);
    };

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    reduced.addEventListener("change", apply);

    return () => {
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback?.(idle);
      window.removeEventListener("load", schedule);
      reduced.removeEventListener("change", apply);
      destroy?.();
    };
  }, []);

  return (
    <>
      {/* touch-pan-y: geser vertikal tetap menggulir halaman */}
      <div ref={rootRef} data-reveal className="relative size-full touch-pan-y">
        <div className={`crossfade relative size-full ${swapped ? "opacity-0" : ""}`}>{children}</div>
        {fallback && (
          <Image src={reveal.src} alt={swapped ? labels.alt : ""} aria-hidden={!swapped} fill unoptimized className={`crossfade object-contain ${swapped ? "" : "opacity-0"}`} />
        )}
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      </div>
      {fallback && (
        <button
          type="button"
          aria-pressed={swapped}
          onClick={() => setSwapped(!swapped)}
          className="absolute bottom-6 left-1/2 z-30 min-h-11 -translate-x-1/2 whitespace-nowrap rounded-full border border-border bg-surface/90 px-4 font-label text-xs uppercase tracking-widest text-accent backdrop-blur-md lg:bottom-8"
        >
          {swapped ? labels.hide : labels.show}
        </button>
      )}
    </>
  );
}
