"""Draws the sixteen final bosses: public/art/bosses/<name>.webp for pages, and their moving parts for the arena.

Run from the project folder: python3 scripts/art/draw_bosses.py   (needs numpy and Pillow)

Each boss is a stack of parts on the same 100 x 100 canvas, from back to front. A part turns around its pivot, so the arena can
wave an arm or open a jaw. Parts go to public/art/bosses/rigs/<name>.webp, side by side, and their pivots to src/content/bosses/rigs.json.
"""
import json, math
from PIL import Image
from draw_scenes import block
from sprites import BLUE, BROWN, CREAM, DARKROCK, GOLD, INK, LEAF, PURPLE, RED, ROOT, SAND, SNOW, STONE, TEAL, Sprite, pal

SIZE = 100
BOSSES = {}
IRON = pal("dfe6ee a3afbd 6b7789 3f485a")
NIGHT = pal("5a5480 3c365e 272243 18142c")
LAVA = pal("fff2a0 ffb03a ff6a24 b8321c")
BONE = pal("fffaf0 e8dcc0 bba888 84705a")
WHITE = (255, 255, 255)


class Rig:
    def __init__(s): s.parts = []
    def part(s, name, x, y, glow=False): p = Sprite(SIZE, SIZE); s.parts.append((name, x, y, glow, p)); return p


def boss(f): BOSSES[f.__name__.replace("_", "-")] = f; return f


def limb(s, pts, w, p):
    """A thick, rounded line, lit from the upper left."""
    for (a, b), (c, d) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(c - a, d - b) / 1.6))
        for i in range(n + 1): t = i / n; s.ball(a + (c - a) * t, b + (d - b) * t, w, w, p, 1, .02)


def eyes(r, pts, c=(255, 240, 150), w=3, h=2, x=50, y=30):
    e = r.part("eyes", x, y, True)
    for a, b in pts: e.rect(a, b, w, h, c)
    return e


