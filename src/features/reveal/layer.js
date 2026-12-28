// Isi lapisan yang tersingkap (surface + garis kontur + gambar reveal),
// dipakai bersama oleh versi WebGL dan Canvas 2D. Digambar sekali, ulang hanya
// saat ukuran atau tema berubah.
// base = <img> foto yang sudah dimuat halaman, supaya tidak diunduh dua kali
export function createLayer(base, revealUrl, onPaint) {
  const canvas = document.createElement("canvas");
  const lineCanvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const lineCtx = lineCanvas.getContext("2d");
  if (!ctx || !lineCtx) return null;

  const lines = new Image();
  const reveal = new Image();
  let ready = false;

  const paint = () => {
    const { width, height } = canvas;
    if (!width || !lines.naturalWidth || !reveal.naturalWidth || !base.naturalWidth) return;
    const style = getComputedStyle(document.documentElement);

    // siluet foto + siluet reveal, diisi warna surface
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(base, 0, 0, width, height);
    ctx.drawImage(reveal, 0, 0, width, height);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = style.getPropertyValue("--surface");
    ctx.fillRect(0, 0, width, height);

    // garis kontur berwarna aksen di dalam siluet
    const cover = Math.max(width / lines.naturalWidth, height / lines.naturalHeight);
    lineCtx.globalCompositeOperation = "source-over";
    lineCtx.clearRect(0, 0, width, height);
    lineCtx.drawImage(lines, 0, 0, lines.naturalWidth * cover, lines.naturalHeight * cover);
    lineCtx.globalCompositeOperation = "source-in";
    lineCtx.fillStyle = style.getPropertyValue("--accent");
    lineCtx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = 0.45;
    ctx.drawImage(lineCanvas, 0, 0);
    ctx.globalAlpha = 1;

    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(reveal, 0, 0, width, height);
    ready = true;
    onPaint?.();
  };

  const onLoad = () => paint();
  lines.onload = reveal.onload = onLoad;
  lines.src = "/images/terrain.svg";
  reveal.src = revealUrl;
  base.addEventListener("load", onLoad);
  const themeObserver = new MutationObserver(paint);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  return {
    canvas,
    ready: () => ready,
    resize(width, height) {
      canvas.width = lineCanvas.width = width;
      canvas.height = lineCanvas.height = height;
      ready = false;
      paint();
    },
    destroy() {
      lines.onload = reveal.onload = null;
      base.removeEventListener("load", onLoad);
      themeObserver.disconnect();
    },
  };
}
