"""Draws the person (or owl, or sphinx) who asks for help in each land: public/art/locals/<land>.webp.

Run from the project folder: python3 scripts/art/draw_locals.py [land]   (needs numpy and Pillow)

Each file is two pictures side by side, each 60 x 64 pixels and enlarged four times:
    0  mouth closed      1  mouth open (talking)
They are drawn facing right like the heroes, then turned round, because they stand opposite the hero.
src/features/stage/LocalArt.tsx describes the same layout to the game, so change both together.
"""
import sys
from PIL import Image, ImageOps
from sprites import BLUE, BROWN, CREAM, DARKROCK, GOLD, INK, LEAF, PURPLE, RED, ROOT, SAND, SNOW, STONE, TEAL, Sprite, pal

W, H, ZOOM = 60, 64, 4
Y = 16  # The top of a head. Feet stand at Y + 46.
WHITE = (255, 255, 255)
PALE, TAN, BRONZE, DEEP = pal("ffe6cf f5c4a4 d2917a"), pal("f3c08c d99a66 a9693f"), pal("cf9162 a96c43 7b472d"), pal("9c6644 774830 53301f")
IRON = pal("eef3f8 b4c0cf 77859b 465268")
NAVY = pal("4d64a0 2f4377 1f2d55 141d3a")
OLIVE = pal("a9b862 7c8c42 56652f 394522")
PLUM = pal("b06a8c 84466b 5d2c4c 3c1b33")
GREY, WHITE_HAIR, BLACK = pal("b3aca4 8a827c 625c5c"), pal("ffffff e2e1e6 b4b5c2"), pal("5b5470 36304a 211c30")
BROWN_HAIR, BLOND, GREEN_HAIR = pal("a5673f 7a452b 542c1f"), pal("ffe69a eebf55 bd8433"), pal("a4d970 63a84a 35703c")


# ---------- parts ----------
def face(s, skin, eye, talk, old=False, big=0):
    """A big-eyed face seen from three quarters, looking right."""
    y = Y
    s.rect(22 - big, y + 5, 12 + big, 9, skin[0]); s.rect(23 - big, y + 14, 10 + big, 1, skin[1]); s.rect(21 - big, y + 8, 1, 3, skin[1]); s.rect(22 - big, y + 12, 3, 2, skin[1])
    for x in (26, 31): s.rect(x, y + 8, 2, 4, eye[2]); s.rect(x, y + 10, 2, 2, eye[1]); s.dot(x, y + 9, WHITE); s.rect(x, y + 7, 2, 1, INK)
    if old: s.dot(25, y + 12, skin[2]); s.dot(33, y + 12, skin[2]); s.rect(26, y + 5, 5, 1, skin[1])
    if talk: s.rect(29, y + 12, 3, 2, (110, 30, 44)); s.rect(29, y + 12, 3, 1, WHITE)
    else: s.rect(29, y + 13, 2, 1, skin[2])


def legs(s, cloth, boot, wide=0):
    y = Y
    for x, d in ((30 + wide, 1), (25 - wide, 0)): s.rect(x - 2, y + 28, 5, 13, cloth[1 + d]); s.rect(x - 2, y + 39, 5, 6, boot[d]); s.rect(x - 2, y + 45, 7, 2, boot[2]); s.rect(x - 2, y + 39, 5, 1, boot[0])


def tunic(s, p, belt=None, wide=0, length=31):
    y = Y
    s.poly([(22 - wide, y + 15), (33 + wide, y + 15), (35 + wide, y + length), (20 - wide, y + length)], p[1]); s.poly([(31 + wide, y + 15), (33 + wide, y + 15), (35 + wide, y + length), (31 + wide, y + length)], p[2])
    s.line([(22 - wide, y + 16), (20 - wide, y + length)], p[0])
    if belt: s.rect(20 - wide, y + 25, 16 + 2 * wide, 2, belt[1]); s.rect(28, y + 25, 3, 2, GOLD[1])


def robe(s, p, trim, wide=0):
    """Reaches the ground."""
    y = Y
    s.rect(24, y + 44, 6, 3, BROWN[3]); s.rect(31, y + 44, 6, 3, BROWN[3])
    s.poly([(22, y + 15), (33, y + 15), (38 + wide, y + 45), (17 - wide, y + 45)], p[1]); s.poly([(30, y + 15), (33, y + 15), (38 + wide, y + 45), (31, y + 45)], p[2])
    s.line([(22, y + 17), (18 - wide, y + 43)], p[0]); s.line([(26, y + 28), (24, y + 43)], p[2]); s.line([(31, y + 28), (33, y + 43)], p[3])
    s.line([(17 - wide, y + 44), (38 + wide, y + 44)], trim[1], 2); s.line([(17 - wide, y + 43), (28, y + 43)], trim[0])


def arm(s, pts, p, skin, width=4):
    """From the shoulder over the elbow to the hand."""
    s.line(pts, p[2], width + 2); s.line([(x, y - 1) for x, y in pts], p[1], width); x, y = pts[-1]; s.rect(x - 1, y - 2, 4, 4, skin[0]); s.rect(x - 1, y + 1, 4, 1, skin[2])


