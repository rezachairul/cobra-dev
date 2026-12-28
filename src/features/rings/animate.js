// Animasi canvas; diimpor belakangan oleh HeadRings.
import { buildRings, HEAD, VIEW } from "./geometry";

export function animate({ root, area, back, front }) {
  const contexts = { back: back.getContext("2d"), front: front.getContext("2d") };
  if (!contexts.back || !contexts.front) return null;

  const noHover = window.matchMedia("(hover: none)");
  const state = { yaw: 0, pitch: 0.3, spread: 1 };
  const target = { yaw: 0, pitch: 0.3, spread: 0, near: false };
  let frame = 0;
  let visible = false;
  let last = 0;
  let color = "";

  const readColor = () => {
    color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const canvas of [back, front]) {
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
    }
  };

  const draw = () => {
    const layers = buildRings(state);
    for (const name of ["back", "front"]) {
      const ctx = contexts[name];
      const { width, height } = ctx.canvas;
      const scale = width / VIEW.w;
      const px = width / (ctx.canvas.clientWidth || width);
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = color;
      for (const [key, segments] of layers[name]) {
        const [alpha, line] = key.split("|").map(Number);
        ctx.globalAlpha = alpha;
        ctx.lineWidth = line * px;
        ctx.beginPath();
        for (const [x1, y1, x2, y2] of segments) {
          ctx.moveTo((x1 - VIEW.x) * scale, (y1 - VIEW.y) * scale);
          ctx.lineTo((x2 - VIEW.x) * scale, (y2 - VIEW.y) * scale);
        }
        ctx.stroke();
      }
    }
  };

  const tick = (time) => {
    frame = requestAnimationFrame(tick);
    if (time - last < 32) return; // cukup ~30 fps
    last = time;
    const sway = Math.sin(time / 2600);
    if (noHover.matches) {
      target.yaw = sway * 0.55;
      target.spread = Math.max(0, Math.sin(time / 3400)) ** 3 * 0.3;
      target.pitch = 0.3;
    } else if (!target.near) {
      target.yaw = sway * 0.25;
    }
    state.yaw += (target.yaw - state.yaw) * 0.1;
    state.pitch += (target.pitch - state.pitch) * 0.1;
    state.spread += (target.spread - state.spread) * 0.08;
    draw();
  };

  const start = () => {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  // desktop: putaran dan susunan irisan mengikuti kursor di seluruh hero
  const onMove = (e) => {
    if (noHover.matches) return;
    const head = root.getBoundingClientRect();
    const size = area.getBoundingClientRect();
    const dx = (e.clientX - (head.left + head.width * HEAD.x)) / (size.width / 2);
    const dy = (e.clientY - (head.top + head.width * HEAD.y)) / (size.height / 2);
    target.near = true;
    target.yaw = Math.max(-1, Math.min(1, dx)) * 0.9;
    target.pitch = 0.3 - Math.max(-1, Math.min(1, dy)) * 0.3;
    target.spread = smooth((Math.hypot(dx, dy) - 0.3) / 0.9);
  };
  const onLeave = () => {
    target.near = false;
    target.pitch = 0.3;
    target.spread = 0;
  };
  const smooth = (v) => {
    const t = Math.min(1, Math.max(0, v));
    return t * t * (3 - 2 * t);
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    draw();
  });
  resizeObserver.observe(back);
  const themeObserver = new MutationObserver(() => {
    readColor();
    draw();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  viewObserver.observe(area);
  area.addEventListener("pointermove", onMove);
  area.addEventListener("pointerleave", onLeave);

  readColor();
  resize();

  return () => {
    stop();
    resizeObserver.disconnect();
    themeObserver.disconnect();
    viewObserver.disconnect();
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
  };
}
