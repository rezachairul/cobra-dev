"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { createLiquid } from "./liquidGL";

const { reveal, face } = site.hero;

// radius blob, sebagai bagian dari lebar potret
const IDLE = 0.075;
const BASE = 0.09;
const FACE = 0.2;
const OVER_LINK = 16; // piksel

// damping yang tidak tergantung frame rate
const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-dt * rate));
const smooth = (from, to, v) => {
  const t = Math.min(Math.max((v - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

// Titik menempel di kursor, blob mengejar dan menyingkap lapisan kedua. Tanpa
// pointer di hero, blob kecil bernapas di dekat wajah. Semua posisi ditulis
// langsung dari satu requestAnimationFrame.
function setup(stage, canvas, dot, hint) {
  const section = stage.parentElement;
  const liquid = createLiquid(canvas, stage.querySelector("img"), reveal.src);
  if (!liquid) return null;

  const pointer = { x: 0, y: 0, active: false, mouse: false, overLink: false };
  const blob = { x: 0, y: 0, radius: 0, vx: 0, vy: 0 };
  let box = { x: 0, y: 0, width: 0, height: 0 };
  let frame = 0;
  let visible = false;
  let previous = 0;
  let used = false;

  const layout = () => {
    const outer = section.getBoundingClientRect();
    const inner = stage.getBoundingClientRect();
    box = { x: inner.left - outer.left, y: inner.top - outer.top, width: inner.width, height: inner.height };
    liquid.resize(outer.width, outer.height, box);
    hint.style.left = `${box.x + face.x * box.width}px`;
    hint.style.top = `${box.y + (face.y + 0.25) * box.height}px`;
    Object.assign(blob, { x: box.x + (face.x + 0.07) * box.width, y: box.y + face.y * box.height });
  };

  const tick = (time) => {
    frame = 0;
    const dt = Math.min((time - (previous || time - 16)) / 1000, 0.05);
    previous = time;

    const outer = section.getBoundingClientRect();
    const x = pointer.x - outer.left;
    const y = pointer.y - outer.top;
    if (pointer.active && pointer.mouse) dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    // tujuan blob: kursor, atau bernapas di dekat wajah
    let targetX = box.x + (face.x + 0.07) * box.width;
    let targetY = box.y + face.y * box.height;
    let radius = box.width * IDLE * (1 + 0.22 * Math.sin(time / 450));
    let nearFace = 0;
    if (pointer.active) {
      targetX = x;
      targetY = y;
      const distance = Math.hypot(x - box.x - face.x * box.width, y - box.y - face.y * box.height) / box.width;
      nearFace = 1 - smooth(0.12, 0.28, distance);
      radius = pointer.overLink ? OVER_LINK : box.width * (BASE + (FACE - BASE) * nearFace);
    }

    const fromX = blob.x;
    const fromY = blob.y;
    blob.x = damp(blob.x, targetX, 9, dt);
    blob.y = damp(blob.y, targetY, 9, dt);
    blob.radius = damp(blob.radius, radius, 7, dt);
    blob.vx = damp(blob.vx, (blob.x - fromX) / dt, 12, dt);
    blob.vy = damp(blob.vy, (blob.y - fromY) / dt, 12, dt);
    const speed = Math.hypot(blob.vx, blob.vy);

    liquid.draw(
      {
        x: blob.x,
        y: blob.y,
        radius: blob.radius,
        stretch: Math.min(speed / 2200, 0.6),
        dirX: speed > 1 ? blob.vx / speed : 1,
        dirY: speed > 1 ? blob.vy / speed : 0,
        slices: smooth(BASE, FACE, blob.radius / box.width),
      },
      time,
    );
    if (!used && liquid.ready()) hint.style.opacity = 1;
    if (visible) frame = requestAnimationFrame(tick);
  };

  const start = () => {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
  };

  const showCursor = (on) => {
    section.toggleAttribute("data-cursor", on);
    dot.style.opacity = on ? 1 : 0;
  };

  const onMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    pointer.mouse = e.pointerType !== "touch";
    pointer.overLink = Boolean(e.target.closest("a, button"));
    showCursor(pointer.mouse);
    used = true;
    hint.style.opacity = 0;
  };
  // pointercancel terjadi saat sentuhan berubah menjadi scroll
  const onLeave = () => {
    pointer.active = false;
    showCursor(false);
  };
  const onUp = (e) => e.pointerType === "touch" && onLeave();

  const resizeObserver = new ResizeObserver(layout);
  resizeObserver.observe(section);
  resizeObserver.observe(stage);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  observer.observe(section);

  const events = { pointermove: onMove, pointerdown: onMove, pointerup: onUp, pointerleave: onLeave, pointercancel: onLeave };
  Object.entries(events).forEach(([name, handler]) => section.addEventListener(name, handler));

  return () => {
    stop();
    showCursor(false);
    hint.style.opacity = 0;
    liquid.destroy();
    resizeObserver.disconnect();
    observer.disconnect();
    Object.entries(events).forEach(([name, handler]) => section.removeEventListener(name, handler));
  };
}

// Harus menjadi anak langsung <section> hero: kanvas, titik, dan petunjuk
// menutupi seluruh section, children menempati kotak potret.
export default function Reveal({ children, className, style, labels }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const dotRef = useRef(null);
  const hintRef = useRef(null);
  // cadangan (reduced motion atau WebGL gagal): tombol penukar gambar
  const [fallback, setFallback] = useState(false);
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let destroy = null;
    let timer = 0;
    let idle = 0;

    const apply = () => {
      destroy?.();
      destroy = reduced.matches ? null : setup(stageRef.current, canvasRef.current, dotRef.current, hintRef.current);
      setFallback(!destroy);
      if (destroy) setSwapped(false);
    };
    const schedule = () => {
      // tunggu halaman selesai memuat supaya efek tidak menghambat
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
      <div ref={stageRef} data-reveal className={className} style={style}>
        <div className={`relative size-full transition-opacity duration-300 ${swapped ? "opacity-0" : ""}`}>{children}</div>
        {fallback && (
          <Image src={reveal.src} alt={swapped ? labels.alt : ""} aria-hidden={!swapped} fill unoptimized className={`object-contain transition-opacity duration-300 ${swapped ? "" : "opacity-0"}`} />
        )}
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 size-full" />
      <span ref={dotRef} aria-hidden="true" className="pointer-events-none absolute -left-1 -top-1 z-40 size-2 rounded-full bg-accent opacity-0 ring-2 ring-bg" />
      <p ref={hintRef} aria-hidden="true" className="pointer-events-none absolute z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-border bg-surface/90 px-4 py-2 font-label text-xs uppercase tracking-widest text-accent opacity-0">
        <span className="[@media(hover:none)]:hidden">{labels.hintMouse}</span>
        <span className="hidden [@media(hover:none)]:inline">{labels.hintTouch}</span>
      </p>
      {fallback && (
        <button
          type="button"
          aria-pressed={swapped}
          onClick={() => setSwapped(!swapped)}
          className="absolute bottom-24 left-1/2 z-30 min-h-11 -translate-x-1/2 whitespace-nowrap rounded-full border border-border bg-surface/90 px-4 font-label text-xs uppercase tracking-widest text-accent backdrop-blur-md lg:bottom-8"
        >
          {swapped ? labels.hide : labels.show}
        </button>
      )}
    </>
  );
}
