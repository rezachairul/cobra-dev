// Irisan kontur 3D mengelilingi kepala. Satuan: lebar foto = 1.
// Dipakai bersama oleh SVG statis (server) dan canvas (animate.js).

import { site } from "@/content/site";

export const VIEW = { x: -0.3, y: -0.2, w: 1.6, h: 1.1 };

// posisi dan ukuran diturunkan dari kepala pada gambar dasar
const { width, head } = site.hero.base;
const SIZE = (head.chin - head.top) / width;
export const HEAD = { x: head.x / width, y: (head.top + head.chin) / 2 / width };
const FACE = { x: HEAD.x, y: HEAD.y + SIZE * 0.15 };
const SLICES = 13;
const STEPS = 72;
const HALF = SIZE * 0.58;
const RADIUS = SIZE * 0.58;
const CAMERA = 2.2;

const smooth = (v) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

// spread 0 = tersusun rapi, 1 = irisan tercerai
function point(i, a, yaw, pitch, spread) {
  const t = i / (SLICES - 1);
  const k = 2 * t - 1;
  const wobble = 1 + 0.08 * Math.sin(3 * a + i * 0.7) + 0.05 * Math.sin(5 * a - i * 1.3);
  const r = RADIUS * Math.sqrt(1 - 0.72 * k * k) * wobble;
  const x = r * Math.cos(a) + spread * 0.22 * Math.sin(i * 2.3);
  const z = r * Math.sin(a) + spread * 0.18 * Math.cos(i * 1.7);
  const y = k * HALF * (1 + spread * 0.55);
  const turn = yaw + spread * (i - SLICES / 2) * 0.16;

  const x1 = x * Math.cos(turn) + z * Math.sin(turn);
  const z1 = z * Math.cos(turn) - x * Math.sin(turn);
  const y2 = y * Math.cos(pitch) + z1 * Math.sin(pitch);
  const z2 = z1 * Math.cos(pitch) - y * Math.sin(pitch);
  const p = CAMERA / (CAMERA - z2);
  return { x: HEAD.x + x1 * p, y: HEAD.y + y2 * p, front: z2 > 0 };
}

// Segmen dikelompokkan per lapisan (depan/belakang foto), opasitas, dan tebal.
export function buildRings({ yaw = 0, pitch = 0.3, spread = 0 } = {}) {
  const layers = { back: new Map(), front: new Map() };

  const add = (p, q, strength, width) => {
    const front = p.front && q.front;
    let alpha = strength * (front ? 0.9 : 0.45);
    if (front) {
      // garis depan dipudarkan di sekitar wajah supaya wajah tetap jelas
      const d = Math.hypot((p.x + q.x) / 2 - FACE.x, (p.y + q.y) / 2 - FACE.y);
      alpha *= 0.08 + 0.92 * smooth((d - SIZE * 0.4) / (SIZE * 0.4));
    }
    const bucket = Math.round(alpha * 10) / 10;
    if (!bucket) return;
    const key = `${bucket}|${width}`;
    const map = layers[front ? "front" : "back"];
    if (!map.has(key)) map.set(key, []);
    map.get(key).push([p.x, p.y, q.x, q.y]);
  };

  for (let i = 0; i < SLICES; i++) {
    let prev = point(i, 0, yaw, pitch, spread);
    for (let s = 1; s <= STEPS; s++) {
      const next = point(i, (s / STEPS) * Math.PI * 2, yaw, pitch, spread);
      add(prev, next, 1 - spread * 0.4, i % 4 === 0 ? 1.6 : 0.9);
      prev = next;
    }
  }
  // garis bujur, hanya terlihat saat tersusun
  for (let m = 0; m < 10; m++) {
    const a = (m / 10) * Math.PI * 2;
    let prev = point(0, a, yaw, pitch, spread);
    for (let i = 1; i < SLICES; i++) {
      const next = point(i, a, yaw, pitch, spread);
      add(prev, next, 0.4 * (1 - spread), 0.7);
      prev = next;
    }
  }
  return layers;
}
