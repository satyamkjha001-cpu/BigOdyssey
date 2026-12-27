"""Draws the world map as a miniature landscape: public/art/map/wide.webp and tall.webp, plus the places in src/content/map.json.

Run from the project folder: python3 scripts/art/draw_map.py   (needs numpy and Pillow, takes about half a minute)

relief.py turns shapes into a lit picture. This file decides what stands where:
    COUNTRY   ground colours, roughness and plants of each land
    landmark functions   the building or wonder in the middle of each land
"""
import json, math
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from relief import BANDS, BRICKS, FLAT, PLAIN, RISE, WINDOWS, Relief, blur, noise, resize, smooth
from sprites import LANDS, ROOT, SLUGS


def c(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


# slug: (ground low, ground high, bare rock, height of its mountains, {plant: how common})
COUNTRY = {
    "array-kingdom": ("7fa34a", "a3bb5e", "8c7f62", 3, {"oak": 5, "house": 1.2}), "search-desert": ("dcb777", "efd398", "c79a5c", 4, {"palm": 1.1, "boulder": .5}),
    "sorting-volcano": ("4b3f3f", "63504b", "3a3032", 17, {"cinder": 1.5, "dead": 1.4}), "string-woods": ("4e7a3c", "6c9448", "7b715c", 5, {"oak": 8, "pine": 9}),
    "linked-list-riverlands": ("7fae55", "9cc168", "8a8268", 3, {"oak": 3.4, "reed": 3}), "stack-fortress": ("9a9a62", "b6ae78", "8f8470", 13, {"olive": 3, "boulder": 1.2}),
    "queue-city": ("9fa862", "bcbb7a", "93866a", 3, {"house": 3.2, "olive": 3}), "hash-harbour": ("b5ad72", "cfc08a", "9b8b6b", 3, {"tealhouse": 2.6, "palm": 2}),
    "recursion-mountains": ("c9d5dd", "e9eff3", "6f7685", 32, {"snowpine": 4}), "tree-kingdom": ("5f9440", "82ae50", "7d755c", 5, {"oak": 11}),
    "trie-grove": ("4d8260", "6c9e72", "6d7466", 5, {"teal": 8, "pine": 2}), "graph-empire": ("b18f58", "cba86c", "90694a", 14, {"autumn": 5, "house": .8}),
    "dynamic-programming-kingdom": ("9fae74", "bfbd8c", "93827a", 4, {"cherry": 7}), "greedy-kingdom": ("c0a048", "dcbd5e", "9a7d4c", 4, {"gold": 6, "autumn": 1.4}),
    "bit-lighthouse": ("72906c", "90a881", "777a78", 13, {"pine": 5, "boulder": 1.4}), "complexity-citadel": ("a79fc0", "cdc8dc", "6d6685", 24, {"snowpine": 4.5}),
}
CREAM, STONE, DARK = c("ecdfc3"), c("b9b3a7"), c("3a2c28")
RED, BLUE, TEAL, PURPLE, GOLD = c("b4472f"), c("3f6ea6"), c("2f8f88"), c("6b4a9c"), c("e2ac34")
LEAVES = {"oak": ("5d8a35", "3f6d2c", "7aa344"), "olive": ("8d9a4a", "75823e", "a5ab5e"), "teal": ("3f8f6c", "2e7560", "62a97c"), "autumn": ("c8732e", "a9512a", "d9953c"), "gold": ("dba636", "c4862c", "e8c353"), "cherry": ("e3a0b4", "cf7f9c", "f2c3cd")}


# ---------- plants ----------
def plant(m, kind, x, y, seed):
    r = np.random.default_rng(seed); g = m.ground(x, y); q = r.uniform(0.85, 1.25)
    if kind in LEAVES:
        col = c(LEAVES[kind][seed % 3]); m.dome(x, y, 2.7 * q, 4.6 * q, col, g, 0.55, seed); m.dome(x + r.uniform(-1.2, 1.2), y - 0.3, 1.7 * q, 5.6 * q, col * 1.08, g, 0.5, seed + 1)
    elif kind in ("pine", "snowpine"):
        green = c("2f5a3c") * r.uniform(0.85, 1.2); m.cone(x, y, 2.0 * q, 8.2 * q, green, g, 0.85, rough=0.8, seed=seed)
        if kind == "snowpine": m.cone(x - 0.2, y, 1.35 * q, 8.6 * q, c("eef4f8"), g, 0.9, rough=0.5, seed=seed + 1)
    elif kind == "palm":
        p = m.patch(x, y, 3.4, 3.4 * FLAT); at, u, v = p; a = np.arctan2(v, u) + seed; d = np.hypot(u, v); m.tower(x, y, 0.35, 4.8, c("8a6a45"), base=g, kind=PLAIN); m.raise_(at, np.where(d < 2.7 * q * abs(np.cos(a * 3)) ** .6, g + 5.6 - d * 0.75, -99), c("6b9a45") * r.uniform(0.85, 1.15), c("c9a669") * .92)
    elif kind in ("house", "tealhouse"): m.gable(x, y, 4.6, 5, 2.8, 2.3, TEAL if kind == "tealhouse" else (RED, c("a5623c"), BLUE, c("b98a3e"))[seed % 4] * r.uniform(0.9, 1.1), CREAM * r.uniform(0.88, 1.04), g)
    elif kind == "boulder": m.dome(x, y, 1.6 * q, 1.7 * q, c("8d857b") * r.uniform(0.6, 1.0), g - 0.3, 0.7, seed)
    elif kind == "cinder": m.dome(x, y, 1.5 * q, 1.7 * q, c("4a3d3c") * r.uniform(0.7, 1.1), g - 0.3, 0.6, seed)
    elif kind == "dead": m.cone(x, y, 0.8, 4.5, c("2b2224"), g, 2.4)
    elif kind == "reed": m.cone(x, y, 0.6, 1.8, c("b5a860"), g, 1.4)


# ---------- drawing on top of the finished picture ----------
class Ink:
    """Details too fine for the landscape: numbers on houses, arches, smoke. Placed in units from the foot of a landmark."""
    def __init__(k, im, x, y, z): k.im, k.x, k.y, k.z, k.d = im, x, y, z, ImageDraw.Draw(im, "RGBA")
    def at(k, x, y): return ((k.x + x) * k.z, (k.y + y) * k.z)
    def poly(k, pts, col, a=255): k.d.polygon([k.at(*p) for p in pts], fill=(*[int(v * 255) for v in np.clip(col, 0, 1)], a))
    def oval(k, x, y, rx, ry, col, a=255): (l, t), (r, b) = k.at(x - rx, y - ry), k.at(x + rx, y + ry); k.d.ellipse([l, t, r, b], fill=(*[int(v * 255) for v in np.clip(col, 0, 1)], a))
    def line(k, pts, col, w): k.d.line([k.at(*p) for p in pts], fill=tuple(int(v * 255) for v in np.clip(col, 0, 1)), width=max(1, int(w * k.z)), joint="curve")
    def sign(k, x, y, text, size=7.0, col=CREAM, ink=DARK):
        """A small board with a number or letter."""
        q = size * 0.56; k.poly([(x - q - .4, y - q - .4), (x + q + .4, y - q - .4), (x + q + .4, y + q + .4), (x - q - .4, y + q + .4)], ink); k.poly([(x - q, y - q), (x + q, y - q), (x + q, y + q), (x - q, y + q)], col)
        k.d.text(k.at(x, y), text, font=ImageFont.load_default(int(size * k.z)), fill=tuple(int(v * 255) for v in ink), anchor="mm", stroke_width=max(1, int(k.z * 0.13)), stroke_fill=tuple(int(v * 255) for v in ink))
    def leaf(k, x, y, r, col, seed=0, flat=0.86):
        """A round treetop, lit from the left like everything else."""
        z = k.z; n = int(r * z); v, u = np.mgrid[-n:n + 1, -n:n + 1] / max(1, n); q = u * u + v * v; bump = noise(2 * n + 1, 2 * n + 1, max(4, n * 0.34), seed, 3) - 0.5; nz_ = np.sqrt(np.clip(1 - q, 0, 1))
        lit = np.clip(-u * 0.55 - v * 0.42 + nz_ * 0.55 + bump * 1.5, 0, 1.2); rgb = np.clip(col * (np.array([0.42, 0.50, 0.58]) + lit[..., None] * np.array([1.0, 0.92, 0.66])), 0, 1); a = np.clip((1.0 - np.sqrt(q) + bump * 0.30) * n * 0.5, 0, 1)
        art = Image.fromarray(np.dstack([rgb * 255, a * 255]).astype(np.uint8), "RGBA"); art = art.resize((art.width, int(art.height * flat))); X, Y = k.at(x, y); k.im.paste(art, (int(X - art.width / 2), int(Y - art.height / 2)), art)
    def haze(k, x, y, r, col, a):
        """A soft round glow or puff of smoke."""
        n = int(r * k.z); v, u = np.mgrid[-n:n + 1, -n:n + 1] / n; f = np.clip(1 - np.hypot(u, v), 0, 1) ** 1.5 * a; art = Image.fromarray(np.dstack([np.broadcast_to(np.asarray(col) * 255, (*f.shape, 3)), f * 255]).astype(np.uint8), "RGBA"); X, Y = k.at(x, y); k.im.paste(art, (int(X - n), int(Y - n)), art)


# ---------- the sixteen landmarks: a shape on the land, then its fine details ----------
def array_kingdom(m, x, y, g):
    for i in range(5): m.gable(x - 24 + i * 12, y - 4, 11, 11, 11, 8, RED if i % 2 == 0 else BLUE, CREAM, g, PLAIN)
def array_kingdom_ink(k):
    for i in range(5): k.sign(-24 + i * 12, -6.6, str(i), 5.6); k.poly([(-25.6 + i * 12, -3), (-22.4 + i * 12, -3), (-22.4 + i * 12, .1), (-25.6 + i * 12, .1)], DARK)
def search_desert(m, x, y, g):
    for dx, dy, r, h in ((23, -9, 13, 17), (-4, -15, 25, 34)): m.cone(x + dx, y + dy, r, h, c("e6c485"), g, 1, True, 0.5, 3)
def search_desert_ink(k): k.poly([(-6.6, 0), (-6.0, -5), (-2, -5), (-1.4, 0)], DARK); k.poly([(-7.4, -5), (-0.6, -5), (-1.4, -6.6), (-6.6, -6.6)], c("f0d79c"))
def sorting_volcano(m, x, y, g):
    at, u, v = m.patch(x - 6, y - 14, 31, 31 * FLAT); a = np.arctan2(v, u); d = np.hypot(u, v) / 29; rib = np.sin(a * 9 + d * 5) * 0.7 + np.sin(a * 23) * 0.35
    high = 40 * np.clip(1 - d, 0, 1) ** 1.18 + rib * np.clip(d * 5, 0, 1) * np.clip(1 - d, 0, 1) * 2.4; pit = d < 0.2; high = np.where(pit, 25.5, high)
    flow = (np.abs(((a * 3.2 + np.sin(d * 13) * 0.42) % 2.1) - 1) < 0.15 + 0.10 * d) & (d < 0.2 + 0.6 * (0.5 + 0.5 * np.sin(a * 4 + 1))) & (v > -2); hot = pit | flow
    col = np.where(hot[..., None], c("ff8a24"), np.where((d < 0.5)[..., None], c("51413f"), c("5a4742"))); m.raise_(at, np.where(d < 1, g + high, -99), col, glow=np.where(hot, 0.95, 0))
    for i in range(5): m.tower(x + 21 + i * 5, y - 3, 2.3, 5 + i * 4.2, c("6d5d5a"), base=g, kind=PLAIN)
def sorting_volcano_ink(k):
    k.haze(-6, -30, 15, c("ff7a20"), .45)
    for i, (x, y, r) in enumerate(((-5, -35, 7), (-1, -39, 8), (5, -43, 9), (12, -46, 8))): k.haze(x, y, r, c("cfc6c4"), .62)
def string_woods(m, x, y, g):
    for dx in (-24, -8, 8, 24): m.tower(x + dx, y - 1, 1.5, 15, c("6b4a30"), base=g, kind=PLAIN)
def string_woods_ink(k):
    for i, dx in enumerate((-24, -8, 8, 24)): k.leaf(dx - 3, -21, 8.5, c("4f7f35"), i); k.leaf(dx + 3.4, -20, 8, c("43722f"), i + 9); k.leaf(dx, -25, 8.5, c("66953f"), i + 20)
    k.line([(-24, -13), (-12, -10.6), (0, -10), (12, -10.6), (24, -13)], c("d8c393"), .5)
    for dx, t in ((-18, "N"), (-6, "O"), (6, "O"), (18, "N")): k.sign(dx, -7, t, 7)
def linked_list_riverlands(m, x, y, g):
    at, u, v = m.patch(x, y - 9, 40, 40 * FLAT); q = (u / 37) ** 2 + (v / 19) ** 2 + (noise(*u.shape, 40, 6, 3) - .5) * .35; lake = q < 1; m.high[at] = np.where(lake, g - 1.2, m.high[at]); m.color[at] = np.where(lake[..., None], c("3f9fb8") + (np.clip(q - .6, 0, .4)[..., None]) * c("6fb39a"), m.color[at]); m.water[at] |= lake; m.built[at] &= ~lake
    for dx in (-23, 0, 23): m.dome(x + dx, y - 9, 8.5, 2.6, c("86b257"), g - 1.4, .3, 4); m.tower(x + dx, y - 9, 3.6, 13, CREAM, TEAL, 8, g)
    for a in (-23, 0): m.road((x + a + 5, y - 8), (x + a + 18, y - 8), 2.4, 2.0, c("a97f52"), g - .6)
def linked_list_riverlands_ink(k):
    for a in (-11.5, 11.5): k.poly([(a - 3, -7.7), (a + 1, -7.7), (a + 1, -9.4), (a + 4.4, -6.7), (a + 1, -4), (a + 1, -5.7), (a - 3, -5.7)], c("fff1c0"), 235)
def stack_fortress(m, x, y, g):
    for w, d, h in ((50, 34, 11), (35, 23, 22), (21, 13, 33)):
        m.box(x, y - 11, w, d, h, STONE * 0.92, STONE, g, BRICKS)
        for i in range(int(w / 5)): m.box(x - w / 2 + 1.6 + i * (w - 3.2) / (int(w / 5) - 1), y - 11 + (d / 2 - 1) * FLAT, 2.4, 2, h + 1.9, STONE, STONE, g, PLAIN)
    m.box(x, y - 11, .8, .8, 43, DARK, DARK, g, PLAIN)
def stack_fortress_ink(k): k.poly([(-4, -0.2), (-4, -5), (-2.5, -7), (2.5, -7), (4, -5), (4, -.2)], DARK); k.poly([(.4, -45.2), (8.5, -43), (.4, -40.6)], RED)
def queue_city(m, x, y, g):
    m.box(x + 12, y - 5, 22, 6, 15, CREAM * .95, CREAM, g, BRICKS)
    for dx in (1, 23): m.tower(x + dx, y - 5, 5.6, 25, CREAM, RED, 13, g)
    for i, q in enumerate((BLUE, GOLD, RED)): m.box(x - 30 + i * 9.5, y - 2, 7.6, 4, 3.6, q, q * .85, g + .8, WINDOWS)
def queue_city_ink(k):
    k.poly([(7.5, 0), (7.5, -6), (10, -9), (14, -9), (16.5, -6), (16.5, 0)], DARK)
    for i in range(3): k.oval(-32 + i * 9.5, .3, 1, 1, DARK); k.oval(-28 + i * 9.5, .3, 1, 1, DARK)
def ship(m, x, y, base):
    at, u, v = m.patch(x, y, 11, 11 * FLAT); hull = abs(v) < 2.6 * np.clip(1 - (u / 9.5) ** 2, 0, 1) ** .5; m.raise_(at, np.where(hull, base + 2.6 + (u / 9.5) ** 2 * 1.4, -99), c("b08250"), c("7a4d2e"))
    for dx, h, w in ((-3.4, 12, 6), (3, 15, 7)): m.box(x + dx, y, w, .9, h, c("fffaf0"), c("fffaf0"), base, PLAIN, turn=1.6); m.box(x + dx, y - .3, .6, .6, h + 2, DARK, DARK, base, PLAIN)
def hash_harbour(m, x, y, g):
    at, u, v = m.patch(x + 14, y - 2, 34, 30 * FLAT); q = (u / 27) ** 2 + (v / 15) ** 2 + (noise(*u.shape, 40, 9, 3) - .5) * .5; bay = q < 1; m.high[at] = np.where(bay, g - 1.2, m.high[at]); m.color[at] = np.where(bay[..., None], c("3596b0") + np.clip(q - .6, 0, .4)[..., None] * c("7fb8a0"), m.color[at]); m.water[at] |= bay
    for i in range(4): m.gable(x - 27 + i * 11, y - 6, 10, 10, 10, 7, GOLD if i == 2 else TEAL, CREAM, g, PLAIN)
    m.box(x + 2, y - .6, 60, 3, 1.4, c("a77c4e"), c("6f4c30"), g, PLAIN); ship(m, x + 25, y - 7, g - 1.2)
def hash_harbour_ink(k):
    for i in range(4): k.sign(-27 + i * 11, -8.4, str(i), 5.4)
def recursion_mountains(m, x, y, g):
    at, u, v = m.patch(x, y - 14, 34, 34 * FLAT); n = noise(*u.shape, 34, 8, 5, .55); d = np.hypot(u, v) / 31 + (n - .5) * .22; ridge = 1 - abs(2 * noise(*u.shape, 46, 12, 4) - 1); a = np.arctan2(v, u) + n * 1.6; high = 56 * np.clip(1 - d, 0, 1) ** 1.5 * (.72 + .42 * ridge) + np.abs(np.sin(a * 3.5)) * 7 * np.clip(d * 3, 0, 1) * np.clip(1 - d, 0, 1)
    snow = smooth(10, 21, high + (n - .5) * 26); m.raise_(at, np.where(d < 1, g + high, -99), c("747b8b")[None, None] * (1 - snow[..., None]) + c("f4f8fb") * snow[..., None])
def recursion_mountains_ink(k):
    for i, q in enumerate((c("2c3247"), c("8fb7cc"), c("2c3247"), c("a9d3da"), c("2c3247"), c("ffe9a0"))):
        r = 10.5 - i * 1.9; k.poly([(math.cos(t) * r, -math.sin(t) * r * 1.15 + .4) for t in np.linspace(0, math.pi, 24)], q)
def tree_kingdom(m, x, y, g):
    m.tower(x, y - 2, 3.4, 20, c("7a5636"), base=g, kind=PLAIN, taper=3)
def tree_kingdom_ink(k):
    for i, (dx, dy, r, q) in enumerate(((-15, -20, 11, "4d7d33"), (15, -20, 11, "457430"), (0, -21, 12, "4a7a32"), (-9, -29, 11, "5d8f39"), (10, -29, 11, "558636"), (0, -33, 12, "76a447"))): k.leaf(dx, dy, r, c(q), i + 40)
    for dx in (-15, 15): k.poly([(dx - 4, -13), (dx + 4, -13), (dx + 4, -7), (dx - 4, -7)], CREAM); k.poly([(dx - 5.4, -12.6), (dx, -18), (dx + 5.4, -12.6)], RED); k.poly([(dx - 1.2, -11), (dx + 1.2, -11), (dx + 1.2, -7), (dx - 1.2, -7)], DARK); k.line([(dx - 5, -7), (dx + 5, -7)], c("6b4a30"), 1)
    k.poly([(-2, .6), (-2, -4), (0, -6), (2, -4), (2, .6)], DARK)
def trie_grove(m, x, y, g): m.tower(x, y - 1, 2.2, 8, c("7a5636"), base=g, kind=PLAIN, taper=2)
def trie_grove_ink(k):
    n = {"C": (0, -10), "A": (-15, -21), "O": (15, -21), "T": (-25, -35), "R": (-5, -35), "W": (25, -35)}
    for a, b in ("CA", "CO", "AT", "AR", "OW"): k.line([n[a], n[b]], c("6b4a30"), 2.2)
    for i, (t, (x, y)) in enumerate(n.items()): k.leaf(x, y, 8.6, c("d9a336") if t in "TRW" else c("3f8f6c"), i + 60); k.sign(x, y, t, 6)
def graph_empire(m, x, y, g):
    n = [(x - 24, y - 3), (x - 9, y - 21), (x + 22, y - 25), (x + 14, y - 4)]
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 0), (1, 3)): m.road(n[a], n[b], 4, 2.2, c("d6c7a4"), g)
    for i, (a, b) in enumerate(n): m.tower(a, b, 5.2, 11, c("dcc08c"), (RED, BLUE, PURPLE, TEAL)[i], 9, g, WINDOWS)
