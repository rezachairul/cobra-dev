# CobraDev

Portofolio Reza Chairul, Full-Stack & GIS Developer.

Next.js (App Router), React, Tailwind CSS 4, next-intl (`/en`, `/id`), next-themes. Deploy di Vercel.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

Atau dengan Docker: `docker compose up --build`.

## Struktur

```
src/app/[locale]/    halaman per bahasa
src/components/      layout, sections, ui
src/features/reveal/ efek peta di hero
src/content/         proyek, skill, timeline, link kontak
src/messages/        en.json, id.json (semua teks)
public/images, cv/
scripts/contours.py  membuat ulang SVG kontur jika foto diganti (butuh Pillow)
```

## Mengisi konten

Cari `TODO` di `src/content/`. Tombol demo/repo muncul jika `siteUrl`/`githubUrl` diisi.
Detail proyek yang kosong, Playground, dan Currently Building hanya tampil saat development.
