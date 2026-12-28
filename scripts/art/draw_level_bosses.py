"""Draws the boss at the end of every level: public/art/bosses/levels/<level>.webp.

Run from the project folder: python3 scripts/art/draw_level_bosses.py   (needs numpy and Pillow; add level names to draw only those)

Each kind of body (serpent, beast, robe...) is one function with options. A boss picks a body, colours and its own extras.
"""
import math, sys
from draw_bosses import BONE, IRON, LAVA, NIGHT, WHITE, limb, teeth
from draw_scenes import block
from sprites import BLUE, BROWN, CREAM, DARKROCK, GOLD, INK, LEAF, PURPLE, RED, ROOT, SAND, SNOW, STONE, TEAL, Sprite, pal

FUR = pal("e8a860 c07a3a 8a4f28 583018"); GREY = pal("c8ccd8 959cb0 666c84 42465c"); BARK = pal("b08a5c 7e5c3c 573d2c 38271f"); MOSS = pal("c4dc6a 86a83e 55762e 334c22")
SKIN = pal("ffd9b0 e8ac7c bb7c56 84523c"); ICE = pal("f0fcff b4e4f4 74b4dc 467cb0"); PINK = pal("ffd0dc f094b0 c4607e 8a3c5c"); ORANGE = pal("ffc070 f08838 bc5a24 7c3820")
SEA = pal("9af0d8 45bfae 27877f 175450"); ASH = pal("b8b0b4 827a84 57505e 38323e"); LILAC = pal("e8d8ff bca0ec 8468bc 54408a"); TAN = pal("f0d8a8 cca870 987848 664e30")
KINDS = {}