def dynamic_programming_kingdom(m, x, y, g):
    m.box(x, y - 8, 46, 20, 23, c("e4d6c4"), CREAM, g, PLAIN); m.dome(x, y - 10, 11, 12, PURPLE, g + 23); m.box(x, y - 10, .9, .9, 41, GOLD, GOLD, g, PLAIN)
    for dx in (-25, 25): m.tower(x + dx, y - 5, 4.6, 28, CREAM, PURPLE, 12, g, PLAIN)
def dynamic_programming_kingdom_ink(k):
    for j in range(3):
        for i in range(5): on = i + j * 5 < 9; a, b = -17.4 + i * 7.4, -17.4 + j * 5.8; k.poly([(a, b), (a + 5.4, b), (a + 5.4, b + 4.4), (a, b + 4.4)], DARK * 1.3); k.poly([(a + .5, b + .5), (a + 4.9, b + .5), (a + 4.9, b + 3.9), (a + .5, b + 3.9)], c("ffd25a") if on else c("7d5fb0"))
def greedy_kingdom(m, x, y, g):
    m.dome(x, y - 12, 29, 17, c("eab83c"), g - 2, 1.5, 5); r = np.random.default_rng(3)
    for i in range(240): a, q = r.uniform(0, 6.28), r.random() ** .5 * 28; dx, dy = math.cos(a) * q, math.sin(a) * q * FLAT; m.dome(x + dx, y - 12 + dy, 1.7, 1.1, c(("ffd95e", "e9a92e", "f7c545")[i % 3]), g - 2 + 17 * math.sqrt(max(0, 1 - (q / 29) ** 2)), .1, i)
