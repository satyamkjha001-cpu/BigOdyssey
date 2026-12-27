"""Draws the two playable heroes: public/art/heroes/blade.webp and mage.webp.

Run from the project folder: python3 scripts/art/draw_heroes.py   (needs numpy and Pillow)

Each file is one row of eight poses, every pose 48 x 56 pixels and enlarged four times:
    0-1  standing (breathing)      2-5  walking      6  jumping      7  the weapon alone, left in the sand
The heroes face right. src/content/heroes.ts describes the same layout to the game, so change both together.
"""
import math
from PIL import Image
from sprites import CREAM, GOLD, INK, PURPLE, ROOT, TEAL, Sprite, pal

W, H, ZOOM = 48, 56, 4
SKIN = pal("ffe0c2 f3bd98 d08f74")
COAT = pal("4f9bd6 2f6fb0 204c86 16325e")
WINE = pal("a83a72 7c2458 551740")
SHIRT = pal("5a5868 3f3d4c 2a2937")
GREY = pal("b3aca4 8a827c 625c5c 45414a")
NIGHT = pal("5a6190 363a60 23253f 171829")
CRYSTAL = pal("e6fffb 7ff0ee 35b6e4 2272bd")
MAGENTA = pal("ff8af0 d14fd6 8a2ea6")

# For each pose: how far the body dips, where each foot is (x, lift), and how far the cloth swings.
POSES = [(0, (-3, 0), (3, 0), 0), (1, (-3, 0), (3, 0), 1),
         (0, (-6, 1), (6, 0), 2), (-1, (0, 0), (-1, 3), 3), (0, (6, 0), (-6, 1), 2), (-1, (-1, 3), (0, 0), 1),
         (-2, (-5, 3), (4, 5), 5)]


def leg(s, hip, foot, lift, cloth, boot, trim):
    """One leg from the hip to a boot on the ground."""
    x, y = hip + foot, 53 - lift
    s.poly([(hip - 2, 38), (hip + 2, 38), (x + 2, y - 5), (x - 2, y - 5)], cloth[1])
    s.line([(hip + 2, 38), (x + 2, y - 5)], cloth[2])
    s.rect(x - 2, y - 7, 5, 6, boot[1]); s.rect(x - 2, y - 1, 7, 2, boot[2]); s.rect(x - 2, y - 7, 5, 1, trim)


def face(s, y, eye):
    """A big-eyed face seen from three quarters, looking right."""
    s.rect(16, y + 5, 12, 9, SKIN[0]); s.rect(17, y + 14, 10, 1, SKIN[1]); s.rect(15, y + 8, 1, 3, SKIN[1]); s.rect(16, y + 12, 3, 2, SKIN[1])
    for x in (20, 25): s.rect(x, y + 8, 2, 4, eye[2]); s.rect(x, y + 10, 2, 2, eye[1]); s.dot(x, y + 9, (255, 255, 255)); s.rect(x, y + 7, 2, 1, INK)
    s.rect(23, y + 13, 2, 1, SKIN[2])


def crystal_sword(s, x, y, dx, dy, size=1.0):
    """A blade of pale crystal. (x, y) is the hand and (dx, dy) the direction it points."""
    n = math.hypot(dx, dy); u, v = dx / n, dy / n; px, py = -v, u; reach = 25 * size
    at = lambda along, out: (x + u * along + px * out, y + v * along + py * out)
    s.line([at(-5, 0), at(4, 0)], COAT[2], 2)
    s.poly([at(5, -3), at(reach - 5, -2.4), at(reach, 0), at(reach - 5, 2.4), at(5, 3)], CRYSTAL[2])
    s.poly([at(5, -3), at(reach - 5, -2.4), at(reach, 0), at(5, 0)], CRYSTAL[1])
    s.line([at(7, 0), at(reach - 3, 0)], CRYSTAL[0])
    s.line([at(5, -5), at(5, 5)], TEAL[0], 2); s.dot(*at(-5, 0), TEAL[0])


