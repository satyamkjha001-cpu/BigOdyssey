"""Draws everything outside the map: story scenes, the walkable worlds, Search Desert and the bosses.

Run from the project folder: python3 scripts/art/draw_scenes.py   (needs numpy and Pillow)

It borrows palettes, trees and landmarks from sprites.py, so a land looks the same up close as on the map.
Pictures are drawn small and enlarged with hard edges:
    scene-<land>.webp            480 x 200, behind a land's story and title
    realm-<theme>-<layer>.webp   the walkable world, in layers that repeat sideways
    desert-*.webp, tomb*.webp    Search Desert by day and by night
    show/*                       the treasure chest of the full-screen code run
    show/<land>/<layer>.webp     the land behind that run, and one box of its stone
    golem, king, scorpion, mummy, cobra, djinn, sphinx, scarab, sun, stone-*, hill-*
"""
import math
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from sprites import BAYER, BROWN, CREAM, DARKROCK, GOLD, GROWS, INK, LANDS, LEAF, PURPLE, RED, ROOT, SAND, SLUGS, SNOW, STONE, TEAL, Sprite, fbm, house, mountain, noise, pal, palm, rgb, tree, windmill

# Sky at the top, sky at the horizon, the sun or moon, and whether it is night.
MOODS = {
    "array-kingdom": ("4fa3d1", "d8f0dc", "fff3b0", 0), "search-desert": ("e08a4c", "ffe3a0", "fff6c8", 0), "sorting-volcano": ("2a1a2c", "d8603a", "ffb060", 1),
    "string-woods": ("3f8f8c", "cfe8b4", "f6f7c8", 0), "linked-list-riverlands": ("4ea2d8", "e2f5e0", "ffffff", 0), "stack-fortress": ("6d87a6", "f0e2be", "fff3d0", 0),
    "queue-city": ("d07f5e", "ffe6b0", "fff0c0", 0), "hash-harbour": ("3f93b4", "f4e8c0", "fff6d0", 0), "recursion-mountains": ("5b86b4", "e6f2f8", "ffffff", 0),
    "tree-kingdom": ("4c9fb0", "e6f2b4", "fff8c0", 0), "trie-grove": ("1f3d46", "8fc29a", "f0f4b8", 1), "graph-empire": ("b8694e", "ffdfb0", "ffeab8", 0),
    "dynamic-programming-kingdom": ("7a4f8c", "ffc9c4", "ffe6d0", 0), "greedy-kingdom": ("d08f34", "fff0b0", "fffbd0", 0), "bit-lighthouse": ("101a38", "4f7f9a", "f6f2dc", 1),
    "complexity-citadel": ("2b2350", "d58fae", "ffeccc", 1),
}


# ---------- helpers ----------
def blend(a, b, t): return tuple(int(int(p) + (int(q) - int(p)) * t) for p, q in zip(a, b))


def crisp(im):
    """Doubles a picture while rounding its staircases (the EPX method), so big and small art share one pixel size."""
    a = np.array(im); p = np.pad(a, ((1, 1), (1, 1), (0, 0)), "edge")
    up, down, left, right = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    same = lambda x, y: (x == y).all(-1)
    out = a.repeat(2, 0).repeat(2, 1)
    for (dy, dx), v, h, v2, h2 in (((0, 0), up, left, down, right), ((0, 1), up, right, down, left), ((1, 0), down, left, up, right), ((1, 1), down, right, up, left)):
        pick = same(v, h) & ~same(v, v2) & ~same(h, h2); q = out[dy::2, dx::2]; q[pick] = v[pick]
    return Image.fromarray(out)


def save(im, name, zoom=3):
    im.resize((im.width * zoom, im.height * zoom), 0).save(ROOT / f"public/art/{name}.webp", lossless=True, method=6)


def dither(h, w): return np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]


def sky(w, h, top, low, bands=11, reach=0.85):
    """A gradient in a few flat colours, with a dither pattern where they meet."""
    y = np.mgrid[0:h, 0:w][0] / (h * reach); t = np.clip(np.floor(np.clip(y, 0, 1) * bands + dither(h, w) + 0.5) / bands, 0, 1)[..., None]
    return Image.fromarray((np.array(top) * (1 - t) + np.array(low) * t).astype(np.uint8)).convert("RGBA")


def sun(im, x, y, r, c, night):
    d = ImageDraw.Draw(im); h, w = im.height, im.width; yy, xx = np.mgrid[0:h, 0:w]; far = np.hypot(xx - x, yy - y)
    a = np.array(im); glow = far < r * (1.9 + dither(h, w) * 1.1); a[glow, :3] = (a[glow, :3] * 0.68 + np.array(c) * 0.32).astype(np.uint8); im.paste(Image.fromarray(a))
    d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    if night:
        for dx, dy, q in ((-5, -4, 4), (6, 3, 3), (-3, 7, 2), (4, -8, 2)): d.ellipse([x + dx - q, y + dy - q, x + dx + q, y + dy + q], fill=blend(c, (120, 120, 140), 0.25))


def stars(im, seed, n, reach):
    r = np.random.default_rng(seed)
    for _ in range(n): x, y = int(r.integers(0, im.width)), int(r.random() ** 1.4 * reach); im.putpixel((x, y), (255, 255, 240, 255) if r.random() < 0.6 else (170, 190, 230, 255))


def cloud(im, x, y, size, light, shade):
    """Flat-bottomed puffs. Drawn twice near an edge so that skies can repeat."""
    s = Sprite(size * 3, size + 2); p = [light, light, blend(light, shade, 0.4), blend(light, shade, 0.75)]
    for i, (cx, q) in enumerate(((0.6, 0.45), (1.1, 0.7), (1.7, 0.9), (2.3, 0.55))): s.ball(cx * size, size - q * size * 0.5, q * size * 0.72, q * size * 0.55, p, i, 0.03)
    for dx in (0, -im.width, im.width):
        if -s.w < x + dx < im.width: im.alpha_composite(s.im.crop((max(0, -(x + dx)), 0, s.w, s.h)), (max(0, x + dx), y))


