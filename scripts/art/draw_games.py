"""Draws the pieces of the mini-games: public/art/games/*.webp.

Run from the project folder: python3 scripts/art/draw_games.py   (needs numpy and Pillow)

    shield-1 ... shield-9   a shield lying flat, 44 x 14. The game writes its number on the plate in the middle
    plinth                  the stone that a tower of shields stands on
    cart                    the cart that brings them
    person-1 ... person-7   a traveller, facing the gate on the left
    gate, bag               where the travellers are served, and what they carry
"""
from sprites import BLUE, BROWN, GOLD, INK, LEAF, PURPLE, RED, ROOT, STONE, TEAL, Sprite, pal

COLOURS = ["f07a5c c94a3a 8f2c30 5c1a28", "6fb0e8 3f7cc4 2a5290 1a3260", "ffdf7a eab53c b97d24 7a4c18", "8ed06a 56a048 347038 1f4a2c", "c79be8 9563c4 653c90 3f235e",
           "7fe0d2 3faea6 26767a 174a54", "ffb06a ea7f34 b4531f 742f16", "f7a8c6 d86a98 9c3f6c 632546", "f0eef2 bdbcc8 868598 565668"]


def save(s, name):
    im = s.finish(); (ROOT / "public/art/games").mkdir(exist_ok=True)
    im.resize((im.width * 4, im.height * 4), 0).save(ROOT / f"public/art/games/{name}.webp", lossless=True, method=6)


def shield(k):
    p = pal(COLOURS[k]); s = Sprite(44, 14)
    # Widest just below the middle, like a bowl turned over.
    for j, half in enumerate((13, 17, 19, 20, 20, 20, 20, 20, 20, 19, 17, 13)):
        for x in range(22 - half, 22 + half):
            t = (x - 22 + half) / (2 * half); s.dot(x, j + 1, p[0] if j < 2 or t < 0.12 else p[1] if t < 0.62 and j < 9 else p[2] if j < 10 else p[3])
    s.rect(3, 8, 38, 1, GOLD[1]); s.rect(28, 8, 13, 1, GOLD[2])
    # Three kinds of studs, so that colour is not the only difference.
    for x in ((6, 36), (5, 9, 34, 38), (7, 8, 35, 36))[k % 3]: s.rect(x, 4, 2, 2, GOLD[0])
    s.rect(14, 2, 16, 10, INK); s.rect(15, 3, 14, 8, (38, 48, 74))
    save(s, f"shield-{k + 1}")


def plinth():
    s = Sprite(52, 12); s.wall(4, 1, 44, 5, STONE, 0); s.wall(1, 6, 50, 5, STONE, 0); s.rect(4, 1, 44, 1, STONE[0]); s.rect(1, 6, 50, 1, STONE[0]); s.rect(1, 10, 50, 1, STONE[3])
    for x in (14, 27, 39): s.rect(x, 7, 1, 3, STONE[3])
    save(s, "plinth")


def cart():
    s = Sprite(60, 26); w = BROWN
    s.rect(5, 3, 50, 11, w[1]); s.rect(5, 3, 50, 1, w[0]); s.rect(5, 8, 50, 1, w[3]); s.rect(5, 13, 50, 1, w[3])
    for x in (5, 28, 52): s.rect(x, 1, 3, 13, w[2]); s.rect(x, 1, 1, 13, w[0])
    for x in (15, 45): s.d.ellipse([x - 8, 9, x + 8, 25], fill=w[3]); s.d.ellipse([x - 6, 11, x + 6, 23], fill=w[1]); s.rect(x - 6, 16, 13, 2, w[3]); s.rect(x - 1, 11, 2, 13, w[3]); s.d.ellipse([x - 2, 15, x + 2, 19], fill=GOLD[1])
    save(s, "cart")


SKINS = [pal("ffe6cf f5c4a4 d2917a"), pal("cf9162 a96c43 7b472d"), pal("9c6644 774830 53301f"), pal("f3c08c d99a66 a9693f")]
HAIR = [pal("a5673f 7a452b 542c1f"), pal("5b5470 36304a 211c30"), pal("ffe69a eebf55 bd8433"), pal("e8e6ea bdbac6 8d8a99")]
# Coat, skin, hair, and what is on the head.
PEOPLE = [(RED, 0, 0, "none"), (BLUE, 2, 1, "cap"), (LEAF["green"], 1, 1, "bun"), (PURPLE, 3, 3, "none"), (GOLD, 0, 1, "hat"), (TEAL, 2, 1, "bun"), (BROWN, 0, 2, "hat")]


def person(k):
    coat, skin, hair, top = PEOPLE[k]; skin, hair = SKINS[skin], HAIR[hair]; s = Sprite(26, 38)
    for x in (9, 14): s.rect(x, 30, 4, 6, INK if x > 9 else (52, 46, 66)); s.rect(x - 1, 35, 5, 2, BROWN[2])
    s.poly([(8, 18), (18, 18), (20, 32), (6, 32)], coat[1]); s.poly([(15, 18), (18, 18), (20, 32), (16, 32)], coat[2]); s.line([(8, 19), (6, 31)], coat[0]); s.rect(9, 23, 3, 7, coat[2]); s.rect(8, 29, 3, 3, skin[0])
    s.rect(7, 7, 12, 11, skin[0]); s.rect(16, 8, 3, 9, skin[1]); s.rect(8, 17, 9, 1, skin[1])
    s.rect(7, 4, 13, 4, hair[1]); s.rect(8, 3, 10, 1, hair[0]); s.rect(16, 7, 4, 8, hair[1]); s.rect(19, 6, 1, 8, hair[2])
    for x in (8, 12): s.rect(x, 11, 2, 3, INK); s.dot(x, 11, (255, 255, 255))
    s.rect(9, 15, 3, 1, skin[2])
    if top == "cap": s.rect(6, 3, 14, 4, coat[1]); s.rect(8, 1, 10, 3, coat[0]); s.rect(3, 6, 8, 2, coat[2])
    if top == "hat": s.rect(3, 5, 20, 2, BROWN[2]); s.rect(7, 1, 12, 4, BROWN[1]); s.rect(7, 4, 12, 1, RED[1])
    if top == "bun": s.ball(20, 4, 3.4, 3.4, hair + [hair[2]], k, 0.02)
    save(s, f"person-{k + 1}")


def gate():
    s = Sprite(36, 50); s.wall(2, 8, 32, 41, STONE, 5); s.cone(17.5, 0, 34, 9, RED); s.rect(8, 22, 20, 27, INK); s.d.ellipse([8, 14, 27, 32], fill=INK)
    s.rect(9, 36, 18, 3, BROWN[0]); s.rect(9, 39, 18, 10, BROWN[1]); s.rect(9, 43, 18, 1, BROWN[3]); s.rect(16, 21, 4, 5, GOLD[0]); s.rect(17, 19, 2, 2, GOLD[2])
    save(s, "gate")


def bag():
    s = Sprite(14, 12); s.rect(5, 1, 4, 1, BROWN[3]); s.rect(4, 1, 1, 3, BROWN[3]); s.rect(9, 1, 1, 3, BROWN[3]); s.rect(1, 3, 12, 8, BROWN[1]); s.rect(1, 3, 12, 1, BROWN[0]); s.rect(10, 4, 3, 7, BROWN[2]); s.rect(3, 3, 1, 8, GOLD[1]); s.rect(9, 3, 1, 8, GOLD[1])
    save(s, "bag")


if __name__ == "__main__":
    for k in range(9): shield(k)
    plinth(); cart(); gate(); bag()
    for k in range(7): person(k)
