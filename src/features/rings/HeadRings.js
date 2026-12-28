"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { buildRings, VIEW } from "./geometry";

const PHOTO_RATIO = site.hero.base.height / site.hero.base.width;
const still = buildRings({ yaw: -0.25 });

const box = {
  left: `${VIEW.x * 100}%`,
  width: `${VIEW.w * 100}%`,
  top: `${(VIEW.y / PHOTO_RATIO) * 100}%`,
  height: `${(VIEW.h / PHOTO_RATIO) * 100}%`,
};

const path = (segments) =>
  segments
    .map(([x1, y1, x2, y2]) => `M${(x1 * 1000).toFixed()} ${(y1 * 1000).toFixed()}L${(x2 * 1000).toFixed()} ${(y2 * 1000).toFixed()}`)
    .join("");

function Layer({ name, canvasRef, live }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute text-accent" style={box}>
      {!live && (
        <svg viewBox={`${VIEW.x * 1000} ${VIEW.y * 1000} ${VIEW.w * 1000} ${VIEW.h * 1000}`} className="size-full" fill="none" stroke="currentColor">
          {[...still[name]].map(([key, segments]) => {
            const [alpha, width] = key.split("|");
            return <path key={key} d={path(segments)} strokeOpacity={alpha} strokeWidth={width} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
      )}
      <canvas ref={canvasRef} data-rings={name} className="absolute inset-0 size-full" />
    </div>
  );
}

// SVG statis dulu; animasi dimuat setelah halaman diam. Reduced motion: tetap statis.
export default function HeadRings({ children }) {
  const rootRef = useRef(null);
  const backRef = useRef(null);
  const frontRef = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let destroy = null;
    let cancelled = false;
    let idle = 0;
    let timer = 0;

    const stop = () => {
      destroy?.();
      destroy = null;
      for (const canvas of [backRef.current, frontRef.current]) canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
      setLive(false);
    };
    const load = async () => {
      if (reduced.matches || destroy) return;
      const { animate } = await import("./animate");
      if (cancelled || reduced.matches || destroy) return;
      destroy = animate({
        root: rootRef.current,
        area: rootRef.current.closest("section"),
        back: backRef.current,
        front: frontRef.current,
      });
      if (destroy) setLive(true);
    };
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (window.requestIdleCallback) idle = window.requestIdleCallback(load, { timeout: 2000 });
        else load();
      }, 2000);
    };
    const onMotionChange = () => (reduced.matches ? stop() : load());

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    reduced.addEventListener("change", onMotionChange);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback?.(idle);
      window.removeEventListener("load", schedule);
      reduced.removeEventListener("change", onMotionChange);
      destroy?.();
    };
  }, []);

  return (
    <div ref={rootRef} className="relative size-full">
      <Layer name="back" canvasRef={backRef} live={live} />
      {children}
      <Layer name="front" canvasRef={frontRef} live={live} />
    </div>
  );
}
