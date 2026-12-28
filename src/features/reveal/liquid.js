// Masker cair: beberapa gumpalan yang saling mengejar, tepinya bergelombang,
// menyingkap lapisan kedua. Mengembalikan null jika canvas tidak tersedia.

const BLOBS = 7;

// silhouette = <img> gambar dasar yang sudah dimuat halaman, supaya tidak diunduh dua kali
export function createLiquid(canvas, silhouette, base, reveal) {
  const ctx = canvas.getContext("2d");
  const [layer, lineLayer, figure] = [0, 1, 2].map(() => document.createElement("canvas"));
  const layerCtx = layer.getContext("2d");
  const lineCtx = lineLayer.getContext("2d");
  const figureCtx = figure.getContext("2d");
  if (!ctx || !layerCtx || !lineCtx || !figureCtx) return null;

  const lines = new Image();
  const second = new Image();
  let trail = null;
  let width = 0;
  let height = 0;
  let destroyed = false;

  // letak gambar kedua (satuan piksel gambar dasar): kepalanya menimpa kepala dasar
  const k = ((base.head.chin - base.head.top) / (reveal.head.chin - reveal.head.top)) * reveal.scale;
  const place = {
    x: base.head.x - reveal.head.x * k,
    y: (base.head.top + base.head.chin) / 2 - ((reveal.head.top + reveal.head.chin) / 2) * k + reveal.shiftY,
    w: reveal.width * k,
    h: reveal.height * k,
  };

  // pudarkan tepi bawah dan samping supaya potongan gambar tidak terlihat kotak
  const fade = (x0, y0, x1, y1, stops) => {
    const gradient = figureCtx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([at, alpha]) => gradient.addColorStop(at, `rgba(0,0,0,${alpha})`));
    figureCtx.fillStyle = gradient;
    figureCtx.fillRect(0, 0, figure.width, figure.height);
  };

  // Lapisan kedua digambar sekali, ulang hanya saat ukuran atau tema berubah.
  const paintLayer = () => {
    if (!width || !lines.naturalWidth || !second.naturalWidth || !silhouette.naturalWidth) return;
    const style = getComputedStyle(document.documentElement);
    const unit = width / base.width;
    const box = [place.x * unit, place.y * unit, place.w * unit, place.h * unit];

    figure.width = Math.max(1, Math.round(box[2]));
    figure.height = Math.max(1, Math.round(box[3]));
    figureCtx.drawImage(second, 0, 0, figure.width, figure.height);
    figureCtx.globalCompositeOperation = "destination-in";
    fade(0, 0, 0, figure.height, [[0.74, 1], [1, 0]]);
    fade(0, 0, figure.width, 0, [[0, 0], [0.12, 1], [0.88, 1], [1, 0]]);

    // dasar: siluet foto ditambah siluet gambar kedua, diisi warna surface
    layerCtx.globalCompositeOperation = "source-over";
    layerCtx.clearRect(0, 0, width, height);
    layerCtx.drawImage(silhouette, 0, 0, width, height);
    layerCtx.drawImage(figure, box[0], box[1]);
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
    layerCtx.globalAlpha = 0.5;
    layerCtx.drawImage(lineLayer, 0, 0);
    layerCtx.globalAlpha = 1;

    layerCtx.globalCompositeOperation = "source-over";
    layerCtx.drawImage(figure, box[0], box[1]);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.round(canvas.clientWidth * dpr);
    height = Math.round(canvas.clientHeight * dpr);
    canvas.width = layer.width = lineLayer.width = width;
    canvas.height = layer.height = lineLayer.height = height;
    paintLayer();
  };

  lines.onload = second.onload = () => !destroyed && paintLayer();
  lines.src = "/images/terrain.svg";
  second.src = reveal.src;
  const onPhotoLoad = () => !destroyed && paintLayer();
  silhouette.addEventListener("load", onPhotoLoad);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const themeObserver = new MutationObserver(paintLayer);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  return {
    // x, y, r dalam rentang 0..1 (r relatif terhadap lebar)
    draw(x, y, r, time) {
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      if (r <= 0 || !width) {
        trail = null;
        return;
      }
      trail ??= Array.from({ length: BLOBS }, () => ({ x, y }));
      ctx.beginPath();
      trail.forEach((blob, i) => {
        const lead = i ? trail[i - 1] : { x, y };
        const ease = i ? 0.3 : 1;
        blob.x += (lead.x - blob.x) * ease;
        blob.y += (lead.y - blob.y) * ease;
        const radius = r * width * (1 - i / (BLOBS + 2));
        for (let step = 0; step <= 36; step++) {
          const a = (step / 36) * Math.PI * 2;
          const wobble = 1 + 0.11 * Math.sin(3 * a + time / 420 + i) + 0.07 * Math.sin(5 * a - time / 310 + i * 2);
          const px = blob.x * width + Math.cos(a) * radius * wobble;
          const py = blob.y * height + Math.sin(a) * radius * wobble;
          if (step) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.closePath();
      });
      ctx.fill("nonzero");
      ctx.globalCompositeOperation = "source-in";
      ctx.drawImage(layer, 0, 0);
    },
    destroy() {
      destroyed = true;
      silhouette.removeEventListener("load", onPhotoLoad);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    },
  };
}