def greedy_kingdom_ink(k):
    y = -18; k.oval(0, y - 1, 12.5, 4, c("a86f1c")); k.poly([(-13.5, y - 14), (-7.5, y - 6), (0, y - 18), (7.5, y - 6), (13.5, y - 14), (12, y), (6, y + 2.4), (-6, y + 2.4), (-12, y)], c("ffd04a")); k.poly([(0, y - 18), (7.5, y - 6), (13.5, y - 14), (12, y), (6, y + 2.4), (0, y + 2.6)], c("e6a02c")); k.poly([(-12.4, y - 3.4), (-6, y - 1), (6, y - 1), (12.4, y - 3.4), (12, y), (6, y + 2.4), (-6, y + 2.4), (-12, y)], c("b8322c"))
    for a, b, q in ((-13.5, y - 14, "e8573f"), (0, y - 18, "4aa3e0"), (13.5, y - 14, "e8573f")): k.oval(a, b, 1.9, 1.9, c(q)); k.oval(a - .6, b - .6, .6, .6, c("ffffff"))
def bit_lighthouse(m, x, y, g):
    m.dome(x - 7, y - 8, 17, 6, c("8a857e"), g - 1, 1.4, 7); m.tower(x - 7, y - 9, 4, 36, c("f4efe4"), base=g, kind=BANDS); m.tower(x - 7, y - 9, 3.1, 42, c("ffe487"), RED, 6, g, PLAIN)
    for i in range(4): m.tower(x + 13 + i * 6, y - 2, .5, 7, DARK, base=g, kind=PLAIN)