def level(slug): return lambda f: KINDS.__setitem__(slug, f)
def look(s, pts, c=GOLD[0], w=5, h=4, brow=0):
    """Glowing eyes in dark holes. brow > 0 makes them angry."""
    for i, (x, y) in enumerate(pts):
        s.rect(x - 1, y - 1, w + 2, h + 2, INK); s.rect(x, y, w, h, c); s.rect(x + w // 2 - 1, y + 1, 2, h - 1, INK)
        if brow: m = 1 if i * 2 < len(pts) else -1; s.line([(x - 2, y - 2 - (brow if m < 0 else 0)), (x + w + 1, y - 2 - (brow if m > 0 else 0) + (brow * 2 if m > 0 else 0))] if m > 0 else [(x - 2, y - 2 + brow), (x + w + 1, y - 2 - brow)], INK, 2)
def grin(s, x, y, n, step=4, tall=3): s.rect(x - 1, y - 1, n * step + 2, tall + 3, INK); teeth(s, x, y, n, step, tall)
def fan(s, x, y, a, b, r, n, c): [s.poly([(x, y), (x + math.cos(t) * r, y + math.sin(t) * r), (x + math.cos(t + (b - a) / n) * r, y + math.sin(t + (b - a) / n) * r)], c[i % len(c)]) for i, t in enumerate(a + (b - a) * i / n for i in range(n))]
def star(s, x, y, r, c, n=4): s.poly([(x + math.cos(i * math.pi / n - math.pi / 2) * (r if i % 2 == 0 else r * .35), y + math.sin(i * math.pi / n - math.pi / 2) * (r if i % 2 == 0 else r * .35)) for i in range(2 * n)], c)
def gear(s, x, y, r, p):
    for i in range(8): a = i * math.pi / 4; s.ball(x + math.cos(a) * r, y + math.sin(a) * r, 2.6, 2.6, p, i, .02)
    s.ball(x, y, r, r, p, 1, .05); s.ball(x, y, r * .4, r * .4, DARKROCK, 2, .02)
def crown(s, x, y, w=22, p=GOLD): s.poly([(x - w / 2, y), (x - w / 2 - 2, y - 11), (x - w / 4, y - 5), (x, y - 13), (x + w / 4, y - 5), (x + w / 2 + 2, y - 11), (x + w / 2, y)], p[1]); s.rect(x - w // 2, y - 2, w, 3, p[0]); s.rect(x - 1, y - 7, 3, 3, RED[0])
def tophat(s, x, y, p=NIGHT, band=RED): s.rect(x - 9, y - 14, 18, 13, p[1]); s.rect(x + 3, y - 14, 6, 13, p[2]); s.rect(x - 9, y - 5, 18, 3, band[1]); s.rect(x - 14, y - 2, 28, 3, p[1])
def horns(s, x, y, gap, p=BONE, tall=14, out=8):
    for m in (-1, 1): s.poly([(x + m * gap, y + 4), (x + m * (gap + out), y - tall), (x + m * (gap - 5), y)], p[1 if m < 0 else 2])
def wings(s, x, y, w, h, p, torn=True):
    for m in (-1, 1):
        q = lambda a: x + m * a
        s.poly([(q(4), y + 6), (q(w * .45), y - h * .7), (q(w), y - h * .5), (q(w * .92), y + h * .15), (q(w * .7), y + (h * .05 if torn else h * .3)), (q(w * .55), y + h * .4), (q(w * .35), y + (h * .18 if torn else h * .45)), (q(6), y + h * .5)], p[1 if m < 0 else 2])
        s.line([(q(5), y + 4), (q(w * .45), y - h * .65), (q(w * .97), y - h * .48)], p[0], 2); s.line([(q(w * .45), y - h * .65), (q(w * .55), y + h * .32)], p[3])


def serpent(s, p, belly=CREAM, eye=LAVA[0], hood=None, fins=None, tails=1, tongue=True, fat=1.0):
    for k in range(tails): m = 1 if k == 0 else -1; limb(s, [(50 + m * 20, 88), (50 + m * 38, 82), (50 + m * 44, 68 - k * 6)], 3.6, p); fins and s.poly([(50 + m * 44, 72 - k * 6), (50 + m * 37, 56 - k * 6), (50 + m * 49, 58 - k * 6)], fins[1])
    s.ball(50, 86, 33, 10, p, 1, .06); s.ball(50, 75, 26, 9, p, 2, .06); [s.rect(x, 84, 5, 7, belly[2]) for x in range(30, 70, 9)]; [s.rect(x, 74, 4, 6, belly[2]) for x in range(36, 64, 8)]
    if fins: [s.poly([(62 + i * 2, 62 - i * 11), (76 + i, 55 - i * 11), (62 + i, 52 - i * 11)], fins[1]) for i in range(3)]
    limb(s, [(58, 72), (64, 56), (58, 40), (48, 28)], 8 * fat, p); [s.ball(56 + dx, y, 4, 2.4, belly, y, .02) for dx, y in ((2, 62), (4, 56), (2, 50), (-2, 44), (-6, 38))]
    if hood: s.ball(50, 34, 24, 19, hood, 3, .06); s.ball(50, 38, 11, 14, belly, 4, .05)
    s.ball(44, 24, 17, 12, p, 5, .05); s.ball(32, 28, 12, 7, p, 6, .05); s.poly([(21, 32), (46, 33), (42, 39), (26, 37)], p[2]); s.rect(22, 32, 24, 2, INK); teeth(s, 23, 32, 2, 5, 5)
    if tongue: s.line([(22, 35), (12, 38), (7, 35)], RED[0], 2); s.line([(12, 38), (8, 42)], RED[0])
    look(s, ((36, 19), (48, 19)), eye, 5, 4, 1)


def beast(s, p, belly=CREAM, eye=GOLD[0], ears="fox", tail="bushy", horn=None, snout=12, hump=0, legs=1.0, dark=None):
    d = dark or p
    if tail == "bushy": s.ball(86, 50, 9, 15, p, 1, .3); s.ball(88, 40, 6, 7, belly, 2, .3)
    if tail == "two": [(limb(s, [(78, 58), (x, 44), (x + 4, 30)], 5, p), s.ball(x + 4, 26, 6, 8, belly, 3, .3)) for x in (80, 90)]
    if tail == "thin": limb(s, [(80, 60), (92, 54), (94, 38)], 2, p); s.ball(94, 36, 4, 5, d, 1, .3)
    if tail == "stub": s.ball(84, 54, 6, 5, belly, 1, .3)
    n = 90 - 16 * (1 - legs)
    for x, q in ((44, 2), (76, 2), (38, 1), (70, 1)): limb(s, [(x, 70), (x - 1, 80), (x, n)], 4.4 if q == 1 else 4, d if q == 2 else p); s.rect(x - 5, 90, 10, 4, INK)
    s.ball(58, 62, 26, 16, p, 5, .15); s.ball(56, 71, 20, 6, belly, 6, .1)
    for i in range(hump): s.ball(54 + i * 16, 46, 9, 10, p, 7 + i, .15)
    limb(s, [(38, 58), (32, 46), (28, 38)], 9, p)
    for m, x in ((1, 36), (0, 22)):
        if ears == "fox": s.poly([(x - 6, 26), (x - 2 + m * 4, 6), (x + 8, 24)], p[1 + m]); s.poly([(x - 2, 23), (x + m * 3, 12), (x + 4, 22)], belly[2])
        if ears == "long": s.poly([(x - 4, 26), (x - 2 + m * 8, -1), (x + 6 + m * 6, 2), (x + 6, 26)], p[1 + m]); s.line([(x, 22), (x + 1 + m * 7, 5)], belly[2], 2)
        if ears == "round": s.ball(x + 2, 21, 6, 6, p, 9, .1); s.ball(x + 2, 22, 3, 3, belly, 9, .1)
        if ears == "flop": s.ball(x + (10 if m else -5), 36, 5, 12, d, 9, .1)
    s.ball(28, 34, 16, 13, p, 8, .12); s.ball(28 - snout, 40, 10, 7, belly, 9, .08); s.ball(20 - snout, 37, 4, 3, NIGHT, 1, .02); s.rect(20 - snout, 43, 14, 2, INK); teeth(s, 21 - snout, 44, 3, 4, 3)
    if horn == "ram": [(s.ball(x, 28, 10, 10, BONE, 1, .05), s.ball(x, 29, 6, 6, BROWN, 2, .05), s.ball(x, 29, 3, 3, BONE, 3, .05)) for x in (40, 16)]
    if horn == "fork": [(s.line([(x, 22), (x + dx, 8), (x + dx * 2, -2)], BONE[1], 3), s.line([(x + dx, 9), (x + dx + 8, 1)], BONE[2], 3)) for x, dx in ((34, 5), (22, -5))]
    look(s, ((20, 30), (32, 30)), eye, 5, 4, 1)


def brute(s, p, belly=CREAM, eye=LAVA[0], ears=True, horn=0, snout=None, cloth=BROWN, tusks=False, head=1.0):
    for x in (36, 64): limb(s, [(x, 74), (x, 88)], 7, p); s.rect(x - 9, 89, 18, 6, p[2])
    for m in (-1, 1): q = lambda a: 50 + m * a; limb(s, [(q(22), 46), (q(35), 60), (q(33), 76)], 7, p); s.ball(q(33), 80, 8, 7, p, 2, .1)
    s.ball(50, 58, 27, 25, p, 3, .15); s.ball(50, 64, 17, 16, belly, 4, .1)
    if cloth: s.poly([(27, 72), (73, 72), (70, 86), (58, 82), (50, 90), (42, 82), (30, 86)], cloth[2]); s.rect(26, 70, 48, 4, cloth[1])
    if ears: [s.ball(50 + m * 17, 19, 6, 6, p, 5, .1) for m in (-1, 1)]
    if horn: horns(s, 50, 18, 13, BONE, horn, 13)
    s.ball(50, 28, 19 * head, 16 * head, p, 6, .12)
    if snout: s.ball(50, 35, 12, 8, snout, 7, .06); [s.rect(x, 32, 3, 3, INK) for x in (45, 53)]; s.rect(42, 39, 16, 2, INK)
    else: grin(s, 41, 36, 5)
    if tusks: [s.poly([(x, 40), (x + 5, 40), (x + 2, 31)], BONE[0]) for x in (39, 56)]
    look(s, ((39, 23), (56, 23)), eye, 5, 4, 2)


def rocky(s, p, eye=LAVA[1], glow=None, eyes=2):
    for i, x in enumerate((31, 54)): block(s, x, 74, 16, 21, p, i)
    block(s, 23, 38, 54, 39, p, 9); [block(s, x, y, 17, h, p, x) for x, y, h in ((7, 40, 18), (76, 40, 18), (5, 58, 21), (78, 58, 21))]
    block(s, 34, 14, 32, 26, p, 10)
    if glow: [s.line(k, glow[1], 2) for k in ([(36, 44), (46, 54), (40, 66)], [(62, 42), (56, 52), (64, 62), (58, 72)])]
    s.rect(38, 22, 24, 7, INK); [s.rect(x, 23, 5, 5, eye) for x in ((40, 55) if eyes == 2 else (47,))]; s.rect(41, 34, 18, 3, INK)


def robe(s, p, trim=GOLD, face=None, hood=True, eye=GOLD[0], arms=True, ragged=False, sash=None):
    end = [(16, 95), (24, 88), (32, 96), (41, 88), (50, 96), (59, 88), (68, 96), (77, 88), (84, 95)] if ragged else [(16, 95), (84, 95)]
    s.poly([(34, 40)] + end + [(66, 40)], p[1]); s.poly([(55, 40), (62, 95), (84, 95), (66, 40)], p[2]); s.line([(42, 50), (34, 92)], p[0], 2); s.line([(58, 50), (64, 92)], p[3], 2)
    if not ragged: s.rect(17, 92, 67, 3, trim[1])
    if sash: s.rect(33, 58, 35, 5, sash[1]); s.rect(56, 58, 5, 20, sash[2])
    if arms: [(limb(s, [(50 + m * 16, 44), (50 + m * 29, 58), (50 + m * 32, 66)], 6, p), s.ball(50 + m * 32, 72, 4.5, 4.5, face or BONE, 1, .05)) for m in (-1, 1)]
    if hood: s.poly([(30, 44), (32, 18), (50, 4), (68, 18), (70, 44)], p[1]); s.poly([(54, 6), (68, 18), (70, 44), (60, 44)], p[2]); s.ball(50, 29, 13, 14, face or NIGHT, 3, .04)
    elif face: s.ball(50, 27, 14, 15, face, 3, .06)
    look(s, ((42, 26), (54, 26)), eye, 5, 4, 1)


def bird(s, p, chest=CREAM, beak=ORANGE, neck=0, bill=16, crest=None, spread=True, tail=None, eye=GOLD[0], legs=12, feather=None):
    f = feather or p; top = 40 - neck
    if tail: fan(s, 50, 62, -2.9, -.24, 46, 13, (tail[1], tail[2], tail[0])); [s.ball(50 + math.cos(-2.8 + i * .5) * 38, 62 + math.sin(-2.8 + i * .5) * 38, 4, 4, GOLD, i, .05) for i in range(6)]
    if spread: [[s.poly([(50 + m * 10, 48 + i * 4), (50 + m * (47 - i * 5), 30 + i * 12), (50 + m * (42 - i * 5), 40 + i * 13), (50 + m * 12, 58 + i * 5)], f[1 + (i + (m > 0)) % 3]) for i in range(4)] for m in (-1, 1)]
    for x in (43, 57): s.line([(x, 80), (x, 80 + legs)], beak[2], 3); s.line([(x - 5, 80 + legs), (x + 5, 80 + legs)], beak[1], 3)
    s.ball(50, 66, 19, 19, p, 2, .15); s.ball(48, 70, 12, 13, chest, 3, .15)
    limb(s, [(50, 54), (55, 44), (48, top - 8)], 5 if neck else 11, p)
    if not spread: s.ball(64, 66, 9, 15, f, 4, .1)
    if crest: [s.poly([(48 + i * 4, top - 20), (52 + i * 8, top - 38 + abs(i) * 4), (54 + i * 4, top - 19)], crest[1 + abs(i) % 2]) for i in (-1, 0, 1, 2)]
    s.ball(48, top - 12, 14, 12, p, 5, .1); s.poly([(40, top - 13), (36 - bill, top - 7), (40, top - 3)], beak[1]); s.poly([(40, top - 8), (36 - bill, top - 7), (40, top - 3)], beak[2]); look(s, ((40, top - 18), (51, top - 18)), eye, 5, 5, 1)


def bug(s, p, back, legs=3, eye=LAVA[0], jaws=True, spots=None, horn=None):
    for i in range(legs):
        for m in (-1, 1): q = lambda a: 50 + m * a; s.line([(q(18), 54 + i * 11), (q(35), 46 + i * 13), (q(42), 60 + i * 13)], p[2], 4); s.line([(q(18), 53 + i * 11), (q(35), 45 + i * 13)], p[0])
    s.ball(50, 64, 27, 29, back, 2, .08); s.line([(50, 38), (50, 92)], back[3], 2)
    if spots: [s.ball(x, y, 5, 5, spots, x, .05) for x, y in ((36, 56), (64, 56), (33, 72), (67, 72), (41, 84), (59, 84))]
    if horn: s.poly([(45, 26), (48, -1), (56, 8), (53, 14), (56, 26)], horn[1])
    s.ball(50, 32, 17, 12, p, 3, .06)
    if jaws: [s.poly([(50 + m * 5, 40), (50 + m * 18, 46), (50 + m * 4, 54), (50 + m * 10, 46)], BONE[1]) for m in (-1, 1)]
    [s.line([(50 + m * 8, 23), (50 + m * 16, 11), (50 + m * 24, 9)], p[1], 2) for m in (-1, 1) if not horn]
    look(s, ((39, 29), (56, 29)), eye, 6, 5, 1)


def imp(s, p, wing, eye=GOLD[0], horn=12, belly=None, tail=True):
    wings(s, 50, 50, 46, 44, wing)
    if tail: limb(s, [(56, 80), (74, 86), (82, 74)], 2, p); s.poly([(78, 74), (84, 62), (89, 74)], p[1])
    for x in (42, 58): limb(s, [(x, 78), (x - 2, 90)], 3.4, p); s.rect(x - 7, 91, 11, 3, p[2])
    s.ball(50, 68, 14, 16, p, 1, .1); belly and s.ball(50, 71, 9, 11, belly, 2, .1)
    for m in (-1, 1): limb(s, [(50 + m * 12, 62), (50 + m * 24, 70), (50 + m * 25, 58)], 3, p)
    horns(s, 50, 24, 13, BONE, horn, 7); [s.poly([(50 + m * 16, 32), (50 + m * 33, 26), (50 + m * 18, 42)], p[2]) for m in (-1, 1)]
    s.ball(50, 36, 20, 16, p, 3, .1); look(s, ((38, 31), (56, 31)), eye, 7, 5, 2); grin(s, 40, 43, 5)


def blob(s, p, eye=WHITE, seed=1, bubbles=None):
    s.ball(50, 68, 40, 32, p, seed, .1); s.rect(10, 70, 80, 24, p[1]); [s.ball(x, 92, 9, 5, p, x, .1) for x in (14, 32, 50, 68, 86)]; s.rect(66, 70, 24, 23, p[2]); s.ball(50, 70, 38, 26, p, seed + 1, .1)
    s.poly([(26, 56), (32, 48), (44, 45), (34, 54)], WHITE); look(s, ((32, 60), (60, 60)), eye, 9, 8, 2); s.ball(51, 82, 14, 8, NIGHT, 3, .02); teeth(s, 39, 76, 6, 4, 4)
    bubbles and [s.ball(x, y, r, r, bubbles, x, .03) for x, y, r in ((22, 34, 6), (40, 22, 8), (62, 30, 5), (76, 18, 7), (54, 8, 4), (84, 42, 4))]


def ent(s, p, leaf, eye=GOLD[0], lean=0, mouth=True):
    s.poly([(32 + lean, 34), (68 + lean, 34), (68, 78), (88, 95), (62, 90), (50, 95), (38, 90), (12, 95), (32, 78)], p[1]); s.poly([(58 + lean, 34), (68 + lean, 34), (68, 78), (88, 95), (62, 90), (58, 78)], p[2]); [s.line([(x + lean, 38), (x - 1, 84)], p[3]) for x in (38, 45, 62)]
    for m in (-1, 1): limb(s, [(50 + lean + m * 16, 50), (50 + lean + m * 32, 42), (50 + lean + m * 38, 26)], 4, p); s.ball(50 + lean + m * 38, 22, 10, 9, leaf, m + 4, .3)
    [s.ball(50 + lean + dx, y, r, r * .75, leaf, dx + 40, .3) for dx, y, r in ((-20, 24, 14), (20, 24, 14), (0, 14, 20), (-10, 28, 10), (12, 28, 10))]
    look(s, ((39 + lean // 2, 46), (56 + lean // 2, 46)), eye, 6, 6, 2)
    if mouth: s.poly([(40, 62), (60, 60), (57, 72), (50, 68), (43, 74)], INK)


def crab(s, p, shell, x0=50, y0=0, k=1.0, eye=WHITE):
    X, Y = (lambda a: x0 + (a - 50) * k), (lambda b: 95 - (95 - b) * k + y0)
    for m in (-1, 1):
        [s.line([(X(50 + m * 20), Y(76)), (X(50 + m * (34 + i * 4)), Y(74 + i * 6)), (X(50 + m * (36 + i * 4)), Y(92))], p[2], max(2, int(4 * k))) for i in range(3)]; limb(s, [(X(50 + m * 22), Y(68)), (X(50 + m * 36), Y(58)), (X(50 + m * 36), Y(46))], 4 * k, p)
        s.ball(X(50 + m * 36), Y(38), 12 * k, 12 * k, p, 3, .06); s.poly([(X(50 + m * 36), Y(38)), (X(50 + m * 30), Y(20)), (X(50 + m * 44), Y(20))], (0, 0, 0, 0)); s.line([(X(50 + m * 8), Y(60)), (X(50 + m * 9), Y(44))], p[1], max(2, int(3 * k)))
    s.ball(X(50), Y(70), 28 * k, 18 * k, shell, 4, .08)
    w = max(3, int(6 * k)); look(s, ((int(X(41)) - w // 2, int(Y(41))), (int(X(59)) - w // 2, int(Y(41)))), eye, w, w); grin(s, int(X(41)), int(Y(73)), 5, max(2, int(4 * k)), 2)


def fish(s, p, fin, belly=CREAM, eye=GOLD[0], jaw=1.0, teethy=True):
    s.poly([(74, 54), (97, 30), (92, 54), (98, 80)], fin[1]); s.poly([(74, 54), (92, 54), (98, 80)], fin[2]); s.poly([(40, 34), (58, 12), (72, 38)], fin[1]); s.poly([(46, 70), (56, 90), (64, 70)], fin[2])
    s.ball(46, 54, 36, 22, p, 1, .08); s.ball(42, 64, 27, 10, belly, 2, .08); [s.line([(x, 46), (x + 4, 53), (x, 60)], p[2]) for x in (54, 62, 70)]
    s.poly([(8, 52), (34, 58), (30, 60 + 8 * jaw), (10, 58 + 8 * jaw)], INK); teethy and (teeth(s, 10, 53, 5, 5, 5), teeth(s, 12, int(58 + 7 * jaw), 4, 5, 4, True)); look(s, ((26, 42),), eye, 8, 7, 0); s.line([(22, 38), (38, 42)], INK, 3); s.poly([(48, 58), (62, 66), (48, 68)], fin[0])


# ---------- Array Kingdom ----------
@level("tallest-tower")
def _(s): rocky(s, pal("d8cfc0 b0a08c 857464 5c4e48"), BLUE[0], eyes=1); s.crenels(34, 14, 32, BONE); s.wall(34, 14, 32, 5, SAND); s.door(45, 58, 11, 19); [s.rect(x, 46, 5, 8, INK) or s.rect(x + 1, 47, 3, 6, GOLD[0]) for x in (31, 64)]; [s.flag(x, 3, RED[0]) for x in (36, 58)]
@level("mirror-lake")
def _(s): serpent(s, SEA, fins=BLUE, tails=2, eye=GOLD[0], tongue=False); [s.ball(x, y, 3, 3, ICE, x, .03) for x, y in ((14, 14), (22, 6), (10, 24), (78, 20))]
@level("moving-window")
def _(s): robe(s, TAN, RED, SKIN, sash=RED); s.poly([(37, 30), (63, 30), (58, 46), (50, 50), (42, 46)], RED[1]); s.poly([(28, 20), (72, 20), (64, 12), (60, 3), (40, 3), (36, 12)], BROWN[1]); s.rect(26, 18, 48, 4, BROWN[2]); s.ball(82, 78, 12, 13, SAND, 2, .1); s.rect(78, 64, 8, 3, BROWN[2]); star(s, 82, 78, 6, GOLD[1])
@level("toll-road")
def _(s): [s.ball(72 - i * 11, 78 - i * i * 1.1, 16, 15, MOSS if i % 2 else LEAF["olive"], i, .06) for i in range(5)]; s.ball(30, 42, 19, 17, MOSS, 7, .05); look(s, ((20, 36), (33, 36)), WHITE, 8, 8, 1); grin(s, 21, 50, 4); tophat(s, 32, 27); [s.rect(46 + i * 10, 86, 6, 8, MOSS[2]) for i in range(4)]; limb(s, [(44, 62), (52, 52), (48, 44)], 3, MOSS); s.ball(48, 40, 7, 7, GOLD, 3, .04); s.rect(47, 36, 3, 8, GOLD[2])
# ---------- Search Desert ----------
@level("missing-number")
def _(s): imp(s, LEAF["olive"], BROWN, tail=False); block(s, 26, 66, 48, 28, BROWN, 4); s.rect(26, 72, 48, 2, BROWN[3]); s.rect(26, 86, 48, 2, BROWN[3]); s.rect(46, 76, 8, 3, CREAM[0]); s.rect(52, 78, 3, 4, CREAM[0]); s.rect(49, 81, 3, 2, CREAM[0]); s.rect(49, 84, 3, 2, CREAM[0])
@level("lost-package")
def _(s): brute(s, GREY, PINK, RED[0], ears=False, snout=PINK, cloth=PURPLE); [(s.ball(50 + m * 19, 16, 11, 11, GREY, 1, .1), s.ball(50 + m * 19, 17, 7, 7, PINK, 2, .1)) for m in (-1, 1)]; crown(s, 50, 14, 20); [s.line([(50 + m * 10, 36), (50 + m * 30, 32 + i * 5)], WHITE) for m in (-1, 1) for i in range(3)]; s.rect(48, 40, 5, 6, WHITE)
@level("first-footprint")
def _(s): beast(s, SAND, SNOW, ears="long", tail="bushy", snout=11); s.rect(28, 50, 18, 4, RED[1]); s.poly([(42, 52), (52, 62), (44, 64)], RED[1]); [s.ball(x, 95, 3, 2, BROWN, x, .1) for x in (54, 62)]
@level("last-footprint")
def _(s): t = Sprite(100, 100); beast(t, BROWN, TAN, ears="round", tail="thin", snout=14, legs=.8); s.im.paste(t.im.transpose(0)); [s.rect(x, 46, 5, 28 - abs(x - 42), CREAM[1]) for x in (24, 34, 44, 54)]; s.line([(8, 90), (22, 74)], TAN[1], 3); [s.line([(2 + i * 4, 96), (8 + i * 2, 88)], TAN[0], 2) for i in range(4)]
@level("sorted-shelves")
def _(s): robe(s, TAN, GOLD, ASH, hood=False, ragged=True); s.ball(50, 13, 10, 7, SNOW, 4, .3); [s.ball(50 + m * 8, 28, 6, 6, GOLD, 2, .03) or s.ball(50 + m * 8, 28, 4, 4, NIGHT, 2, .03) or s.rect(50 + m * 8 - 1, 26, 3, 3, WHITE) for m in (-1, 1)]; [s.rect(8 + i % 2 * 2, 62 + i * 6, 22, 5, c[1]) or s.rect(8 + i % 2 * 2, 62 + i * 6, 3, 5, GOLD[0]) for i, c in enumerate((RED, BLUE, TEAL, PURPLE))]; s.poly([(74, 60), (93, 56), (95, 74), (76, 78)], CREAM[0]); [s.line([(78, 64 + i * 4), (90, 61 + i * 4)], BROWN[2]) for i in range(3)]
# ---------- Sorting Volcano ----------
@level("stones-in-order")
def _(s): s.ball(50, 60, 40, 35, DARKROCK, 3, .3); [s.ball(x, y, r, r * .8, STONE, x, .2) for x, y, r in ((24, 38, 12), (74, 36, 14), (50, 26, 13), (16, 78, 12), (84, 78, 12), (50, 90, 14))]; s.line([(30, 74), (42, 80), (52, 74), (64, 82)], LAVA[1], 2); look(s, ((32, 50), (58, 50)), LAVA[1], 10, 8, 3); s.rect(38, 66, 25, 5, INK); [s.line([(x, 20), (x + d, 8)], STONE[2], 2) for x, d in ((14, -6), (88, 6))]
@level("rising-bubbles")
def _(s): blob(s, LAVA, bubbles=LAVA); [s.rect(x, 88, 10, 4, LAVA[3]) for x in (18, 44, 72)]
@level("smallest-ember")
def _(s): imp(s, RED, ASH, LAVA[0], belly=ORANGE); s.poly([(40, 22), (43, 6), (48, 13), (52, 0), (56, 12), (61, 7), (60, 22)], LAVA[1]); s.poly([(46, 22), (50, 9), (55, 22)], LAVA[0]); s.ball(24, 54, 6, 7, LAVA, 3, .1)
@level("card-of-coals")
def _(s): brute(s, DARKROCK, ASH, LAVA[1], cloth=RED, tusks=True); [(s.poly([(70 + i * 6, 52 + i * 3), (81 + i * 6, 55 + i * 3), (77 + i * 6, 74 + i * 3), (66 + i * 6, 71 + i * 3)], CREAM[i % 2]), s.ball(74 + i * 6, 63 + i * 3, 3, 3, LAVA, i, .1)) for i in range(3)]; [s.ball(x, 52, 2, 2, LAVA, x, .1) for x in (36, 46, 58)]
@level("two-rivers")
def _(s): serpent(s, ORANGE, LAVA, WHITE); [s.ball(x, y, 4, 3, NIGHT, x, .05) for x, y in ((32, 84), (52, 90), (68, 84), (42, 72), (60, 74), (64, 56), (58, 40), (48, 15), (38, 14))]; s.line([(12, 38), (2, 30)], LAVA[1], 3); s.line([(12, 38), (2, 48)], BLUE[0], 3)
@level("pivot-stone")
def _(s): brute(s, MOSS, LEAF["olive"], eye=RED[0], horn=11, cloth=BROWN, tusks=True); s.rect(80, 24, 4, 52, BROWN[1]); block(s, 68, 10, 28, 18, IRON, 3); s.poly([(4, 84), (30, 84), (25, 90), (24, 95), (10, 95), (9, 90)], IRON[2]); s.rect(4, 82, 27, 4, IRON[0])
@level("ember-tally")
def _(s): robe(s, ASH, LAVA, hood=True, eye=LAVA[1], ragged=True); s.line([(18, 56), (82, 56)], GOLD[2], 2); s.line([(50, 44), (50, 58)], GOLD[1], 2); [(s.line([(x, 56), (x - 7, 70)], GOLD[2]), s.line([(x, 56), (x + 7, 70)], GOLD[2]), s.ball(x, 73, 9, 4, GOLD, x, .05), s.ball(x, 69, 4, 4, c, x, .1)) for x, c in ((18, LAVA), (82, STONE))]
@level("great-forge")
def _(s): block(s, 20, 26, 60, 66, DARKROCK, 3); s.wall(60, 4, 14, 24, IRON); s.rect(58, 3, 18, 4, IRON[0]); [s.ball(x, y, r, r, ASH, x, .2) for x, y, r in ((74, 0, 5), (84, 6, 4))]; s.ball(50, 72, 23, 17, LAVA, 3, .3); [s.rect(x, 54, 3, 36, INK) for x in (34, 43, 52, 61)]; s.rect(24, 52, 52, 4, IRON[1]); look(s, ((29, 36), (55, 36)), LAVA[0], 13, 8, 3); [limb(s, [(50 + m * 30, 50), (50 + m * 42, 60), (50 + m * 40, 74)], 5, IRON) for m in (-1, 1)]; [s.rect(x, 90, 14, 6, IRON[2]) for x in (24, 62)]
# ---------- String Woods ----------
@level("mirror-words")
def _(s):
    half = Sprite(100, 100); beast(half, FUR, SNOW, ears="fox", tail=None, snout=11); im = half.im.crop((0, 0, 50, 100)); s.im.paste(im, (0, 0)); s.im.paste(im.transpose(0), (50, 0)); s.ball(50, 44, 7, 14, SNOW, 2, .3); s.poly([(50, 4), (55, 12), (50, 20), (45, 12)], TEAL[0])
@level("shuffled-letters")
def _(s):
    s.ball(80, 46, 14, 34, FUR, 2, .3); s.ball(74, 20, 12, 13, ORANGE, 3, .3); s.ball(46, 68, 20, 24, FUR, 4, .2); s.ball(42, 72, 12, 17, CREAM, 5, .15); [s.poly([(x - 5, 26), (x, 8), (x + 6, 26)], FUR[1]) for x in (30, 46)]; s.ball(38, 34, 18, 15, FUR, 6, .15); s.ball(28, 41, 10, 7, CREAM, 7, .1); s.rect(26, 45, 5, 6, WHITE); look(s, ((28, 28), (42, 28)), LEAF["green"][0], 6, 5, 1)
    for x, y, t in ((12, 62, "A"), (22, 78, "C"), (8, 84, "T")): s.rect(x - 2, y - 2, 9, 10, CREAM[0]); s.rect(x - 2, y + 7, 9, 2, CREAM[3]); s.text(x + 1, y, t, INK)
    [s.ball(x, 90, 8, 4, FUR, x, .1) for x in (36, 56)]
@level("hidden-phrase")
def _(s): ent(s, BARK, LEAF["deep"], mouth=False); s.ball(50, 68, 15, 11, NIGHT, 2, .02); s.poly([(35, 66), (50, 57), (65, 66), (50, 63)], PINK[1]); s.poly([(35, 68), (50, 80), (65, 68), (50, 74)], PINK[2]); [s.line([(70 + i * 6, 58 - i * 3), (74 + i * 6, 66), (70 + i * 6, 74 + i * 3)], CREAM[0], 2) for i in range(3)]
@level("no-letter-twice")
def _(s): bird(s, BROWN, TAN, GOLD, bill=-6, spread=True, legs=11); [s.poly([(48 + m * 8, 20), (48 + m * 20, 2), (48 + m * 14, 26)], BROWN[1]) for m in (-1, 1)]; [s.ball(48 + m * 7, 28, 8, 8, CREAM, 2, .05) or s.ball(48 + m * 7, 28, 5, 5, ORANGE, 3, .03) or s.rect(48 + m * 7 - 2, 26, 4, 4, INK) for m in (-1, 1)]; s.poly([(45, 32), (51, 32), (48, 40)], GOLD[2]); [(s.rect(x, y, 2, 10, INK), s.ball(x - 2, y + 10, 3, 2.4, NIGHT, x, .02), s.line([(x, y), (x + 5, y + 2)], INK, 2)) for x, y in ((14, 6), (84, 10))]
@level("longest-echo")
def _(s): bug(s, NIGHT, pal("8ce0c0 2f9d84 1e6660 123f42"), eye=GOLD[0], jaws=False); [s.line([(50 + m * 6, 26), (50 + m * 20, 16), (50 + m * 14, 0)], BROWN[1], 4) or s.line([(50 + m * 19, 14), (50 + m * 30, 6)], BROWN[1], 3) for m in (-1, 1)]; s.ball(50, 90, 11, 8, NIGHT, 5, .05); look(s, ((43, 88), (53, 88)), GOLD[0], 4, 3)
# ---------- Linked List Riverlands ----------
@level("stepping-stones")
def _(s): s.ball(50, 92, 44, 7, STONE, 2, .2); [s.ball(50 + m * 28, 78, 14, 14, MOSS, 3, .15) for m in (-1, 1)]; s.ball(50, 66, 34, 25, MOSS, 4, .2); s.ball(50, 74, 26, 16, LEAF["olive"], 5, .1); [s.ball(50 + m * 18, 36, 11, 11, MOSS, 6, .1) for m in (-1, 1)]; look(s, ((27, 32), (63, 32)), GOLD[1], 11, 8); s.poly([(20, 58), (80, 58), (72, 66), (50, 69), (28, 66)], INK); s.line([(50, 65), (34, 78), (24, 76)], PINK[1], 4); [s.ball(x, y, 4, 3, LEAF["green"], x, .2) for x, y in ((50, 42), (36, 48), (64, 47), (84, 66))]
@level("new-bridge")
def _(s): brute(s, BROWN, TAN, ears=True, snout=TAN, cloth=None); s.rect(46, 40, 9, 9, WHITE); s.line([(50, 40), (50, 48)], INK); s.ball(86, 84, 12, 9, DARKROCK, 2, .1); [s.line([(78 + i * 4, 80), (80 + i * 4, 90)], INK) for i in range(4)]; crown(s, 50, 14, 18); s.line([(4, 92), (30, 66)], CREAM[2], 6); s.line([(5, 90), (30, 65)], CREAM[0], 2)
@level("river-reversed")
def _(s): fish(s, PINK, RED, SNOW, jaw=1.2); [s.poly([(x, y), (x + 9, y - 5), (x + 9, y + 5)], ICE[1]) for x, y in ((6, 20), (22, 14), (4, 88))]; [s.ball(x, 40, 2, 2, NIGHT, x, .02) for x in (46, 56, 64)]
@level("whirlpool")
def _(s):
    [s.ball(50 + math.cos(a * .62) * (38 - a * .45), 58 + math.sin(a * .62) * (30 - a * .35), 10 - a * .12, 10 - a * .12, SEA, int(a * 3), .06) for a in [i / 3 for i in range(0, 29)]]; s.ball(82, 36, 14, 11, SEA, 40, .05); s.poly([(86, 40), (99, 44), (96, 50), (82, 48)], SEA[1]); s.poly([(74, 28), (70, 12), (82, 26)], GOLD[1]); s.poly([(84, 26), (86, 10), (92, 28)], GOLD[2]); look(s, ((76, 32), (87, 32)), GOLD[0], 6, 5, 1); [s.poly([(50 + math.cos(a) * 45, 58 + math.sin(a) * 37), (50 + math.cos(a + .12) * 54, 58 + math.sin(a + .12) * 44), (50 + math.cos(a + .25) * 45, 58 + math.sin(a + .25) * 37)], RED[1]) for a in (.8, 1.5, 2.2, 2.9, 3.6, 4.3)]
@level("loop-mouth")
def _(s): fish(s, pal("c8dc8c 7fa05a 4f7044 2e4832"), LEAF["olive"], CREAM, eye=RED[0], jaw=2.0); [s.line([(x, 40), (x - 5, 58)], pal("2e4832")[0], 3) for x in (52, 62, 72)]
# ---------- Stack Fortress ----------
@level("plate-tower")
def _(s): [(s.ball(50 + (i % 2) * 5 - 2, 84 - i * 13, 30 - i * 1.5, 9, IRON, i, .05), s.ball(50 + (i % 2) * 5 - 2, 82 - i * 13, 24 - i * 1.5, 6, c, i, .05)) for i, c in enumerate((RED, BLUE, GOLD, TEAL, PURPLE))]; s.rect(27, 46, 46, 10, INK); teeth(s, 28, 46, 9, 5, 5); teeth(s, 30, 55, 8, 5, 5, True); s.poly([(46, 54), (60, 54), (66, 72), (56, 78), (48, 66)], PINK[1]); look(s, ((35, 22), (56, 22)), GOLD[0], 8, 7, 2); [limb(s, [(50 + m * 26, 60), (50 + m * 40, 50), (50 + m * 42, 38)], 3, IRON) for m in (-1, 1)]
@level("matching-gates")
def _(s): imp(s, IRON, NIGHT, RED[0]); [s.rect(x, 56, 3, 40, IRON[2]) for x in range(24, 78, 10)]; [s.rect(22, y, 57, 3, IRON[1]) for y in (62, 78)]; [s.poly([(x - 1, 96), (x + 4, 96), (x + 1, 100)], IRON[0]) for x in range(24, 78, 10)]
@level("war-room-sums")
def _(s): robe(s, BROWN, GOLD, SKIN, hood=False); s.ball(50, 12, 9, 5, GREY, 2, .3); [s.ball(50 + m * 14, 24, 4, 7, GREY, 2, .3) for m in (-1, 1)]; s.rect(44, 38, 13, 2, INK); s.line([(82, 70), (94, 34)], SNOW[0], 4); s.line([(82, 70), (95, 32)], SNOW[2]); s.poly([(6, 58), (28, 54), (31, 78), (9, 82)], CREAM[0]); s.line([(12, 64), (24, 62)], INK, 2); s.line([(18, 58), (19, 68)], INK, 2); s.line([(14, 71), (25, 76)], INK, 2); s.line([(24, 70), (15, 77)], INK, 2); [s.ball(x, y, 4, 3, NIGHT, x, .1) for x, y in ((40, 62), (62, 78), (50, 86))]
@level("next-watchtower")
def _(s): imp(s, STONE, STONE, LAVA[1], horn=15); s.wall(24, 88, 52, 11, DARKROCK); s.crenels(24, 88, 52, DARKROCK); s.poly([(70, 60), (74, 46), (79, 54), (82, 44), (86, 60)], LAVA[1]); s.rect(72, 60, 12, 4, IRON[2])
@level("widest-banner")
def _(s): serpent(s, RED, GOLD, GOLD[0], fins=GOLD); [s.poly([(x, 79), (x + 4, 74), (x + 8, 79), (x + 4, 84)], GOLD[0]) for x in (22, 36, 50, 64)]; [s.line([(28, 32), (16, 20 + i * 8), (4, 16 + i * 14)], GOLD[1], 2) for i in range(2)]
# ---------- Queue City ----------
@level("market-line")
def _(s): bird(s, SNOW, SNOW, ORANGE, neck=14, bill=8, spread=True, legs=12); s.poly([(34, 58), (66, 58), (62, 66), (38, 66)], BLUE[1]); s.poly([(48, 62), (56, 78), (46, 78)], BLUE[2])
@level("ring-road")
def _(s): beast(s, CREAM, SAND, ears=None, horn="ram", tail="stub", snout=9, dark=BROWN); [s.ball(x, y, 9, 8, SNOW, x, .3) for x, y in ((42, 54), (54, 50), (66, 52), (76, 60), (48, 66), (62, 66))]; [s.line([(82 + i * 4, 72 + i * 5), (96, 72 + i * 5)], GREY[1], 2) for i in range(3)]
@level("urgent-first")
def _(s): robe(s, NIGHT, RED, None, sash=None); s.ball(50, 28, 13, 13, BONE, 4, .05); s.poly([(42, 28), (22, 48), (28, 52), (54, 36)], BONE[1]); s.poly([(42, 34), (22, 48), (28, 52), (54, 36)], BONE[2]); look(s, ((40, 22), (54, 22)), RED[0], 7, 6); s.rect(28, 13, 44, 4, INK); s.poly([(38, 2), (62, 2), (64, 14), (36, 14)], NIGHT[1]); s.rect(46, 56, 9, 25, RED[0]); s.rect(38, 64, 25, 9, RED[0]); s.line([(86, 30), (82, 94)], BROWN[1], 3); s.ball(86, 28, 5, 5, TEAL, 2, .05)
@level("recent-bells")
def _(s): wings(s, 50, 40, 50, 48, PURPLE); s.ball(50, 48, 14, 16, NIGHT, 2, .2); [s.poly([(50 + m * 4, 24), (50 + m * 14, 0), (50 + m * 18, 28)], NIGHT[1]) for m in (-1, 1)]; s.ball(50, 32, 17, 13, NIGHT, 3, .15); look(s, ((38, 27), (55, 27)), RED[0], 7, 5, 1); teeth(s, 45, 40, 3, 4, 5); s.poly([(36, 70), (42, 60), (58, 60), (64, 70), (68, 88), (32, 88)], GOLD[1]); s.poly([(54, 60), (58, 60), (64, 70), (68, 88), (58, 88)], GOLD[2]); s.rect(30, 87, 40, 4, GOLD[0]); s.ball(50, 93, 5, 4, GOLD, 4, .05)
@level("window-watch")
def _(s):
    p = LEAF["green"]; [s.line([(46, 74), (x, 80), (x2, 95)], p[2], 3) for x, x2 in ((28, 20), (40, 36), (62, 66), (76, 84))]; limb(s, [(74, 78), (56, 70), (48, 52)], 8, p); s.ball(76, 80, 15, 9, p, 2, .06); limb(s, [(48, 52), (46, 40)], 5, p)
    for m, x in ((-1, 44), (1, 54)): limb(s, [(x, 50), (x + m * 24, 60), (x + m * 32, 38)], 3.4, p); s.poly([(x + m * 29, 40), (x + m * 37, 38), (x + m * 22, 16)], p[0]); [s.dot(x + m * (30 - i * 2), 34 - i * 5, INK) for i in range(4)]
    s.poly([(26, 18), (70, 18), (56, 38), (48, 44), (40, 38)], p[1]); s.poly([(50, 18), (70, 18), (56, 38), (48, 44)], p[2]); [s.ball(x, 19, 9, 9, GOLD, 3, .04) or s.rect(x - 2, 17, 4, 5, INK) for x in (28, 68)]; [s.line([(48 + m * 4, 18), (48 + m * 14, 2)], p[2], 2) for m in (-1, 1)]; s.rect(8, 80, 12, 12, IRON[2]); s.rect(10, 82, 8, 8, LAVA[0]); s.line([(14, 80), (14, 72)], IRON[1], 2)
# ---------- Hash Harbour ----------
@level("one-step-crate")
def _(s): s.ball(58, 44, 30, 28, TAN, 2, .1); [s.ball(58, 42, r, r * .9, c, 3, .05) for r, c in ((20, ORANGE), (13, TAN), (7, ORANGE))]; crab(s, RED, RED, 42, 0, .82); s.rect(66, 8, 17, 12, CREAM[0]); s.text(69, 11, "104", INK)
@level("harbour-ledger")
def _(s):
    for i in range(8): x = 18 + i * 9; limb(s, [(50 + (i - 3.5) * 5, 56), (x, 72), (x + (3 if i % 2 else -4), 88)], 3, PURPLE); i % 2 == 0 and (s.line([(x - 4, 90), (x - 8, 74)], SNOW[0], 3), s.dot(x - 4, 92, INK))
    s.poly([(50, 0), (76, 26), (70, 34), (30, 34), (24, 26)], PURPLE[1]); s.poly([(50, 0), (76, 26), (70, 34), (54, 34)], PURPLE[2]); s.ball(50, 42, 21, 18, PURPLE, 2, .08); look(s, ((34, 38), (56, 38)), GOLD[0], 10, 9, 1); s.poly([(28, 60), (72, 60), (72, 76), (50, 72), (28, 76)], CREAM[0]); s.line([(50, 60), (50, 72)], BROWN[2]); [s.line([(x, y), (x + 14, y + 1)], INK) for x in (32, 54) for y in (63, 67)]
@level("two-crates")
def _(s): crab(s, BLUE, BLUE, 30, 0, .58); crab(s, ORANGE, ORANGE, 70, 0, .58); s.ball(50, 88, 36, 9, TAN, 2, .1); [s.line([(50, 82), (x, 94)], TAN[3]) for x in (22, 36, 50, 64, 78)]
@level("matching-cargo")
def _(s): beast(s, TAN, CREAM, ears=None, tail="thin", snout=14, legs=.7); [[s.poly([(x, y), (x + 10, y), (x + 5, y + 11)], BROWN[(i + j) % 3]) for i, x in enumerate(range(34 + j % 2 * 5, 78, 9))] for j, y in enumerate((44, 52, 60, 67))]; s.line([(74, 24), (74, 44)], GOLD[2], 2); s.line([(58, 24), (92, 20)], GOLD[1], 3); [(s.line([(x, y), (x - 5, y + 12)], GOLD[2]), s.line([(x, y), (x + 5, y + 12)], GOLD[2]), s.rect(x - 7, y + 12, 15, 3, GOLD[1])) for x, y in ((59, 24), (91, 20))]
@level("longest-fleet")
def _(s): g = pal("dffcf0 9adcc8 5c9c98 386468"); s.poly([(8, 66), (92, 62), (82, 86), (70, 94), (30, 94), (16, 84)], g[2]); s.poly([(8, 66), (92, 62), (90, 69), (12, 72)], g[1]); [s.line([(x, 12), (x, 66)], g[3], 3) for x in (32, 62)]; [s.poly([(x - 14, y), (x + 14, y + 2), (x + 18, y + 20), (x + 6, y + 16), (x - 2, y + 24), (x - 8, y + 16), (x - 17, y + 20)], g[0 if y < 30 else 1]) for x, y in ((32, 14), (62, 10), (32, 38), (62, 36))]; look(s, ((36, 74), (56, 73)), GOLD[0], 9, 7, 2); s.ball(47, 25, 7, 7, BONE, 2, .05); s.rect(43, 24, 3, 3, INK); s.rect(49, 24, 3, 3, INK); s.rect(44, 31, 7, 3, BONE[2]); [s.ball(x, 95, 11, 4, g, x, .3) for x in (12, 34, 58, 84)]
# ---------- Recursion Mountains ----------
@level("last-echo")
def _(s): s.poly([(2, 95), (12, 44), (28, 22), (44, 26), (56, 6), (74, 28), (88, 46), (98, 95)], DARKROCK[1]); s.poly([(56, 6), (74, 28), (88, 46), (98, 95), (70, 95), (64, 40)], DARKROCK[2]); s.poly([(48, 14), (56, 6), (64, 15), (58, 20), (54, 16)], SNOW[0]); [s.ball(50, 72, 30 - i * 7, 20 - i * 4.6, c, i, .03) for i, c in enumerate((NIGHT, PURPLE, NIGHT, PURPLE))]; [s.poly([(x, 54 + abs(x - 48) * .2), (x + 7, 54 + abs(x - 48) * .2), (x + 3, 66)], STONE[0]) for x in range(28, 70, 9)]; [s.poly([(x, 92 - abs(x - 48) * .2), (x + 7, 92 - abs(x - 48) * .2), (x + 3, 82)], STONE[1]) for x in range(32, 66, 9)]; look(s, ((28, 36), (58, 36)), LAVA[0], 11, 8, 2)
@level("echo-chain")
def _(s):
    s.line([(50, 0), (50, 34)], SNOW[0], 2)
    for m in (-1, 1): [s.line([(50 + m * 12, 52 + i * 5), (50 + m * (34 - i * 2), 30 + i * 13), (50 + m * (46 - i * 2), 54 + i * 13)], NIGHT[1], 4) or s.line([(50 + m * 12, 51 + i * 5), (50 + m * (34 - i * 2), 29 + i * 13)], NIGHT[0]) for i in range(4)]
    s.ball(50, 48, 19, 18, NIGHT, 1, .15); s.poly([(50, 36), (57, 46), (50, 56), (43, 46)], RED[0]); s.ball(50, 72, 14, 12, NIGHT, 2, .15); look(s, ((40, 68), (54, 68)), RED[0], 6, 5); [s.rect(x, 63, 3, 3, RED[0]) for x in (43, 49, 55)]; [s.poly([(x, 80), (x + 4, 80), (x + 2, 89)], BONE[0]) for x in (43, 53)]
@level("two-paths")
def _(s): beast(s, SNOW, CREAM, ears="flop", horn="fork", tail="stub", snout=10, dark=GREY); s.poly([(16, 48), (30, 48), (22, 62)], SNOW[1]); s.poly([(30, 95), (42, 95), (40, 100), (32, 100)], STONE[2])
@level("pack-the-bag")
def _(s): brute(s, pal("a8c8a0 74987c 4c6c60 304848"), TAN, eye=GOLD[0], tusks=True, cloth=BROWN); s.ball(50, 40, 7, 5, pal("a8c8a0 74987c 4c6c60 304848"), 3, .1); s.line([(6, 20), (18, 92)], BROWN[1], 7); [s.ball(6 + i * 4, 24 + i * 12, 5, 4, BROWN, i, .1) for i in range(3)]; s.ball(86, 84, 11, 11, SAND, 3, .1); s.rect(81, 72, 10, 3, RED[1])
@level("climbing-orders")
def _(s): brute(s, SNOW, ICE, BLUE[2], ears=False, cloth=None, horn=9); [s.poly([(x, y), (x + 8, y), (x + 3, y + 9)], SNOW[i % 3]) for i, (x, y) in enumerate(((24, 72), (33, 78), (42, 80), (51, 80), (60, 78), (69, 72), (12, 74), (80, 74), (34, 40), (58, 40)))]; s.line([(17, 82), (6, 96)], TAN[1], 3); s.line([(17, 82), (30, 97)], TAN[1], 3)
@level("ice-maze")
def _(s): brute(s, ICE, SNOW, RED[0], horn=18, snout=SNOW, cloth=BLUE); s.ball(50, 40, 4, 3, GOLD, 2, .03); s.ball(50, 41, 2, 2, SNOW, 2, .03); [s.rect(x, y, w, h, BLUE[3]) for x, y, w, h in ((39, 52, 22, 2), (39, 52, 2, 14), (43, 57, 14, 2), (55, 57, 2, 9), (47, 62, 2, 8), (39, 68, 18, 2))]; s.line([(88, 94), (88, 40)], BROWN[1], 3); s.poly([(80, 30), (88, 38), (97, 30), (97, 52), (88, 44), (80, 52)], ICE[1])
# ---------- Tree Kingdom ----------
@level("family-tree")
def _(s): ent(s, BARK, LEAF["autumn"]); s.poly([(30, 76), (70, 76), (80, 95), (20, 95)], RED[1]); s.rect(28, 74, 44, 5, SNOW[0]); [s.rect(x, 75, 2, 3, INK) for x in (34, 44, 54, 64)]; crown(s, 50, 14, 26)
@level("branch-walk")
def _(s): robe(s, BARK, LEAF["deep"], hood=True, eye=LEAF["green"][0], ragged=True); [s.line([(50 + m * 12, 14), (50 + m * 22, -1)], BARK[1], 3) or s.line([(50 + m * 18, 6), (50 + m * 30, 4)], BARK[1], 2) for m in (-1, 1)]; [s.line([(50 + m * 32, 72), (50 + m * (32 + i * 5), 86)], BARK[2], 2) for m in (-1, 1) for i in (-1, 0, 1)]; [s.ball(x, y, 5, 4, LEAF["deep"], x, .3) for x, y in ((36, 44), (62, 42), (40, 62), (60, 74), (28, 86))]
@level("floor-by-floor")
def _(s): bird(s, BLUE, SNOW, GOLD, neck=9, bill=20, spread=True, crest=NIGHT, legs=13); s.rect(2, 21, 15, 11, CREAM[0]); s.line([(2, 21), (9, 27), (16, 21)], RED[1])
@level("ordered-grove")
def _(s): s.rect(0, 10, 100, 8, BARK[1]); s.rect(0, 15, 100, 3, BARK[2]); [s.ball(x, 9, 9, 6, LEAF["green"], x, .3) for x in (6, 24, 78, 94)]; p = LEAF["green"]; limb(s, [(20, 14), (12, 30), (22, 44), (34, 30), (30, 12)], 6, p); limb(s, [(62, 12), (80, 34), (74, 60), (54, 66)], 8, p); [s.ball(x, y, 4, 4, MOSS, x, .1) for x, y in ((12, 30), (30, 36), (74, 26), (80, 42), (72, 58))]; s.ball(46, 68, 19, 13, p, 2, .06); s.ball(34, 73, 12, 8, p, 3, .06); s.rect(23, 77, 26, 3, INK); teeth(s, 25, 78, 2, 6, 6); look(s, ((36, 61), (50, 61)), GOLD[0], 7, 5, 2); s.line([(26, 82), (20, 94), (14, 96)], RED[0], 2); s.line([(20, 94), (24, 98)], RED[0], 2); s.ball(80, 84, 6, 6, RED, 3, .05); s.line([(80, 77), (82, 72)], BARK[2], 2)
@level("balanced-boughs")
def _(s): ent(s, STONE, LEAF["olive"], lean=12); s.line([(8, 95), (34, 58)], BROWN[1], 4); s.line([(26, 52), (40, 64)], BROWN[1], 4); s.ball(50, 78, 10, 10, SNOW, 4, .3); s.poly([(42, 78), (58, 78), (50, 95)], SNOW[1])
@level("heaviest-path")
def _(s): brute(s, BROWN, FUR, GOLD[0], ears=True, snout=TAN, cloth=None); s.ball(84, 78, 13, 13, ORANGE, 3, .08); s.rect(74, 62, 20, 5, CREAM[1]); s.poly([(74, 66), (94, 66), (92, 74), (88, 70), (84, 80), (79, 71)], GOLD[1]); [(s.ball(x, y, 4, 3, GOLD, x, .05), s.rect(x - 1, y - 3, 2, 6, INK), s.ball(x - 2, y - 5, 3, 2, SNOW, 2, .05)) for x, y in ((10, 18), (86, 36), (14, 44))]
# ---------- Trie Grove ----------
@level("first-letters")
def _(s): bug(s, BROWN, LEAF["green"], spots=PINK); [s.ball(x, y, 4, 5, PINK, x, .1) for x, y in ((74, 8), (26, 8))]
@level("finish-the-word")
def _(s): bird(s, RED, GOLD, NIGHT, bill=-4, spread=True, feather=BLUE, crest=GOLD, legs=10); s.poly([(34, 24), (26, 34), (34, 42), (42, 36)], NIGHT[1]); s.poly([(2, 4), (26, 4), (26, 16), (18, 16), (24, 22), (12, 16), (2, 16)], WHITE); s.text(6, 7, "CA", INK); s.rect(16, 11, 2, 2, INK); s.rect(20, 11, 2, 2, INK)
@level("shared-trunk")
def _(s): [s.ball(78 - i * 7, 88 - math.sin(i * .75) * 20 - i * 3.4, 13, 12, PINK if i % 2 else TAN, i, .06) for i in range(7)]; s.ball(34, 58, 13, 12, PINK, 8, .06); s.ball(30, 40, 18, 17, TAN, 9, .06); [s.poly([(24 + d, 50), (30 + d, 50), (20 + d * 2, 68)], INK) for d in (-4, 8)]; look(s, ((20, 34), (34, 34)), RED[0], 7, 6, 2); s.poly([(82, 95), (100, 95), (100, 20), (90, 20), (92, 40), (86, 52), (92, 66)], BARK[1]); [s.ball(94, y, 4, 4, NIGHT, y, .02) for y in (34, 58, 80)]
@level("faded-letters")
def _(s): blob(s, MOSS, eye=GOLD[0], seed=5); [s.ball(x, y, 7, 5, LEAF["olive"], x, .4) for x, y in ((18, 56), (34, 42), (52, 38), (70, 44), (84, 58), (24, 78), (78, 78))]; s.rect(10, 2, 80, 20, STONE[1]); s.rect(10, 20, 80, 3, STONE[3]); s.text(24, 9, "C", STONE[3]); s.rect(46, 8, 8, 8, MOSS[1]); s.text(72, 9, "T", STONE[3]); [s.line([(x, 22), (x - 2, 34)], MOSS[2], 3) for x in (30, 50, 70)]
@level("opposite-twins")
def _(s):
    for m, p, q in ((-1, SNOW, GOLD), (1, NIGHT, PURPLE)): f = lambda a: 50 + m * a; s.poly([(f(3), 44), (f(16), 8), (f(46), 4), (f(48), 26), (f(36), 50), (f(5), 54)], p[1]); s.poly([(f(3), 52), (f(36), 54), (f(42), 76), (f(28), 90), (f(12), 76)], p[2] if m > 0 else p[1]); s.ball(f(30), 26, 9, 9, q, 1, .05); s.ball(f(30), 26, 4, 4, NIGHT if m < 0 else GOLD, 1, .05); s.ball(f(27), 70, 7, 7, q, 2, .05); s.line([(f(4), 22), (f(12), 6)], p[1], 2)
    s.ball(50, 60, 7, 22, GREY, 2, .2); s.ball(50, 32, 12, 11, GREY, 3, .2); look(s, ((40, 28), (54, 28)), GOLD[0], 6, 6)
# ---------- Graph Empire ----------
@level("road-signs")
def _(s): s.rect(47, 50, 6, 46, BARK[1]); s.rect(8, 46, 84, 5, BARK[1]); s.poly([(28, 42), (72, 42), (76, 78), (62, 74), (50, 80), (38, 74), (24, 78)], BLUE[1]); s.poly([(56, 42), (72, 42), (76, 78), (62, 74)], BLUE[2]); s.rect(34, 60, 9, 9, RED[1]); [s.line([(x, 48), (x + d, 56 + abs(d))], GOLD[1], 2) for x in (8, 92) for d in (-5, 0, 5)]; s.ball(50, 29, 15, 14, SAND, 3, .1); s.poly([(26, 19), (74, 19), (62, 14), (54, -1), (42, 14)], BROWN[1]); look(s, ((41, 26), (54, 26)), INK, 5, 5, 1); s.line([(42, 36), (58, 36)], INK, 2); [s.line([(x, 34), (x, 38)], INK) for x in (45, 50, 55)]; [(s.rect(x, y, 26, 9, CREAM[1]), s.poly([(x + (26 if m > 0 else 0), y - 2), (x + (33 if m > 0 else -7), y + 4), (x + (26 if m > 0 else 0), y + 11)], CREAM[1]), s.rect(x + 4, y + 4, 16, 2, BROWN[2])) for x, y, m in ((62, 80, 1), (12, 86, -1))]
@level("ripple-map")
def _(s): beast(s, GREY, SNOW, RED[0], ears="flop", tail="thin", snout=13, dark=ASH); s.rect(27, 49, 18, 4, RED[1]); s.ball(34, 55, 3, 3, GOLD, 1, .05); s.poly([(0, 46), (13, 44), (14, 56), (1, 58)], CREAM[0]); s.line([(0, 46), (7, 52), (13, 44)], RED[1])
@level("deep-tunnels")
def _(s): s.ball(50, 96, 48, 12, BROWN, 2, .4); s.ball(50, 64, 28, 28, NIGHT, 3, .25); s.ball(50, 60, 13, 9, PINK, 4, .06); s.ball(50, 55, 5, 4, PINK, 5, .02); [s.line([(50 + m * 8, 60), (50 + m * 30, 54 + i * 5)], GREY[1]) for m in (-1, 1) for i in range(3)]; look(s, ((36, 44), (59, 44)), GOLD[0], 5, 3, 1); crown(s, 50, 38, 26); [(s.ball(50 + m * 32, 78, 12, 10, PINK, 6, .06), [s.poly([(50 + m * 32 - 10 + i * 6, 84), (50 + m * 32 - 5 + i * 6, 84), (50 + m * 32 - 8 + i * 6, 96)], BONE[0]) for i in range(4)]) for m in (-1, 1)]; grin(s, 45, 71, 3, 4, 3)
@level("cheapest-route")
def _(s): robe(s, RED, GOLD, SKIN, hood=False, sash=NIGHT); [s.ball(50 + m * 14, 32, 6, 16, NIGHT, 3, .15) for m in (-1, 1)]; s.rect(36, 23, 28, 9, NIGHT[2]); look(s, ((41, 25), (54, 25)), GOLD[0], 5, 4); s.poly([(24, 17), (76, 17), (70, 6), (56, 11), (44, 3), (30, 8)], NIGHT[1]); s.poly([(60, 12), (84, -1), (78, 14)], SNOW[1]); s.rect(46, 37, 9, 2, RED[2]); s.ball(16, 78, 9, 10, SAND, 3, .1); s.ball(16, 78, 4, 4, GOLD, 3, .1); s.line([(82, 74), (96, 34)], SNOW[1], 3); s.line([(78, 68), (90, 74)], GOLD[1], 3)
@level("building-permits")
def _(s): rocky(s, BROWN, LAVA[0]); s.rect(28, 42, 44, 30, CREAM[0]); [s.rect(33, y, 30, 2, BROWN[2]) for y in (47, 52, 57)]; s.ball(60, 64, 8, 7, RED, 3, .1); s.rect(56, 63, 9, 2, CREAM[0]); s.rect(84, 74, 6, 12, BROWN[2]); s.rect(77, 86, 20, 6, BROWN[0]); s.rect(77, 92, 20, 3, RED[1]); s.ball(87, 72, 5, 5, BROWN, 3, .1); s.poly([(34, 14), (66, 14), (60, 6), (40, 6)], BLUE[2])
# ---------- Dynamic Programming Kingdom ----------
@level("remembered-steps")
def _(s): p = STONE; s.rect(26, 90, 48, 7, p[2]); s.poly([(42, 48), (58, 48), (82, 72), (72, 80), (50, 76), (28, 80), (18, 72)], PINK[1]); s.poly([(52, 48), (58, 48), (82, 72), (72, 80), (54, 76)], PINK[2]); limb(s, [(48, 76), (48, 90)], 3, p); limb(s, [(54, 76), (68, 80), (56, 86)], 3, p); s.ball(50, 42, 9, 12, p, 3, .05); limb(s, [(44, 38), (26, 26), (40, 6)], 3, p); limb(s, [(56, 38), (74, 26), (60, 6)], 3, p); s.ball(50, 20, 10, 11, p, 4, .05); s.ball(50, 8, 5, 5, p, 5, .05); look(s, ((43, 17), (53, 17)), PINK[0], 4, 4); s.line([(56, 12), (53, 20), (58, 28)], INK); [star(s, x, y, 5, GOLD[0]) for x, y in ((14, 44), (86, 48), (90, 14))]
@level("palace-tiles")
def _(s): rocky(s, GOLD, RED[0]); s.poly([(42, 12), (50, -2), (58, 12)], RED[1]); s.rect(28, 44, 44, 3, GOLD[3]); star(s, 50, 60, 10, RED[1]); s.line([(92, 96), (92, 14)], BROWN[1], 3); s.poly([(86, 18), (92, 2), (98, 18), (92, 24)], IRON[0]); [s.rect(x, 95, 12, 4, c) for x, c in ((8, GOLD[1]), (22, CREAM[1]), (36, GOLD[1]), (50, CREAM[1]), (64, GOLD[1]))]
@level("treasure-bag")
def _(s): s.ball(50, 66, 38, 29, BROWN, 2, .1); s.poly([(28, 42), (72, 42), (80, 26), (64, 32), (50, 22), (36, 32), (20, 26)], BROWN[1]); s.rect(28, 38, 44, 5, GOLD[1]); [s.ball(x, y, 5, 4, GOLD, x, .05) for x, y in ((36, 26), (50, 18), (62, 25), (44, 12), (57, 10))]; s.poly([(20, 66), (80, 66), (70, 86), (30, 86)], INK); teeth(s, 23, 66, 9, 6, 6); teeth(s, 31, 86, 7, 6, 5, True); s.poly([(44, 78), (62, 76), (72, 94), (56, 98)], PINK[1]); look(s, ((32, 50), (57, 50)), GOLD[0], 10, 8, 2)
@level("longest-rise")
def _(s): [s.wall(x, y, 16, 100 - y, STONE) or s.rect(x - 2, y, 20, 4, STONE[0]) for x, y in ((4, 80), (76, 66))]; s.wall(30, 74, 38, 26, STONE); s.rect(26, 72, 46, 5, STONE[0]); t = Sprite(100, 100); imp(t, PURPLE, LILAC, GOLD[0], horn=9); s.im.alpha_composite(t.im.resize((84, 84), 0), (8, -6))
@level("split-the-vault")
def _(s): robe(s, PURPLE, GOLD, SKIN, hood=False); s.poly([(26, 42), (74, 42), (80, 54), (50, 50), (20, 54)], SNOW[0]); [s.rect(x, 45, 2, 4, INK) for x in (32, 44, 56, 68)]; crown(s, 50, 15, 26); s.rect(43, 37, 15, 2, INK); s.line([(43, 35), (46, 34)], INK); [(s.ball(x, 82, 13, 12, SAND, x, .1), s.rect(x - 5, 69, 10, 3, RED[1]), s.rect(x - 1, 77, 3, 10, GOLD[2]), s.rect(x - 4, 80, 9, 3, GOLD[2])) for x in (15, 85)]
# ---------- Greedy Kingdom ----------
@level("fewest-coins")
def _(s): bird(s, NIGHT, SNOW, NIGHT, bill=16, spread=True, feather=pal("8ab8e8 3a5a90 27365e 161c38"), legs=11); [s.ball(x, y, 5, 5, GOLD, x, .05) or s.rect(x - 1, y - 2, 2, 5, GOLD[2]) for x, y in ((16, 32), (20, 88), (32, 93), (76, 90), (86, 84), (10, 78))]
@level("leaping-stones")
def _(s): serpent(s, BLUE, ICE, GOLD[0], fins=TEAL, tongue=False, fat=1.15); [s.ball(x, 95, 12, 5, ICE, x, .3) for x in (10, 30, 52, 74, 92)]; s.poly([(48, 14), (56, -1), (60, 16)], TEAL[1])
@level("festival-day")
def _(s): bird(s, TEAL, BLUE, GOLD, neck=10, bill=4, spread=False, tail=(LEAF["green"][0], TEAL[1], BLUE[1]), crest=GOLD, legs=12); s.rect(4, 92, 92, 6, RED[2]); s.rect(4, 92, 92, 2, GOLD[1])
@level("river-boats")
def _(s): brute(s, pal("d0b8d8 9c84ac 6c5880 463a58"), PINK, WHITE, ears=True, cloth=None); p = pal("d0b8d8 9c84ac 6c5880 463a58"); s.ball(50, 40, 19, 13, p, 8, .06); [s.ball(x, 34, 3, 2.4, NIGHT, x, .02) for x in (42, 58)]; s.rect(35, 44, 30, 4, INK); [s.rect(x, 44, 5, 6, WHITE) for x in (38, 57)]; s.poly([(2, 78), (98, 78), (84, 95), (16, 95)], BROWN[1]); s.poly([(2, 78), (98, 78), (95, 83), (5, 83)], BROWN[0]); s.line([(56, 95), (62, 88), (58, 84), (66, 78)], INK, 2); [s.ball(x, 97, 12, 4, ICE, x, .3) for x in (12, 36, 62, 88)]
@level("ring-of-wells")
def _(s): beast(s, SAND, CREAM, ears="round", tail="thin", hump=2, snout=12, dark=TAN); s.poly([(46, 54), (76, 54), (80, 70), (42, 70)], RED[1]); [s.rect(x, 58, 4, 8, GOLD[1]) for x in (50, 60, 70)]; [s.line([(x, 97), (x + 14, 97)], ICE[1], 2) for x in (6, 34, 62, 84)]; [s.line([(x, y), (x + 6, y - 3), (x + 12, y)], ICE[0]) for x, y in ((60, 20), (78, 28), (70, 10))]
# ---------- Bit Lighthouse ----------
@level("lit-lanterns")
def _(s): robe(s, pal("e8f0c8 a8b890 6c7c68 424e48"), hood=True, eye=LAVA[0], ragged=True); s.line([(50, 6), (52, -2)], INK, 2); [(s.line([(x, 72), (x, 78)], IRON[1], 2), s.rect(x - 7, 78, 14, 16, IRON[2]), s.rect(x - 5, 80, 10, 12, c), s.rect(x - 1, 80, 2, 12, IRON[2])) for x, c in ((18, LAVA[0]), (82, NIGHT[2]))]; [s.ball(x, y, 4, 3, ASH, x, .3) for x, y in ((82, 66), (86, 58), (82, 50))]
@level("the-odd-signal")
def _(s): p = SEA; s.poly([(38, 60), (62, 60), (66, 80), (84, 92), (64, 94), (50, 86)], p[1]); s.poly([(84, 92), (98, 80), (96, 98), (78, 97)], TEAL[1]); [s.line([(x, y), (x + 5, y + 3), (x + 10, y)], p[2]) for x, y in ((42, 66), (52, 66), (47, 73), (56, 73), (60, 82))]; s.poly([(28, 60), (24, 26), (38, 6), (62, 6), (76, 26), (72, 60)], LILAC[2]); s.ball(50, 54, 16, 17, p, 3, .05); [s.line([(x, y), (x + 5, y + 3), (x + 10, y)], p[2]) for x, y in ((40, 48), (50, 48), (45, 55))]; s.line([(40, 41), (50, 45), (60, 41)], SNOW[0], 2); s.ball(50, 26, 13, 14, SKIN, 4, .05); s.poly([(35, 28), (38, 10), (62, 10), (65, 28), (56, 16), (44, 16)], LILAC[1]); look(s, ((41, 24), (54, 24)), TEAL[0], 5, 4, 1); s.ball(50, 35, 4, 3, NIGHT, 3, .02); [s.line([(x, y), (x + 9, y)], WHITE, 2) for x, y in ((6, 20), (2, 30), (84, 16), (88, 28))]; [s.ball(x, 97, 13, 4, SNOW, x, .3) for x in (12, 34, 58)]
@level("single-lamps")
def _(s): [s.poly([(50, 52), (99, 20 + i * 11), (99, 31 + i * 11)], c) for i, c in enumerate((RED[0], ORANGE[1], GOLD[1], LEAF["green"][1], BLUE[0], PURPLE[1]))]; s.poly([(0, 40), (0, 46), (34, 56), (34, 50)], WHITE); s.poly([(46, 10), (78, 82), (14, 82)], ICE[1]); s.poly([(46, 10), (78, 82), (52, 70)], ICE[2]); s.poly([(14, 82), (78, 82), (52, 70)], ICE[3]); s.line([(46, 10), (14, 82)], WHITE, 2); look(s, ((33, 50), (47, 50)), GOLD[0], 7, 6, 2); grin(s, 34, 64, 5); [star(s, x, y, 6, WHITE) for x, y in ((46, 10), (14, 82))]
@level("crew-rosters")
def _(s): brute(s, TEAL, TAN, GOLD[0], ears=False, cloth=None); s.poly([(24, 44), (44, 40), (42, 80), (24, 78)], BLUE[2]); s.poly([(76, 44), (56, 40), (58, 80), (76, 78)], BLUE[3]); [s.rect(x, y, 3, 3, GOLD[0]) for x in (38, 59) for y in (50, 60, 70)]; [s.ball(x, y, 4, 3.4, STONE, x, .1) or s.rect(x - 1, y - 1, 2, 2, INK) for x, y in ((30, 48), (72, 54), (18, 66), (84, 70), (34, 36), (66, 32), (28, 70))]; s.poly([(24, 18), (76, 18), (66, 6), (50, 2), (34, 6)], NIGHT[1]); s.rect(47, 7, 6, 6, BONE[0]); s.ball(50, 45, 15, 6, SNOW, 3, .3)
@level("two-odd-signals")
def _(s):
    for m, p in ((-1, BLUE), (1, PURPLE)):
        f = lambda a: 50 + m * a; s.poly([(f(4), 58), (f(20), 96), (f(44), 60)], p[2]); s.ball(f(24), 56, 20, 16, GREY, 3 + m, .3); [s.ball(f(a), y, 11, 9, GREY, a, .3) for a, y in ((10, 48), (38, 52), (24, 42))]; s.ball(f(24), 28, 14, 13, p, 4, .06); [s.poly([(f(a), 20), (f(a + 6), 2), (f(a + 8), 20)], p[0]) for a in (12, 20, 28)]; x = int(f(24)); look(s, ((x - 8, 25), (x + 3, 25)), GOLD[0], 5, 4, 1); grin(s, x - 6, 34, 3); s.poly([(f(22), 68), (f(32), 68), (f(26), 78), (f(33), 78), (f(18), 97), (f(23), 82), (f(16), 82)], GOLD[0])
# ---------- Complexity Citadel ----------
@level("growing-towers")
def _(s): p = pal("d0f8a0 80d050 48943c 2a5c30"); blob(s, p, seed=3); [(s.ball(x, y, r, r * .85, p, x, .1), look(s, ((int(x - r * .5), int(y - 2)), (int(x + r * .15), int(y - 2))), WHITE, 3, 3)) for x, y, r in ((50, 28, 13), (22, 40, 8), (78, 38, 9), (38, 8, 6), (62, 9, 6))]
@level("nested-halls")
def _(s): [(s.rect(8 + i * 8, 4 + i * 9, 84 - i * 16, 92 - i * 9, c[1]), s.rect(12 + i * 8, 9 + i * 9, 76 - i * 16, 87 - i * 9, c2), s.rect(8 + i * 8, 4 + i * 9, 84 - i * 16, 2, c[0])) for i, (c, c2) in enumerate(((GOLD, BLUE[3]), (PURPLE, BLUE[2]), (GOLD, BLUE[1]), (PURPLE, NIGHT[2])))]; look(s, ((39, 52), (54, 52)), RED[0], 7, 6, 2); grin(s, 41, 66, 4, 4, 3); s.poly([(14, 34), (26, 11), (32, 11), (14, 46)], ICE[1]); s.poly([(80, 92), (88, 76), (88, 84), (84, 92)], ICE[1])
@level("halving-stairs")
def _(s): [block(s, x, y, 24, 100 - y, STONE, x) for x, y in ((0, 80), (22, 70), (76, 86))]; p = LILAC; limb(s, [(92, 88), (78, 78), (66, 84)], 5, p); s.ball(62, 86, 3, 7, PINK, 2, .05); limb(s, [(52, 76), (62, 62), (50, 48), (40, 36)], 8, p); s.ball(52, 80, 5, 8, PINK, 2, .05); [s.ball(x, y, 4, 2.4, CREAM, x, .02) for x, y in ((58, 66), (56, 56), (48, 48))]; s.ball(34, 26, 18, 13, p, 3, .06); s.ball(22, 31, 11, 7, p, 4, .06); s.rect(12, 34, 24, 2, INK); teeth(s, 13, 34, 2, 6, 6); look(s, ((25, 20), (39, 20)), GOLD[0], 6, 5, 2); s.line([(12, 38), (3, 44)], RED[0], 2); s.line([(3, 44), (0, 40)], RED[0], 2)
@level("cellar-space")
def _(s): robe(s, ASH, CREAM, TAN, hood=True, ragged=True, eye=GOLD[0]); [(s.rect(x, y, 20, 6, CREAM[i % 3]), s.rect(x + 2, y + 2, 14, 1, BROWN[2])) for i, (x, y) in enumerate(((2, 89), (4, 82), (1, 75), (5, 68), (2, 61), (78, 89), (76, 82), (79, 75), (77, 68), (79, 61), (76, 54)))]; s.poly([(34, 60), (64, 56), (68, 76), (38, 80)], CREAM[0]); [s.line([(40, 64 + i * 4), (60, 61 + i * 4)], BROWN[2]) for i in range(4)]; s.ball(50, 40, 10, 6, SNOW, 3, .3)


def main():
    out = ROOT / "public/art/bosses/levels"; out.mkdir(parents=True, exist_ok=True)
    for slug, draw in KINDS.items():
        if len(sys.argv) > 1 and slug not in sys.argv[1:]: continue
        s = Sprite(100, 100); draw(s); im = s.finish().crop((1, 1, 101, 101)); im.resize((400, 400), 0).save(out / f"{slug}.webp", lossless=True, method=4)


if __name__ == "__main__": main()
