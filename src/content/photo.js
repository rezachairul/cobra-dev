// Foto hero (latar transparan). Ganti baris `photo` di bawah untuk memilih.
// head/face/radius/half memakai satuan lebar foto, untuk wireframe di kepala.
// lines = garis kontur untuk efek reveal (python3 scripts/contours.py).
const front = {
  src: "/images/reza-cutout.webp",
  lines: "/images/portrait.svg",
  width: 632,
  height: 927,
  head: { x: 0.49, y: 0.31 },
  face: { x: 0.49, y: 0.38 },
  radius: 0.34,
  half: 0.31,
};

const studio = {
  src: "/images/reza-studio.webp",
  lines: "/images/portrait-studio.svg",
  width: 722,
  height: 1275,
  head: { x: 0.42, y: 0.4 },
  face: { x: 0.36, y: 0.47 },
  radius: 0.42,
  half: 0.4,
};

export const photos = { front, studio };
export const photo = front;