def bit_lighthouse_ink(k):
    k.line([(-11.6, -36.4), (-2.4, -36.4)], DARK, 1.3); k.haze(-7, -40, 17, c("fff0a8"), .6)
    for i, on in enumerate((1, 0, 1, 1)): dx = 13 + i * 6; k.poly([(dx - 1.9, -10), (dx + 1.9, -10), (dx + 1.9, -5), (dx - 1.9, -5)], c("ffd96a") if on else c("4a4a55")); (k.haze(dx, -7.5, 6, c("ffe08a"), .7) if on else None)
def complexity_citadel(m, x, y, g):
    p = c("d9d2ea"); m.box(x, y - 5, 52, 12, 12, p * .95, p, g, BRICKS)
    for dx, dy, r, h, q in ((-25, -4, 4.6, 19, 10), (25, -4, 4.6, 21, 11), (-13, -12, 5, 30, 13), (13, -12, 5, 33, 14), (0, -9, 7.6, 37, 18)): m.tower(x + dx, y + dy, r, h, p, PURPLE, q, g)
def complexity_citadel_ink(k):
    k.poly([(-3.4, 0), (-3.4, -6), (0, -9.4), (3.4, -6), (3.4, 0)], c("ffd46a")); k.haze(0, -4, 8, c("ffe08a"), .5)
    for a, b in ((-25, -15), (25, -16), (-13, -26), (13, -29), (0, -30), (0, -22)): k.poly([(a - .8, b), (a + .8, b), (a + .8, b + 2.8), (a - .8, b + 2.8)], c("ffdc7a"))


