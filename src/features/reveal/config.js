// Semua kecepatan, ukuran, dan kekuatan efek hero ada di sini.
// Bandingkan varian lewat ?fx=1, ?fx=2, ?fx=3.
// Ukuran = bagian dari lebar potret. Kecepatan = makin besar makin cepat.
// Kekuatan (tint, peek, line) = 0..1.
export const DEFAULT_FX = 1;

export const FX = {
  // 1. lembut dan tipis
  1: {
    follow: 12, // kejaran blob ke kursor
    tailFollow: 22, // kejaran tiap ruas ekor; kecil = ekor panjang
    size: 0.085,
    faceSize: 0.16, // saat di atas wajah
    taper: 0.85, // seberapa mengecil ujung ekor
    softness: 14, // kelembutan tepi, px
    tint: 0.2, // pekatnya ungu
    line: 0.25, // garis tepi
    warp: 16, // goyangan tepi, px
    warpScale: 90,
    bands: 0, // jarak garis kontur, px; 0 = tanpa
    ambient: { size: 0.07, speed: 0.16, tint: 0.22, peek: 0.45, merge: 46 },
  },
  // 2. cair seperti tinta
  2: {
    follow: 10,
    tailFollow: 13,
    size: 0.09,
    faceSize: 0.17,
    taper: 0.7,
    softness: 1.2,
    tint: 0.85,
    line: 0,
    warp: 38,
    warpScale: 62,
    bands: 0,
    ambient: { size: 0.055, speed: 0.22, tint: 0.3, peek: 0.5, merge: 70 },
  },
  // 3. irisan garis kontur
  3: {
    follow: 11,
    tailFollow: 17,
    size: 0.09,
    faceSize: 0.17,
    taper: 0.75,
    softness: 1,
    tint: 0.08,
    line: 0.9,
    warp: 24,
    warpScale: 110,
    bands: 15,
    ambient: { size: 0.075, speed: 0.13, tint: 0.13, peek: 0.55, merge: 60 },
  },
};

// jalur blob ambient: elips di sekeliling kepala (bagian dari lebar potret)
export const ORBIT = { x: 0.5, y: 0.36, rx: 0.255, ry: 0.275 };
export const MERGE_IN = 3.2; // ambient menyatu ke kursor
export const MERGE_OUT = 1.1; // kembali ke ambient, lebih pelan
export const OVER_LINK = 14; // radius di atas tombol dan link, px
