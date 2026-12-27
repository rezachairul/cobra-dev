// Teks judul dan ringkasan ada di src/messages (projects.items.<slug>).
// githubUrl/siteUrl kosong = tombol disembunyikan.
// TODO: pilih 3-4 proyek unggulan (featured) dan isi details per bahasa, contoh:
// details: { id: { problem: "", role: "", result: "" }, en: { problem: "", role: "", result: "" } }

export const projects = [
  { slug: "web-profile-cobradev", year: 2026, image: "P_2026_Cobra.png", featured: true,
    siteUrl: "https://cobradev.vercel.app", stack: ["Next.js", "Tailwind CSS", "Docker"] },
  { slug: "web-profile-ukmbsm", year: 2026, image: "P_2026_ukmbsm.png", featured: true,
    stack: ["Laravel", "Tailwind CSS", "Docker"] },
  { slug: "locatorgis", year: 2025, image: "P_2025_locatorgis.png", featured: true,
    stack: ["Laravel", "Tailwind CSS", "QGIS", "Leaflet"] },
  { slug: "pln-np-updk-bandar-lampung", year: 2025, image: "P_2025_PLN.jpg", featured: true,
    stack: ["Laravel", "Tailwind CSS"] },
  { slug: "web-muse", year: 2025, image: "P_2025_Muse.png", stack: ["HTML5", "CSS3"] },
  { slug: "game-star-war-ship", year: 2025, image: "P_2025_Game.png", stack: ["Python"] },
  { slug: "sdgs-center-itera", year: 2024, image: "P_2024_SDGS_Center_Itera.png", stack: ["Laravel", "Tailwind CSS"] },
  { slug: "ui-ux-ruang-nada", year: 2024, image: "P_2024_IMK.png", stack: ["Figma"] },
];
