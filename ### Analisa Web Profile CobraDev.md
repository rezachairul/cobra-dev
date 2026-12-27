# CobraDev Redesign Brief

## Instruksi untuk AI / developer
1. Baca seluruh kode dulu, lalu laporkan stack, struktur folder, dan bug yang benar-benar ditemukan (file, baris, penyebab). Jangan menebak.
2. Ajukan rencana perubahan dan tunggu persetujuan saya sebelum mengubah kode.
3. Kerjakan di branch baru, bertahap sesuai urutan di bagian 9.
4. Jangan mengarang proyek, pengalaman, atau angka. Kalau data kosong, beri placeholder dan tanyakan.

## 1. Tujuan
Personal branding dan portofolio untuk mencari kerja. Pemilik: Reza Chairul, Fullstack & GIS Developer.
Pembaca utama: rekruter dan tech lead.

## 2. Analisa referensi: landonorris.com
Dasar: teks halaman, referensi desain, dan satu screenshot hero.
- Hero: potret besar di tengah, ruang lega, elemen lain di pojok.
- Interaksi: kursor menyingkap versi berhelm lewat masker organik.
- Latar: garis kontur tipis. Satu warna aksen mencolok untuk aksi utama.
- Alur: hero, pesan, On Track, Off Track, galeri helm, toko, partner, sosial.
- Diambil: fokus hero, efek reveal, latar kontur, kartu info pojok.
- Jangan ditiru: aset, warna neon, logo, tata letak persis, dan nuansa jualan.

## 3. Analisa CobraDev saat ini: https://cobradev.vercel.app/
Terbatas. Yang terbaca hanya judul "CobraDev", logo SVG, dan deskripsi "Portfolio of Reza Chairul as a Fullstack & GIS Developer".
- Kemungkinan Next.js di Vercel.
- Warna saat ini (info pemilik): ungu, putih, hitam, cenderung gelap.
- UI, responsif, folder, dan bug BELUM diperiksa.
- Perlu dicek: apakah konten utama ikut di-render di server (SEO dan link preview).

## 4. Warna (usulan, tetap ungu-putih-hitam)
| Token | Dark | Light |
|---|---|---|
| --bg | #0B0A10 | #FAF9FE |
| --surface | #15131F | #FFFFFF |
| --text | #F4F2FA | #15121F |
| --muted | #A9A4BC | #575170 |
| --accent | #A78BFA | #6D28D9 |
| --on-accent (teks di tombol) | #0B0A10 | #FFFFFF |
| --border (dekoratif) | #2A2638 | #E4E0F0 |

- Ungu hanya untuk tombol, link, dan highlight.
- Pakai CSS variables, jangan warna hard-code di komponen.

## 5. Dark/light mode dan bahasa
- Tema: ikuti sistem saat pertama buka, ada toggle, pilihan disimpan, tanpa kedip saat load.
- Bahasa: Indonesia dan Inggris. Semua teks di file terjemahan, termasuk alt, meta, dan pesan error.
- URL per bahasa (/id, /en), atribut lang sesuai, CV tersedia per bahasa.

## 6. Konsep dan isi halaman
1. Hero: nama, peran, satu kalimat nilai jual, tombol "Lihat Proyek" dan "Download CV".
   - Reveal: kursor menyingkap lapisan peta/wireframe di atas foto yang posisinya sejajar.
   - Versi cair pakai canvas/WebGL, dengan fallback CSS mask.
   - HP: sentuh atau animasi otomatis, tanpa mengganggu scroll.
   - prefers-reduced-motion: matikan animasi.
   - Latar kontur peta. Kartu pojok "Currently Building".
2. Proyek pilihan (3-4): masalah, peran, stack, hasil, demo, repo.
3. Skill: Frontend, Backend, GIS, Tools. Tanpa progress bar persen.
4. Pengalaman dan pendidikan: timeline.
5. Playground: eksperimen dan open source.
6. Kontak: email, GitHub, LinkedIn.

## 7. Responsif, sizing, dan user friendly
- Mobile first. Uji lebar 360, 390, 768, 1024, 1440, 1920.
- Ukuran teks pakai clamp(). Body minimal 16px. Lebar konten maks 1200px.
- Spasi kelipatan 4/8px. Area sentuh minimal 44x44px.
- Tinggi hero pakai svh, tanpa scroll horizontal.
- Navigasi jelas, fokus keyboard terlihat, kontras teks minimal 4.5:1.
- Loading screen singkat atau dihapus.
- Target Lighthouse mobile: 90+ untuk Performance, Accessibility, Best Practices, SEO.

## 8. Struktur folder (usulan untuk Next.js App Router, sesuaikan setelah audit)
    src/
      app/[locale]/        layout.tsx, page.tsx
      components/layout/   Header, Footer, ThemeToggle, LangSwitch
      components/sections/ Hero, Projects, Skills, Experience, Contact
      components/ui/       Button, Card, Badge
      features/reveal/     efek hero
      content/             data proyek, skill, pengalaman
      messages/            id.json, en.json
      lib/  hooks/  styles/
    public/                images/, cv/

## 9. Urutan kerja
1. Audit kode dan daftar bug.
2. Perbaiki bug.
3. Rapikan folder.
4. Token warna dan tema.
5. Bahasa.
6. Layout responsif dan isi.
7. Efek hero.
8. Uji: build tanpa error, lint, console bersih, semua link, HP asli, Lighthouse.

## 10. Checklist audit bug
- Error/warning di console dan saat build; hydration mismatch.
- Link atau gambar rusak, halaman 404.
- Layout pecah atau scroll horizontal di HP.
- Event listener atau animasi yang tidak di-cleanup.
- Form kontak: validasi, status kirim, anti-spam.
- Secret yang ikut terkirim ke browser atau repo.
- Meta tag, Open Graph, favicon, sitemap.