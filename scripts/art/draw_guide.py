"""Draws Pip, the owl who guides the player: public/art/guide/pip.webp.

Run from the project folder: python3 scripts/art/draw_guide.py   (needs numpy and Pillow)

One row of four poses, each 40 x 40 pixels and enlarged four times:
    0  wings folded      1  wings raised      2  beak open (talking)      3  eyes closed (blinking)
src/features/guide/PipArt.tsx describes the same layout to the game, so change both together.
"""
from PIL import Image
from sprites import CREAM, GOLD, INK, RED, ROOT, TEAL, Sprite, pal

SIZE, ZOOM = 40, 4
FEATHER = pal("c9a27a a0744f 744d39 4c3130")
BELLY = pal("fff3d6 ecd3a4 c7a075 94704f")
WHITE = (255, 255, 255)


def pip(pose):
    s = Sprite(SIZE, SIZE)
    # Wings go behind the body. Raised wings beat upwards, folded ones hug the sides.
    for side in (-1, 1):
        x = lambda out: 20 + side * out
        if pose == 1:
            s.poly([(x(8), 24), (x(16), 9), (x(17), 17), (x(15), 23), (x(11), 28)], FEATHER[2]); s.line([(x(15), 11), (x(16), 18), (x(14), 23)], FEATHER[0])
        else:
            s.poly([(x(8), 19), (x(14), 23), (x(14), 31), (x(9), 35)], FEATHER[2]); s.line([(x(13), 24), (x(13), 31)], FEATHER[1])
    # Feet, body and pale chest with a few feather marks.
    for x in (15, 22): s.rect(x, 35, 4, 2, GOLD[2])
    s.ball(20, 25, 10.5, 11, FEATHER, 2, 0.05); s.ball(20, 28, 6.5, 7, BELLY, 4, 0.04)
    for x, y in ((17, 27), (21, 27), (19, 30), (23, 30), (16, 31)): s.line([(x, y), (x + 1, y + 1)], BELLY[2])
    # Head with two ear tufts.
    s.poly([(9, 4), (16, 8), (11, 14)], FEATHER[1]); s.poly([(31, 4), (24, 8), (29, 14)], FEATHER[2])
    s.ball(20, 13.5, 11, 8.5, FEATHER, 3, 0.05)
    # Large round eyes make the face easy to read, even when small.
    for x in (15, 25):
        s.ball(x, 13.5, 5, 5, CREAM, 1, 0)
        if pose == 3: s.line([(x - 3, 14), (x, 15), (x + 3, 14)], INK)
        else: s.rect(x - 2, 11, 4, 5, INK); s.rect(x - 1, 11, 2, 2, WHITE); s.dot(x + 1, 15, TEAL[1])
    if pose == 2: s.poly([(18, 16), (22, 16), (20, 18)], GOLD[1]); s.poly([(18, 19), (22, 19), (20, 22)], GOLD[2]); s.rect(19, 18, 2, 2, RED[2])
    else: s.poly([(18, 16), (22, 16), (20, 21)], GOLD[1]); s.line([(20, 19), (20, 20)], GOLD[2])
    # A red scarf, and a map tube on a strap.
    s.poly([(11, 21), (29, 21), (27, 24), (13, 24)], RED[1]); s.rect(13, 21, 14, 1, RED[0]); s.poly([(13, 23), (17, 24), (15, 30), (12, 29)], RED[2])
    s.line([(28, 23), (30, 33)], CREAM[2], 4); s.rect(28, 22, 4, 2, GOLD[1]); s.rect(29, 33, 4, 2, GOLD[1])
    return s.finish().crop((1, 1, SIZE + 1, SIZE + 1))


if __name__ == "__main__":
    row = Image.new("RGBA", (SIZE * 4, SIZE))
    for i in range(4): row.paste(pip(i), (i * SIZE, 0))
    row.resize((row.width * ZOOM, SIZE * ZOOM), 0).save(ROOT / "public/art/guide/pip.webp", lossless=True, method=6)