def world(name, w, h, col, z, reach, seed, rivers, ships, size):
    """Shapes the land, plants it, adds the landmarks, then takes the picture. `col` picks each land's wide or tall place."""
    m = Relief(w, h, z); spots = np.array([LANDS[s][col] for s in SLUGS], float); look = [COUNTRY[s] for s in SLUGS]; W, H = m.W, m.H; g0 = 3.4
    # Which land each point belongs to, worked out small and then enlarged. Noise makes the borders ragged.
    lh, lw = h * 2, w * 2; v, u = np.mgrid[0:lh, 0:lw] / 2.0; ux = u + (noise(lh, lw, 80, seed) - .5) * 60; uy = v + (noise(lh, lw, 80, seed + 50) - .5) * 60
    margin = 34 if col == 2 else 11; d = np.stack([np.hypot((ux - sx) / reach[0], (uy - (sy - 10)) / reach[1]) for sx, sy in spots]); near = np.sort(d, 0); edge = np.minimum.reduce([u, w - u, v - 7, h - v])
    field = 1.0 - (near[0] - .16 * np.clip(2 - near[1], 0, 1) + (noise(lh, lw, 46, seed + 99, 5) - .5) * .6 + 1.25 * (np.clip(margin - edge, 0, margin) / margin) ** 2)
    for sx, sy in spots: near_it = .42 * np.clip(1.5 - np.hypot((u * .55 + ux * .45 - sx) / 34, (v * .55 + uy * .45 - sy + 6) / 21), 0, 1); field = np.where(near_it > 0, np.maximum(field, near_it), field)
    mix = np.exp(-13 * (d - near[0])); mix /= mix.sum(0); up = lambda a: resize(a, H, W); land = up(field); tall = up(np.tensordot(np.array([q[3] for q in look], float), mix, 1)); owner = d.argmin(0)
    low, high_, rock = (sum(mix[i][..., None] * c(look[i][j]) for i in range(16)) for j in range(3)); big = lambda a: np.dstack([up(a[..., k]) for k in range(3)])
    n1, n2, fine = noise(H, W, 34 * z, seed + 3, 6), noise(H, W, 9 * z, seed + 4, 5), noise(H, W, 3 * z, seed + 5, 3); ridge = 1 - abs(2 * noise(H, W, 40 * z, seed + 6, 6, .52) - 1)
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32) / z
    # Open ground around each landmark and its name, and low hills in front so nothing hides it.
    calm = np.ones((lh, lw)); clear = np.zeros((lh, lw), bool); rx = 40 if col == 2 else 33
    for sx, sy in spots: q = np.hypot((u - sx) / rx, (v - (sy - 4)) / 27); calm = np.minimum(calm, smooth(.95, 1.75, q)); clear |= (np.hypot((u - sx) / rx, (v - (sy - 8)) / 20) < 1) | ((abs(u - sx) < rx * .95) & (v > sy - 4) & (v < sy + (18 if col == 2 else 26)))
    calm = up(calm); inland = smooth(.02, .34, land); shore = smooth(0, .055 + .05 * (n1 > .5), land)
    m.high[:] = np.where(land > 0, shore * g0 + inland * calm * (tall * (ridge ** 2.2 * 1.25 + n2 * .22) + n1 * 2.2) + (fine - .5) * .22 * inland, -1 + land * 6)
    # Dunes.
    dune = up(mix[1]) * inland * (.25 + .75 * calm); m.high += dune * (1 - abs(np.sin((X * .10 + Y * .24 + n1 * 5)))) * 3.0
    # Ground colour: low and high ground, bare rock where it is steep, snow on the cold peaks, sand at the shore.
    base = big(low) + (big(high_) - big(low)) * smooth(.36, .64, n1 * .6 + fine * .4)[..., None]; base *= (.90 + .22 * n2)[..., None]
    steep = np.hypot(np.gradient(m.high, axis=0) * z * FLAT, np.gradient(m.high, axis=1) * z); bare = (smooth(.55, 1.15, steep + (fine - .5) * .5) * (1 - up(mix[1])))[..., None]; base = base * (1 - bare) + big(rock) * (.86 + .3 * fine[..., None]) * bare
    cold = up(mix[8] + mix[15]); snow = (cold * smooth(7, 13, m.high + (n2 - .5) * 9) * (1 - .75 * smooth(1.1, 1.9, steep)))[..., None]; base = base * (1 - snow) + c("f3f7fb") * snow
    beach = (1 - smooth(.03, .085, land + (fine - .5) * .05))[..., None]; base = base * (1 - beach) + c("ead9a8") * (.95 + .1 * fine[..., None]) * beach
    # Farmland around the Array Kingdom, in long strips.
    farm = up((mix[0] > .8).astype(float)) * (np.abs(calm - .6) < .4); cell = np.floor((X + Y * .5) / 11) * 7 + np.floor((Y - X * .18) / 7) * 13; pick = np.sin(cell * 12.9898) * 43758.5 % 1; crop = np.where((pick > .62)[..., None], np.where((pick > .82)[..., None], c("cdb354"), c("8fae4c")), base); furrow = .93 + .10 * (np.sin((X + Y * .5) * 5) > 0); base = np.where((farm > .5)[..., None], crop * furrow[..., None], base)
    # Sea: clear and pale over the shallows, deep blue far out, foam where it meets the land.
    sea = land <= 0; deep = smooth(0, .55, -land + (n1 - .5) * .10)[..., None]; pale = smooth(0, .16, -land)[..., None]; water = (c("7fd0c4") * (1 - pale) + c("2f93ad") * pale) * (1 - deep) + c("14466f") * deep; ripple = noise(H, W, 5 * z, seed + 8, 3); water *= (.93 + .16 * ripple)[..., None]
    foam = (smooth(.030, .0, -land) * (ripple > .42) + (np.abs(land + .058 + (n2 - .5) * .03) < .0045) * .55) * sea; water = water + (1 - water) * np.clip(foam, 0, .85)[..., None]
    m.color[:] = np.where(sea[..., None], water, base); m.high[sea] = 0; m.water[:] = sea
    # Rivers cut into the land on their way to the sea.
    for pts in rivers:
        pen = Image.new("L", (W, H)); fineline = []
        for (a, b), (e, f) in zip(pts, pts[1:]): fineline += [((a + (e - a) * t / 16 + math.sin((a + t * 9) / 9) * 3) * z, (b + (f - b) * t / 16 + math.cos((b + t * 8) / 8) * 3) * z) for t in range(16)]
        for i, p in enumerate(fineline[:-1]): ImageDraw.Draw(pen).line([p, fineline[i + 1]], fill=255, width=int(z * (1.6 + 2.6 * i / len(fineline))))
        wet = blur(np.asarray(pen, np.float32) / 255, z) ; stream = (wet > .42) & ~sea; valley = blur(np.asarray(pen, np.float32) / 255, z * 5); m.high = np.where(sea, m.high, m.high * (1 - np.clip(valley * 3.2, 0, .85)) + np.clip(valley * 3.2, 0, .85) * 2.0); m.high[stream] = 1.2; m.color[stream] = c("4aa3b8") * (.92 + .2 * ripple[stream][:, None]); m.water |= stream
    # Flat ground for the landmarks. Its foot sits exactly on the place in map.json.
    feet = []
    for (sx, sy), slug in zip(spots, SLUGS):
        fy = sy + g0 * RISE; at, a, b = m.patch(sx, fy - 8, 38, 26); k = smooth(1.25, .8, np.hypot(a / 32, b * FLAT / 17)); m.high[at] = m.high[at] * (1 - k) + g0 * k; feet.append((sx, sy, fy, slug))
    # Plants and villages, spaced evenly and never in the way.
    r = np.random.default_rng(seed + 12); wet = blur(m.water.astype(np.float32), z * 2); step = 3.6
    for gy in np.arange(4, h - 3, step * FLAT):
        for gx in np.arange(4, w - 3, step):
            x, y = gx + r.uniform(-1.5, 1.5), gy + r.uniform(-.9, .9); a, b = min(lh - 1, int(y * 2)), min(lw - 1, int(x * 2)); i = int(owner[a, b]); py, px = min(H - 1, int(y * z)), min(W - 1, int(x * z))
            if clear[a, b] or wet[py, px] > .12 or land[py, px] < .10 or steep[py, px] > 1.5 or (steep[py, px] > .45 and "house" in str(look[i][4]) and r.random() < .8) or (farm[py, px] > .5 and r.random() < .8): continue
            kinds = look[i][4]; total = sum(kinds.values()); grove = smooth(.40, .56, n1[py, px] + r.uniform(-.06, .06))
            if r.random() > min(1, total / 9) * (.18 + 1.0 * grove): continue
            plant(m, r.choice(list(kinds), p=np.array(list(kinds.values())) / total), x, y, int(r.integers(1, 1 << 30)))
    for sx, sy, fy, slug in feet: globals()[slug.replace("-", "_")](m, sx, fy, g0)
    for x, y in ships: ship(m, x, y, 0)
    im = m.render().convert("RGB")
    for sx, sy, fy, slug in feet:
        ink = globals().get(slug.replace("-", "_") + "_ink")
        if ink: ink(Ink(im, sx, sy, z))
    im = im.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 45, 2)); im.save(ROOT / f"public/art/map/{name}.webp", quality=90, method=6)
    return {"w": w, "h": h, "spots": {s: LANDS[s][col] for s in SLUGS}}


