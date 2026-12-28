// Versi cair: beberapa gumpalan yang saling mengejar, tepinya bergelombang,
// dipakai sebagai masker untuk lapisan peta. Mengembalikan null jika canvas
// tidak tersedia, sehingga CSS mask tetap dipakai.

const BLOBS = 7;

// silhouette = <img> foto yang sudah dimuat halaman, supaya tidak diunduh dua kali
export function createLiquid(canvas, imageUrl, silhouette) {
  const ctx = canvas.getContext("2d");
  const layer = document.createElement("canvas");
  const layerCtx = layer.getContext("2d");
  if (!ctx || !layerCtx) return null;

  const lines = new Image();
  let trail = null;
  let width = 0;
  let height = 0;
  let destroyed = false;

  // Lapisan peta digambar sekali, ulang hanya saat ukuran atau tema berubah.
  const paintLayer = () => {
    if (!width || !lines.naturalWidth || !silhouette.naturalWidth) return;
    const style = getComputedStyle(document.documentElement);
    layerCtx.globalCompositeOperation = "source-over";
    layerCtx.clearRect(0, 0, width, height);
    layerCtx.drawImage(lines, 0, 0, width, height);
    layerCtx.globalCompositeOperation = "source-in";
    layerCtx.fillStyle = style.getPropertyValue("--accent");
    layerCtx.fillRect(0, 0, width, height);
    layerCtx.globalCompositeOperation = "destination-over";
    layerCtx.fillStyle = style.getPropertyValue("--surface");
    layerCtx.fillRect(0, 0, width, height);
    // hanya di dalam siluet (object-contain, menempel di bawah)
    const scale = Math.min(width / silhouette.naturalWidth, height / silhouette.naturalHeight);
    const w = silhouette.naturalWidth * scale;
    const h = silhouette.naturalHeight * scale;
    layerCtx.globalCompositeOperation = "destination-in";
    layerCtx.drawImage(silhouette, (width - w) / 2, height - h, w, h);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.round(canvas.clientWidth * dpr);
    height = Math.round(canvas.clientHeight * dpr);
    canvas.width = layer.width = width;
    canvas.height = layer.height = height;
    paintLayer();
  };

  lines.onload = () => !destroyed && paintLayer();
  lines.src = imageUrl;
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
