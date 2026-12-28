#!/usr/bin/env python3
"""Buat hero-base.webp dan hero-reveal.webp dengan kanvas yang sama.

Jalankan dari root proyek (butuh Pillow). File asli tidak diubah.
Gambar reveal jadi acuan; foto dasar digeser, diskala, dan diputar supaya
garis mata dan sumbu wajahnya berimpit. Ganti titik acuan kalau gambarnya diganti.
"""
import math
from PIL import Image

DIR = "public/images/"
BASE = "Azer_157_BSM_VI_1.webp"
REVEAL = "kamen_rider_ouja.webp"

EYES = ((1019, 819), (1287, 826))  # mata kiri dan kanan di foto dasar
AXIS, EYE_LINE = 276, 268          # sumbu wajah dan garis mata di gambar reveal
SCALE = 2.9                        # piksel foto dasar per piksel gambar reveal
# kanvas bersama, dalam piksel gambar reveal (simetris terhadap sumbu wajah)
LEFT, TOP, RIGHT, BOTTOM = AXIS - 352, 30, AXIS + 352, 554
OUT_HEIGHT = 1520                  # tinggi hero-base.webp

(lx, ly), (rx, ry) = EYES
eye = ((lx + rx) / 2, (ly + ry) / 2)
tilt = math.degrees(math.atan2(ry - ly, rx - lx))

base = Image.open(DIR + BASE).convert("RGBA").rotate(tilt, Image.BICUBIC, center=eye)
x = eye[0] + (LEFT - AXIS) * SCALE
y = eye[1] + (TOP - EYE_LINE) * SCALE
box = (x, y, x + (RIGHT - LEFT) * SCALE, y + (BOTTOM - TOP) * SCALE)
size = (round(OUT_HEIGHT * (RIGHT - LEFT) / (BOTTOM - TOP)), OUT_HEIGHT)
base.resize(size, Image.LANCZOS, box=box).save(DIR + "hero-base.webp", quality=86, method=6)

reveal = Image.open(DIR + REVEAL).convert("RGBA")
# pudarkan sisi bahu yang terpotong lurus (hanya di bawah leher)
alpha = reveal.getchannel("A").load()
for py in range(400, reveal.height):
    for px in list(range(36)) + list(range(reveal.width - 36, reveal.width)):
        edge = min(px, reveal.width - 1 - px) / 36
        strength = min(1, (py - 400) / 30)
        reveal.putpixel((px, py), reveal.getpixel((px, py))[:3] + (round(alpha[px, py] * (1 - strength * (1 - edge))),))
canvas = Image.new("RGBA", (RIGHT - LEFT, BOTTOM - TOP))
canvas.paste(reveal, (-LEFT, -TOP))
canvas.save(DIR + "hero-reveal.webp", quality=92, method=6)
print("hero-base", size, "hero-reveal", canvas.size)
