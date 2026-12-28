"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { DEFAULT_FX, FX, MERGE_IN, MERGE_OUT, ORBIT, OVER_LINK } from "./config";
import { createLiquid, DROPS, LINKS } from "./liquidGL";

const { reveal, face } = site.hero;

// damping yang tidak tergantung frame rate
const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-dt * rate));
const smooth = (from, to, v) => {
  const t = Math.min(Math.max((v - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

// Tanpa pointer, tiga blob ambient mengalir di sekitar kepala. Saat pointer
// masuk mereka melebur ke blob kursor, saat keluar kembali pelan-pelan. Semua
// posisi dihitung dalam satu requestAnimationFrame.
function setup(stage, canvas, hint) {
  const section = stage.parentElement;
  const liquid = createLiquid(canvas, stage.querySelector("img"), reveal.src);
  if (!liquid) return null;
  const style = FX[new URLSearchParams(window.location.search).get("fx")] ?? FX[DEFAULT_FX];

  const pointer = { x: 0, y: 0, active: false, overLink: false };
  const chain = Array.from({ length: LINKS }, () => ({ x: 0, y: 0 }));
  let box = { x: 0, y: 0, width: 0, height: 0 };
  let radius = 0;
  let merge = 0; // 0 = ambient, 1 = semua di kursor
  let intro = 0; // muncul pelan saat pertama jalan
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
    hint.style.top = `${box.y + (face.y + 0.34) * box.height}px`;
  };

  const tick = (time) => {
    frame = 0;
    const dt = Math.min((time - (previous || time - 16)) / 1000, 0.05);
    previous = time;
    const seconds = time / 1000;

    const outer = section.getBoundingClientRect();
    const x = pointer.x - outer.left;
    const y = pointer.y - outer.top;
    intro = damp(intro, liquid.ready() ? 1 : 0, 1.5, dt);
    // masuk dari keadaan ambient: blob tumbuh langsung di posisi kursor
    if (pointer.active && merge < 0.02) chain.forEach((p) => Object.assign(p, { x, y }));
    merge = damp(merge, pointer.active ? 1 : 0, pointer.active ? MERGE_IN : MERGE_OUT, dt);

    let size = 0;
    if (pointer.active) {
      const distance = Math.hypot(x - box.x - face.x * box.width, y - box.y - face.y * box.height) / box.width;
      const nearFace = 1 - smooth(0.12, 0.28, distance);
      size = pointer.overLink ? OVER_LINK : box.width * (style.size + (style.faceSize - style.size) * nearFace);
    }
    radius = damp(radius, size, pointer.active ? 6 : 2.5, dt);

    chain.forEach((p, i) => {
      const to = i ? chain[i - 1] : pointer.active ? { x, y } : p;
      p.x = damp(p.x, to.x, i ? style.tailFollow : style.follow, dt);
      p.y = damp(p.y, to.y, i ? style.tailFollow : style.follow, dt);
    });
    const links = chain.map((p, i) => {
      const along = i / (LINKS - 1);
      return [p.x, p.y, radius * (1 - along * style.taper), 1 - along * 0.8];
    });

    const { ambient } = style;
    const drops = Array.from({ length: DROPS }, (_, i) => {
      const angle = (i * Math.PI * 2) / DROPS + seconds * ambient.speed * (1 + i * 0.3) * (i % 2 ? -1 : 1);
      const swell = 1 + 0.12 * Math.sin(seconds * 0.9 + i * 2.4);
      const orbitX = box.x + box.width * (ORBIT.x + Math.cos(angle) * ORBIT.rx * swell);
      const orbitY = box.y + box.width * (ORBIT.y + Math.sin(angle) * ORBIT.ry * swell);
      const pull = smooth(i * 0.12, i * 0.12 + 0.7, merge); // bergiliran menyatu
      const peek = ambient.peek * Math.max(0, Math.sin(seconds * 0.55 + i * 2.1)) ** 3;
      return [
        orbitX + (chain[0].x - orbitX) * pull,
        orbitY + (chain[0].y - orbitY) * pull,
        box.width * ambient.size * swell * intro * (1 - smooth(0.6, 1, merge)),
        peek,
      ];
    });

    liquid.draw(links, drops, style, time);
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

  const onMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    pointer.overLink = Boolean(e.target.closest("a, button"));
    used = true;
    hint.style.opacity = 0;
  };
  // pointercancel terjadi saat sentuhan berubah menjadi scroll
  const onLeave = () => {
    pointer.active = false;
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
    hint.style.opacity = 0;
    liquid.destroy();
    resizeObserver.disconnect();
    observer.disconnect();
    Object.entries(events).forEach(([name, handler]) => section.removeEventListener(name, handler));
  };
}

// Harus menjadi anak langsung <section> hero: kanvas dan petunjuk
// menutupi seluruh section, children menempati kotak potret.
export default function Reveal({ children, className, style, labels }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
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
      destroy = reduced.matches ? null : setup(stageRef.current, canvasRef.current, hintRef.current);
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
