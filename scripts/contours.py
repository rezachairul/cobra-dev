#!/usr/bin/env python3
"""Buat SVG garis kontur untuk hero. Butuh Pillow. Jalankan dari root proyek.

portrait.svg : kontur dari terang-gelap foto, sehingga sejajar persis dengan foto.
terrain.svg  : kontur medan acak (seed tetap) untuk latar.
"""
import math, random
from PIL import Image, ImageFilter

def contours(grid, levels):
    h, w = len(grid), len(grid[0])
    paths = []
    for level in levels:
        adj = {}
        def point(a, b):
            (x1, y1), (x2, y2) = a, b
            v1, v2 = grid[y1][x1], grid[y2][x2]
            t = (level - v1) / (v2 - v1)
            return (round(x1 + (x2 - x1) * t, 1), round(y1 + (y2 - y1) * t, 1))
        for y in range(h - 1):
            for x in range(w - 1):
                c = [(x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1)]
                cross = [point(*sorted((c[i], c[(i + 1) % 4]))) for i in range(4)
                         if (grid[c[i][1]][c[i][0]] > level) != (grid[c[(i + 1) % 4][1]][c[(i + 1) % 4][0]] > level)]
                for i in range(0, len(cross), 2):
                    a, b = cross[i], cross[i + 1]
                    adj.setdefault(a, []).append(b)
                    adj.setdefault(b, []).append(a)
        # rangkai segmen menjadi garis panjang
        while adj:
            start = next((p for p, n in adj.items() if len(n) == 1), next(iter(adj)))
            line = [start]
            while line[-1] in adj:
                p = line[-1]
                q = adj[p].pop()
                if not adj[p]: del adj[p]
                if q in adj:
                    if p in adj[q]: adj[q].remove(p)
                    if not adj[q]: del adj[q]
                line.append(q)
            if len(line) > 7:
                paths.append(line[::2] + ([line[-1]] if len(line) % 2 == 0 else []))
    return paths

def svg(out, paths, w, h, extra="", width=".45", attrs=""):
    d = "".join("M" + "L".join(f"{x:g} {y:g}" for x, y in p) for p in paths)
    with open(out, "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w - 1} {h - 1}" preserveAspectRatio="xMidYMid slice" '
                f'fill="none" stroke="#000">{extra}<path stroke-width="{width}" {attrs} d="{d}"/></svg>\n')

# potret: satu file garis per foto (lihat src/content/photo.js)
for source, out in [("reza-cutout.webp", "portrait.svg"), ("reza-studio.webp", "portrait-studio.svg")]:
    cut = Image.open(f"public/images/{source}").convert("RGBA")
    W, H = 151, round(151 * cut.height / cut.width)
    flat = Image.alpha_composite(Image.new("RGBA", cut.size, (0, 0, 0, 255)), cut).convert("L")
    img = flat.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.4))
    grid = [[img.getpixel((x, y)) for x in range(W)] for y in range(H)]
    graticule = "".join(f"M{x} 0V{H}" for x in range(25, W, 25)) + "".join(f"M0 {y}H{W}" for y in range(25, H, 25))
    svg(f"public/images/{out}", contours(grid, range(28, 250, 26)), W, H, f'<path stroke-width=".25" stroke-dasharray="1 2" d="{graticule}"/>')

# latar
random.seed(7)
W, H = 161, 101
peaks = [(random.uniform(0, W), random.uniform(0, H), random.uniform(14, 34), random.uniform(-1, 1)) for _ in range(14)]
grid = [[sum(a * math.exp(-((x - px) ** 2 + (y - py) ** 2) / (r * r)) for px, py, r, a in peaks) for x in range(W)] for y in range(H)]
svg("public/images/terrain.svg", contours(grid, [i / 7 for i in range(-10, 11)]), W, H, width="1", attrs='vector-effect="non-scaling-stroke"')