def angry(s, x1, x2, y, c=INK, w=8):
    """Slanted brows over two eye holes."""
    s.poly([(x1 - w // 2, y - 3), (x1 + w // 2, y + 1), (x1 + w // 2, y + 4), (x1 - w // 2, y + 3)], c); s.poly([(x2 + w // 2, y - 3), (x2 - w // 2, y + 1), (x2 - w // 2, y + 4), (x2 + w // 2, y + 3)], c)


def teeth(s, x, y, n, step=4, tall=4, up=False):
    for i in range(n): a = x + i * step; s.poly([(a, y), (a + step - 1, y), (a + step / 2, y - tall if up else y + tall)], WHITE)


@boss
def stone_king(r):
    p = pal("d6c8f0 a892d4 7862ac 4c3c7c"); s = r.part("back", 50, 40); s.poly([(24, 36), (76, 36), (90, 95), (10, 95)], RED[2]); s.poly([(24, 36), (34, 36), (24, 95), (10, 95)], RED[1]); s.rect(10, 93, 80, 3, CREAM[0])
    s = r.part("legs", 50, 90); block(s, 32, 74, 15, 20, p, 1); block(s, 53, 74, 15, 20, p, 2)
    s = r.part("body", 50, 78); block(s, 24, 38, 52, 40, p, 9); k = [(46, 44), (53, 51), (47, 58), (56, 64), (51, 73)]; s.line(k, LAVA[3], 3); s.line(k, LAVA[1])
    s = r.part("arm-right", 80, 44); block(s, 75, 40, 17, 18, p, 7); block(s, 75, 56, 18, 21, p, 8); s = r.part("arm-left", 20, 44); block(s, 8, 40, 17, 18, p, 5); block(s, 7, 56, 18, 21, p, 6)
    s = r.part("head", 50, 38); block(s, 34, 16, 32, 24, p, 10); s.rect(38, 22, 25, 3, p[2]); angry(s, 43, 57, 26, w=9); s.poly([(32, 18), (29, 2), (39, 10), (50, -1), (61, 10), (71, 2), (68, 18)], GOLD[1]); s.poly([(50, -1), (61, 10), (71, 2), (68, 18), (54, 18)], GOLD[2]); s.rect(32, 15, 37, 4, GOLD[0]); s.rect(48, 10, 5, 5, RED[0])
    s = r.part("jaw", 50, 33); block(s, 39, 33, 23, 9, p, 3); s.rect(42, 33, 17, 2, INK); eyes(r, ((42, 26), (55, 26)), LAVA[1])


@boss
def dark_guardian(r):
    k = pal("5c5a78 3a3854 25233a 151424"); s = r.part("back", 50, 40); s.poly([(28, 38), (72, 38), (88, 94), (70, 88), (56, 95), (42, 88), (28, 95), (12, 90)], PURPLE[3])
    s = r.part("legs", 50, 90); [(limb(s, [(x, 66), (x2, 88)], 5, k), s.rect(x2 - 8, 88, 13, 6, k[1])) for x, x2 in ((41, 38), (59, 62))]; s.poly([(33, 60), (67, 60), (72, 78), (50, 84), (28, 78)], CREAM[1]); [s.line([(50, 61), (x, 79)], CREAM[2]) for x in (34, 42, 50, 58, 66)]; s.poly([(45, 60), (55, 60), (53, 86), (47, 86)], BLUE[1]); s.rect(32, 58, 36, 4, GOLD[1])
    s = r.part("body", 50, 60); s.poly([(28, 38), (72, 38), (64, 60), (36, 60)], k[1]); s.poly([(58, 38), (72, 38), (64, 60), (54, 60)], k[2]); s.poly([(28, 34), (72, 34), (62, 48), (50, 52), (38, 48)], GOLD[1]); s.poly([(34, 37), (66, 37), (58, 45), (50, 47), (42, 45)], TEAL[1]); s.ball(50, 45, 3, 3, RED, 1, .05)
    s = r.part("arm-right", 72, 40); limb(s, [(72, 41), (82, 54), (74, 66)], 5, k); s.rect(77, 50, 11, 4, GOLD[1])
    s = r.part("arm-left", 28, 40); s.line([(14, 8), (14, 94)], GOLD[2], 3); s.poly([(6, 10), (14, 0), (22, 10), (14, 18)], GOLD[1]); s.ball(14, 9, 3, 4, LAVA, 2, .05); limb(s, [(28, 41), (18, 54), (15, 48)], 5, k); s.rect(13, 51, 11, 4, GOLD[1])
    s = r.part("head", 50, 36); [s.poly([(x, 18), (x2, -1), (x3, 16)], k[1 if x < 50 else 2]) for x, x2, x3 in ((37, 38, 48), (63, 62, 52))]; s.ball(50, 22, 14, 12, k, 3, .04); s.poly([(36, 24), (20, 31), (22, 35), (44, 36)], k[1]); s.poly([(34, 12), (66, 12), (74, 36), (64, 38), (62, 22), (40, 22)], BLUE[2]); [s.line([(64, y), (72, y + 2)], GOLD[1]) for y in (18, 24, 30)]; s.rect(36, 11, 28, 3, GOLD[1]); s.poly([(38, 22), (48, 24), (48, 27), (38, 26)], INK); s.ball(20, 31, 2.4, 2, NIGHT, 1, .02)
    s = r.part("jaw", 44, 35); s.poly([(24, 35), (46, 35), (44, 40), (28, 38)], k[2]); teeth(s, 26, 35, 4, 4, 2); eyes(r, ((40, 24), (45, 24)), LAVA[0], 3, 2)


@boss
def cindermaw(r):
    d = pal("8a5a52 5e3a3c 40272e 28181f"); s = r.part("back", 50, 50); [s.poly([(x, 46), (x + dx, y), (x + 13, 46)], d[2]) for x, dx, y in ((20, -8, 16), (32, 0, 8), (56, 10, 8), (68, 20, 16))]; [s.poly([(x + 4, 40), (x + dx + 2, y + 7), (x + 8, 40)], LAVA[2]) for x, dx, y in ((20, -8, 16), (32, 0, 8), (56, 10, 8), (68, 20, 16))]
    s = r.part("legs", 50, 92); s.ball(34, 86, 13, 10, d, 1); s.ball(66, 86, 13, 10, d, 2); [s.poly([(x, 92), (x + 4, 92), (x + 1, 97)], BONE[1]) for x in (24, 31, 38, 58, 65, 72)]
    s = r.part("body", 50, 80); s.ball(50, 62, 33, 26, d, 5); s.ball(50, 66, 17, 15, LAVA, 6, .3); [block(s, x, y, 16, 11, d, x) for x, y in ((22, 44), (62, 44), (18, 58), (66, 58), (26, 74), (58, 74))]; [s.line(k, LAVA[2], 2) for k in ([(26, 56), (36, 60)], [(74, 56), (64, 60)], [(50, 40), (48, 50)])]
    for n, x, m in (("arm-right", 82, 1), ("arm-left", 18, -1)): s = r.part(n, x, 48); q = lambda a: 50 + m * a; limb(s, [(q(32), 48), (q(41), 62), (q(36), 78)], 7, d); [s.poly([(q(30 + i * 5), 82), (q(34 + i * 5), 82), (q(31 + i * 5), 91)], BONE[1]) for i in range(3)]; s.line([(q(36), 54), (q(42), 66)], LAVA[1], 2)
    s = r.part("head", 50, 44); s.ball(50, 28, 21, 15, d, 8); [s.poly([(50 + m * 14, 18), (50 + m * 31, 2), (50 + m * 24, 24)], BONE[1 if m < 0 else 2]) for m in (-1, 1)]; angry(s, 42, 58, 24, INK, 11); s.rect(33, 34, 34, 6, INK); teeth(s, 34, 34, 8, 4, 4); s.line([(50, 14), (47, 20), (51, 24)], LAVA[1], 2)
    s = r.part("jaw", 50, 38); s.ball(50, 43, 18, 7, d, 9); s.rect(35, 36, 30, 5, LAVA[2]); s.rect(39, 36, 22, 3, LAVA[0]); teeth(s, 35, 41, 7, 4, 4, True); eyes(r, ((39, 25), (57, 25)), LAVA[0], 5, 3)


@boss
def mirror_moth(r):
    w = pal("e8c8ff b48ae0 7f58b4 4c3480"); g = pal("fff0d8 e4c4a4 b08a78 745a5c")
    for n, m in (("arm-right", 1), ("arm-left", -1)):
        s = r.part(n, 50 + m * 6, 46); q = lambda a: 50 + m * a; s.poly([(q(4), 42), (q(18), 8), (q(44), 4), (q(48), 22), (q(38), 46), (q(6), 52)], w[1 if m < 0 else 2]); s.poly([(q(4), 52), (q(36), 52), (q(42), 72), (q(30), 88), (q(16), 78)], w[2 if m < 0 else 3]); [s.line([(q(6), 46), p], w[0], 1) for p in ((q(40), 8), (q(44), 24), (q(36), 42), (q(34), 80), (q(24), 82))]
        s.ball(q(32), 24, 9, 9, GOLD, 1, .04); s.ball(q(32), 24, 6, 6, NIGHT, 2, .04); s.rect(int(q(32)) - 2, 21, 3, 3, WHITE); s.ball(q(29), 68, 6, 6, TEAL, 3, .04); s.ball(q(29), 68, 3, 3, NIGHT, 4, .04)
    s = r.part("body", 50, 50); [s.ball(50, 46 + i * 7, 10 - i * .9, 5.4, g, i, .25) for i in range(7)]; [s.rect(42 + i // 2, 49 + i * 7, 16 - i, 2, g[2]) for i in range(6)]
    s = r.part("head", 50, 38); [s.line([(50 + m * 3, 24), (50 + m * 9, 10), (50 + m * 18, 6)], g[2], 2) or [s.line([(50 + m * (8 + i * 3), 11 - i), (50 + m * (8 + i * 3), 5 - i)], g[1]) for i in range(4)] for m in (-1, 1)]; s.ball(50, 32, 13, 11, g, 5, .3); [s.ball(50 + m * 7, 30, 6, 7, NIGHT, 6 + m, .03) for m in (-1, 1)]; s.ball(50, 43, 15, 5, SNOW, 9, .3)
    s = r.part("jaw", 50, 38); s.line([(48, 38), (45, 45), (48, 49)], INK, 2); s.line([(52, 38), (55, 45), (52, 49)], INK, 2); eyes(r, ((40, 27), (55, 27)), (255, 190, 255), 4, 4)


@boss
def river_hydra(r):
    p = pal("9af0d8 45bfae 27877f 175450"); b = pal("fff4c8 e8d79a b8a468 847848")
    def neck(name, pts, hx, hy, k):
        s = r.part(name, *pts[0]); limb(s, pts, 6.5, p); [s.ball(x - 2, y + 1, 3.2, 2, b, k, .02) for x, y in [(a + (c - a) * t, q + (d - q) * t) for (a, q), (c, d) in zip(pts, pts[1:]) for t in (.2, .6)]]
        [s.poly([(hx + i * 5, hy - 8), (hx + 3 + i * 5, hy - 15 + abs(i) * 2), (hx + 6 + i * 5, hy - 7)], RED[1]) for i in (-1, 0, 1)]; s.ball(hx, hy, 11, 8.6, p, k, .04); s.poly([(hx - 6, hy - 3), (hx - 19, hy + 1), (hx - 18, hy + 5), (hx - 2, hy + 6)], p[1]); s.rect(hx - 17, hy + 5, 15, 3, INK); teeth(s, hx - 17, hy + 5, 4, 4, 3); s.poly([(hx - 15, hy + 9), (hx - 2, hy + 7), (hx + 2, hy + 10), (hx - 6, hy + 11)], p[2]); s.rect(hx - 8, hy - 3, 5, 3, GOLD[1]); s.rect(hx - 6, hy - 3, 1, 3, INK)
    neck("neck-back", [(60, 74), (76, 52), (72, 30)], 72, 26, 1); neck("arm-left", [(38, 76), (22, 60), (28, 44)], 26, 40, 2)
    s = r.part("body", 50, 88); s.ball(54, 80, 30, 17, p, 4, .06); [s.poly([(x, 66 + abs(x - 54) * .18), (x + 5, 56 + abs(x - 54) * .2), (x + 10, 67 + abs(x - 54) * .18)], RED[1]) for x in (34, 45, 56, 67)]; s.poly([(78, 82), (97, 66), (95, 78), (82, 92)], p[2]); [s.ball(x, 93, 12, 4, pal("dff8ff 8fdcec 4fb4d8 2f8fc0"), x, .3) for x in (18, 36, 54, 72, 88)]
    neck("head", [(50, 74), (54, 48), (48, 24)], 47, 18, 6); eyes(r, ((39, 15), (18, 37), (64, 23)), LAVA[0], 4, 2, 48, 24)


@boss
def general_ironheap(r):
    s = r.part("back", 50, 36); s.poly([(30, 38), (70, 38), (84, 92), (16, 92)], RED[2]); s.poly([(30, 38), (40, 38), (28, 92), (16, 92)], RED[1])
    s = r.part("legs", 50, 92); [(block(s, x, 70, 14, 16, IRON, x), block(s, x - 2, 84, 18, 10, IRON, x + 1), s.rect(x, 76, 14, 2, GOLD[1])) for x in (32, 54)]
    s = r.part("body", 50, 74); s.ball(50, 55, 25, 21, IRON, 4, .06); s.rect(48, 36, 4, 36, IRON[2]); s.rect(28, 68, 44, 6, BROWN[2]); s.rect(45, 67, 10, 8, GOLD[1]); [s.dot(x, y, GOLD[0]) for x in (33, 40, 60, 67) for y in (44, 56)]; [s.poly([(56 + i * 5, 46), (60 + i * 5, 46), (58 + i * 5, 52)], (GOLD[1], RED[0], BLUE[0])[i]) for i in range(3)]
    s = r.part("arm-right", 74, 42); s.ball(76, 42, 11, 9, IRON, 5, .05); s.rect(66, 46, 20, 2, GOLD[1]); limb(s, [(80, 48), (86, 60)], 5, IRON); s.line([(86, 86), (86, 24)], BROWN[1], 3); s.ball(86, 20, 9, 9, IRON, 6, .05); [s.poly([(86 + math.cos(a) * 8 - math.sin(a) * 2, 20 + math.sin(a) * 8 + math.cos(a) * 2), (86 + math.cos(a) * 13, 20 + math.sin(a) * 13), (86 + math.cos(a) * 8 + math.sin(a) * 2, 20 + math.sin(a) * 8 - math.cos(a) * 2)], IRON[0]) for a in [i * math.pi / 3 for i in range(6)]]
    s = r.part("head", 50, 36); s.poly([(48, 10), (52, -2), (74, 0), (84, 14), (76, 12), (66, 10), (54, 14)], RED[1]); s.poly([(52, 4), (72, 4), (80, 12), (66, 8), (54, 12)], RED[0]); s.ball(50, 24, 16, 15, IRON, 7, .04); s.rect(34, 22, 32, 4, GOLD[1]); s.rect(37, 26, 26, 5, INK); s.rect(48, 22, 4, 16, IRON[0])
    s = r.part("jaw", 50, 34); s.poly([(36, 32), (64, 32), (60, 42), (50, 45), (40, 42)], IRON[1]); [s.rect(x, 34, 2, 6, INK) for x in (41, 45, 53, 57)]
    s = r.part("arm-left", 28, 44); s.ball(24, 44, 10, 8, IRON, 8, .05); [(s.ball(18, 62 + i * 3, 17, 19, c, i, .05), s.ball(18, 62 + i * 3, 11, 13, IRON, i + 3, .05)) for i, c in enumerate((GOLD, BLUE, RED))]; s.ball(18, 68, 4, 5, GOLD, 9, .03); eyes(r, ((41, 27), (55, 27)), (255, 120, 80), 4, 2)


@boss
def clockwork_conductor(r):
    b = pal("f8dc9a d8a24a a06a2c 64401f"); navy = pal("5a78b8 34508a 223762 142342")
    def gear(s, x, y, q, p, n=10): [s.poly([(x + math.cos(a - .16) * q, y + math.sin(a - .16) * q), (x + math.cos(a - .1) * (q + 4), y + math.sin(a - .1) * (q + 4)), (x + math.cos(a + .1) * (q + 4), y + math.sin(a + .1) * (q + 4)), (x + math.cos(a + .16) * q, y + math.sin(a + .16) * q)], p[1]) for a in [i * 2 * math.pi / n for i in range(n)]]; s.ball(x, y, q + 1, q + 1, p, 1, .04); s.ball(x, y, q * .5, q * .5, DARKROCK, 2, .04)
    s = r.part("spin", 50, 46); gear(s, 50, 46, 34, b, 16); s.ball(50, 46, 27, 27, DARKROCK, 1, .05)
    s = r.part("legs", 50, 92); [(s.rect(x, 74, 5, 14, b[2]), s.ball(x + 2, 78, 4, 4, b, x, .04), s.poly([(x - 9, 94), (x - 4, 87), (x + 9, 87), (x + 9, 94)], INK)) for x in (39, 57)]
    s = r.part("body", 50, 76); s.poly([(30, 38), (70, 38), (74, 78), (26, 78)], navy[1]); s.poly([(58, 38), (70, 38), (74, 78), (58, 78)], navy[2]); s.ball(50, 58, 14, 14, GOLD, 2, .04); s.ball(50, 58, 11, 11, BONE, 3, .02); [s.dot(50 + math.cos(a) * 9, 58 + math.sin(a) * 9, INK) for a in [i * math.pi / 6 for i in range(12)]]; [s.rect(x, 42, 3, 3, GOLD[0]) for x in (36, 61)]
    s = r.part("hand", 50, 58); s.line([(50, 58), (50, 49)], RED[1], 2)
    s = r.part("arm-right", 72, 42); gear(s, 73, 43, 6, b, 8); limb(s, [(76, 48), (84, 60), (78, 70)], 3.4, b); s.rect(70, 68, 16, 10, CREAM[0]); s.rect(72, 71, 12, 1, INK); s.rect(72, 74, 8, 1, INK)
    s = r.part("arm-left", 28, 42); gear(s, 27, 43, 6, b, 8); limb(s, [(24, 48), (15, 56), (14, 44)], 3.4, b); s.line([(14, 44), (14, 34)], INK, 2); s.rect(8, 20, 13, 15, INK); s.rect(10, 22, 9, 11, GOLD[1]); s.rect(10, 22, 4, 11, GOLD[0]); s.rect(7, 18, 15, 3, b[1])
    s = r.part("head", 50, 38); s.ball(50, 25, 14, 13, b, 5, .04); s.rect(33, 13, 34, 4, INK); s.poly([(36, 2), (64, 2), (66, 14), (34, 14)], navy[1]); s.poly([(56, 2), (64, 2), (66, 14), (57, 14)], navy[2]); s.rect(35, 9, 31, 3, GOLD[1]); [s.ball(50 + m * 6, 23, 5, 5, IRON, m + 2, .03) or s.ball(50 + m * 6, 23, 3.4, 3.4, NIGHT, m + 4, .03) for m in (-1, 1)]; s.poly([(36, 31), (50, 28), (64, 31), (58, 34), (50, 32), (42, 34)], BONE[1])
    s = r.part("jaw", 50, 34); s.rect(42, 34, 16, 6, b[2]); [s.rect(43 + i * 4, 34, 3, 3, BONE[0]) for i in range(4)]; eyes(r, ((43, 22), (55, 22)), (255, 230, 120), 3, 3)


@boss
def crate_kraken(r):
    p = pal("ffb0a0 e06a6a a83c56 68243e"); u = pal("ffe8d8 f4bfae d08a84 a0605f")
    def arm(name, pts, x, y, k):
        s = r.part(name, x, y); n = len(pts) - 1
        for i, ((a, b), (c, d)) in enumerate(zip(pts, pts[1:])):
            for t in [j / 8 for j in range(9)]: q = 6.4 - (i + t) / n * 4; s.ball(a + (c - a) * t, b + (d - b) * t, q, q, p, k, .03)
        for i, ((a, b), (c, d)) in enumerate(zip(pts, pts[1:])): s.ball((a + c) / 2, (b + d) / 2 + 2, 1.8, 1.6, u, k, .02)
        return s
    arm("neck-back", [(66, 70), (84, 58), (90, 36), (80, 20), (72, 24)], 66, 70, 1); s = arm("tail", [(34, 70), (16, 56), (12, 34), (22, 22)], 34, 70, 2); block(s, 12, 8, 21, 17, BROWN, 4); s.line([(13, 23), (31, 9)], BROWN[3], 2); s.rect(12, 8, 21, 2, BROWN[0])
    s = r.part("body", 50, 74); s.ball(50, 34, 25, 30, p, 5, .05); s.ball(50, 60, 21, 16, p, 6, .05); [s.ball(x, y, q, q * .8, u, x, .05) for x, y, q in ((40, 14, 4), (60, 20, 5), (52, 10, 3), (66, 34, 3), (33, 26, 3))]; [(s.ball(x, 46, 8, 8, BONE, 7, .02), s.ball(x, 47, 5, 6, NIGHT, 8, .02)) for x in (39, 61)]; s.poly([(29, 37), (47, 42), (47, 45), (29, 41)], p[3]); s.poly([(71, 37), (53, 42), (53, 45), (71, 41)], p[3])
    s = r.part("jaw", 50, 60); s.poly([(41, 59), (59, 59), (55, 68), (50, 73), (45, 68)], INK); s.poly([(41, 59), (59, 59), (50, 64)], GOLD[2]); s.poly([(44, 67), (56, 67), (50, 74)], GOLD[1])
    arm("arm-right", [(62, 72), (78, 82), (92, 78), (94, 66)], 62, 72, 3); arm("arm-left", [(38, 72), (22, 84), (8, 78), (6, 64), (14, 60)], 38, 72, 4); arm("legs", [(50, 74), (44, 88), (30, 93), (22, 90)], 50, 74, 9); arm("legs-2", [(54, 74), (60, 90), (74, 93), (80, 89)], 54, 74, 11); eyes(r, ((37, 45), (59, 45)), LAVA[0], 4, 4, 50, 46)


@boss
def endless_echo(r):
    p = pal("f4feff b4e4f6 78b4dc 4a7cb4")
    def face(s, x, y, q, k, mouth=True):
        s.ball(x, y, 24 * q, 27 * q, p, k, .1); [s.poly([(x + m * 20 * q, y - 14 * q), (x + m * 30 * q, y - 30 * q), (x + m * 9 * q, y - 23 * q)], p[1 if m < 0 else 2]) for m in (-1, 1)]
        [s.poly([(x + m * 15 * q, y - 12 * q), (x + m * 4 * q, y - 7 * q), (x + m * 5 * q, y), (x + m * 14 * q, y - 2 * q)], NIGHT[2]) for m in (-1, 1)]
        if mouth: s.ball(x, y + 13 * q, 13 * q, 12 * q, NIGHT, k + 1, .02)
    s = r.part("back", 50, 60); [s.poly([(50 + m * (10 + i * 9), 60), (50 + m * (22 + i * 9), 92 - i * 6), (50 + m * (3 + i * 7), 88)], p[2 + i % 2]) for m in (-1, 1) for i in range(3)]; s.ball(50, 82, 24, 13, p, 4, .15)
    for n, m in (("arm-right", 1), ("arm-left", -1)): s = r.part(n, 50 + m * 24, 56); limb(s, [(50 + m * 24, 56), (50 + m * 36, 66), (50 + m * 38, 50)], 5, p); [s.poly([(50 + m * (32 + i * 4), 47), (50 + m * (36 + i * 4), 47), (50 + m * (33 + i * 5), 36)], p[0]) for i in range(3)]
    face(r.part("head", 50, 70), 50, 42, 1.12, 1); face(r.part("inner", 50, 58), 50, 58, .44, 5); s = r.part("inner-2", 50, 64); face(s, 50, 64.4, .17, 9, False); s = r.part("jaw", 50, 66); [s.poly([(38 + i * 6, 72), (43 + i * 6, 72), (40 + i * 6, 65)], WHITE) for i in range(4)]
    eyes(r, ((37, 33), (58, 33), (45, 53), (53, 53)), (120, 240, 255), 4, 3, 50, 50)


@boss
def rot_king(r):
    w = pal("a08a5c 6e5a3a 483a2a 2c241e"); g = pal("d8f07a 9cc440 64882c 3c5420")
    s = r.part("back", 50, 40); [limb(s, k, 3, w) for k in ([(40, 24), (28, 12), (14, 10)], [(30, 14), (28, 2)], [(60, 24), (72, 12), (87, 10)], [(71, 13), (72, 2)], [(50, 20), (51, 4)])]; [s.ball(x, y, q, q * .8, g, x, .2) for x, y, q in ((12, 10, 6), (28, 4, 6), (88, 10, 6), (72, 4, 6), (51, 4, 6))]
    s = r.part("legs", 50, 90); [limb(s, k, 4.4, w) for k in ([(40, 78), (24, 90), (10, 94)], [(46, 80), (40, 94)], [(56, 80), (62, 94)], [(61, 78), (77, 90), (92, 94)])]
    s = r.part("body", 50, 84); s.poly([(30, 24), (70, 24), (66, 54), (74, 86), (26, 86), (34, 54)], w[1]); s.poly([(56, 24), (70, 24), (66, 54), (74, 86), (58, 86)], w[2]); [s.line([(x, 26), (x + d, 84)], w[3 if x > 48 else 2]) for x, d in ((36, 3), (43, -3), (60, 3), (66, 1))]; s.ball(50, 70, 8, 9, NIGHT, 4, .03); s.ball(50, 72, 5, 6, g, 5, .3)
    for n, m in (("arm-right", 1), ("arm-left", -1)): s = r.part(n, 50 + m * 17, 48); q = lambda a: 50 + m * a; limb(s, [(q(17), 48), (q(32), 54), (q(38), 40)], 4.4, w); [limb(s, [(q(38), 40), (q(33 + i * 5), 26 + abs(i - 1) * 2)], 1.7, w) for i in range(3)]; [s.line([(q(24 + i * 5), 56), (q(24 + i * 5), 62 + i * 3 % 7)], g[1], 2) for i in range(3)]
    s = r.part("head", 50, 50); s.poly([(28, 22), (72, 22), (68, 32), (32, 32)], w[0]); angry(s, 40, 60, 34, INK, 13); s.poly([(47, 38), (53, 38), (50, 46)], w[3]); [s.poly([(30 + i * 9, 22), (33 + i * 9, 11 - (i % 2) * 4), (37 + i * 9, 22)], GOLD[2]) for i in range(5)]; s.rect(30, 20, 41, 4, GOLD[2]); s.rect(34, 47, 32, 8, INK); teeth(s, 35, 47, 7, 4, 4)
    s = r.part("jaw", 50, 52); s.poly([(33, 54), (67, 54), (62, 62), (38, 62)], w[1]); teeth(s, 36, 55, 7, 4, 4, True); [s.line([(x, 60), (x, 66 + x % 5)], g[1], 2) for x in (40, 48, 58)]; eyes(r, ((37, 34), (57, 34)), g[0], 6, 3)


@boss
def word_eater(r):
    f = pal("a0f0e0 4fb8b0 2e7f88 1c4c5c")
    s = r.part("back", 50, 60); [s.poly([(50 + m * 26, 60 - i * 12), (50 + m * (43 - i * 3), 50 - i * 15), (50 + m * 22, 48 - i * 12)], f[2 + i % 2]) for m in (-1, 1) for i in range(4)]; limb(s, [(72, 80), (90, 84), (95, 70)], 4, f)
    s = r.part("legs", 50, 92); [(s.ball(x, 90, 9, 5, f, x, .1), [s.rect(x - 7 + i * 5, 93, 3, 3, BONE[0]) for i in range(3)]) for x in (34, 66)]
    s = r.part("body", 50, 88); s.ball(50, 58, 33, 33, f, 3, .3); s.ball(50, 78, 20, 12, BONE, 4, .15); [s.line([(x, y), (x - 2, y + 5)], f[0]) for x, y in ((24, 44), (32, 34), (70, 38), (76, 52), (22, 62), (78, 66))]
    for n, m in (("arm-right", 1), ("arm-left", -1)): s = r.part(n, 50 + m * 28, 60); limb(s, [(50 + m * 28, 60), (50 + m * 38, 70), (50 + m * 32, 78)], 5, f); [s.poly([(50 + m * (26 + i * 4), 79), (50 + m * (29 + i * 4), 79), (50 + m * (26 + i * 4), 86)], BONE[0]) for i in range(3)]
    s = r.part("head", 50, 50); [s.poly([(50 + m * 12, 28), (50 + m * 22, 8), (50 + m * 25, 32)], BONE[1 if m < 0 else 2]) for m in (-1, 1)]; [(s.ball(50 + m * 12, 38, 11, 11, BONE, 1, .02), s.ball(50 + m * 11, 39, 7, 8, NIGHT, 2, .02)) for m in (-1, 1)]; s.poly([(26, 53), (74, 53), (68, 72), (50, 78), (32, 72)], INK); s.poly([(38, 70), (50, 64), (62, 70), (50, 77)], RED[1]); teeth(s, 28, 53, 9, 5, 6)
    s.rect(38, 60, 8, 8, CREAM[0]); s.text(40, 62, "A", RED[2]); s.rect(55, 62, 8, 8, CREAM[0]); s.text(57, 64, "C", BLUE[2])
    s = r.part("jaw", 50, 74); s.poly([(31, 72), (69, 72), (60, 82), (40, 82)], f[1]); teeth(s, 34, 73, 7, 5, 5, True); eyes(r, ((36, 36), (59, 36)), GOLD[0], 4, 4, 50, 38)


@boss
def road_weaver(r):
    p = pal("f0a8d0 b05a94 73366c 442048"); s = r.part("back", 50, 50); s.ball(66, 42, 28, 25, p, 2, .06); [s.poly([(66 + dx - 5, y), (66 + dx, y - 5), (66 + dx + 5, y), (66 + dx, y + 5)], GOLD[1]) for dx, y in ((0, 26), (8, 38), (-2, 44), (12, 52))]
    def legs(name, m, x):
        s = r.part(name, x, 58)
        for i, (kx, ky, fx) in enumerate(((20, 22, 30), (30, 34, 42), (28, 50, 40), (16, 62, 26))): a = [(x + m * 4, 56 + i * 3), (x + m * kx, ky), (x + m * fx, 93 - (i == 0) * 3)]; s.line(a, INK, 6); s.line(a, p[1 if m < 0 else 2], 4); s.line([(c, d - 1) for c, d in a], p[0 if m < 0 else 1]); s.ball(x + m * kx, ky, 3.4, 3.4, p, i, .04)
    legs("arm-right", 1, 54); s = r.part("body", 46, 66); s.ball(46, 62, 19, 14, p, 4, .06); legs("arm-left", -1, 42)
    s = r.part("head", 38, 62); s.ball(34, 62, 15, 13, p, 5, .05); [(s.ball(x, y, q, q, NIGHT, x, .02)) for x, y, q in ((27, 59, 5), (39, 59, 5), (24, 51, 2.6), (32, 50, 3), (41, 51, 2.6))]; s.poly([(22, 48), (20, 36), (27, 43), (33, 32), (39, 43), (46, 36), (44, 48)], GOLD[1]); s.poly([(33, 32), (39, 43), (46, 36), (44, 48), (35, 48)], GOLD[2]); s.rect(31, 42, 4, 4, RED[0])
    s = r.part("jaw", 34, 70); [s.poly([(x, 70), (x + 6, 70), (x + 3 + d, 83)], BONE[0]) for x, d in ((25, 2), (37, -2))]; eyes(r, ((25, 57), (38, 57), (31, 49)), (255, 110, 150), 3, 3, 34, 60)


@boss
def forgetful_king(r):
    b = pal("ffe0ee f0a8c8 c06c98 7c4070"); h = pal("ffffff eceaf2 c0bcd0 908aa8"); s = r.part("back", 50, 50); s.poly([(70, 44), (92, 30), (97, 46), (88, 60), (96, 78), (86, 92), (76, 88)], CREAM[1]); [s.line([(78, y), (90, y - 3)], CREAM[3]) for y in range(44, 90, 5)]; s.ball(94, 38, 4, 9, CREAM, 1, .04)
    s = r.part("legs", 50, 92); s.poly([(28, 72), (72, 72), (82, 95), (18, 95)], b[1]); s.poly([(58, 72), (72, 72), (82, 95), (60, 95)], b[2]); s.rect(18, 91, 65, 4, CREAM[0]); [s.rect(x, 92, 2, 2, INK) for x in range(22, 82, 8)]
    s = r.part("body", 50, 76); s.poly([(34, 38), (66, 38), (74, 76), (26, 76)], b[1]); s.poly([(58, 38), (66, 38), (74, 76), (59, 76)], b[2]); [s.poly([(x, y - 3), (x + 2, y), (x, y + 3), (x - 2, y)], GOLD[1]) for x, y in ((36, 66), (64, 66), (68, 74), (32, 74))]
    s = r.part("arm-right", 66, 44); limb(s, [(66, 45), (78, 56), (72, 64)], 6, b); s.ball(71, 66, 4, 4, CREAM, 2, .04)
    s = r.part("arm-left", 34, 44); limb(s, [(34, 45), (20, 54), (18, 44)], 6, b); s.ball(17, 41, 4, 4, CREAM, 3, .04); s.line([(17, 42), (8, 18)], BONE[0], 2); s.poly([(8, 22), (1, 6), (6, 2), (12, 18)], TEAL[0]); s.line([(18, 45), (20, 50)], INK, 1)
    s = r.part("head", 50, 40); s.ball(50, 28, 14, 13, CREAM, 4, .04); s.ball(35, 31, 4, 8, h, 5, .15); s.ball(65, 31, 4, 8, h, 6, .15); s.poly([(37, 17), (32, 2), (42, 9), (47, -1), (54, 8), (64, 0), (64, 15)], GOLD[1]); s.poly([(54, 8), (64, 0), (64, 15), (52, 16)], GOLD[2]); s.rect(37, 14, 28, 3, GOLD[0]); [s.ball(50 + m * 6, 27, 5, 5, IRON, 7 + m, .02) or s.ball(50 + m * 6, 27, 3.6, 3.6, BONE, 9 + m, .02) or s.dot(50 + m * 6, 27, INK) or s.dot(50 + m * 6 - 1, 27, INK) for m in (-1, 1)]; s.poly([(40, 20), (48, 22), (48, 23), (40, 22)], h[2]); s.poly([(60, 18), (52, 21), (52, 23), (60, 20)], h[2]); s.ball(50, 32, 3, 3, pal("ffd0b0 f0a080 d07860 a05048"), 1, .03)
    s = r.part("jaw", 50, 34); s.rect(44, 36, 12, 4, INK); s.poly([(35, 34), (45, 35), (50, 39), (55, 35), (65, 34), (62, 56), (56, 60), (52, 74), (46, 62), (38, 56)], h[1]); s.poly([(55, 35), (65, 34), (62, 56), (56, 60), (52, 74), (52, 44)], h[2]); [s.line([(x, 42), (x + 2, 56)], h[2]) for x in (41, 47)]; eyes(r, ((43, 26), (55, 26)), (150, 220, 255), 2, 2)


@boss
def hoard_dragon(r):
    p = pal("fff0a0 f0b83c c07c28 7c4820"); b = pal("fff8d8 f0dca0 c8a868 94743c")
    s = r.part("arm-right", 60, 50); s.poly([(58, 54), (66, 10), (74, 2), (76, 20), (88, 12), (87, 30), (98, 30), (88, 48), (74, 58)], RED[2]); [s.line([(60, 52), e], p[2], 2) for e in ((74, 4), (88, 13), (97, 31))]
    s = r.part("tail", 70, 80); limb(s, [(68, 80), (88, 84), (95, 70), (90, 60)], 4.6, p); s.poly([(84, 62), (90, 50), (97, 61)], RED[1])
    s = r.part("body", 54, 88); s.ball(58, 72, 27, 20, p, 3, .06); s.ball(47, 75, 14, 15, b, 4, .04); [s.rect(35, y, 24, 1, b[2]) for y in (66, 71, 76, 81)]; [s.poly([(x, 55 + abs(x - 58) * .16), (x + 4, 46 + abs(x - 58) * .2), (x + 8, 55 + abs(x - 58) * .18)], RED[1]) for x in (50, 60, 70)]
    s = r.part("arm-left", 42, 66); limb(s, [(42, 66), (28, 74), (24, 84)], 5, p); [s.poly([(17 + i * 5, 86), (21 + i * 5, 86), (17 + i * 5, 93)], BONE[0]) for i in range(3)]
    s = r.part("legs", 50, 94); [s.ball(x, y, 6, 3, GOLD, x + y, .1) for x, y in ((10, 95), (22, 93), (34, 95), (46, 92), (58, 95), (70, 92), (82, 95), (92, 93), (40, 89), (64, 89), (76, 88))]; [s.poly([(x, 90), (x + 3, 86), (x + 6, 90), (x + 3, 95)], c) for x, c in ((26, RED[0]), (52, TEAL[0]), (84, BLUE[0]))]
    s = r.part("head", 50, 56); limb(s, [(50, 58), (52, 42), (42, 28)], 8, p); limb(s, [(46, 56), (47, 43), (39, 33)], 3.4, b); [s.poly([(56 - i * 3, 46 - i * 8), (65 - i * 3, 42 - i * 8), (57 - i * 4, 38 - i * 8)], RED[1]) for i in range(3)]; [s.poly([(44, 16), (62, dy), (50, 24)], BONE[c]) for dy, c in ((2, 1), (9, 2))]; s.ball(38, 23, 14, 11, p, 6, .04); s.poly([(34, 16), (10, 22), (7, 28), (12, 31), (42, 32)], p[1]); s.dot(11, 25, INK); s.dot(12, 25, INK); s.poly([(28, 18), (39, 20), (38, 24), (29, 23)], INK); teeth(s, 11, 31, 6, 4, 4)
    s = r.part("jaw", 38, 32); s.poly([(13, 34), (40, 31), (44, 36), (30, 41), (18, 39)], p[2]); teeth(s, 15, 35, 5, 4, 3, True); eyes(r, ((32, 20),), (120, 255, 200), 5, 3, 38, 24)


@boss
def lamp_eater(r):
    k = pal("6a62a8 403a74 28244c 15132c"); s = r.part("back", 58, 60); [s.poly([(74, 60 + d), (97, 38 + d * 2), (92, 60 + d), (98, 74 + d)], k[2]) for d in (0, 8)]; [s.poly([(48 + i * 9, 34), (56 + i * 9, 16 + i * 3), (60 + i * 8, 36 + i * 3)], k[1 + i % 2]) for i in range(3)]
    s = r.part("body", 52, 90); s.ball(52, 60, 33, 31, k, 3, .08); [s.ball(x, y, 1.6, 1.6, pal("d0e8ff 90b8f0 6080c8 405098"), x, .02) for x, y in ((66, 44), (74, 54), (70, 70), (60, 82), (78, 62))]
    s = r.part("legs", 52, 88); [limb(s, [(x, 84), (x + d, 95)], 3, k) for x, d in ((34, -8), (46, -3), (60, 3), (72, 8))]
    for n, x, m in (("arm-right", 80, 1), ("arm-left", 24, -1)): s = r.part(n, x, 68); s.poly([(x, 62), (x + m * 17, 58), (x + m * 13, 68), (x + m * 18, 76), (x, 74)], k[1 if m < 0 else 2])
    s = r.part("head", 48, 60); [(s.ball(x, 42, q, q, BONE, x, .02), s.ball(x - 1, 43, q * .6, q * .6, NIGHT, x, .02)) for x, q in ((34, 8), (54, 6.4))]; s.poly([(18, 52), (72, 52), (74, 70), (60, 84), (32, 84), (16, 68)], INK); [s.ball(x, y, 3, 3, GOLD, x, .02) for x, y in ((34, 72), (48, 76), (58, 68), (42, 64))]; teeth(s, 18, 52, 11, 5, 8)
    s = r.part("jaw", 48, 78); s.poly([(18, 74), (72, 74), (64, 90), (28, 90)], k[1]); s.poly([(52, 74), (72, 74), (64, 90), (50, 90)], k[2]); teeth(s, 20, 76, 10, 5, 8, True)
    s = r.part("lure", 44, 32); s.line([(44, 32), (38, 12), (22, 8), (14, 18)], INK, 5); s.line([(44, 32), (38, 12), (22, 8), (14, 18)], k[0], 2); s.rect(9, 18, 10, 3, GOLD[2]); s.rect(9, 21, 10, 11, GOLD[1]); s.rect(9, 21, 4, 11, GOLD[0]); s.rect(8, 32, 12, 2, GOLD[2]); e = eyes(r, ((32, 41), (52, 41)), (190, 170, 255), 3, 3, 44, 42)


@boss
def the_keeper(r):
    v = pal("d8c4ff 9a7cd8 6448a0 3a2a68"); s = r.part("spin", 50, 40)
    for i in range(15): a = i * 2 * math.pi / 15; x, y = 50 + math.cos(a) * 42, 42 + math.sin(a) * 38; s.d.arc([x - 3, y - 7, x + 3, y + 1], 180, 360, fill=IRON[0]); s.rect(int(x) - 4, int(y) - 3, 8, 7, (GOLD[1], TEAL[1], RED[1])[i % 3]); s.rect(int(x) - 1, int(y) - 1, 2, 3, INK)
    s = r.part("back", 50, 40); s.poly([(30, 36), (70, 36), (90, 95), (10, 95)], v[3]); s = r.part("legs", 50, 94); s.poly([(34, 60), (66, 60), (78, 95), (22, 95)], v[1]); s.poly([(58, 60), (66, 60), (78, 95), (60, 95)], v[2]); [s.line([(x, 64), (x2, 93)], v[2]) for x, x2 in ((40, 34), (47, 46), (54, 57))]; s.rect(22, 92, 57, 3, GOLD[1])
    s = r.part("body", 50, 66); s.poly([(28, 38), (72, 38), (64, 66), (36, 66)], v[1]); s.poly([(58, 38), (72, 38), (64, 66), (57, 66)], v[2]); s.rect(35, 62, 30, 5, GOLD[1]); s.poly([(50, 42), (58, 51), (50, 60), (42, 51)], GOLD[1]); s.poly([(50, 45), (55, 51), (50, 57), (45, 51)], pal("bff4ff 5fc8f0 2f80c0 1c4a88")[0]); [s.poly([(50 + m * 18, 32), (50 + m * 32, 40), (50 + m * 22, 48)], GOLD[1 if m < 0 else 2]) for m in (-1, 1)]
    s = r.part("arm-right", 72, 42); limb(s, [(72, 43), (84, 56), (80, 66)], 5.6, v); s.ball(80, 69, 4, 4, NIGHT, 2, .04); s.ball(80, 78, 6, 6, pal("ffffff e0c8ff a080e8 6040b0"), 3, .2)
    s = r.part("arm-left", 28, 42); s.line([(12, 94), (12, 18)], GOLD[2], 3); s.ball(12, 12, 9, 9, GOLD, 3, .04); s.ball(12, 12, 4.6, 4.6, NIGHT, 4, .03); s.rect(13, 84, 8, 3, GOLD[1]); s.rect(13, 90, 6, 3, GOLD[1]); limb(s, [(28, 43), (17, 56), (13, 50)], 5.6, v); s.ball(12, 49, 4, 4, NIGHT, 2, .04)
    s = r.part("head", 50, 38); s.poly([(32, 40), (30, 18), (50, 0), (70, 18), (68, 40), (50, 46)], v[1]); s.poly([(50, 0), (70, 18), (68, 40), (50, 46), (60, 24)], v[2]); s.ball(50, 27, 13, 14, NIGHT, 5, .04); [s.dot(x, y, WHITE) for x, y in ((42, 18), (57, 20), (46, 37), (59, 34), (50, 15), (40, 30))]; s.poly([(46, 6), (50, -1), (54, 6), (50, 12)], GOLD[0])
    s = r.part("jaw", 50, 36); s.rect(46, 35, 9, 1, (200, 180, 255)); eyes(r, ((42, 26), (54, 26)), (200, 240, 255), 5, 3)


def main():
    rigs, art = {}, ROOT / "public/art/bosses"; (art / "rigs").mkdir(exist_ok=True)
    for name, draw in BOSSES.items():
        r = Rig(); draw(r); parts = [(n, x, y, g, p.im if g else p.finish().crop((1, 1, SIZE + 1, SIZE + 1))) for n, x, y, g, p in r.parts]
        sheet, whole = Image.new("RGBA", (SIZE * len(parts), SIZE)), Image.new("RGBA", (SIZE, SIZE))
        for i, (*_, im) in enumerate(parts): sheet.paste(im, (i * SIZE, 0)); whole.alpha_composite(im)
        sheet.save(art / "rigs" / f"{name}.webp", lossless=True, method=6); whole.resize((SIZE * 4, SIZE * 4), 0).save(art / f"{name}.webp", lossless=True, method=6)
        rigs[name] = [{"name": n, "x": x, "y": y, **({"glow": True} if g else {})} for n, x, y, g, _ in parts]
    (ROOT / "src/content/bosses/rigs.json").write_text("{\n" + ",\n".join(f'  "{n}": {json.dumps(p)}' for n, p in rigs.items()) + "\n}\n")


if __name__ == "__main__": main()
