// Masker cair di canvas 2D: gumpalan bertepi organik yang meninggalkan jejak
// memudar, ditambah irisan horizontal pipih di sekitar kursor. Keduanya
// menampilkan lapisan reveal. Mengembalikan null jika canvas tidak tersedia.

const TRAIL_MS = 650;
const RADIUS = 0.26; // terhadap lebar kanvas, kira-kira sepertiga lebar potret
const SLICES = [-1.55, -1.18, -0.86, 0.9, 1.2, 1.5]; // posisi vertikal, satuan radius

// base = <img> foto yang sudah dimuat halaman, supaya tidak diunduh dua kali
export function createLiquid(canvas, base, revealUrl) {
  const ctx = canvas.getContext("2d");
  const [mask, layer, lineLayer] = [0, 1, 2].map(() => document.createElement("canvas"));
  const maskCtx = mask.getContext("2d");
  const layerCtx = layer.getContext("2d");
  const lineCtx = lineLayer.getContext("2d");
  if (!ctx || !maskCtx || !layerCtx || !lineCtx) return null;

  const lines = new Image();
  const reveal = new Image();
  let trail = [];
  let width = 0;
  let height = 0;
  let ready = false;

  // Lapisan reveal digambar sekali, ulang hanya saat ukuran atau tema berubah.
  const paintLayer = () => {
    ready = Boolean(width && lines.naturalWidth && reveal.naturalWidth && base.naturalWidth);
    if (!ready) return;
    const style = getComputedStyle(document.documentElement);

    // siluet foto + siluet reveal, diisi warna surface
    layerCtx.globalCompositeOperation = "source-over";
    layerCtx.clearRect(0, 0, width, height);
    layerCtx.drawImage(base, 0, 0, width, height);
    layerCtx.drawImage(reveal, 0, 0, width, height);
    layerCtx.globalCompositeOperation = "source-in";
    layerCtx.fillStyle = style.getPropertyValue("--surface");
    layerCtx.fillRect(0, 0, width, height);

    // garis kontur berwarna aksen di dalam siluet
    const cover = Math.max(width / lines.naturalWidth, height / lines.naturalHeight);
    lineCtx.globalCompositeOperation = "source-over";
    lineCtx.clearRect(0, 0, width, height);
    lineCtx.drawImage(lines, 0, 0, lines.naturalWidth * cover, lines.naturalHeight * cover);
    lineCtx.globalCompositeOperation = "source-in";
    lineCtx.fillStyle = style.getPropertyValue("--accent");
    lineCtx.fillRect(0, 0, width, height);
    layerCtx.globalCompositeOperation = "source-atop";
    layerCtx.globalAlpha = 0.45;
    layerCtx.drawImage(lineLayer, 0, 0);
    layerCtx.globalAlpha = 1;

    layerCtx.globalCompositeOperation = "source-over";
    layerCtx.drawImage(reveal, 0, 0, width, height);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.round(canvas.clientWidth * dpr);
    height = Math.round(canvas.clientHeight * dpr);
    canvas.width = mask.width = layer.width = lineLayer.width = width;
    canvas.height = mask.height = layer.height = lineLayer.height = height;
    trail = [];
    paintLayer();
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

  const onLoad = () => paintLayer();
  lines.onload = reveal.onload = onLoad;
  lines.src = "/images/terrain.svg";
  reveal.src = revealUrl;
  base.addEventListener("load", onLoad);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const themeObserver = new MutationObserver(paintLayer);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  return {
    ready: () => ready,
    // x, y dalam 0..1; strength 0..1. Mengembalikan true selama masih ada yang terlihat.
    draw(x, y, strength, time) {
      if (!ready) return true;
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
      ctx.drawImage(layer, 0, 0);
      return true;
    },
    destroy() {
      ctx.clearRect(0, 0, width, height);
      lines.onload = reveal.onload = null;
      base.removeEventListener("load", onLoad);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    },
  };
}
