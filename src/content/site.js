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
  // Gambar hero (PNG/WebP berlatar transparan). head = posisi kepala dalam piksel
  // gambar itu sendiri: x = tengah, top = puncak, chin = dagu. Lapisan reveal
  // otomatis disejajarkan ke kepala lapisan dasar.
  hero: {
    base: {
      src: "/images/Azer_157_BSM_VI_1.webp",
      width: 2432,
      height: 3648,
      head: { x: 1138, top: 310, chin: 1295 },
    },
    reveal: {
      src: "/images/kamen_rider_ouja.webp",
      width: 554,
      height: 554,
      head: { x: 276, top: 43, chin: 405 },
      scale: 1.04, // perbesar/perkecil terhadap kepala dasar
      shiftY: -30, // geser turun (+) / naik (-), dalam piksel gambar dasar
    },
  },
};