def ridge(im, base, amp, seed, colors, rough=1.0, waves=(2, 3, 5, 9, 17)):
    """A band of hills that lines up with itself at both edges."""
    w, h = im.size; r = np.random.default_rng(seed); x = np.arange(w) / w * 2 * math.pi; line = np.zeros(w)
    for k in waves: line += np.sin(x * k + r.random() * 7) / k ** (1.15 / rough)
    top = (base - (line - line.min()) / (line.max() - line.min()) * amp).astype(int); a = np.array(im); y = np.mgrid[0:h, 0:w][0]
    deep = y - top; tone = np.clip(deep / 13 + dither(h, w) * 0.9, 0, len(colors) - 1).astype(int); on = deep >= 0
    a[on] = np.array([(*c, 255) for c in colors])[tone][on]; edge = (deep == 0) | (deep == 1) & (dither(h, w) > 0); a[edge] = (*blend(colors[0], (255, 255, 230), 0.3), 255)
    im.paste(Image.fromarray(a)); return top


def ground(im, y0, tones, seed, front=0.0):
    """Textured earth from y0 down. Seams are hidden by wrapping the noise."""
    w, h = im.size; n = h - y0; r = np.random.default_rng(seed); cells = 12; g = r.random((n // 10 + 3, cells))
    y, x = np.mgrid[0:n, 0:w]; u, v = x / w * cells, y / 10; xi, yi = u.astype(int), v.astype(int); fx, fy = u - xi, v - yi
    v = (g[yi, xi % cells] * (1 - fx) + g[yi, (xi + 1) % cells] * fx) * (1 - fy) + (g[yi + 1, xi % cells] * (1 - fx) + g[yi + 1, (xi + 1) % cells] * fx) * fy
    t = np.clip(v * 2.6 + y / n * 1.3 + front + dither(n, w) * 0.8, 0, 3.99).astype(int); s = r.random((n, w)); t = np.where(s < 0.03, 3, np.where(s > 0.975, 0, t))
    a = np.array(im); a[y0:, :, :3] = np.array(tones)[t]; a[y0:, :, 3] = 255
    a[y0, :, :3] = blend(tones[0], (255, 255, 240), 0.45); a[y0 + 1, :, :3] = tones[0]; blade = r.random(w) < 0.3; a[y0 - 1, blade] = (*tones[0], 255); im.paste(Image.fromarray(a))


def put(im, art, x, foot, shadow=True):
    """Stands a picture on the ground at x, wrapping around the edges."""
    for dx in (0, -im.width, im.width):
        left, top = x + dx - art.width // 2, foot - art.height
        if left + art.width <= 0 or left >= im.width: continue
        if shadow:
            sh = Image.new("RGBA", (art.width + 6, 9)); ImageDraw.Draw(sh).ellipse([0, 0, art.width + 5, 8], fill=(16, 22, 40, 80)); cut = max(0, -(left - 2)); im.alpha_composite(sh.crop((cut, 0, sh.width, min(9, im.height - foot + 5))), (max(0, left - 2), foot - 5))
        cx, cy = max(0, -left), max(0, -top); im.alpha_composite(art.crop((cx, cy, art.width, art.height)), (max(0, left), max(0, top)))


def haze(art, low, t):
    """Mixes a picture with the colour of the horizon, so it looks further away."""
    q = np.array(art); q[..., :3] = (q[..., :3] * (1 - t) + np.array(low) * t).astype(np.uint8); return Image.fromarray(q)


# ---------- the sixteen story scenes ----------
def scene(slug):
    i = SLUGS.index(slug); top, low, light, night = MOODS[slug]; top, low, light = rgb(top), rgb(low), rgb(light); tones = pal(LANDS[slug][1]); r = np.random.default_rng(i + 40)
    im = sky(480, 200, top, low)
    if night: stars(im, i, 110, 110)
    sun(im, 200 + i * 7 % 40, 38 + i * 5 % 22, 17, light, night)
    pale = blend(low, (255, 255, 255), 0.55) if not night else blend(top, low, 0.55)
    drift = int(r.integers(0, 480))
    for x, y, q in ((40, 26, 16), (128, 62, 11), (300, 20, 14), (392, 48, 18), (452, 16, 10)): cloud(im, (x + drift) % 480, y + int(r.integers(-8, 9)), q, pale, blend(top, low, 0.4))
    # Two rows of distance, each closer to the land's own colours than the last.
    jag = slug in ("recursion-mountains", "sorting-volcano", "stack-fortress", "complexity-citadel", "bit-lighthouse", "graph-empire")
    if jag:
        for k in range(9): m = mountain(int(r.integers(70, 120)), int(r.integers(44, 74)), 50 * i + k, [blend(c, low, 0.5) for c in (pal("b9c6dc 8f9fbe 6b7a9e 525f84") if i in (8, 15) else pal("b98f7a 93695c 6e4a4a 523a42"))], 0.4 if i in (8, 15) else 0); put(im, m, k * 58 + 8, 152, False)
    ridge(im, 146, 30 if not jag else 12, i + 5, [blend(c, low, 0.55) for c in tones[1:]])
    ridge(im, 154, 15, i + 25, [blend(c, low, 0.25) for c in tones[1:]])
    ground(im, 152, tones, i)
    kinds = [k for k in GROWS[i]]; ws = np.array([k[1] for k in kinds], float); ws /= ws.sum()
    # A back row behind the landmark, then a front row at the sides. The middle stays clear for the hero.
    for x in list(range(4, 116, 19)) + list(range(372, 480, 19)):
        art = kinds[r.choice(len(kinds), p=ws)][0](int(r.integers(1, 9999))); put(im, crisp(art), x + int(r.integers(-6, 7)), 157 + int(r.integers(0, 9)))
    s = Sprite(62, 43); LANDS[slug][0](s); put(im, crisp(s.finish()), 288, 172)
    for x in (12, 48, 84, 396, 432, 468):
        art = kinds[r.choice(len(kinds), p=ws)][0](int(r.integers(1, 9999))); put(im, crisp(art), x + int(r.integers(-8, 9)), 194 + int(r.integers(0, 5)))
    save(im.convert("RGB"), f"lands/{slug}")


# ---------- the walkable worlds ----------
def realm(theme):
    meadow = theme == "meadow"; clear = lambda h: Image.new("RGBA", (480, h))
    top, low = (rgb("4fa3d1"), rgb("d8f0dc")) if meadow else (rgb("3c9cc0"), rgb("ffe9b0")); tones = pal(LANDS["array-kingdom" if meadow else "search-desert"][1])
    im = sky(480, 250, top, low)
    for x, y, q in ((20, 40, 18), (118, 78, 13), (190, 22, 12), (330, 34, 20), (420, 84, 14)): cloud(im, x, y, q, (255, 255, 255), blend(top, low, 0.35))
    save(im.convert("RGB"), f"worlds/realm-{theme}-sky", 2)
    far = clear(130); ridge(far, 62, 40, 3, [blend(c, low, 0.6) for c in tones[1:]])
    line = ridge(far, 84, 26, 8, [blend(c, low, 0.38) for c in tones[1:]])
    for k, x in enumerate((30, 74, 150, 196, 268, 330, 372, 440)): art = (windmill(0) if k == 3 else tree("green", 6, k) if k % 2 else house(k)) if meadow else (palm(k) if k % 2 else mountain(44, 30, k, pal("f6dc9c e8bf7c c8955c a4744a"))); put(far, art, x, int(line[x]) + 5, False)
    save(far, f"worlds/realm-{theme}-far", 2)
    mid = clear(130); line = ridge(mid, 112, 14, 21, [blend(c, low, 0.12) for c in tones[1:]])
    r = np.random.default_rng(2)
    for k, x in enumerate(range(18, 480, 44)):
        if meadow: art = house(k, (RED, TEAL, GOLD)[k // 3 % 3]) if k % 3 == 0 else tree(("green", "deep")[k % 2], 7 + k % 3, k)
        else:
            if k % 4 == 0: s = Sprite(62, 43); LANDS["search-desert"][0](s); art = s.finish()
            else: art = palm(k)
        # A little haze, so that scenery never competes with the stones in front of it.
        q = np.array(crisp(art)); q[..., :3] = (q[..., :3] * 0.68 + np.array(low) * 0.32).astype(np.uint8); art = Image.fromarray(q)
        put(mid, art, x + int(r.integers(-6, 7)), min(126, int(line[x]) + 9))
    save(mid, f"worlds/realm-{theme}-mid", 2)
    g = clear(60); ground(g, 3, tones, 9, 0.2); save(g, f"worlds/realm-{theme}-ground", 2)
    # A hill to climb: turf above, layered earth and buried rocks below. The game shows only the part above the ground.
    s = Sprite(140, 72); earth = BROWN if meadow else SAND[1:] + [rgb("6d4628")]; q = fbm(72, 140, 12, 5)
    for j in range(72):
        for x in range(140):
            turf = 5 + (x * 5 % 7 < 3) + (x * 3 % 11 < 2) * 2; deep = q[j, x] * 2.2 + j / 72 * 0.9 + (x > 118) * 0.7 - (x < 7) * 0.6
            s.dot(x, j, blend(tones[0], (255, 255, 230), 0.35) if j == 0 else tones[0] if j < 3 else tones[1] if j < turf - 1 else tones[3] if j < turf + 1 else earth[0 if deep < 0.8 else 1 if deep < 1.7 else 2])
    for k in range(13):
        x, j = 10 + (k * 47) % 119, (18, 41, 29, 60, 22, 50, 35)[k % 7] + k % 4; s.ball(x, j, 5 + k % 3, 3 + k % 2, STONE if meadow else SAND, k, 0.08); s.line([(x - 4, j + 4 + k % 2), (x + 4, j + 4 + k % 2)], earth[3])
    save(s.finish(), f"worlds/hill-{theme}", 4)
    # A standing stone with a dark plate where its number appears.
    p = STONE if meadow else SAND; s = Sprite(44, 56)
    for j in range(56):
        half = 18 if j > 16 else 18 * math.sqrt(max(0, 1 - ((16 - j) / 16) ** 2))
        for x in range(int(22 - half), int(22 + half)): t = (x - 4) / 36; c = 0 if t < 0.18 or j < 4 and t < 0.6 else 1 if t < 0.66 else 2; s.dot(x, j, p[min(3, c + ((x * 13 + j * 29) % 37 == 0))])
    s.rect(8, 16, 28, 20, p[3]); s.rect(9, 17, 26, 18, INK); s.rect(9, 17, 26, 1, (50, 44, 62))
    for x, y in ((9, 41), (10, 42), (11, 42), (12, 43), (11, 44), (33, 44), (32, 45), (31, 46), (32, 47)): s.dot(x, y, p[3])
    for x in range(2, 43): n = 2 + (x * 11 % 5); s.rect(x, 56 - n, 1, n, (LEAF["green"] if meadow else SAND)[0 if n > 4 else 1 if x < 28 else 2])
    save(s.finish(), f"worlds/stone-{theme}", 4)


# ---------- Search Desert ----------
def desert(name):
    night = name == "night"; top, low = (rgb("1c1540"), rgb("f0704a")) if night else (rgb("3c9cc0"), rgb("ffe9b0")); im = sky(480, 200, top, low)
    if night: stars(im, 5, 170, 120)
    for x, y, q in ((60, 60, 15), (210, 34, 18), (350, 66, 13)): cloud(im, x, y, q, (255, 255, 255) if not night else rgb("8a4a78"), blend(top, low, 0.4))
    save(im.convert("RGB"), f"desert/desert-sky-{name}")
    land = Image.new("RGBA", (480, 200)); tone = (lambda c, t=0: blend(blend(c, rgb("5a2450"), 0.52), low, t)) if night else (lambda c, t=0: blend(c, low, t))
    for x, half, y in ((112, 46, 138), (208, 28, 138), (392, 36, 138), (270, 18, 138)):
        s = Sprite(half * 2 + 2, half + 4)
        for j in range(half + 2):
            for i in range(half - j, half + j + 1) if j <= half else (): lit = i < half + j * 0.3; c = SAND[0 if lit else 2]; c = SAND[1 if lit else 3] if j % 5 == 4 or (i + j // 5 * 4) % 9 == 0 else c; s.dot(i, j, tone(c, 0.18))
        put(land, s.im, x, y, False)
    ridge(land, 146, 18, 4, [tone(c, 0.15) for c in SAND[:3]]); ridge(land, 160, 14, 9, [tone(c) for c in SAND[:3]])
    for x in (24, 52, 300, 330, 460): a = np.array(crisp(palm(x))); a[..., :3] = [[tone(tuple(q)) for q in row] for row in a[..., :3]] if night else a[..., :3]; put(land, Image.fromarray(a), x, 166, False)
    ridge(land, 182, 9, 14, [tone(c) for c in SAND[1:]]); save(land, f"desert/desert-land-{name}")


def tomb():
    """The doorway of a tomb, the slab that closes it, and the rival scarab."""
    s = Sprite(56, 82); p = pal("ffc98a e8965a bb653c 85402e")
    for j in range(9, 82): e = int((82 - j) * 0.055); s.wall(3 + e, j, 50 - 2 * e, 1, p, 0)
    for j in range(13, 82, 8):
        for x in range(4, 52): s.dot(x, j, p[2] if x < 40 else p[3])
        for x in range(8 + (j // 8 % 2) * 6, 52, 12): s.rect(x, j, 1, 8, p[2] if x < 40 else p[3])
    s.wall(0, 1, 56, 9, p, 0); s.rect(2, 0, 52, 1, p[0]); s.rect(0, 9, 56, 2, p[3]); s.rect(0, 1, 38, 1, p[0])
    s.rect(7, 13, 42, 14, p[3]); s.rect(8, 14, 40, 12, CREAM[0]); s.rect(8, 25, 40, 1, CREAM[2]); s.rect(11, 29, 34, 53, INK)
    for q, c in ((14, rgb("6b2f2a")), (10, rgb("b5532f")), (6, rgb("f0913f"))): s.d.pieslice([28 - q, 82 - q * 2, 27 + q, 82 + q * 2], 180, 360, fill=c)
    s.rect(4, 40, 3, 2, GOLD[1]); s.rect(49, 40, 3, 2, GOLD[2]); s.rect(4, 60, 3, 2, GOLD[1]); s.rect(49, 60, 3, 2, GOLD[2]); save(s.im, "desert/tomb", 4)
    s = Sprite(32, 52); p = pal("ffdf9e eebb70 cd8f4c 9c6236"); s.wall(0, 0, 32, 52, p, 0); s.rect(0, 0, 32, 2, p[3]); s.rect(0, 0, 1, 52, p[0])
    for j, row in enumerate(("..............", "....######....", "..##......##..", "##...####...##", "#...######...#", "##...####...##", "..##......##..", "....######....", "......#..#....", ".....##...##..", ".....#.....##.")):
        for x, ch in enumerate(row):
            if ch == "#": s.dot(9 + x, 10 + j, p[3])
    for j in (28, 34, 40, 46): s.rect(6, j, 20, 1, p[3]); s.rect(6, j + 1, 20, 1, p[0]); s.rect(8 + j % 9, j - 2, 2, 2, p[3])
    save(s.im, "desert/tomb-door", 4)
    s = Sprite(28, 18)
    for x, y, u, v in ((8, 13, 4, 17), (13, 14, 12, 17), (18, 14, 20, 17), (21, 12, 25, 16)): s.line([(x, y), (u, v)], INK)
    s.ball(12, 9, 11, 7, TEAL, 3, 0.05); s.line([(12, 2), (11, 9), (14, 15)], TEAL[3]); s.ball(23, 9, 4, 4, pal("3a99a0 25757a 184d58 0e2f3a"), 1, 0.05); s.rect(24, 7, 2, 2, GOLD[0]); s.line([(25, 5), (27, 3)], INK); save(s.finish(), "desert/scarab", 4)


# ---------- bosses and the guide ----------
def block(s, x, y, w, h, p, seed=0):
    """A chipped stone block, lit from the top left."""
    r = np.random.default_rng(seed + x * 31 + y)
    for j in range(h):
        for i in range(w):
            if (min(i, w - 1 - i) + min(j, h - 1 - j)) < 2: continue
            t = i / w * 0.65 + j / h * 0.5 + (r.random() - 0.5) * 0.12; s.dot(x + i, y + j, p[0] if t < 0.24 or j == 0 else p[1] if t < 0.6 else p[2] if t < 0.96 else p[3])
    for _ in range(w * h // 90): i, j = int(r.integers(3, w - 4)), int(r.integers(3, h - 3)); s.dot(x + i, y + j, p[3]); s.dot(x + i + 1, y + j, p[3]); s.dot(x + i + 1, y + j + 1, p[2])


def golem(king=False):
    s = Sprite(76, 78); p = pal("d6c8f0 a892d4 7862ac 4c3c7c") if king else STONE; o = 10; glow = (GOLD[0], GOLD[1], rgb("ff7a2a"))
    if king: s.poly([(14, o + 22), (62, o + 22), (72, 74), (4, 74)], RED[2]); s.poly([(14, o + 22), (22, o + 22), (14, 74), (4, 74)], RED[1]); s.rect(4, 73, 68, 3, CREAM[0]); [s.rect(x, 74, 1, 1, INK) for x in range(8, 70, 7)]
    block(s, 20, o + 50, 14, 17, p, 1); block(s, 42, o + 50, 14, 17, p, 2); block(s, 17, o + 60, 18, 7, p, 3); block(s, 41, o + 60, 19, 7, p, 4)
    block(s, 1, o + 24, 15, 16, p, 5); block(s, 0, o + 38, 16, 19, p, 6); block(s, 60, o + 24, 15, 16, p, 7); block(s, 60, o + 38, 16, 19, p, 8)
    for x in (3, 7, 11, 63, 67, 71): s.rect(x, o + 52, 1, 5, p[3])
    block(s, 14, o + 20, 48, 34, p, 9); block(s, 23, o + 1, 30, 22, p, 10)
    s.rect(26, o + 6, 24, 3, p[2]); s.poly([(27, o + 8), (36, o + 11), (36, o + 13), (28, o + 13)], INK); s.poly([(48, o + 8), (40, o + 11), (40, o + 13), (47, o + 13)], INK)
    for x in (31, 42): s.rect(x, o + 10, 3, 3, glow[2]); s.rect(x, o + 10, 2, 2, glow[0])
    s.rect(31, o + 17, 14, 2, INK); s.rect(33, o + 17, 2, 1, p[0]); s.rect(40, o + 17, 2, 1, p[0])
    crack = [(33, o + 26), (39, o + 32), (34, o + 38), (41, o + 43), (37, o + 50)]; s.line(crack, rgb("c0392b"), 3); s.line(crack, glow[2]); s.line(crack[1:4], glow[0])
    if king:
        s.poly([(22, 13), (20, 0), (28, 6), (37, -3), (47, 6), (55, 0), (53, 13)], GOLD[1]); s.poly([(37, -3), (47, 6), (55, 0), (53, 13), (40, 13)], GOLD[2]); s.rect(22, 10, 32, 3, GOLD[0]); s.rect(36, 6, 4, 4, RED[0]); s.rect(27, 8, 2, 2, TEAL[0]); s.rect(47, 8, 2, 2, TEAL[1])
    else:
        for x, y, q in ((17, o + 21, 4), (24, o + 20, 3), (58, o + 23, 3), (48, o + 1, 4), (6, o + 24, 3)): s.ball(x, y, q + 1, q * 0.7, LEAF["green"], x, 0.1)
        s.rect(50, o - 4, 1, 4, LEAF["deep"][2]); s.rect(49, o - 6, 3, 2, rgb("ff9ab0"))
    save(s.finish(), "bosses/king" if king else "bosses/golem", 4)


def scorpion():
    s = Sprite(84, 70); p = pal("ff9a62 d9572f a5352a 6a1f2a")
    for x, u, v in ((28, 18, 66), (36, 30, 68), (46, 48, 68), (54, 62, 67)): s.line([(x, 52), ((x + u) // 2 - 2, 54), (u, v)], p[3], 3); s.line([(x, 51), ((x + u) // 2 - 2, 53)], p[2])
    for k in range(9): a = -0.3 + k * 0.46; s.ball(58 + math.cos(1.2 - a) * 17 + k * 0.4, 30 + math.sin(1.2 - a) * 20, 6.4 - k * 0.32, 5.8 - k * 0.3, p, k, 0.06)
    s.poly([(51, 9), (45, 8), (38, 12), (33, 25), (42, 18), (51, 17)], GOLD[1]); s.poly([(45, 8), (38, 12), (33, 25), (39, 15)], GOLD[0])
    for k, x in enumerate((60, 52, 44, 36)): s.ball(x, 48 - (k == 1), 11 - abs(k - 1.5), 10, p, k + 20, 0.06); s.line([(x + 6, 40), (x + 7, 54)], p[3])
    s.ball(24, 48, 11, 9.5, p, 40, 0.05); s.poly([(16, 43), (22, 45), (22, 48), (17, 48)], INK); s.poly([(32, 43), (26, 45), (26, 48), (31, 48)], INK); s.rect(18, 45, 3, 3, GOLD[0]); s.rect(27, 45, 3, 3, GOLD[0]); s.rect(21, 53, 7, 2, INK); s.dot(22, 53, CREAM[0]); s.dot(26, 53, CREAM[0])
    for pts, x, y in (([(18, 55), (9, 58), (7, 46)], 7, 38), ([(26, 56), (20, 63), (10, 62)], 7, 59)):
        s.line(pts, p[3], 5); s.line(pts, p[1], 3); s.ball(x, y, 7, 7, p, x, 0.05); s.poly([(x - 1, y - 8), (x + 3, y - 8), (x + 1, y)], (0, 0, 0, 0))
    save(s.finish(), "bosses/scorpion", 4)


def mummy():
    """A temple guard wrapped in bandages, with one bright eye showing."""
    s = Sprite(66, 80); p = pal("f7ecd0 dcc9a0 b39a72 7d664c")
    def wrap(x, y, w, h, k):
        s.rect(x, y, w, h, p[1]); s.rect(x + w - w // 3, y, w // 3, h, p[2]); s.rect(x, y, 2, h, p[0])
        for j in range(3, h, 5): s.line([(x, y + j + k % 3), (x + w - 1, y + j - 2 + k % 3)], p[3])
    wrap(19, 54, 12, 24, 0); wrap(36, 54, 12, 24, 2); s.rect(17, 74, 15, 5, p[2]); s.rect(35, 74, 15, 5, p[2])
    wrap(15, 26, 36, 30, 1); wrap(3, 27, 12, 13, 2); wrap(2, 38, 11, 20, 0); wrap(51, 27, 12, 13, 1); wrap(53, 38, 11, 20, 2)
    s.poly([(4, 56), (0, 72), (3, 73), (9, 57)], p[1]); s.poly([(58, 57), (64, 68), (61, 70), (54, 58)], p[2])
    wrap(20, 3, 27, 24, 0); s.rect(18, 7, 3, 16, p[1]); s.rect(46, 7, 3, 16, p[2])
    s.rect(22, 11, 23, 6, INK); s.rect(26, 12, 5, 4, TEAL[0]); s.rect(28, 13, 2, 2, (255, 255, 255)); s.rect(37, 13, 4, 2, TEAL[1]); s.line([(21, 10), (45, 7)], p[0], 2); s.rect(29, 21, 10, 2, INK)
    # A gold collar, a belt with a blue stone and a small crown.
    s.poly([(17, 26), (49, 26), (44, 33), (22, 33)], GOLD[1]); s.line([(20, 30), (46, 30)], TEAL[1], 2); s.rect(15, 50, 36, 5, GOLD[1]); s.rect(15, 54, 36, 1, GOLD[2]); s.ball(33, 52, 4, 4, TEAL, 2, 0.03)
    s.rect(20, 1, 27, 4, GOLD[1]); s.rect(20, 1, 27, 1, GOLD[0]); s.poly([(31, 1), (33, -4), (36, 1)], GOLD[0]); s.rect(32, 1, 3, 3, RED[0])
    save(s.finish(), "bosses/mummy", 4)


def cobra():
    """A sand cobra, reared up over its own coils."""
    s = Sprite(80, 78); p = pal("e6d36a b99a35 7d6a2c 4b4424"); belly = pal("fff0bd ecd08a c79f58 8f6c3c")
    for x, y, rx, ry, k in ((40, 69, 36, 8, 1), (42, 61, 28, 7, 2), (43, 54, 19, 6, 3)):
        s.ball(x, y, rx, ry, p, k, 0.05)
        for a in range(-3, 4): s.poly([(x + a * rx // 4 - 2, y - 2), (x + a * rx // 4 + 1, y - 5), (x + a * rx // 4 + 4, y - 2), (x + a * rx // 4 + 1, y + 1)], RED[1])
    s.poly([(68, 66), (78, 58), (79, 52), (74, 57), (64, 62)], p[1])
    s.poly([(34, 54), (30, 34), (44, 34), (52, 54)], p[2]); s.poly([(35, 54), (32, 34), (41, 34), (46, 54)], belly[1])
    # The open hood, with the striped belly in front.
    s.poly([(36, 8), (20, 18), (14, 30), (24, 42), (36, 47), (50, 42), (60, 30), (54, 18), (42, 8)], p[1]); s.poly([(46, 10), (54, 18), (60, 30), (50, 42), (38, 47), (47, 32)], p[2]); s.line([(20, 18), (14, 30), (24, 42)], p[0], 2)
    s.poly([(31, 22), (44, 22), (43, 46), (32, 46)], belly[1]); s.rect(31, 22, 3, 22, belly[0])
    for y in range(26, 54, 4): s.line([(32, y), (43, y)], belly[2])
    for x in (19, 50): s.ball(x + 2, 29, 4, 5, RED, x, 0.03); s.rect(x + 1, 27, 2, 3, GOLD[0])
    s.ball(37, 13, 12, 10, p, 9, 0.04); s.poly([(27, 8), (35, 12), (35, 15), (28, 14)], INK); s.poly([(47, 8), (39, 12), (39, 15), (46, 14)], INK); s.rect(30, 11, 3, 3, RED[0]); s.rect(42, 11, 3, 3, RED[0])
    s.rect(31, 18, 13, 3, INK); s.poly([(32, 18), (34, 18), (33, 24)], (255, 255, 255)); s.poly([(41, 18), (43, 18), (42, 24)], (255, 255, 255)); s.line([(37, 20), (37, 26), (34, 29)], RED[0]); s.line([(37, 26), (40, 29)], RED[0])
    save(s.finish(), "bosses/cobra", 4)


def djinn():
    """A djinn of hot air and dry sand, rising out of an empty jug."""
    s = Sprite(80, 84); p = pal("ffd98a f39a4a c55a3a 7a2f3c"); skin = pal("7fe0cf 3aa99f 25757a 184d58")
    # The jug, then the twisting tail that comes out of it.
    s.ball(40, 75, 13, 8, BROWN, 3, 0.05); s.rect(34, 64, 12, 5, BROWN[1]); s.rect(42, 64, 4, 5, BROWN[2]); s.rect(32, 63, 16, 2, BROWN[0])
    for k, (x, y, r) in enumerate(((40, 61, 4), (44, 57, 6), (43, 52, 9), (37, 47, 11), (39, 41, 14))): s.ball(x, y, r, r * 0.6, p, k, 0.07)
    # Arms folded wide, chest, sash and head.
    for side in (-1, 1):
        x = lambda out: 40 + side * out
        s.line([(x(13), 25), (x(27), 32), (x(31), 16)], skin[3], 9); s.line([(x(13), 25), (x(27), 32), (x(31), 16)], skin[1] if side < 0 else skin[2], 7); s.ball(x(31), 13, 5, 5, skin, 7 + side, 0.04); s.line([(x(28), 21), (x(34), 21)], GOLD[1], 3)
    s.poly([(24, 20), (56, 20), (52, 40), (28, 40)], skin[1]); s.poly([(46, 20), (56, 20), (52, 40), (42, 40)], skin[2]); s.line([(33, 29), (39, 31), (46, 29)], skin[3]); s.line([(40, 22), (40, 38)], skin[2])
    s.rect(27, 37, 26, 5, RED[1]); s.rect(27, 37, 26, 1, RED[0]); s.rect(37, 36, 6, 7, GOLD[1])
    s.ball(40, 11, 10, 10, skin, 5, 0.04); s.poly([(31, 7), (38, 10), (38, 13), (32, 11)], INK); s.poly([(49, 7), (42, 10), (42, 13), (48, 11)], INK); s.rect(34, 9, 3, 2, GOLD[0]); s.rect(43, 9, 3, 2, GOLD[0])
    s.poly([(34, 15), (46, 15), (44, 19), (36, 19)], INK); s.rect(36, 15, 2, 1, (255, 255, 255)); s.rect(42, 15, 2, 1, (255, 255, 255)); s.poly([(37, 20), (43, 20), (40, 28)], INK)
    # The flame on its head needs more room above, so everything moves to a taller canvas first.
    tall = Sprite(80, 92); tall.im.paste(s.im, (0, 8))
    tall.poly([(33, 12), (35, 4), (38, 8), (42, 0), (44, 7), (48, 4), (47, 12)], p[1]); tall.poly([(37, 12), (41, 5), (44, 12)], p[0])
    save(tall.finish(), "bosses/djinn", 4)


def sun_sprite():
    """The sun on its own, so that scenes can move it across the sky."""
    im = Image.new("RGBA", (90, 90)); yy, xx = np.mgrid[0:90, 0:90]; far = np.hypot(xx - 45, yy - 45); a = np.array(im)
    a[far < 36 + dither(90, 90) * 16] = (255, 243, 176, 70); a[far < 20.5] = (255, 243, 176, 255); save(Image.fromarray(a), "worlds/sun")


def chest(is_open):
    """The treasure chest at the end of a search."""
    s = Sprite(56, 50); w, g = BROWN, GOLD
    if is_open:
        s.poly([(6, 6), (50, 6), (52, 20), (4, 20)], w[2]); s.rect(6, 6, 44, 2, g[1]); s.rect(4, 18, 48, 3, g[2]); s.rect(8, 9, 40, 9, w[3])
        for k in range(26): x, y = 7 + (k * 17) % 42, 23 - (k * 7) % 6 + abs(28 - (7 + (k * 17) % 42)) // 7; s.ball(x, y, 3, 2.4, g, k, 0.05)
        for x, y, p in ((18, 17, RED), (36, 18, TEAL), (27, 14, PURPLE)): s.poly([(x, y), (x + 3, y - 3), (x + 6, y), (x + 3, y + 4)], p[0]); s.poly([(x + 3, y - 3), (x + 6, y), (x + 3, y + 4)], p[1])
    else:
        for j in range(13):
            e = int(9 * (1 - (j / 13)) ** 2); s.rect(4 + e, 12 + j, 48 - 2 * e, 1, w[0] if j < 3 else w[1]); s.rect(36, 12 + j, 16 - e, 1, w[2])
        s.rect(4, 23, 48, 3, g[1])
    s.rect(4, 25, 48, 21, w[1]); s.rect(38, 25, 14, 21, w[2])
    for y in (31, 38): s.rect(4, y, 48, 1, w[3])
    for x in (4, 25, 46): s.rect(x, 25, 6, 21, g[1]); s.rect(x + 4, 25, 2, 21, g[2]); s.rect(x, 25, 1, 21, g[0])
    s.rect(4, 44, 48, 2, g[2]); s.rect(23, 26, 10, 9, g[0]); s.rect(30, 26, 3, 9, g[2]); s.rect(27, 29, 2, 4, INK)
    save(s.finish(), "show/chest-open" if is_open else "show/chest", 4)


# What the boxes of each land are cut from: four shades, light to dark.
ROCKS = {
    "array-kingdom": STONE, "search-desert": SAND, "sorting-volcano": pal("b98a86 8a6064 624049 3f2835"), "string-woods": BROWN, "linked-list-riverlands": pal("d6e6e6 a3bfc4 72929d 4a6674"),
    "stack-fortress": pal("e6e4e4 b7b5bd 86859a 595a72"), "queue-city": pal("f0b08c cc7c5c 9c5444 6a3636"), "hash-harbour": pal("e2bd8a b98a58 8a6040 5a3d2e"), "recursion-mountains": pal("f4fbff c3dbec 8fb0cf 6283a8"),
    "tree-kingdom": pal("d9b076 a87d4a 785433 4d3524"), "trie-grove": pal("a9d0b6 74a58c 4b7a6c 2f5350"), "graph-empire": pal("f2d2a4 cda071 9d724f 6c4a38"), "dynamic-programming-kingdom": pal("fbe3e6 dcb0c4 ab7c9e 764f74"),
    "greedy-kingdom": pal("fff0a4 eec24c c08a2e 85581f"), "bit-lighthouse": pal("bccbd6 869cb0 5b7089 3a4a63"), "complexity-citadel": pal("e6dcf8 b6a4dc 8570b4 57467f"),
}


def backdrop(slug):
    """The land behind the full-screen code run, in layers that repeat sideways, and one box of its stone."""
    i = SLUGS.index(slug); top, low, light, night = MOODS[slug]; top, low, light = rgb(top), rgb(low), rgb(light); tones = pal(LANDS[slug][1]); r = np.random.default_rng(i + 90)
    clear = lambda h: Image.new("RGBA", (480, h)); out = f"show/{slug}"; (ROOT / f"public/art/{out}").mkdir(parents=True, exist_ok=True)
    im = sky(480, 250, top, low)
    if night: stars(im, i, 130, 150)
    # The sun stays near the middle, where a narrow screen still shows it.
    sun(im, 206 + i * 7 % 26, 62 + i * 5 % 12, 15, light, night)
    pale = blend(low, (255, 255, 255), 0.55) if not night else blend(top, low, 0.55)
    for x, y, q in ((20, 46, 17), (118, 82, 12), (170, 30, 11), (330, 40, 18), (420, 88, 13)): cloud(im, x, y + int(r.integers(-6, 7)), q, pale, blend(top, low, 0.4))
    save(im.convert("RGB"), f"{out}/sky", 2)
    kinds = GROWS[i]; ws = np.array([k[1] for k in kinds], float); ws /= ws.sum(); grown = lambda: kinds[r.choice(len(kinds), p=ws)][0](int(r.integers(1, 9999)))
    far = clear(130)
    if slug in ("recursion-mountains", "sorting-volcano", "stack-fortress", "complexity-citadel", "bit-lighthouse", "graph-empire"):
        snow = i in (8, 15); rock = [blend(c, low, 0.5) for c in (pal("b9c6dc 8f9fbe 6b7a9e 525f84") if snow else pal("b98f7a 93695c 6e4a4a 523a42"))]
        for k in range(9): put(far, mountain(int(r.integers(70, 112)), int(r.integers(44, 74)), 50 * i + k, rock, 0.4 if snow else 0), k * 54 + 8, 96, False)
        ridge(far, 88, 12, i + 3, [blend(c, low, 0.5) for c in tones[1:]])
    else:
        ridge(far, 62, 36, i + 3, [blend(c, low, 0.6) for c in tones[1:]]); line = ridge(far, 84, 22, i + 8, [blend(c, low, 0.38) for c in tones[1:]])
        for x in range(26, 480, 62): put(far, haze(grown(), low, 0.45), x + int(r.integers(-9, 10)), int(line[x]) + 5, False)
    save(far, f"{out}/far", 2)
    mid = clear(130); line = ridge(mid, 112, 14, i + 21, [blend(c, low, 0.12) for c in tones[1:]])
    # A little haze, so that scenery never competes with the boxes in front of it. The landmark has the middle to itself.
    for x in list(range(12, 200, 38)) + list(range(356, 480, 38)): put(mid, haze(crisp(grown()), low, 0.3), x + int(r.integers(-6, 7)), min(126, int(line[x]) + 9))
    s = Sprite(62, 43); LANDS[slug][0](s); put(mid, haze(crisp(s.finish()), low, 0.12), 276, min(126, int(line[276]) + 8))
    save(mid, f"{out}/mid", 2)
    g = clear(60); ground(g, 3, tones, i + 9, 0.2); save(g, f"{out}/ground", 2)
    p = ROCKS[slug]; s = Sprite(30, 34); s.wall(0, 0, 30, 34, p, 0); s.rect(0, 0, 30, 2, p[0]); s.rect(0, 32, 30, 2, p[3]); s.rect(28, 0, 2, 34, p[3]); s.rect(0, 0, 1, 34, p[0]); s.rect(4, 7, 22, 18, p[3]); s.rect(5, 8, 20, 16, INK)
    for x, y in ((3, 28), (4, 29), (24, 4), (25, 5), (25, 28), (12, 29), (13, 29)): s.dot(x, y, p[3])
    save(s.finish(), f"{out}/block", 4)


def sphinx():
    s = Sprite(44, 44); gold, blue, skin = GOLD, TEAL, pal("ffc58c e59a58 b96a3c 84452e")
    for j in range(2, 44):
        half = 12 + min(j, 34) * 0.27 if j < 38 else 21
        for x in range(int(22 - half), int(22 + half)): band = (j + abs(x - 22) // 5) % 6 < 2; s.dot(x, j, (gold[1] if x < 28 else gold[2]) if band else (blue[1] if x < 28 else blue[2]))
    s.rect(12, 11, 20, 18, skin[1]); s.rect(27, 11, 5, 18, skin[2]); s.rect(12, 11, 3, 14, skin[0]); s.rect(14, 29, 16, 3, skin[1]); s.rect(26, 29, 4, 3, skin[2]); s.rect(16, 32, 12, 2, skin[2])
    s.rect(10, 6, 24, 5, gold[1]); s.rect(10, 6, 24, 1, gold[0]); s.rect(10, 10, 24, 1, gold[2]); s.rect(20, 1, 4, 7, RED[0]); s.rect(21, 2, 2, 3, gold[0])
    for x in (14, 24): s.rect(x, 15, 6, 1, INK); s.rect(x, 17, 6, 3, (255, 255, 255)); s.rect(x + 2, 17, 2, 3, INK); s.rect(x, 20, 7, 1, INK); s.rect(x + 2, 17, 1, 1, blue[0])
    s.rect(21, 19, 2, 5, skin[2]); s.rect(20, 23, 4, 1, skin[3]); s.rect(18, 26, 8, 1, RED[2]); s.rect(19, 27, 6, 1, RED[0]); s.rect(20, 33, 4, 9, gold[1]); s.rect(23, 33, 1, 9, gold[2]); s.rect(20, 36, 4, 1, blue[2]); s.rect(20, 39, 4, 1, blue[2])
    save(s.finish(), "desert/sphinx", 4)


if __name__ == "__main__":
    # Every picture is independent, so four are drawn at a time.
    with ProcessPoolExecutor(4) as pool:
        jobs = [pool.submit(scene, x) for x in SLUGS] + [pool.submit(realm, t) for t in ("meadow", "desert")] + [pool.submit(desert, n) for n in ("day", "night")] + [pool.submit(f) for f in (tomb, golem, scorpion, mummy, cobra, djinn, sphinx, sun_sprite)] + [pool.submit(golem, True)] + [pool.submit(chest, o) for o in (True, False)] + [pool.submit(backdrop, x) for x in SLUGS]
        for job in jobs: job.result()