def short_hair(s, p):
    y = Y
    s.poly([(20, y + 11), (19, y + 4), (22, y), (28, y - 2), (34, y), (35, y + 6), (32, y + 4), (28, y + 6), (24, y + 5), (23, y + 12)], p[1]); s.line([(21, y + 4), (24, y + 1), (30, y)], p[0]); s.line([(20, y + 10), (20, y + 5)], p[2])


def beard(s, p, long=0, talk=False):
    y = Y
    s.poly([(22, y + 9), (25, y + 12), (34, y + 12), (34, y + 15), (31, y + 20 + long), (28, y + 22 + long), (24, y + 18 + long // 2)], p[1]); s.line([(23, y + 11), (25, y + 17), (28, y + 20 + long)], p[0]); s.line([(33, y + 14), (30, y + 20 + long)], p[2])
    if talk: s.rect(29, y + 13, 3, 2, (110, 30, 44))


def glasses(s):
    y = Y
    for x in (25, 30): s.d.rectangle([x, y + 7, x + 4, y + 12], outline=GOLD[0])


# ---------- the sixteen ----------
def mara(s, t):
    s.line([(46, Y - 8), (46, Y + 46)], BROWN[2], 2); s.line([(45, Y - 8), (45, Y + 46)], BROWN[0])  # A measuring rod with red marks.
    for j in range(-6, 46, 8): s.rect(45, Y + j, 2, 4, RED[1])
    robe(s, LEAF["olive"], CREAM); s.poly([(25, Y + 20), (32, Y + 20), (34, Y + 40), (23, Y + 40)], CREAM[0]); s.poly([(31, Y + 20), (32, Y + 20), (34, Y + 40), (32, Y + 40)], CREAM[2]); s.rect(22, Y + 24, 12, 2, RED[1])
    s.ball(21, Y + 9, 4, 8, BROWN_HAIR + [BROWN_HAIR[2]], 1, 0.04); face(s, TAN, OLIVE, t); s.poly([(20, Y + 5), (34, Y + 4), (33, Y + 7), (27, Y + 6), (22, Y + 10)], BROWN_HAIR[1])
    s.d.ellipse([12, Y, 42, Y + 7], fill=GOLD[2]); s.d.ellipse([12, Y - 1, 42, Y + 5], fill=GOLD[1]); s.ball(27, Y - 1, 8, 6, GOLD, 2, 0.05); s.rect(19, Y + 1, 17, 2, RED[1]); s.d.rectangle([21, Y + 3, 34, Y + 5], fill=GOLD[1])
    arm(s, [(24, Y + 19), (31, Y + 25), (43, Y + 22)], LEAF["olive"], TAN)


def nefru(s, t):
    fur, nemes = SAND, BLUE  # A sphinx sits upright, her tail round her feet.
    s.line([(12, Y + 43), (6, Y + 38), (8, Y + 30), (4, Y + 26)], fur[2], 3); s.ball(4, Y + 25, 3, 3, BROWN, 1, 0.1)
    s.ball(20, Y + 36, 12, 11, fur, 3, 0.05); s.poly([(20, Y + 14), (36, Y + 15), (38, Y + 34), (36, Y + 45), (20, Y + 45)], fur[1]); s.line([(21, Y + 18), (19, Y + 34)], fur[0], 2)
    s.poly([(17, Y + 18), (6, Y + 6), (3, Y + 14), (4, Y + 23), (12, Y + 31), (20, Y + 32)], TEAL[1])  # A folded wing.
    for i in range(4): s.line([(17 - i, Y + 20 + 3 * i), (5 + i, Y + 11 + 5 * i)], TEAL[0] if i % 2 == 0 else GOLD[1])
    for x, p in ((34, 2), (28, 1)): s.rect(x, Y + 28, 6, 17, fur[p]); s.rect(x, Y + 43, 9, 4, fur[p]); s.line([(x + 5, Y + 44), (x + 5, Y + 46)], fur[3]); s.line([(x + 7, Y + 44), (x + 7, Y + 46)], fur[3]); s.rect(x, Y + 39, 6, 2, GOLD[1])
    s.poly([(18, Y + 1), (24, Y - 4), (31, Y - 4), (36, Y + 1), (38, Y + 20), (33, Y + 20), (22, Y + 20), (14, Y + 20)], nemes[1])
    for j in range(-1, 20, 4): s.line([(18 - max(0, j) // 5, Y + j), (36 + max(0, j) // 9, Y + j)], GOLD[1], 2)
    s.d.pieslice([19, Y + 10, 39, Y + 26], 0, 180, fill=GOLD[1]); s.d.arc([21, Y + 11, 37, Y + 23], 0, 180, fill=TEAL[1], width=2)
    face(s, BRONZE, TEAL, t); s.rect(21, Y + 3, 14, 3, GOLD[1]); s.rect(21, Y + 3, 9, 1, GOLD[0]); s.line([(24, Y + 9), (26, Y + 8)], INK); s.line([(33, Y + 8), (35, Y + 9)], INK)
    s.line([(30, Y + 3), (31, Y - 1), (33, Y - 2)], GOLD[2], 2); s.dot(33, Y - 2, RED[1])


def brakka(s, t):
    legs(s, DARKROCK, BROWN[1:], 3); tunic(s, RED, None, 5); s.poly([(21, Y + 18), (33, Y + 18), (37, Y + 38), (18, Y + 38)], BROWN[1]); s.poly([(31, Y + 18), (33, Y + 18), (37, Y + 38), (32, Y + 38)], BROWN[2]); s.rect(16, Y + 27, 23, 2, BROWN[3]); s.rect(26, Y + 26, 4, 4, IRON[1])
    face(s, BRONZE, BROWN, t, True, 1); s.poly([(20, Y + 8), (21, Y + 2), (25, Y - 1), (31, Y - 1), (34, Y + 2), (34, Y + 6), (21, Y + 6)], BRONZE[0]); s.line([(23, Y + 1), (27, Y)], PALE[0], 2)  # Bald, and shining.
    s.rect(19, Y + 6, 3, 6, WHITE_HAIR[1]); beard(s, WHITE_HAIR, 4, t); s.rect(25, Y + 5, 4, 2, WHITE_HAIR[0]); s.rect(31, Y + 5, 3, 2, WHITE_HAIR[1])
    s.line([(46, Y + 40), (46, Y + 12)], BROWN[1], 3); s.rect(39, Y + 6, 15, 9, IRON[2]); s.rect(39, Y + 6, 15, 3, IRON[1]); s.rect(39, Y + 6, 3, 9, IRON[0]); s.rect(51, Y + 6, 3, 9, IRON[3])
    arm(s, [(20, Y + 20), (30, Y + 27), (44, Y + 26)], [BRONZE[0], BRONZE[1], BRONZE[2]], BRONZE, 5); s.rect(37, Y + 23, 4, 6, BROWN[2])


def olla(s, t):
    f = pal("d9d2cf a59da3 776f7c 4d4857")  # Old, grey and round, with a shawl and spectacles.
    s.poly([(14, Y + 14), (6, Y + 26), (8, Y + 40), (18, Y + 42)], f[2]); s.line([(9, Y + 26), (10, Y + 38)], f[1], 2); s.poly([(42, Y + 14), (49, Y + 27), (46, Y + 40), (38, Y + 42)], f[3])
    for x in (20, 31): s.rect(x, Y + 43, 7, 4, GOLD[2]); s.line([(x + 3, Y + 44), (x + 3, Y + 46)], GOLD[3])
    s.ball(28, Y + 27, 16, 18, f, 2, 0.05); s.ball(29, Y + 33, 10, 12, SNOW, 4, 0.04)
    for x, y in ((24, 30), (30, 30), (36, 31), (27, 35), (33, 35), (24, 39), (30, 40)): s.line([(x, Y + y), (x + 2, Y + y + 1)], f[1])
    s.poly([(12, Y + 17), (46, Y + 17), (43, Y + 24), (30, Y + 29), (14, Y + 25)], PURPLE[1]); s.line([(14, Y + 25), (30, Y + 29), (43, Y + 24)], PURPLE[0], 2); s.rect(29, Y + 22, 3, 3, GOLD[1])
    s.poly([(12, Y - 8), (22, Y - 1), (15, Y + 7)], f[1]); s.poly([(45, Y - 8), (35, Y - 1), (42, Y + 7)], f[2]); s.ball(28.5, Y + 7, 16, 11.5, f, 3, 0.05)
    for x in (22, 36): s.ball(x, Y + 7, 6.6, 6.6, CREAM, 1, 0); s.d.ellipse([x - 7, Y, x + 7, Y + 14], outline=GOLD[2]); s.rect(x - 2, Y + 4, 5, 6, INK); s.rect(x - 1, Y + 5, 2, 2, WHITE); s.dot(x + 2, Y + 9, PURPLE[0]); s.line([(x - 6, Y), (x + 6, Y)], f[0], 2)
    if t: s.poly([(26, Y + 10), (32, Y + 10), (29, Y + 13)], GOLD[1]); s.rect(28, Y + 13, 3, 3, RED[2]); s.poly([(26, Y + 16), (32, Y + 16), (29, Y + 18)], GOLD[2])
    else: s.poly([(26, Y + 10), (32, Y + 10), (29, Y + 17)], GOLD[1]); s.line([(29, Y + 14), (29, Y + 16)], GOLD[2])


def tam(s, t):
    s.line([(48, Y - 12), (45, Y + 46)], BROWN[2], 3); s.line([(47, Y - 12), (44, Y + 46)], BROWN[0])
    legs(s, NAVY, BROWN[1:]); tunic(s, SNOW, BROWN[1:])
    for j in range(17, 31, 4): s.line([(21, Y + j), (34, Y + j)], BLUE[1], 2)
    s.poly([(22, Y + 15), (25, Y + 15), (25, Y + 31), (20, Y + 31)], TEAL[1]); s.poly([(31, Y + 15), (33, Y + 15), (35, Y + 31), (32, Y + 31)], TEAL[2])  # An open vest.
    s.rect(20, Y + 5, 3, 8, BLACK[1]); face(s, TAN, BLUE, t); s.rect(23, Y + 13, 2, 1, BLACK[1]); s.rect(32, Y + 13, 2, 1, BLACK[1])
    s.poly([(10, Y + 5), (27, Y - 9), (44, Y + 5), (38, Y + 7), (16, Y + 7)], SAND[1]); s.poly([(27, Y - 9), (44, Y + 5), (38, Y + 7), (30, Y + 7)], SAND[2]); s.line([(12, Y + 4), (27, Y - 8)], SAND[0])
    for x in (18, 24, 31, 37): s.line([(27, Y - 7), (x, Y + 6)], SAND[2] if x < 28 else SAND[3])
    arm(s, [(23, Y + 19), (31, Y + 27), (43, Y + 24)], SNOW, TAN)


def hild(s, t):
    s.poly([(22, Y + 16), (13, Y + 42), (24, Y + 42), (30, Y + 18)], RED[2]); s.line([(21, Y + 18), (14, Y + 41)], RED[1], 2)
    legs(s, IRON, IRON[1:]); tunic(s, IRON, BROWN[1:], 1, 28); s.poly([(20, Y + 27), (35, Y + 27), (38, Y + 34), (18, Y + 34)], RED[1])
    for x in range(20, 37, 4): s.line([(x, Y + 28), (x - 1, Y + 33)], RED[2])
    s.ball(22, Y + 18, 4.5, 4, IRON, 1, 0.02); s.ball(33, Y + 18, 4, 4, IRON, 1, 0.02)
    face(s, PALE, BLUE, t); s.poly([(20, Y + 9), (23, Y + 9), (22, Y + 18), (24, Y + 25), (20, Y + 26), (18, Y + 18)], BLOND[1])
    for j in range(12, 25, 4): s.line([(19, Y + j), (22, Y + j + 1)], BLOND[2])
    s.rect(19, Y + 25, 5, 2, RED[1])
    s.poly([(19, Y + 8), (19, Y + 1), (23, Y - 3), (31, Y - 3), (35, Y + 1), (35, Y + 6), (22, Y + 6), (22, Y + 10)], IRON[1]); s.line([(21, Y + 2), (24, Y - 1), (29, Y - 1)], IRON[0], 2); s.rect(20, Y + 4, 16, 2, GOLD[1]); s.rect(29, Y + 5, 2, 4, IRON[2])
    s.poly([(29, Y - 4), (24, Y - 11), (15, Y - 11), (9, Y - 4), (10, Y + 5), (15, Y - 2), (22, Y - 3)], RED[1]); s.line([(27, Y - 6), (22, Y - 9), (15, Y - 8), (11, Y - 2)], RED[0], 2)
    arm(s, [(23, Y + 20), (31, Y + 26), (39, Y + 25)], IRON, IRON)
    s.poly([(36, Y + 13), (45, Y + 10), (54, Y + 13), (53, Y + 28), (45, Y + 36), (37, Y + 28)], GOLD[2]); s.poly([(38, Y + 15), (45, Y + 13), (45, Y + 33), (39, Y + 27)], BLUE[1]); s.poly([(46, Y + 13), (52, Y + 15), (51, Y + 27), (46, Y + 33)], BLUE[2])
    s.rect(41, Y + 24, 8, 2, CREAM[0]); s.rect(42, Y + 20, 6, 2, CREAM[0]); s.rect(43, Y + 16, 4, 2, CREAM[0])  # A tower of plates.


def ivo(s, t):
    legs(s, NAVY, [BLACK[0], BLACK[1], BLACK[2]]); tunic(s, NAVY, None, 1, 35); s.rect(20, Y + 27, 17, 2, BROWN[2]); s.rect(28, Y + 27, 3, 2, GOLD[1])
    for j in (18, 22, 31): s.rect(26, Y + j, 2, 2, GOLD[1]); s.rect(31, Y + j, 2, 2, GOLD[1])
    s.rect(24, Y + 15, 9, 2, RED[1]); s.rect(19, Y + 16, 5, 2, GOLD[1]); s.rect(32, Y + 16, 4, 2, GOLD[2])
    face(s, DEEP, BROWN, t); s.rect(20, Y + 5, 3, 6, BLACK[1]); s.rect(26, Y + 12, 8, 1, BLACK[1])  # A thin moustache.
    s.poly([(17, Y), (20, Y - 5), (33, Y - 5), (37, Y), (35, Y + 3), (20, Y + 3)], NAVY[1]); s.line([(19, Y - 1), (21, Y - 4), (30, Y - 4)], NAVY[0], 2); s.rect(20, Y + 2, 15, 2, GOLD[1]); s.poly([(28, Y + 4), (36, Y + 4), (40, Y + 6), (30, Y + 6)], INK); s.rect(29, Y - 3, 3, 4, GOLD[1])
    arm(s, [(23, Y + 20), (31, Y + 26), (43, Y + 19)], NAVY, WHITE_HAIR)
    s.d.arc([40, Y + 14, 48, Y + 22], 180, 360, fill=IRON[2]); s.rect(39, Y + 20, 10, 2, IRON[3]); s.rect(40, Y + 22, 8, 9, GOLD[1]); s.rect(42, Y + 23, 4, 7, GOLD[0]); s.rect(43, Y + 25, 2, 4, WHITE); s.rect(39, Y + 31, 10, 2, IRON[3])


def runa(s, t):
    legs(s, NAVY, BROWN[1:]); tunic(s, GOLD[1:] + [GOLD[3]], None, 1, 34); s.line([(28, Y + 16), (28, Y + 33)], GOLD[3])  # An oilskin coat over a striped jersey.
    s.poly([(25, Y + 15), (32, Y + 15), (29, Y + 23)], SNOW[0]); s.line([(26, Y + 17), (31, Y + 17)], BLUE[2]); s.line([(27, Y + 20), (30, Y + 20)], BLUE[2])
    for j in (24, 29): s.rect(30, Y + j, 2, 2, BROWN[3])
    s.ball(19, Y + 9, 5, 8, [RED[0], pal("cf5a2c")[0], pal("98391f")[0], pal("6d2518")[0]], 1, 0.05); face(s, PALE, TEAL, t); s.dot(25, Y + 12, PALE[2]); s.dot(33, Y + 12, PALE[2]); s.poly([(20, Y + 9), (21, Y + 3), (33, Y + 3), (30, Y + 6), (24, Y + 6), (22, Y + 10)], pal("cf5a2c")[0])
    s.poly([(18, Y + 3), (19, Y - 4), (25, Y - 7), (31, Y - 6), (35, Y - 1), (35, Y + 3)], TEAL[2]); s.line([(21, Y - 3), (25, Y - 5), (30, Y - 4)], TEAL[1], 2); s.rect(18, Y + 1, 18, 3, TEAL[1])  # A woollen cap.
    s.rect(38, Y + 14, 14, 18, BROWN[1]); s.rect(39, Y + 16, 12, 15, CREAM[0]); s.rect(43, Y + 13, 4, 3, IRON[1])
    for j in range(19, 29, 3): s.rect(41, Y + j, 2, 2, RED[1] if j == 22 else LEAF["green"][2]); s.rect(44, Y + j, 5, 1, CREAM[3])
    arm(s, [(23, Y + 20), (30, Y + 28), (39, Y + 28)], GOLD[1:] + [GOLD[3]], PALE)


def yuki(s, t):
    s.line([(47, Y + 2), (44, Y + 46)], BROWN[1], 2); s.poly([(39, Y + 4), (47, Y), (54, Y + 3), (47, Y + 4)], IRON[1]); s.line([(40, Y + 3), (47, Y), (53, Y + 2)], IRON[0])  # An ice axe.
    legs(s, BROWN, DARKROCK); tunic(s, TEAL, BROWN[1:], 2, 33); s.rect(17, Y + 32, 21, 3, SNOW[0]); s.rect(17, Y + 34, 21, 1, SNOW[2])
    s.line([(21, Y + 17), (35, Y + 30)], CREAM[2], 2); s.ball(28, Y + 7, 12.5, 12.5, SNOW, 5, 0.25); s.ball(28, Y + 8, 9, 9.5, TEAL[2:] + [TEAL[3]] * 2, 1, 0)
    face(s, PALE, NAVY, t); s.rect(24, Y + 11, 2, 1, pal("f08f8f")[0]); s.rect(33, Y + 11, 1, 1, pal("f08f8f")[0]); s.poly([(21, Y + 9), (22, Y + 2), (33, Y + 2), (34, Y + 6), (31, Y + 5), (28, Y + 7), (25, Y + 5), (23, Y + 9)], BLACK[1]); s.line([(23, Y + 3), (28, Y + 3)], BLACK[0])
    s.poly([(20, Y + 15), (35, Y + 15), (33, Y + 19), (22, Y + 19)], RED[1]); s.rect(22, Y + 15, 9, 1, RED[0]); s.poly([(21, Y + 18), (25, Y + 18), (23, Y + 28), (19, Y + 27)], RED[2])
    arm(s, [(22, Y + 21), (31, Y + 27), (43, Y + 23)], TEAL, BROWN); s.rect(37, Y + 21, 3, 6, SNOW[0])


def gardener(s, t):
    robe(s, PLUM, LEAF["green"], 2); s.poly([(25, Y + 19), (33, Y + 19), (37, Y + 41), (21, Y + 41)], LEAF["green"][1]); s.poly([(31, Y + 19), (33, Y + 19), (37, Y + 41), (32, Y + 41)], LEAF["green"][2]); s.rect(24, Y + 30, 7, 6, LEAF["green"][2]); s.line([(25, Y + 30), (25, Y + 26)], RED[1]); s.line([(28, Y + 30), (28, Y + 27)], GOLD[1])
    s.ball(18, Y + 5, 5, 5, GREY + [GREY[2]], 1, 0.1); face(s, TAN, LEAF["green"], t, True); s.poly([(20, Y + 10), (20, Y + 3), (25, Y - 1), (32, Y), (35, Y + 5), (30, Y + 4), (23, Y + 8)], GREY[1]); s.line([(22, Y + 4), (26, Y + 1), (31, Y + 2)], GREY[0])
    s.poly([(19, Y + 4), (23, Y - 2), (31, Y - 3), (35, Y + 2), (28, Y + 1)], RED[1]); s.line([(22, Y), (30, Y - 2)], RED[0]); s.poly([(19, Y + 4), (13, Y + 2), (14, Y + 8)], RED[2])  # A knotted headscarf.
    s.rect(41, Y + 24, 11, 10, IRON[1]); s.rect(48, Y + 24, 4, 10, IRON[2]); s.rect(41, Y + 24, 11, 2, IRON[0]); s.line([(51, Y + 31), (57, Y + 23)], IRON[2], 2); s.rect(55, Y + 21, 4, 3, IRON[1]); s.d.arc([40, Y + 17, 52, Y + 30], 180, 360, fill=IRON[3], width=2)  # A watering can.
    for x, j in ((57, 27), (55, 30), (58, 32), (56, 36)): s.rect(x, Y + j, 1, 2, BLUE[0])
    arm(s, [(23, Y + 20), (32, Y + 27), (43, Y + 19)], PLUM, TAN)


def fern(s, t):
    leaf = LEAF["green"]
    s.poly([(20, Y + 16), (10, Y + 26), (8, Y + 38), (14, Y + 35), (16, Y + 43), (24, Y + 37)], leaf[2]); s.line([(20, Y + 18), (11, Y + 35)], leaf[1], 2)
    legs(s, BROWN, LEAF["deep"][1:]); tunic(s, LEAF["teal"], BROWN[1:], 0, 30)
    for x in range(18, 38, 4): s.poly([(x, Y + 28), (x + 4, Y + 28), (x + 2, Y + 36)], leaf[1] if x % 8 else leaf[2])  # A skirt of leaves.
    s.ball(20, Y + 9, 6, 11, GREEN_HAIR + [GREEN_HAIR[2]], 1, 0.12); face(s, PALE, PURPLE, t); s.poly([(21, Y + 5), (17, Y + 4), (20, Y + 9)], PALE[1])
    s.poly([(20, Y + 10), (20, Y + 2), (25, Y - 2), (32, Y - 1), (35, Y + 4), (34, Y + 8), (31, Y + 5), (28, Y + 7), (25, Y + 5), (22, Y + 12)], GREEN_HAIR[1]); s.line([(22, Y + 3), (26, Y), (31, Y + 1)], GREEN_HAIR[0])
    for x, j in ((20, 1), (25, -2), (31, -2)): s.poly([(x, Y + j + 1), (x + 2, Y + j - 5), (x + 5, Y + j + 1)], leaf[0])
    s.ball(24, Y, 2, 2, [WHITE, PURPLE[0], PURPLE[1], PURPLE[2]], 1, 0)
    s.poly([(36, Y + 18), (45, Y + 21), (45, Y + 31), (36, Y + 28)], CREAM[0]); s.poly([(46, Y + 21), (55, Y + 18), (55, Y + 28), (46, Y + 31)], CREAM[1]); s.line([(36, Y + 29), (45, Y + 32), (55, Y + 29)], RED[2], 2)
    for j in (22, 25): s.line([(38, Y + j), (43, Y + j + 2)], CREAM[3]); s.line([(48, Y + j + 2), (53, Y + j)], CREAM[3])
    arm(s, [(23, Y + 19), (29, Y + 27), (38, Y + 28)], LEAF["teal"], PALE)


def courier(s, t):
    s.poly([(22, Y + 16), (8, Y + 24), (5, Y + 34), (12, Y + 32), (13, Y + 40), (24, Y + 34)], RED[1]); s.line([(21, Y + 17), (9, Y + 27)], RED[0], 2); s.line([(13, Y + 40), (24, Y + 34)], RED[2], 2)
    legs(s, CREAM, BROWN[1:]); tunic(s, PURPLE, BROWN[1:], 0, 32); s.line([(22, Y + 16), (35, Y + 29)], BROWN[2], 2); s.rect(32, Y + 27, 10, 8, BROWN[1]); s.rect(32, Y + 27, 10, 4, BROWN[0]); s.rect(36, Y + 30, 2, 2, GOLD[1])  # The post bag.
    s.rect(20, Y + 5, 3, 7, BLACK[1]); face(s, BRONZE, GOLD[1:], t); s.poly([(21, Y + 8), (22, Y + 3), (34, Y + 3), (31, Y + 6), (25, Y + 6)], BLACK[1])
    s.ball(27.5, Y + 1, 8.5, 6, GOLD, 1, 0.03); s.rect(19, Y + 2, 18, 2, GOLD[2]); s.poly([(21, Y), (9, Y - 9), (11, Y - 3), (8, Y - 3), (13, Y + 1), (12, Y + 3), (20, Y + 3)], SNOW[0]); s.line([(11, Y - 6), (18, Y + 1)], SNOW[2]); s.line([(11, Y - 2), (18, Y + 2)], SNOW[2])  # A winged cap.
    s.rect(42, Y + 9, 13, 9, CREAM[0]); s.line([(42, Y + 9), (48, Y + 14), (54, Y + 9)], CREAM[3]); s.rect(47, Y + 13, 3, 3, RED[1])
    arm(s, [(23, Y + 19), (32, Y + 24), (43, Y + 17)], PURPLE, BRONZE)


def archivist(s, t):
    robe(s, BLUE, GOLD); s.poly([(25, Y + 15), (31, Y + 15), (31, Y + 44), (26, Y + 44)], CREAM[1]); s.line([(28, Y + 17), (28, Y + 43)], GOLD[2])
    s.ball(27, Y - 4, 4.5, 4, WHITE_HAIR + [GREY[1]], 1, 0.05); s.line([(20, Y - 7), (34, Y - 3)], BROWN[1])  # A bun held by a pen.
    face(s, DEEP, BROWN, t, True); s.poly([(20, Y + 11), (20, Y + 3), (24, Y - 1), (31, Y - 1), (35, Y + 4), (30, Y + 4), (24, Y + 6), (22, Y + 11)], WHITE_HAIR[1]); s.line([(22, Y + 3), (25, Y + 1), (31, Y + 1)], WHITE_HAIR[0]); glasses(s)
    for i, (c, x) in enumerate(((RED, 38), (LEAF["green"], 40), (PURPLE, 38), (GOLD, 39), (TEAL, 41))): s.rect(x, Y + 24 - 5 * i, 14, 5, c[1]); s.rect(x + 11, Y + 25 - 5 * i, 3, 3, CREAM[0]); s.rect(x, Y + 24 - 5 * i, 14, 1, c[0]); s.rect(x + 2, Y + 25 - 5 * i, 1, 4, c[2])
    arm(s, [(23, Y + 20), (30, Y + 30), (41, Y + 31)], BLUE, DEEP)


def dorin(s, t):
    legs(s, PURPLE, RED, 2); s.ball(28, Y + 26, 13, 12, [SNOW[0], SNOW[0], SNOW[1], SNOW[2]], 1, 0.02); s.poly([(22, Y + 15), (25, Y + 15), (22, Y + 37), (15, Y + 31), (16, Y + 21)], GOLD[1]); s.poly([(32, Y + 15), (35, Y + 16), (41, Y + 26), (39, Y + 33), (35, Y + 37)], GOLD[2]); s.line([(21, Y + 17), (17, Y + 23), (16, Y + 30)], GOLD[0]); s.rect(17, Y + 30, 23, 4, RED[1]); s.rect(17, Y + 30, 14, 1, RED[0])
    face(s, TAN, LEAF["green"], t, False, 1); s.poly([(25, Y + 11), (34, Y + 11), (37, Y + 9), (35, Y + 13), (30, Y + 12), (26, Y + 13), (22, Y + 10)], BLACK[1])
    s.ball(27.5, Y, 11, 7, TEAL, 1, 0.03); s.rect(20, Y + 3, 15, 2, TEAL[2])
    for a, b in ((-3, -4), (0, 0), (3, 3)): s.line([(18, Y + b), (36, Y + a)], TEAL[0] if b < 0 else TEAL[2])
    s.ball(31, Y - 2, 2.5, 2.5, RED, 1, 0); s.line([(31, Y - 5), (33, Y - 11)], SNOW[0], 2)
    s.line([(47, Y + 12), (47, Y + 23)], GOLD[2], 2); s.line([(39, Y + 13), (55, Y + 13)], GOLD[1], 2)  # Scales with coins.
    for x, j in ((40, 24), (54, 20)): s.line([(x, Y + 14), (x - 3, Y + j)], GOLD[3]); s.line([(x, Y + 14), (x + 3, Y + j)], GOLD[3]); s.d.pieslice([x - 5, Y + j - 4, x + 5, Y + j + 4], 0, 180, fill=GOLD[2])
    s.rect(38, Y + 22, 4, 2, GOLD[0]); s.rect(39, Y + 20, 3, 2, GOLD[1])
    arm(s, [(21, Y + 20), (32, Y + 28), (46, Y + 25)], SNOW, TAN)


def sela(s, t):
    coat = pal("ffe46b f2b632 c07f22 80501c")
    legs(s, NAVY, RED); s.poly([(21, Y + 15), (34, Y + 15), (39, Y + 38), (16, Y + 38)], coat[1]); s.poly([(31, Y + 15), (34, Y + 15), (39, Y + 38), (32, Y + 38)], coat[2]); s.line([(21, Y + 17), (17, Y + 37)], coat[0], 2); s.line([(29, Y + 17), (30, Y + 37)], coat[3])
    for j in (20, 26, 32): s.rect(26, Y + j, 4, 1, BROWN[3])
    s.poly([(16, Y + 16), (15, Y + 5), (20, Y - 4), (29, Y - 5), (36, Y - 1), (37, Y + 4), (35, Y + 16)], coat[1]); s.line([(17, Y + 13), (17, Y + 5), (21, Y - 2), (28, Y - 4)], coat[0], 2); s.poly([(21, Y + 15), (20, Y + 5), (25, Y), (32, Y), (36, Y + 5), (35, Y + 15)], coat[3])
    face(s, DEEP, GOLD[1:], t); s.poly([(21, Y + 12), (21, Y + 4), (25, Y + 1), (32, Y + 1), (35, Y + 5), (32, Y + 6), (28, Y + 4), (24, Y + 8), (23, Y + 13)], BLACK[1]); s.line([(23, Y + 4), (28, Y + 2)], BLACK[0])
    s.d.arc([41, Y + 9, 51, Y + 19], 180, 360, fill=IRON[3], width=2)
    s.poly([(41, Y + 16), (46, Y + 12), (51, Y + 16)], RED[1]); s.rect(41, Y + 16, 11, 12, WHITE); s.rect(43, Y + 17, 7, 10, GOLD[0]); s.rect(45, Y + 20, 3, 6, GOLD[1]); s.rect(41, Y + 16, 1, 12, IRON[3]); s.rect(51, Y + 16, 1, 12, IRON[3]); s.rect(40, Y + 28, 13, 2, RED[2])
    arm(s, [(22, Y + 20), (31, Y + 24), (44, Y + 10)], coat, DEEP)


def clerk(s, t):
    robe(s, STONE, PURPLE, 1); s.rect(24, Y + 27, 11, 2, PURPLE[1]); s.line([(26, Y + 28), (24, Y + 38)], PURPLE[1], 2)
    face(s, PALE, TEAL, t, True); s.poly([(21, Y + 7), (22, Y + 2), (26, Y), (31, Y), (34, Y + 3), (34, Y + 6)], PALE[0]); s.ball(20, Y + 8, 3.5, 5, WHITE_HAIR + [WHITE_HAIR[2]], 1, 0.1); beard(s, WHITE_HAIR, 13, t); s.rect(25, Y + 5, 4, 2, WHITE_HAIR[0]); s.rect(31, Y + 5, 3, 2, WHITE_HAIR[0])
    s.rect(20, Y + 2, 15, 2, BLACK[1]); s.poly([(26, Y + 2), (36, Y + 2), (42, Y + 6), (28, Y + 5)], LEAF["green"][1]); s.line([(28, Y + 2), (36, Y + 2)], LEAF["green"][0])  # A clerk's green eyeshade.
    s.poly([(39, Y + 20), (51, Y + 20), (51, Y + 44), (39, Y + 41)], CREAM[0]); s.rect(37, Y + 18, 16, 3, CREAM[2]); s.poly([(39, Y + 41), (51, Y + 44), (54, Y + 46), (40, Y + 46)], CREAM[2])  # A list with no end.
    for j in range(24, 41, 3): s.line([(41, Y + j), (49 - j % 4, Y + j)], CREAM[3])
    arm(s, [(23, Y + 20), (31, Y + 27), (39, Y + 21)], STONE, PALE); s.line([(33, Y + 26), (30, Y + 16)], WHITE, 2)


LOCALS = {"array-kingdom": mara, "search-desert": nefru, "sorting-volcano": brakka, "string-woods": olla, "linked-list-riverlands": tam, "stack-fortress": hild, "queue-city": ivo, "hash-harbour": runa,
          "recursion-mountains": yuki, "tree-kingdom": gardener, "trie-grove": fern, "graph-empire": courier, "dynamic-programming-kingdom": archivist, "greedy-kingdom": dorin, "bit-lighthouse": sela, "complexity-citadel": clerk}


def sheet(land):
    row = Image.new("RGBA", (W * 2, H))
    for i in (0, 1):
        s = Sprite(W, H); LOCALS[land](s, i == 1)
        row.paste(ImageOps.mirror(s.finish().crop((1, 1, W + 1, H + 1))), (i * W, 0))
    return row


if __name__ == "__main__":
    out = ROOT / "public/art/locals"; out.mkdir(exist_ok=True)
    for land in sys.argv[1:] or LOCALS:
        row = sheet(land); row.resize((row.width * ZOOM, H * ZOOM), 0).save(out / f"{land}.webp", lossless=True, method=6)