def cloud():
    """One soft cloud. The page floats a few copies over the sea."""
    h, w = 200, 420; v, u = np.mgrid[0:h, 0:w]; body = sum(np.exp(-(((u - x) / rx) ** 2 + ((v - y) / ry) ** 2) * 1.6) for x, y, rx, ry in ((120, 116, 80, 44), (205, 92, 90, 58), (295, 112, 82, 46), (210, 128, 150, 34))); n = noise(h, w, 70, 3, 5, .6)
    a = smooth(.35, .95, body * (.55 + n * .9)); lit = np.clip(.80 + (110 - v) / 330 + (n - .5) * .35, 0, 1); Image.fromarray(np.dstack([lit * 255, lit * 250 + 5, np.clip(lit + .05, 0, 1) * 255, a * 225]).astype(np.uint8), "RGBA").save(ROOT / "public/art/map/cloud.webp", quality=85)


if __name__ == "__main__":
    # Both shapes are drawn at the same time, one per processor core.
    with ProcessPoolExecutor(2) as pool:
        wide = pool.submit(world, "wide", 800, 448, 2, 4, (92, 57), 11, [[(196, 130), (206, 190), (196, 236), (226, 262), (228, 330), (196, 372), (204, 440)], [(618, 208), (620, 250), (612, 300), (590, 335), (576, 440)]], [(764, 190), (28, 118), (770, 330), (398, 436)], (1600, 896))
        tall = pool.submit(world, "tall", 300, 460, 3, 5, (52, 44), 23, [[(100, 150), (102, 200), (98, 260), (102, 320), (100, 380), (102, 458)]], [(28, 40), (272, 44)], (900, 1380))
        maps = {"wide": wide.result(), "tall": tall.result()}
    cloud(); (ROOT / "src/content/map.json").write_text(json.dumps(maps) + "\n")
