"""Plants for the adventure maps, painted as shaded cut-outs and lit from the left like everything else.

sprite(kind, seed, size) returns the picture, how much the wind moves each point, and where its foot is.
"""
import math
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
from relief import blur, noise

UNIT = 7                                     # Pixels per map unit while drawing.
SUN = np.array([-.56, -.52, .64], np.float32)


def c(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


LEAVES = {"oak": ("5f9136", "4a7c30", "7da845"), "olive": ("93a050", "7b8a42", "abb566"), "teal": ("3d9490", "2f7488", "58ada4"), "autumn": ("d07c30", "b4572b", "dfa040"), "gold": ("e0ac38", "cb8d2e", "ecc957"),
          "cherry": ("eaa7bb", "d888a4", "f6cdd7"), "violet": ("8468b4", "68509c", "a488cc"), "bush": ("709e40", "588830", "8ab450"), "darkoak": ("3f6f46", "31583f", "5a8a55")}
BLOBS = {"tree": [(0, -9.4, 3.6), (-2.6, -7.2, 3.0), (2.7, -7.0, 3.1), (0, -6.2, 3.2), (-1.2, -11.4, 2.4), (1.5, -11.0, 2.2)], "bush": [(0, -1.7, 1.9), (-1.7, -1.2, 1.4), (1.7, -1.3, 1.5)]}


class Brush:
    """A small canvas in map units with its foot at 0, 0."""
    def __init__(s, w, h, q): s.q = q * UNIT; s.w, s.h = int(w * s.q) + 4, int(h * s.q) + 6; s.ox, s.oy = s.w / 2, s.h - 3; s.rgb = np.zeros((s.h, s.w, 3), np.float32); s.a = np.zeros((s.h, s.w), np.float32); v, u = np.mgrid[0:s.h, 0:s.w].astype(np.float32); s.u, s.v = (u + .5 - s.ox) / s.q, (v + .5 - s.oy) / s.q
    def put(s, rgb, a): a = np.clip(a, 0, 1); s.rgb = s.rgb * (1 - a[..., None]) + rgb * a[..., None]; s.a = s.a + a * (1 - s.a)
    def ball(s, x, y, r, col, seed, rough=.3, squash=1.0):
        """A clump of leaves: a sphere whose surface and outline are broken up by noise."""
        u, v = (s.u - x) / r, (s.v - y) / (r * squash); d = u * u + v * v; n = noise(s.h, s.w, max(3, s.q * .85), seed, 3) - .5; n2 = noise(s.h, s.w, max(2, s.q * .38), seed + 7, 2) - .5; z = np.sqrt(np.clip(1 - d, 0, 1))
        lit = np.clip(u * SUN[0] + v * SUN[1] + z * SUN[2] + n * 1.0 + n2 * .7, 0, 1.25); s.put(col * (np.array([.40, .50, .60]) + lit[..., None] * np.array([.98, .90, .60])), (1 - np.sqrt(d) + n * rough + n2 * .22) * r * s.q * .5)
    def trunk(s, x, y0, y1, w0, w1, col):
        t = np.clip((s.v - y0) / (y1 - y0), 0, 1); w = w0 + (w1 - w0) * t; side = (s.u - x) / w; s.put(c(col) * np.clip(.85 - side * .45, .4, 1.25)[..., None], np.where((s.v <= y0) & (s.v >= y1), (1 - abs(side)) * w * s.q, 0))
    def shape(s, pts, col, a=1.0): im = Image.new("L", (s.w * 3, s.h * 3)); ImageDraw.Draw(im).polygon([((x * s.q + s.ox) * 3, (y * s.q + s.oy) * 3) for x, y in pts], fill=255); s.put(np.asarray(col, np.float32), np.asarray(im.resize((s.w, s.h), Image.BOX), np.float32) / 255 * a)


@lru_cache(None)
def sprite(kind, seed, size):
    r = np.random.default_rng(seed * 31 + len(kind)); glow = 0.0
    if kind in LEAVES:
        col = c(LEAVES[kind][seed % 3]); small = kind == "bush"; b = Brush(8 if small else 13.5, 4.5 if small else 15, size)
        if not small: b.trunk(0, 0, -6, .85, .5, "6b4a30"); b.trunk(-.9, -.1, -1, .9, .2, "5d402a"); b.trunk(.9, -.1, -1, .9, .2, "5d402a")
        for i, (x, y, rr) in enumerate(sorted(BLOBS["bush" if small else "tree"], key=lambda t: -t[1])): b.ball(x + r.uniform(-.4, .4), y + r.uniform(-.3, .3), rr * r.uniform(.9, 1.08), col * (.80 + .07 * i), seed * 11 + i)
    elif kind in ("pine", "snowpine", "darkpine"):
        col = c({"pine": "3c7048", "snowpine": "35645a", "darkpine": "2f5160"}[kind]) * r.uniform(.88, 1.16); b = Brush(8, 14, size); b.trunk(0, 0, -2.6, .6, .5, "5d402a"); n = noise(b.h, b.w, max(3, b.q * .6), seed, 3) - .5
        for i in range(4):
            y, w, h = -1.4 - i * 2.5, 3.5 - i * .68, 4.2; t = np.clip((b.v - (y - h)) / h, 0, 1); half = w * t ** .8 * (1 + n * .5) + .05; side = b.u / half; jag = .5 * np.abs(((b.u * 2.1 + seed) % 1) - .5); on = np.where((b.v < y + .25 * (1 - side ** 2) - jag) & (b.v > y - h), (1 - abs(side)) * half * b.q, 0)
            lit = np.clip(.62 - side * .5 + n * .9 - .35 * (1 - t) * 0 + .15 * (t < .5), .2, 1.2); paint = col * (np.array([.5, .58, .68]) + lit[..., None] * np.array([.85, .8, .55])) * (1 - .35 * smooth_(.75, 1.0, t))[..., None]
            if kind == "snowpine": cap = smooth_(.12, -.12, side * .35 + t - .62 + n * .5)[..., None]; paint = paint * (1 - cap) + np.array([.93, .96, 1.0]) * np.clip(.92 - side * .16, .7, 1.05)[..., None] * cap
            b.put(paint, on)
    elif kind == "palm":
        b = Brush(12, 13, size); lean = r.uniform(-1.4, 1.4)
        for i in range(12): t = i / 12; b.shape([(lean * t * t - .45 + t * .12, -t * 8), (lean * t * t + .45 - t * .12, -t * 8), (lean * (t + .1) ** 2 + .42 - t * .12, -(t + .1) * 8), (lean * (t + .1) ** 2 - .42 + t * .12, -(t + .1) * 8)], c("9c7850") * (.86 if i % 2 else 1.05))
        green = c("6fa044") * r.uniform(.9, 1.1)
        for i, a in enumerate((3.5, 5.9, 3.0, 6.5, 4.1, 5.3, 4.7)):
            L = 4.6; dx, dy = math.cos(a), math.sin(a) * .75; top, bot = [], []
            for t in np.linspace(0, 1, 9): x, y = lean + dx * L * t, -8.2 + dy * L * t + 3.6 * t * t; w = .72 * math.sin(math.pi * min(1, t * .85 + .12)); top.append((x, y - w * .55)); bot.append((x, y + w))
            b.shape(top + bot[::-1], green * (.72 + .09 * i) * (1.12 if dx < 0 else .92)); b.shape([(x, y + .1) for x, y in top] + [(x, y + .3) for x, y in top[::-1]], green * 1.35, .6)
        for dx in (-.5, .4): b.ball(lean + dx, -7.7, .5, c("8a5a30"), seed, .05)
    elif kind == "dead":
        b = Brush(8, 9, size); col = c("4a3a38"); b.trunk(0, 0, -7.5, .7, .12, "4a3a38")
        for x, y, h in ((-2.6, -6.4, -3), (2.4, -7.2, -4.2), (1.8, -4.6, -2.4), (-1.4, -8.2, -5.4)): b.shape([(-.12, h), (.14, h - .35), (x, y)], col * (1.15 if x < 0 else .8))
    elif kind == "reed":
        b = Brush(5, 6, size)
        for i in range(9): x = r.uniform(-1.8, 1.8); h = r.uniform(2.4, 4.6); d = r.uniform(-.7, .7); b.shape([(x - .13, 0), (x + .13, 0), (x + d, -h)], c("8fa04e") * r.uniform(.75, 1.25)); (b.shape([(x + d * .8 - .22, -h * .78), (x + d * .8 + .22, -h * .78), (x + d + .2, -h - .5), (x + d - .2, -h - .5)], c("7a5230")) if i % 3 == 0 else None)
    elif kind == "cactus":
        b = Brush(6, 8, size)
        for x, y0, y1, w in ((0, 0, -5.6, .85), (-1.9, -2.2, -4.4, .55), (1.9, -1.8, -4.8, .55)): b.trunk(x, y0, y1, w, w, "6a9a4e"); b.ball(x, y1, w, c("74a656"), seed, .02)
        for x, y in ((-1.1, -2.2), (1.1, -1.8)): b.shape([(x - .9, y - .5), (x + .9, y - .5), (x + .9, y + .45), (x - .9, y + .45)], c("5c8a44"))
    elif kind == "mushroom":
        b = Brush(6, 7, size); col = c(("5fd6c8", "a78af0", "f09ac0")[seed % 3]); b.trunk(0, 0, -3.6, .75, .5, "e9e0cf"); d = np.where(b.v < -2.9, 1 - (b.u / 2.5) ** 2 - ((b.v + 2.9) / 2.4) ** 2, -1); b.put(col * np.clip(.85 - b.u * .13 - (b.v + 3.5) * .10, .5, 1.35)[..., None], d * 9)
        for x, y, q in ((-.9, -4.2, .34), (.7, -4.6, .28), (1.4, -3.5, .26)): b.put(np.array([1, 1, .95], np.float32), (1 - np.hypot(b.u - x, b.v - y) / q) * 4)
        glow = .6
    elif kind == "crystal":
        b = Brush(6, 8, size); col = c(("a58be8", "7ab8ee", "d59af0")[seed % 3]); glow = .35
        for x, h, w, d in ((-1.3, 3.4, .8, -.8), (1.4, 4.0, .85, .9), (0, 6.6, 1.05, .1)): b.shape([(x - w, 0), (x - w * .9 + d, -h * .8), (x + d, -h), (x + d * .9, 0)], col * 1.25); b.shape([(x + d * .9, 0), (x + d, -h), (x + w * .9 + d, -h * .75), (x + w, 0)], col * .72)
    elif kind == "flower":
        b = Brush(6, 3, size)
        for i in range(9): x, y = r.uniform(-2.4, 2.4), r.uniform(-1.2, -.2); b.shape([(x - .06, y), (x + .06, y), (x + .06, y - .7), (x - .06, y - .7)], c("5f8f3e")); b.put(c(("f7d64f", "f07a88", "fbf7ee", "c79af5")[(seed + i // 3) % 4]), (1 - np.hypot(b.u - x, b.v - y + .8) / .42) * 4)
    else: raise KeyError(kind)
    # A thin dark edge on the shaded side ties the plant to the ground.
    foot = np.clip((b.v + 1.0) / 1.0, 0, 1)[..., None] * .35; rgb = np.clip(b.rgb * (1 - foot * (kind != "flower")), 0, 1); return rgb, b.a, np.clip(-b.v / 9, 0, 1) * (0 if kind in ("crystal", "cactus", "mushroom") else 1), glow, b.ox, b.oy


def smooth_(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


PAINTED = {*LEAVES, "pine", "snowpine", "darkpine", "palm", "dead", "reed", "cactus", "mushroom", "crystal", "flower"}
