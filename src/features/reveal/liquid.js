// Cadangan Canvas 2D untuk perangkat tanpa WebGL: gumpalan bertepi organik
// dengan jejak memudar dan irisan horizontal. Mengembalikan null jika canvas
// tidak tersedia.
import { createLayer } from "./layer";

const TRAIL_MS = 650;
const RADIUS = 0.26; // terhadap lebar kanvas, kira-kira sepertiga lebar potret
const SLICES = [-1.55, -1.18, -0.86, 0.9, 1.2, 1.5]; // posisi vertikal, satuan radius

export function createLiquid2D(canvas, base, revealUrl) {
  const ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const maskCtx = mask.getContext("2d");
  const layer = createLayer(base, revealUrl);
  if (!ctx || !maskCtx || !layer) return null;

  let trail = [];
  let width = 0;
  let height = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.round(canvas.clientWidth * dpr);
    height = Math.round(canvas.clientHeight * dpr);
    canvas.width = mask.width = width;
    canvas.height = mask.height = height;
    trail = [];
    layer.resize(width, height);
  };

  const blob = (x, y, radius, time) => {
    maskCtx.beginPath();
    for (let step = 0; step <= 40; step++) {
      const a = (step / 40) * Math.PI * 2;
      const wobble = 1 + 0.09 * Math.sin(3 * a + time / 420) + 0.06 * Math.sin(5 * a - time / 290);
      const px = x + Math.cos(a) * radius * wobble;
      const py = y + Math.sin(a) * radius * wobble;
      if (step) maskCtx.lineTo(px, py);
      else maskCtx.moveTo(px, py);
    }
    maskCtx.fill();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  return {
    ready: layer.ready,
    // x, y dalam 0..1; strength 0..1. Mengembalikan true selama masih ada yang terlihat.
    draw(x, y, strength, time) {
      if (!layer.ready()) return true;
      trail = trail.filter((p) => time - p.time < TRAIL_MS);
      if (strength > 0.01) trail.push({ x, y, strength, time });

      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      if (!trail.length) return false;

      maskCtx.clearRect(0, 0, width, height);
      const radius = RADIUS * width;
      // jejak: makin tua makin kecil dan tipis
      for (const p of trail) {
        const life = 1 - (time - p.time) / TRAIL_MS;
        maskCtx.globalAlpha = p === trail[trail.length - 1] ? 1 : life * life * 0.35;
        blob(p.x * width, p.y * height, radius * p.strength * (0.35 + 0.65 * life), time);
      }

      // irisan pipih di atas dan bawah gumpalan
      maskCtx.globalAlpha = 1;
      const head = trail[trail.length - 1];
      SLICES.forEach((offset, i) => {
        const r = radius * head.strength;
        const half = r * (0.55 + 0.45 * Math.sin(time / 260 + i * 2.1)) * (1.9 - Math.abs(offset));
        const shift = r * 0.45 * Math.sin(time / 430 + i * 1.7);
        maskCtx.fillRect(head.x * width - half + shift, head.y * height + offset * r, half * 2, Math.max(2, r * 0.05));
      });

      ctx.drawImage(mask, 0, 0);
      ctx.globalCompositeOperation = "source-in";
      ctx.drawImage(layer.canvas, 0, 0);
      return true;
    },
    destroy() {
      ctx.clearRect(0, 0, width, height);
      layer.destroy();
      resizeObserver.disconnect();
    },
  };
}
