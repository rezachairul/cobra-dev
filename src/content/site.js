export const site = {
  url: "https://cobradev.vercel.app",
  name: "Reza Chairul",
  email: "rezachairul6@gmail.com",
  github: "https://github.com/rezachairul",
  linkedin: "https://www.linkedin.com/in/reza-chairul6/",
  instagram: "https://www.instagram.com/rezachairul6/",
  // Path di public/, misalnya "/cv/CV_RezaChairul_ID.pdf". null = belum ada.
  // Satu file saja: tombol tampil di kedua bahasa dengan keterangan bahasa file.
  // Keduanya null: tombol CV disembunyikan.
  cv: { en: null, id: null },
  // Gambar hero: dua file berkanvas sama, dibuat oleh scripts/hero_images.py.
  // face = pusat wajah (0..1 terhadap kanvas), titik awal reveal.
  hero: {
    base: { src: "/images/hero-base.webp", width: 2042, height: 1520 },
    reveal: { src: "/images/hero-reveal.webp" },
    face: { x: 0.5, y: 0.46 },
  },
};
