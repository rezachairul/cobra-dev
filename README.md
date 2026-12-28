# CobraDev

Portofolio Reza Chairul, Full-Stack & GIS Developer.

Next.js (App Router), React, Tailwind CSS 4, next-intl (`/en`, `/id`), next-themes. Deploy di Vercel.

## Cara menjalankan

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev        # development, http://localhost:3000
npm run lint
npm run build      # build production
npm start          # jalankan hasil build
```

Dengan Docker (development): `docker compose up --build`. Port bisa diganti lewat `APP_PORT`.

## Cara menambah proyek

1. Simpan tangkapan layar di `public/images/projects/`, misalnya `P_2027_nama.png`
   (rasio 16:9 paling pas).
2. Tambahkan entri di `src/content/projects.js`:

   ```js
   {
     slug: "nama-proyek",
     year: 2027,
     image: "P_2027_nama.png",
     featured: true,               // kartu besar; tanpa ini masuk "Proyek lainnya"
     siteUrl: "https://...",       // hapus jika tidak ada, tombol Demo disembunyikan
     githubUrl: "https://...",     // hapus jika tidak ada, tombol Repositori disembunyikan
     stack: ["Next.js", "Leaflet"],
     details: {                    // opsional, hanya tampil di kartu besar
       en: { problem: "...", role: "...", result: "..." },
       id: { problem: "...", role: "...", result: "..." },
     },
   }
   ```

3. Tambahkan judul dan ringkasan di `src/messages/en.json` **dan** `id.json`,
   di `projects.items` dengan kunci yang sama dengan `slug`:

   ```json
   "nama-proyek": { "title": "...", "excerpt": "..." }
   ```

Proyek tampil sesuai urutan di file. Field `details` yang kosong disembunyikan di
production dan ditandai TODO saat development.

## Cara mengganti CV

1. Simpan PDF di `public/cv/`.
2. Isi path-nya di `src/content/site.js`:

   ```js
   cv: { en: "/cv/CV_EN.pdf", id: "/cv/CV_ID.pdf" },
   ```

Jika hanya satu yang diisi (yang lain `null`), tombol tampil di kedua bahasa dengan
keterangan bahasa file. Jika keduanya `null`, tombol disembunyikan.

Semua isi `public/` bisa diunduh siapa saja. Periksa dulu data pribadi di PDF.

## Konten lain

| Yang diubah | File |
|---|---|
| Semua teks | `src/messages/en.json`, `id.json` |
| Email dan link sosial | `src/content/site.js` |
| Skill | `src/content/skills.js` |
| Urutan timeline | `src/content/experience.js` |
| Playground, Currently Building | `src/content/playground.js` (kosong = disembunyikan) |
| Gambar hero | Titik acuan di `scripts/hero_images.py` (butuh Pillow), lalu `python3 scripts/hero_images.py`. Path di `src/content/site.js` bagian `hero`. Kontur latar: `python3 scripts/contours.py` |

## Struktur

```
src/app/[locale]/    halaman per bahasa
src/components/      layout, sections, ui
src/features/reveal/ cairan ambient dan reveal hero (WebGL); angka diatur di config.js
src/content/         data
src/messages/        terjemahan
```
