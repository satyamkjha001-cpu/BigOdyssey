"""Shared pixel-art tools: colours, noise, the Sprite canvas, plants, houses and the sixteen landmarks.

This file draws nothing by itself. draw_scenes.py and draw_heroes.py build their pictures from it, and draw_map.py reads the places in LANDS.
"""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent.parent
INK = (24, 20, 32)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def pal(s): return [rgb(x) for x in s.split()]


# ---------- noise ----------
def noise(h, w, cell, seed):
    r = np.random.default_rng(seed)
    g = r.random((h // cell + 3, w // cell + 3))
    y, x = np.mgrid[0:h, 0:w] / cell
    yi, xi = y.astype(int), x.astype(int)
    fy, fx = y - yi, x - xi
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    return (g[yi, xi] * (1 - fx) + g[yi, xi + 1] * fx) * (1 - fy) + (g[yi + 1, xi] * (1 - fx) + g[yi + 1, xi + 1] * fx) * fy


def fbm(h, w, cell, seed, octaves=4):
    out, amp, tot = 0, 1, 0
    for i in range(octaves):
        out, tot = out + noise(h, w, max(2, cell >> i), seed + i) * amp, tot + amp
        amp *= 0.55
    return out / tot


def grow(mask, r):
    """Distance-limited growth of a mask, round enough for r under 30."""
    im = np.pad(mask, r)
    out = np.zeros_like(im)
    for dy in range(-r, r + 1):
        s = int(math.sqrt(r * r - dy * dy))
        row = np.roll(im, dy, 0).astype(np.int32)
        c = np.cumsum(np.pad(row, ((0, 0), (s + 1, s))), 1)
        out |= (c[:, 2 * s + 1:] - c[:, :-2 * s - 1]) > 0
    return out[r:-r, r:-r]


# ---------- sprites ----------
class Sprite:
    """A small canvas. finish() adds the dark outline that ties the art together."""
    def __init__(s, w, h):
        s.w, s.h, s.im = w, h, Image.new("RGBA", (w, h))
        s.d = ImageDraw.Draw(s.im)

    def rect(s, x, y, w, h, c): s.d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
    def poly(s, pts, c): s.d.polygon(pts, fill=c)
    def dot(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.im.putpixel((int(x), int(y)), (*c, 255))
    def line(s, pts, c, w=1): s.d.line(pts, fill=c, width=w)

    def wall(s, x, y, w, h, p, brick=4):
        """Lit on the left, shaded on the right, with broken brick lines."""
        for j in range(h):
            for i in range(w):
                t = i / max(1, w - 1)
                c = p[0] if t < 0.22 else p[1] if t < 0.68 else p[2]
                if brick and j % brick == brick - 1 and (i + j) % 7 < 4: c = p[min(3, 1 + (t > 0.3) + (t > 0.68))]
                s.dot(x + i, y + j, c)

    def crenels(s, x, y, w, p):
        for i in range(0, w, 4): s.rect(x + i, y - 2, 2, 2, p[0] if i < w / 2 else p[2])

    def cone(s, cx, y, w, h, p):
        for j in range(h):
            half = (j + 1) / h * w / 2
            for i in range(int(cx - half), int(cx + half) + 1):
                t = (i - cx + half) / (2 * half + 0.01)
                s.dot(i, y + j, p[0] if t < 0.28 else p[1] if t < 0.62 else p[2])

    def gable(s, x, y, w, h, p):
        """A sloping roof seen from the front, with tile rows."""
        for j in range(h):
            inset = int((h - 1 - j) * 0.55)
            for i in range(x + inset, x + w - inset):
                s.dot(i, y + j, p[2] if j % 3 == 2 else p[0] if (i - x) < w * 0.45 else p[1])

    def tower(s, x, y, w, h, wall, roof=None, rh=10):
        s.wall(x, y, w, h, wall)
        if roof: s.cone(x + w / 2 - 0.5, y - rh, w + 4, rh, roof)
        else: s.crenels(x, y, w, wall)

    def door(s, x, y, w, h, c=(52, 32, 30)):
        s.rect(x, y + 1, w, h - 1, c); s.rect(x + 1, y, w - 2, 1, c)

    def ball(s, cx, cy, rx, ry, p, seed=0, rough=0.2):
        r = np.random.default_rng(seed)
        for y in range(int(cy - ry), int(cy + ry) + 1):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                u, v = (x - cx) / rx, (y - cy) / ry
                q = u * u + v * v
                if q > 1: continue
                lit = -u * 0.5 - v * 0.65 + math.sqrt(1 - q) * 0.45 + (r.random() - 0.5) * rough * 2
                s.dot(x, y, p[0] if lit > 0.68 else p[1] if lit > 0.3 else p[2] if lit > -0.12 else p[3])

    def text(s, x, y, t, c):
        for ch in t:
            wide = 4 if ch == "N" else 3
            for j, row in enumerate(GLYPH[ch]):
                for i in range(wide):
                    if row >> (wide - 1 - i) & 1: s.dot(x + i, y + j, c)
            x += wide + 1

    def flag(s, x, y, c):
        s.line([(x, y), (x, y + 8)], (70, 50, 40)); s.poly([(x + 1, y), (x + 6, y + 2), (x + 1, y + 4)], c)

    def finish(s, outline=INK):
        big = Image.new("RGBA", (s.w + 2, s.h + 2)); big.paste(s.im, (1, 1))
        a = np.array(big); on = a[..., 3] > 0
        edge = np.zeros_like(on)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): edge |= np.roll(on, (dy, dx), (0, 1))
        a[edge & ~on] = (*outline, 255)
        return Image.fromarray(a)


GLYPH = {"0": (7, 5, 5, 5, 7), "1": (2, 6, 2, 2, 7), "2": (7, 1, 7, 4, 7), "3": (7, 1, 3, 1, 7), "4": (5, 5, 7, 1, 1), "N": (9, 13, 15, 11, 9), "O": (7, 5, 5, 5, 7),
         "C": (7, 4, 4, 4, 7), "A": (7, 5, 7, 5, 5), "T": (7, 2, 2, 2, 2), "R": (6, 5, 6, 5, 5), "W": (5, 5, 7, 7, 5), "S": (7, 4, 7, 1, 7)}
LEAF = {"green": pal("a6d04f 66a83a 3d7d34 24542f"), "deep": pal("7fbf52 438f42 2a6a3c 1b4633"), "teal": pal("86cfa0 3f9b7c 276f64 1a4a4c"), "pink": pal("ffd9e2 f29fb9 cc6d95 8d4470"),
        "gold": pal("ffe27a f0ae3a c97a2c 864a28"), "autumn": pal("ffc06a e8803c b9502f 7a3130"), "olive": pal("d3d765 9aac3f 677f36 40552e")}
STONE = pal("e3dfd3 b9b4ab 8b8790 5f5d6d")
SAND = pal("fbe6a8 ebc677 c99650 97683a")
BROWN = pal("c48e58 9b6640 6f4433 48292a")
DARKROCK = pal("8a6f72 65505a 463845 2e2533")
CREAM = pal("fff3d6 ecd3a4 c7a075 94704f")
RED = pal("ec6a4c c23c38 8c2738 5c1a30")
BLUE = pal("6fb8e8 3d7fc4 2b5592 1c3664")
PURPLE = pal("b78be8 8456c4 593a92 382462")
TEAL = pal("7fe0cf 3aa99f 25757a 184d58")
GOLD = pal("fff2a0 ffcf45 df9327 9c5a20")
SNOW = pal("ffffff dbeaf6 a9c3de 7893b8")


def tree(kind, size, seed):
    r = np.random.default_rng(seed); p = LEAF[kind]; w = size * 2 + 3
    s = Sprite(w, size * 2 + 4); cx = w // 2
    s.rect(cx - 1, size + 3, 3, size, BROWN[2]); s.rect(cx - 1, size + 3, 1, size, BROWN[1])
    s.ball(cx, size + 1, size, size * 0.85, p, seed)
    s.ball(cx - size * 0.38 + r.integers(-1, 2), size * 0.72, size * 0.58, size * 0.5, p, seed + 1)
    s.ball(cx + size * 0.42, size * 1.12, size * 0.5, size * 0.45, p, seed + 2)
    return s.finish((22, 40, 38))


def pine(size, seed, snow=False):
    r = np.random.default_rng(seed); w = size + 5; h = int(size * 1.9) + 4; s = Sprite(w, h); cx = w // 2
    p = pal("6fb35a 3b8450 27603f 173f36")
    s.rect(cx - 1, h - 5, 2, 5, BROWN[2])
    for k in range(3):
        top, tall, half = int(k * h * 0.22), int(h * 0.4), size * (0.27 + 0.12 * k)
        for j in range(tall):
            e = half * (j + 1) / tall + (r.random() < 0.3)
            for i in range(int(cx - e), int(cx + e) + 1):
                t = (i - cx + e) / (2 * e + 0.1)
                c = p[0] if t < 0.25 and j % 3 else p[1] if t < 0.55 else p[2]
                if j > tall - 3 and t > 0.4: c = p[3]
                if snow and j < tall * 0.62 and t < 0.62: c = SNOW[0] if t < 0.4 else SNOW[1]
                s.dot(i, top + j, c)
    return s.finish((16, 34, 38))


def mountain(w, h, seed, p, snow=0.0, lava=False):
    r = np.random.default_rng(seed); s = Sprite(w, h); cx = w * r.uniform(0.42, 0.56); ridge = 0.0; l = rr = cx
    left = np.sort(r.random(h)); slope = np.cumsum(r.uniform(0.5, 1.5, h)); slope = slope / slope[-1]
    slope2 = np.cumsum(r.uniform(0.5, 1.5, h)); slope2 = slope2 / slope2[-1]
    streak = noise(h, w, 5, seed + 9)
    for j in range(h):
        l, rr = cx - cx * slope[j], cx + (w - 1 - cx) * slope2[j]
        ridge += r.uniform(-1.1, 1.25)
        mid = cx + ridge * 0.8
        for i in range(int(l), int(rr) + 1):
            n = streak[j, i]
            if i < mid: c = p[0] if n > 0.52 and (i - l) > 1 else p[1]
            else: c = p[2] if n > 0.42 else p[3]
            if abs(i - (mid - w * 0.2 * slope[j])) < 1.1 and j > h * 0.4 and n < 0.55: c = p[2]
            edge = snow * h * (0.72 + 0.55 * math.sin(i * 0.9 + seed) * 0.4 + 0.3 * (n - 0.5))
            if snow and j < edge: c = (SNOW[0] if n > 0.35 else SNOW[1]) if i < mid else (SNOW[2] if n > 0.4 else SNOW[3])
            s.dot(i, j, c)
    return s.finish()


def palm(seed):
    s = Sprite(17, 20); lean = 1 if seed % 2 else -1
    for j in range(13): s.dot(8 + lean * (j * j // 60) * -1, 7 + j, BROWN[0] if j % 3 else BROWN[2]); s.dot(9 + lean * (j * j // 60) * -1, 7 + j, BROWN[1])
    g = LEAF["green"]
    for a, (dx, dy) in enumerate(((-7, 3), (-6, -3), (0, -6), (6, -3), (7, 3))):
        for t in range(9):
            u = t / 8; x = 8 + dx * u; y = 7 + dy * u - 4 * u * (1 - u)
            s.dot(x, y, g[1 if a < 3 else 2]); s.dot(x, y + 1, g[2 if a < 3 else 3])
    return s.finish((40, 44, 34))


def cactus(seed):
    s = Sprite(9, 12); g = pal("8fce6a 4f9a4e 2f6b43 1f4a38")
    s.rect(3, 0, 3, 12, g[1]); s.rect(3, 0, 1, 12, g[0]); s.rect(5, 1, 1, 11, g[2]); s.rect(0, 3, 2, 4, g[1]); s.rect(0, 6, 3, 2, g[1]); s.rect(7, 2, 2, 4, g[2]); s.rect(6, 5, 3, 2, g[2])
    return s.finish((40, 44, 34))


def rock(seed, p=STONE):
    r = np.random.default_rng(seed); w = int(r.integers(6, 11)); s = Sprite(w, 7); s.ball(w / 2 - 0.5, 4, w / 2 - 0.5, 3.4, p, seed, 0.12); return s.finish()


def house(seed, roof=RED, wall=CREAM):
    s = Sprite(16, 16); s.wall(2, 8, 12, 8, wall, 0); s.gable(0, 0, 16, 9, roof); s.door(7, 11, 3, 5); s.rect(4, 11, 2, 2, GOLD[1]); s.rect(11, 11, 2, 2, GOLD[1]); s.rect(11, 0, 2, 4, STONE[2])
    return s.finish()


def windmill(_):
    s = Sprite(22, 26); s.wall(7, 9, 8, 17, CREAM); s.cone(10.5, 4, 11, 6, RED); s.door(9, 21, 4, 5)
    for a in range(4):
        x, y = math.cos(a * math.pi / 2 + 0.6), math.sin(a * math.pi / 2 + 0.6)
        s.line([(11, 9), (11 + x * 10, 9 + y * 10)], BROWN[2]); s.line([(11 + x * 3 - y, 9 + y * 3 + x), (11 + x * 10 - y * 2, 9 + y * 10 + x * 2)], CREAM[0], 2)
    return s.finish()


def ship(_=0):
    s = Sprite(30, 30); s.poly([(2, 20), (28, 20), (24, 27), (7, 27)], BROWN[1]); s.rect(3, 20, 25, 1, BROWN[0]); s.poly([(6, 25), (25, 25), (24, 27), (7, 27)], BROWN[2])
    for x, t, b, w in ((10, 4, 18, 6), (19, 1, 18, 7)):
        s.line([(x, t), (x, 20)], BROWN[2]); s.poly([(x + 1, t + 1), (x + w, t + 5), (x + w, b - 3), (x + 1, b)], CREAM[0]); s.rect(x + 1, (t + b) // 2, w - 2, 2, RED[0]); s.poly([(x - 1, t + 3), (x - 5, b), (x - 1, b)], CREAM[1])
    return s.finish()


def reed(seed):
    s = Sprite(7, 9)
    for i, x in enumerate((1, 3, 5)): s.line([(x, 2 + i % 2), (3, 8)], LEAF["olive"][1 + i % 2]); s.rect(x, 1 + i % 2, 1, 3, BROWN[1])
    return s.im


def flowers(seed):
    s = Sprite(9, 6); r = np.random.default_rng(seed); c = [(255, 230, 110), (255, 150, 170), (240, 240, 255), (240, 90, 80)][seed % 4]
    for _ in range(5): x, y = r.integers(0, 8), r.integers(0, 4); s.dot(x, y, c); s.dot(x, y + 1, LEAF["deep"][2])
    return s.im


# ---------- the sixteen landmarks ----------
def array_kingdom(s):
    for i in range(5):
        x = 2 + i * 12; s.wall(x + 1, 24, 10, 16, CREAM, 0); s.gable(x - 1, 14, 14, 11, RED if i % 2 == 0 else BLUE); s.door(x + 4, 33, 4, 7); s.rect(x + 3, 26, 6, 6, INK); s.text(x + 5, 26, "01234"[i], GOLD[0])
def search_desert(s):
    def pyr(cx, top, base, half):
        for j in range(base - top):
            e = (j + 1) / (base - top) * half
            for i in range(int(cx - e), int(cx + e) + 1):
                lit = i < cx + e * 0.25; c = SAND[0 if lit else 2]
                if j % 4 == 3: c = SAND[1 if lit else 3]
                elif (i + j // 4 * 3) % 7 == 0: c = SAND[1 if lit else 3]
                s.dot(i, top + j, c)
    pyr(48, 16, 38, 13); pyr(25, 2, 40, 24); s.door(21, 31, 7, 9); s.rect(20, 29, 9, 2, GOLD[2]); s.rect(24, 5, 2, 2, GOLD[0])
def sorting_volcano(s):
    m = mountain(46, 34, 5, pal("9a5a50 733f42 512c38 35202e")); s.im.alpha_composite(m, (0, 7)); s.poly([(14, 7), (33, 7), (30, 12), (17, 12)], RED[3]); s.rect(17, 8, 13, 2, GOLD[1]); s.rect(18, 9, 11, 2, (255, 122, 48))
    for x, n in ((20, 21), (24, 29), (28, 16)):
        for j in range(n): q = x + round(math.sin(j * 0.55 + x) * 1.6 + (x - 24) * j * 0.05); s.rect(q, 9 + j, 2, 1, GOLD[1] if j % 5 < 3 else (255, 122, 48)); s.dot(q + 2, 9 + j, RED[1])
    for x, y, q in ((25, 4, 4), (31, 2, 3)): s.ball(x, y, q, q * 0.8, pal("d8cdd2 a99da8 7d7382 5a5264"), x)
    for i in range(4): s.wall(43 + i * 5, 36 - i * 5, 4, 5 + i * 5, DARKROCK); s.rect(43 + i * 5, 36 - i * 5, 4, 1, GOLD[1])
def string_woods(s):
    for i, x in enumerate((8, 23, 38, 53)):
        s.rect(x - 1, 16, 4, 25, BROWN[2]); s.rect(x - 1, 16, 1, 25, BROWN[1]); s.ball(x, 10 + i % 2 * 2, 9, 9, LEAF["deep"], i); s.ball(x - 3, 8 + i % 2 * 2, 5, 4.5, LEAF["green"], i + 9)
    s.line([(8, 22), (23, 25), (38, 25), (53, 22)], CREAM[1])
    for x, y, c in ((12, 25, "N"), (22, 27, "O"), (32, 27, "O"), (42, 25, "N")): s.rect(x, y, 8, 9, CREAM[0]); s.rect(x, y + 8, 8, 1, CREAM[2]); s.text(x + (2 if c == "N" else 3), y + 2, c, RED[2])
def linked_list_riverlands(s):
    s.ball(31, 32, 31, 9, pal("7fdcec 48b4d8 2f8fc0 2f8fc0"), 3, 0.35)
    for x in (9, 31, 53): s.ball(x, 31, 8, 5, LEAF["green"], x); s.wall(x - 4, 21, 8, 9, STONE); s.cone(x - 0.5, 13, 12, 8, TEAL); s.door(x - 1, 26, 3, 4)
    for a in (14, 36):
        for i in range(13): y = 27 - round(math.sin(i / 12 * math.pi) * 5); s.rect(a + i, y, 1, 3, BROWN[0 if i % 3 else 2]); s.dot(a + i, y - 2, BROWN[1])
def stack_fortress(s):
    for x, y, w, h in ((7, 28, 48, 13), (14, 17, 34, 12), (20, 7, 22, 11)): s.wall(x, y, w, h, STONE); s.crenels(x, y, w, STONE); s.rect(x, y + h - 1, w, 1, STONE[3])
    s.door(26, 31, 10, 10); s.line([(29, 32), (29, 40)], BROWN[1]); s.line([(32, 32), (32, 40)], BROWN[1])
    for x in (18, 28, 40): s.rect(x + 1, 21, 2, 4, INK)
    s.rect(30, 10, 2, 4, INK); s.flag(30, -1, RED[0])
def queue_city(s):
    s.tower(32, 14, 9, 27, CREAM, RED, 11); s.tower(52, 14, 9, 27, CREAM, RED, 11); s.wall(41, 20, 11, 21, CREAM); s.crenels(41, 20, 11, CREAM); s.door(42, 27, 9, 14); s.rect(35, 20, 2, 3, INK); s.rect(55, 20, 2, 3, INK)
    for i, c in enumerate((BLUE, GOLD, RED)): x = 1 + i * 10; s.rect(x, 33, 8, 5, c[1]); s.rect(x, 33, 8, 1, c[0]); s.rect(x + 6, 34, 2, 4, c[2]); s.rect(x + 1, 38, 2, 2, INK); s.rect(x + 5, 38, 2, 2, INK)
def hash_harbour(s):
    for i in range(4): x = i * 10; s.wall(x + 1, 20, 9, 16, CREAM if i % 2 else SAND, 0); s.gable(x, 12, 11, 9, GOLD if i == 2 else TEAL); s.rect(x + 2, 22, 6, 7, INK); s.text(x + 4, 23, str(i), GOLD[0]); s.door(x + 4, 31, 3, 5)
    s.rect(0, 36, 62, 3, BROWN[1]); s.rect(0, 36, 62, 1, BROWN[0])
    for x in range(1, 62, 6): s.rect(x, 39, 2, 3, BROWN[3])
    s.im.alpha_composite(ship().crop((3, 0, 30, 30)), (38, 7))
def recursion_mountains(s):
    m = mountain(62, 41, 21, pal("a9b8cc 8394b0 5d6c8d 414d6d"), 0.42); s.im.alpha_composite(m, (0, 0))
    for k, c in enumerate(((41, 44, 66), (120, 170, 200), (41, 44, 66), (160, 215, 225), (41, 44, 66), (255, 240, 170))):
        q = 11 - k * 2
        if q > 0: s.d.pieslice([30 - q, 42 - int(q * 1.7), 30 + q, 42 + int(q * 1.7)], 180, 360, fill=c)
def tree_kingdom(s):
    s.poly([(26, 41), (28, 20), (35, 20), (38, 41), (43, 42), (20, 42)], BROWN[1]); s.poly([(33, 20), (35, 20), (38, 41), (43, 42), (34, 42)], BROWN[2])
    for i, (x, y, q) in enumerate(((13, 18, 11), (49, 18, 11), (31, 11, 15), (21, 9, 9), (41, 9, 9))): s.ball(x, y, q, q * 0.75, LEAF["green"], i)
    for x, y in ((8, 21), (45, 21)): s.wall(x, y, 8, 6, CREAM, 0); s.gable(x - 1, y - 5, 10, 6, RED); s.rect(x + 3, y + 2, 2, 3, GOLD[1]); s.rect(x - 1, y + 6, 10, 1, BROWN[2])
    s.door(28, 32, 6, 10); s.rect(30, 36, 2, 2, GOLD[1])
def trie_grove(s):
    n = {"C": (31, 32), "A": (17, 21), "O": (46, 21), "T": (7, 8), "R": (26, 8), "W": (54, 8)}
    s.rect(29, 34, 5, 8, BROWN[2])
    for a, b in ("CA", "CO", "AT", "AR", "OW"): s.line([n[a], n[b]], BROWN[1], 3)
    for i, (c, (x, y)) in enumerate(n.items()): s.ball(x, y, 7.4, 7, LEAF["gold" if c in "TRW" else "teal"], i, 0.1); s.rect(x - 2, y - 3, 5, 7, CREAM[0]); s.text(x - 1, y - 2, c, INK)
def graph_empire(s):
    n = [(9, 33), (22, 14), (52, 10), (41, 34)]
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 0), (1, 3)): s.line([n[a], n[b]], STONE[3], 5); s.line([(n[a][0], n[a][1] - 1), (n[b][0], n[b][1] - 1)], STONE[0], 3)
    for i, (x, y) in enumerate(n): s.tower(x - 5, y - 3, 11, 10, SAND, (RED, BLUE, PURPLE, TEAL)[i], 9); s.door(x - 1, y + 2, 3, 5)
def dynamic_programming_kingdom(s):
    s.ball(31, 12, 11, 9, PURPLE, 2, 0.05); s.rect(30, 0, 2, 4, GOLD[1]); s.wall(9, 15, 45, 26, CREAM, 0); s.rect(7, 13, 49, 3, PURPLE[1]); s.rect(7, 15, 49, 1, PURPLE[3])
    for j in range(3):
        for i in range(5): on = i + j * 5 < 9; s.rect(12 + i * 8, 18 + j * 8, 6, 6, GOLD[1] if on else PURPLE[2]); s.rect(12 + i * 8, 18 + j * 8, 6, 1, GOLD[0] if on else PURPLE[1])
    s.tower(2, 12, 7, 29, CREAM, PURPLE, 10); s.tower(54, 12, 7, 29, CREAM, PURPLE, 10)
def greedy_kingdom(s):
    r = np.random.default_rng(4)
    for row in range(7):
        half = 5 + row * 4
        for x in range(31 - half, 32 + half, 5): y = 19 + row * 3; x += int(r.integers(-1, 2)); s.d.ellipse([x - 4, y - 2, x + 3, y + 2], fill=GOLD[2]); s.d.ellipse([x - 4, y - 3, x + 3, y + 1], fill=GOLD[1]); s.rect(x - 2, y - 2, 3, 1, GOLD[0])
    s.poly([(18, 3), (24, 9), (31, 0), (38, 9), (44, 3), (41, 17), (21, 17)], GOLD[1]); s.poly([(31, 0), (38, 9), (44, 3), (41, 17), (33, 17)], GOLD[2]); s.rect(21, 14, 20, 3, RED[1]); s.rect(29, 14, 4, 3, BLUE[0])
    for x, y, c in ((12, 33, RED), (45, 30, TEAL), (27, 28, PURPLE)): s.poly([(x, y), (x + 3, y - 3), (x + 6, y), (x + 3, y + 4)], c[0]); s.poly([(x + 3, y - 3), (x + 6, y), (x + 3, y + 4)], c[1])
def bit_lighthouse(s):
    s.ball(23, 38, 19, 6, STONE, 3)
    for j in range(24): half = 5 + j * 0.13; p = RED if j // 5 % 2 else CREAM; [s.dot(i, 12 + j, p[0] if i < 21 else p[1] if i < 25 else p[2]) for i in range(int(23 - half), int(24 + half))]
    s.rect(17, 11, 13, 2, INK); s.rect(19, 5, 9, 6, GOLD[1]); s.rect(20, 5, 3, 6, GOLD[0]); s.cone(23, 0, 13, 5, RED); s.door(21, 30, 4, 6)
    for i, on in enumerate((1, 0, 1, 1)): x = 41 + i * 6; s.rect(x + 1, 32, 1, 9, BROWN[2]); s.rect(x, 27, 4, 5, GOLD[1] if on else DARKROCK[2]); s.rect(x, 27, 2, 2, GOLD[0] if on else DARKROCK[1])
def complexity_citadel(s):
    p = pal("efe6fa c7b8e2 9581bd 655391")
    for x, y, h, rh in ((3, 27, 15, 9), (13, 21, 21, 11), (42, 17, 25, 12), (53, 24, 18, 10)): s.tower(x, y, 8, h, p, PURPLE, rh)
    s.wall(8, 31, 48, 11, p); s.crenels(8, 31, 48, p); s.tower(25, 14, 14, 28, p, PURPLE, 14)
    s.door(28, 31, 8, 11, GOLD[2]); s.rect(29, 33, 6, 9, GOLD[1]); s.rect(31, 35, 2, 7, GOLD[0]); s.rect(31, 19, 2, 5, GOLD[1])
    for x, y in ((6, 33), (16, 27), (45, 23), (56, 30)): s.rect(x, y, 2, 3, GOLD[1])


# slug: (landmark, ground palette, wide spot, tall spot)
LANDS = {
    "array-kingdom": (array_kingdom, "a8d653 8cc447 72b03f 5c9a3b", (120, 384), (52, 428)),
    "search-desert": (search_desert, "fce7a4 f4d584 e8c06a d8a856", (292, 396), (150, 430)),
    "sorting-volcano": (sorting_volcano, "7d5c5c 6a4a50 583c46 47303c", (478, 388), (248, 427)),
    "string-woods": (string_woods, "7dbb4f 63a645 4d903f 3d7b3b", (672, 372), (248, 356)),
    "linked-list-riverlands": (linked_list_riverlands, "9ed46a 7cc05c 63ab52 4f954b", (700, 268), (150, 354)),
    "stack-fortress": (stack_fortress, "d2cf9a b9ba80 a1a46d 888d5e", (536, 282), (52, 356)),
    "queue-city": (queue_city, "dcd98a c6c874 aab364 919d57", (352, 288), (52, 280)),
    "hash-harbour": (hash_harbour, "e9dca0 d8c684 c2ac6c aa9259", (138, 278), (150, 284)),
    "recursion-mountains": (recursion_mountains, "eef6fb d6e6f1 bcd2e4 a3bdd4", (112, 172), (248, 280)),
    "tree-kingdom": (tree_kingdom, "86cc4e 68b545 509e40 3e883c", (276, 184), (248, 204)),
    "trie-grove": (trie_grove, "8fc58a 6fae78 56966a 43805f", (436, 178), (150, 206)),
    "graph-empire": (graph_empire, "eccb92 dcb47a c89b66 b18456", (598, 172), (52, 204)),
    "dynamic-programming-kingdom": (dynamic_programming_kingdom, "f0c4c4 dfa9b2 ca8fa2 b37791", (700, 82), (52, 126)),
    "greedy-kingdom": (greedy_kingdom, "f5dc72 e8c556 d6ab49 bd9140", (520, 76), (150, 128)),
    "bit-lighthouse": (bit_lighthouse, "a9c9a0 8db68c 74a07c 5f8a6e", (338, 78), (248, 120)),
    "complexity-citadel": (complexity_citadel, "d9d0ee c1b4e0 a899cf 8e7fbb", (138, 72), (150, 60)),
}
SLUGS = list(LANDS)
# What grows in each land: (maker, weight)
G = lambda k, lo=5, hi=9: (lambda q: tree(k, lo + q % (hi - lo), q))
HILL = lambda p, sn, lo=22, hi=40: (lambda q: mountain(lo + q % (hi - lo), int((lo + q % (hi - lo)) * 0.78), q, pal(p), sn))
GROWS = {
    0: [(G("green"), 5), (house, 3), (flowers, 4), (rock, 1), (windmill, .5)], 1: [(palm, 2.5), (cactus, 1), (lambda q: rock(q, SAND), 2), (HILL("f0cd88 d9a862 b27f4a 855a3a", 0, 18, 30), .8)],
    2: [(HILL("8f5650 6c3f45 4c2c39 33212e", 0, 20, 36), 4), (lambda q: rock(q, DARKROCK), 3)], 3: [(G("deep", 6, 10), 7), (pine_ := lambda q: pine(9 + q % 6, q), 5), (rock, .6)],
    4: [(reed, 5), (G("green"), 4), (flowers, 3), (rock, 1)], 5: [(HILL("d0b78f a58a6c 776156 524346", 0, 22, 36), 3), (rock, 2), (G("olive"), 3)],
    6: [(lambda q: house(q, (RED, BLUE, GOLD)[q % 3]), 5), (G("olive"), 3), (flowers, 1)], 7: [(lambda q: house(q, TEAL), 4), (palm, 2), (rock, 1)],
    8: [(HILL("a3b2c8 7f90ad 5a698b 3f4a6a", .5, 26, 48), 6), (lambda q: pine(9 + q % 5, q, True), 4)], 9: [(G("green", 6, 10), 7), (G("deep", 6, 10), 5), (flowers, 1)],
    10: [(G("teal", 6, 9), 6), (G("deep"), 4), (rock, .6)], 11: [(HILL("d9a878 b07b58 7f5448 563a3c", 0, 22, 36), 3), (G("autumn"), 4), (house, 2)],
    12: [(G("pink", 5, 9), 7), (flowers, 2), (rock, .6)], 13: [(G("gold", 5, 9), 6), (G("autumn"), 2), (flowers, 2)],
    14: [(pine_, 4), (rock, 3), (G("teal", 5, 8), 2)], 15: [(HILL("b8a8d8 8f7fb8 655690 463b6a", .45, 24, 44), 6), (lambda q: pine(9 + q % 5, q, True), 4)],
}