def star_staff(s, x, y, top):
    """A violet staff carrying a small glowing star inside a broken ring."""
    s.line([(x, y), (x + 3, top + 7)], PURPLE[2], 2); s.line([(x, y), (x + 3, top + 7)], PURPLE[0])
    cx, cy = x + 4, top + 1
    s.line([(cx - 5, cy + 5), (cx, cy + 7), (cx + 4, cy + 5)], GOLD[1])
    for start in (150, 290): s.d.arc([cx - 6, cy - 6, cx + 6, cy + 6], start, start + 100, fill=CRYSTAL[1])
    s.ball(cx, cy, 3.6, 3.6, CRYSTAL, 1, 0.02); s.rect(cx - 1, cy - 1, 2, 2, (255, 255, 255))


def blade(pose):
    s = Sprite(W, H); dip, near, far, swing = POSES[pose]; y = 8 + dip
    # Back of the coat: wine lining first, then the blue outside with its teal edge.
    s.poly([(17, y + 18), (27, y + 18), (31 + swing // 2, y + 36), (12 - swing, y + 38)], WINE[1])
    leg(s, 24, far[0], far[1], TEAL[2:] + [NIGHT[2]], SHIRT, TEAL[1]); leg(s, 20, near[0], near[1], TEAL[2:] + [NIGHT[2]], SHIRT, TEAL[0])
    s.poly([(15, y + 17), (20, y + 17), (18, y + 30), (15 - swing, y + 40), (8 - swing, y + 38), (13, y + 27)], COAT[1])
    s.line([(18, y + 30), (15 - swing, y + 40), (8 - swing, y + 38)], TEAL[0]); s.line([(14, y + 20), (12 - swing // 2, y + 34)], COAT[0])
    # Shirt, belt and the two front panels of the coat.
    s.rect(17, y + 16, 11, 15, SHIRT[1]); s.rect(25, y + 16, 3, 15, SHIRT[2]); s.rect(17, y + 29, 11, 2, TEAL[1]); s.rect(22, y + 29, 2, 2, GOLD[1])
    s.poly([(15, y + 16), (19, y + 16), (20, y + 24), (17, y + 34), (13, y + 34)], COAT[1]); s.line([(19, y + 16), (20, y + 24), (17, y + 34)], TEAL[0])
    s.poly([(27, y + 16), (30, y + 17), (31, y + 33), (28, y + 33)], COAT[2]); s.line([(27, y + 17), (28, y + 33)], TEAL[1])
    # A short scarf flying behind.
    s.poly([(16, y + 15), (28, y + 15), (27, y + 18), (17, y + 18)], TEAL[1]); s.rect(17, y + 15, 9, 1, TEAL[0]); s.poly([(16, y + 15), (8 - swing, y + 13 - swing // 2), (9 - swing, y + 17), (16, y + 18)], TEAL[1])
    face(s, y, COAT)
    # Spiky hair with one bright lock.
    s.poly([(13, y + 11), (11, y + 7), (13, y + 6), (10, y + 1), (15, y + 2), (15, y - 4), (20, y - 1), (24, y - 6), (25, y - 1), (31, y - 2), (29, y + 2), (32, y + 5), (29, y + 8), (27, y + 5), (24, y + 7), (22, y + 5), (19, y + 8), (17, y + 7), (16, y + 13)], GREY[1])
    s.poly([(13, y + 2), (16, y - 2), (21, y), (25, y - 4), (24, y + 1), (18, y + 3)], GREY[0]); s.line([(14, y + 11), (13, y + 6)], GREY[2]); s.line([(28, y + 1), (30, y + 5)], GREY[2])
    s.poly([(17, y + 4), (19, y + 5), (18, y + 14), (17, y + 12)], CRYSTAL[2])
    # The sword is held out in front.
    crystal_sword(s, 34, y + 25, 5, -13)
    s.line([(18, y + 20), (24, y + 26), (31, y + 25)], COAT[3], 6); s.line([(18, y + 19), (24, y + 25), (30, y + 24)], COAT[1], 4); s.rect(28, y + 22, 2, 5, WINE[0]); s.rect(31, y + 23, 4, 4, SHIRT[1]); s.rect(31, y + 23, 4, 1, SHIRT[0])
    return s.finish()


def mage(pose):
    s = Sprite(W, H); dip, near, far, swing = POSES[pose]; y = 9 + dip
    # The cape streams out behind.
    s.poly([(16, y + 15), (24, y + 16), (18, y + 36), (4 - swing // 2, y + 40 - swing), (9, y + 28)], PURPLE[2]); s.poly([(16, y + 15), (18, y + 16), (12, y + 32), (4 - swing // 2, y + 40 - swing), (9, y + 28)], PURPLE[1])
    s.line([(4 - swing // 2, y + 40 - swing), (18, y + 36)], MAGENTA[1])
    leg(s, 24, far[0] // 2, far[1], NIGHT[1:], NIGHT[1:], PURPLE[1]); leg(s, 20, near[0] // 2, near[1], NIGHT[1:], NIGHT[1:], PURPLE[0])
    # A bell-shaped dress with a glowing hem.
    hem = [(10 - swing // 2, y + 38), (15, y + 40), (22, y + 41), (28, y + 40), (34 - swing // 3, y + 37)]
    s.poly([(18, y + 23), (27, y + 23)] + hem[::-1], NIGHT[2]); s.poly([(18, y + 23), (22, y + 23), (20, y + 40), hem[1], hem[0]], NIGHT[1])
    s.line([(24, y + 25), (27, y + 38)], NIGHT[1]); s.line([(20, y + 26), (17, y + 38)], PURPLE[1], 2)
    s.line(hem, MAGENTA[1], 2); s.line(hem[:3], MAGENTA[0])
    s.rect(18, y + 15, 9, 9, NIGHT[2]); s.rect(18, y + 23, 10, 2, WINE[0]); s.rect(23, y + 23, 2, 2, GOLD[1])
    # Blue shoulder cape, pinned with gold.
    s.poly([(17, y + 14), (27, y + 14), (30, y + 20), (24, y + 19), (19, y + 23), (13, y + 21)], COAT[2]); s.poly([(17, y + 14), (22, y + 14), (19, y + 20), (14, y + 20)], COAT[1]); s.line([(30, y + 20), (24, y + 19), (19, y + 23), (13, y + 21)], PURPLE[0]); s.rect(23, y + 15, 2, 2, GOLD[1])
    # Hair behind the face, then the face, then the fringe.
    s.ball(20, y + 6, 9.5, 9, NIGHT, 3, 0.04); s.poly([(11, y + 5), (17, y + 5), (17, y + 16), (12, y + 17), (9, y + 14)], NIGHT[2]); s.line([(12, y + 7), (11, y + 14)], NIGHT[1])
    face(s, y, PURPLE)
    s.poly([(15, y + 9), (14, y + 2), (19, y - 2), (26, y - 1), (29, y + 4), (29, y + 11), (27, y + 7), (25, y + 5), (23, y + 7), (21, y + 5), (18, y + 8), (17, y + 12)], NIGHT[2]); s.line([(16, y + 3), (19, y), (24, y)], NIGHT[0]); s.line([(16, y + 5), (18, y + 2), (23, y + 1)], NIGHT[1])
    s.rect(14, y + 6, 3, 2, MAGENTA[1]); s.dot(14, y + 6, MAGENTA[0])
    # The staff arm.
    star_staff(s, 33, y + 40, y - 1)
    s.line([(20, y + 20), (25, y + 25), (31, y + 24)], NIGHT[3], 5); s.line([(20, y + 20), (25, y + 24), (30, y + 23)], NIGHT[1], 3); s.rect(29, y + 21, 1, 5, PURPLE[0]); s.rect(32, y + 21, 4, 4, SKIN[0]); s.rect(32, y + 24, 4, 1, SKIN[2])
    return s.finish()


def sheet(name, hero, weapon):
    row = Image.new("RGBA", (W * 8, H))
    # finish() adds one pixel of outline all round, so each pose is cut back to size.
    for i in range(7): row.paste(hero(i).crop((1, 1, W + 1, H + 1)), (i * W, 0))
    s = Sprite(W, H); weapon(s); row.paste(s.finish().crop((1, 1, W + 1, H + 1)), (7 * W, 0))
    row.resize((row.width * ZOOM, H * ZOOM), 0).save(ROOT / f"public/art/heroes/{name}.webp", lossless=True, method=6)


if __name__ == "__main__":
    sheet("blade", blade, lambda s: crystal_sword(s, 24, 22, 0.4, 5, 1.3))
    sheet("mage", mage, lambda s: star_staff(s, 21, 54, 12))
