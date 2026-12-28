"""Draws the item every level gives: public/art/items/<level>.webp.

Run from the project folder: python3 scripts/art/draw_items.py   (needs numpy and Pillow)

Each kind of tool is one small function that gets two palettes: the metal and the land's own colour.
"""
import math
from PIL import Image
from sprites import BROWN, CREAM, DARKROCK, GOLD, INK, ROOT, Sprite, pal

STEEL = pal("f4f8ff b8c4d8 7886a0 4a566e"); WHITE = (255, 255, 255); GLASS = pal("f0fcff b4e4f4 74b4dc 467cb0")
K = {}
def kind(f): K[f.__name__] = f; return f
def hoop(s, x, y, r, w, p):
    for a in range(0, 360, 3): t = math.radians(a); s.rect(round(x + math.cos(t) * r) - w // 2, round(y + math.sin(t) * r) - w // 2, w, w, p[0] if 200 < a < 300 else p[2] if 20 < a < 130 else p[1])

@kind
def lens(s, m, c): s.line([(20, 20), (27, 27)], BROWN[1], 5); s.line([(20, 19), (27, 26)], BROWN[0], 1); s.ball(13, 13, 9, 9, GLASS, 1, .02); hoop(s, 13, 13, 9, 3, m); s.line([(8, 12), (12, 8)], WHITE, 2)
@kind
def flag(s, m, c): s.rect(6, 3, 3, 27, BROWN[1]); s.rect(6, 3, 1, 27, BROWN[0]); s.poly([(9, 5), (27, 7), (22, 12), (27, 18), (9, 18)], c[1]); s.poly([(9, 5), (27, 7), (25, 9), (9, 8)], c[0]); s.rect(9, 16, 16, 2, c[2]); s.ball(7, 3, 2, 2, m, 1, 0)
@kind
def compass(s, m, c): s.ball(16, 17, 12, 12, m, 1, .02); s.ball(16, 17, 9, 9, CREAM, 1, .02); s.poly([(21, 10), (18, 18), (14, 16)], (190, 50, 40)); s.poly([(11, 24), (18, 18), (14, 16)], c[2]); s.rect(15, 16, 2, 2, INK); s.rect(14, 2, 4, 4, m[1])
@kind
def mirror(s, m, c): s.rect(14, 22, 4, 8, m[2]); s.rect(14, 22, 1, 8, m[0]); s.ball(16, 13, 10, 11, m, 1, .02); s.ball(16, 13, 7, 8, GLASS, 1, .02); s.line([(12, 14), (17, 8)], WHITE, 2); s.ball(16, 2, 2, 2, c, 1, 0)
@kind
def frame(s, m, c): s.rect(3, 6, 26, 20, m[1]); s.rect(3, 6, 26, 2, m[0]); s.rect(3, 24, 26, 2, m[2]); s.rect(6, 9, 20, 14, INK); [s.rect(7 + i * 6, 11, 5, 10, c[i]) for i in range(3)]; s.poly([(1, 16), (4, 12), (4, 20)], m[0]); s.poly([(31, 16), (28, 12), (28, 20)], m[2])
@kind
def book(s, m, c): s.rect(5, 4, 22, 25, c[2]); s.rect(5, 4, 20, 23, c[1]); s.rect(5, 4, 4, 23, c[3]); s.rect(9, 27, 18, 2, CREAM[0]); s.rect(13, 9, 9, 7, m[1]); s.rect(14, 10, 7, 5, c[2]); s.rect(16, 11, 3, 3, m[0]); s.rect(23, 13, 4, 5, m[2])
@kind
def scales(s, m, c):
    s.rect(15, 5, 3, 22, m[1]); s.rect(9, 27, 15, 3, m[2]); s.line([(4, 9), (28, 7)], m[0], 3); s.ball(16, 4, 3, 3, c, 1, 0)
    for x, y in ((6, 18), (26, 16)): s.line([(x, y - 8), (x - 4, y)], m[2]); s.line([(x, y - 8), (x + 4, y)], m[2]); s.poly([(x - 5, y), (x + 5, y), (x + 3, y + 4), (x - 3, y + 4)], c[1])
@kind
def torch(s, m, c): s.poly([(13, 15), (20, 15), (18, 30), (15, 30)], BROWN[1]); s.rect(12, 14, 9, 4, m[2]); s.poly([(16, 1), (23, 10), (20, 15), (12, 15), (9, 9), (13, 7)], (240, 110, 40)); s.poly([(16, 6), (20, 11), (18, 15), (14, 15), (13, 11)], (255, 220, 110)); s.rect(15, 20, 2, 7, BROWN[0])
@kind
def boots(s, m, c):
    for x, y, k in ((15, 2, 1), (4, 5, 0)): s.rect(x, y, 9, 18, c[k + 1]); s.rect(x, y, 3, 18, c[k]); s.rect(x, y + 14, 14, 7, c[k + 1]); s.rect(x, y + 20, 14, 3, BROWN[2]); s.rect(x, y, 9, 4, m[1]); s.rect(x + 2, y + 10, 6, 2, m[2])
@kind
def lantern(s, m, c): hoop(s, 16, 6, 4, 2, m); s.rect(9, 8, 15, 4, m[1]); s.rect(8, 25, 17, 4, m[2]); s.rect(10, 12, 13, 13, c[1]); s.rect(12, 13, 9, 12, (255, 236, 150)); s.poly([(16, 14), (19, 20), (17, 24), (14, 22)], (240, 130, 40)); s.rect(10, 12, 2, 13, m[2]); s.rect(21, 12, 2, 13, m[3])
@kind
def bell(s, m, c): s.ball(16, 13, 8, 9, m, 1, .02); s.poly([(8, 13), (24, 13), (28, 24), (4, 24)], m[1]); s.poly([(8, 13), (12, 13), (9, 24), (4, 24)], m[0]); s.poly([(21, 13), (24, 13), (28, 24), (23, 24)], m[2]); s.rect(6, 19, 20, 2, c[1]); s.ball(16, 26, 3, 3, DARKROCK, 1, 0); s.rect(14, 2, 4, 3, m[2])
@kind
def blade(s, m, c): s.poly([(27, 2), (29, 4), (29, 9), (14, 23), (9, 18), (22, 4)], STEEL[1]); s.poly([(27, 2), (22, 4), (9, 18), (11, 20)], STEEL[0]); s.line([(6, 15), (17, 26)], m[1], 4); s.line([(4, 28), (10, 22)], BROWN[1], 4); s.ball(4, 28, 2, 2, c, 1, 0)
@kind
def axe(s, m, c): s.line([(5, 28), (21, 6)], BROWN[1], 4); s.poly([(15, 4), (22, 2), (30, 10), (28, 18), (20, 14)], STEEL[1]); s.poly([(22, 2), (30, 10), (28, 18), (27, 11)], STEEL[0]); s.line([(16, 12), (21, 7)], c[1], 4)
@kind
def rope(s, m, c):
    for i, y in enumerate((22, 17, 12)): s.ball(15, y, 12, 6, c, 1, .02); [s.line([(x, y + 1), (x + 3, y + 4)], c[3]) for x in range(5, 25, 5)]
    s.ball(15, 11, 6, 2.5, DARKROCK, 1, 0); s.line([(25, 14), (28, 20), (27, 28)], c[1], 3); s.rect(25, 26, 5, 3, m[1])
@kind
def bottle(s, m, c): s.rect(12, 6, 8, 8, GLASS[1]); s.ball(16, 20, 10, 10, GLASS, 1, .02); s.ball(16, 21, 8, 8, c, 1, .02); s.rect(8, 13, 16, 4, GLASS[1]); s.rect(11, 2, 10, 5, BROWN[1]); s.rect(11, 2, 3, 5, BROWN[0]); s.rect(10, 17, 2, 6, WHITE); s.rect(12, 9, 8, 2, m[1])
@kind
def glove(s, m, c): s.rect(8, 11, 15, 13, c[1]); [s.rect(8 + i * 4, 4 + (i in (0, 3)) * 2, 3, 10, c[i % 2]) for i in range(4)]; s.poly([(22, 16), (28, 11), (29, 15), (22, 23)], c[2]); s.rect(8, 23, 15, 6, m[1]); s.rect(8, 23, 15, 2, m[0]); s.rect(12, 15, 7, 5, m[2])
@kind
def bag(s, m, c): s.ball(16, 20, 12, 10, c, 1, .04); s.poly([(10, 5), (22, 5), (20, 11), (12, 11)], c[1]); s.rect(10, 10, 12, 3, m[1]); s.line([(22, 12), (26, 17)], m[0], 2); s.ball(16, 21, 4, 4, m, 1, .02)
@kind
def chain(s, m, c):
    for i, (x, y) in enumerate(((8, 8), (16, 16), (24, 24))): hoop(s, x, y, 5, 3, c if i == 1 else m)
@kind
def hammer(s, m, c): s.line([(6, 29), (18, 13)], BROWN[1], 4); s.poly([(11, 6), (18, 1), (30, 13), (24, 19)], m[1]); s.poly([(11, 6), (18, 1), (21, 4), (14, 9)], m[0]); s.poly([(27, 10), (30, 13), (24, 19), (21, 16)], m[2]); s.line([(15, 14), (20, 9)], c[1], 2)
@kind
def abacus(s, m, c):
    s.rect(3, 4, 26, 25, BROWN[1]); s.rect(6, 7, 20, 19, CREAM[0]); s.rect(3, 4, 26, 1, BROWN[0])
    for j, n in enumerate((3, 1, 2)): y = 10 + j * 6; s.rect(6, y, 20, 1, m[3]); [s.ball(8 + i * 4 + (6 if i >= n else 0), y, 2, 2, c if j % 2 == 0 else m, 1, 0) for i in range(4)]
@kind
def hourglass(s, m, c): s.poly([(8, 5), (24, 5), (17, 16), (24, 27), (8, 27), (15, 16)], GLASS[1]); s.poly([(11, 10), (21, 10), (16, 16)], c[1]); s.poly([(16, 20), (22, 27), (10, 27)], c[1]); s.rect(6, 2, 20, 4, m[1]); s.rect(6, 26, 20, 4, m[2]); s.rect(6, 2, 20, 1, m[0])
@kind
def staff(s, m, c): s.line([(8, 30), (18, 10)], BROWN[1], 4); s.line([(7, 29), (17, 9)], BROWN[0]); hoop(s, 20, 8, 6, 3, m); s.ball(20, 8, 4, 4, c, 1, .02); s.rect(18, 5, 2, 2, WHITE); s.rect(11, 20, 5, 2, m[1])
@kind
def whistle(s, m, c): s.ball(12, 19, 9, 9, m, 1, .02); s.rect(12, 10, 17, 8, m[1]); s.rect(12, 10, 17, 2, m[0]); s.rect(15, 10, 5, 4, INK); s.ball(12, 19, 4, 4, c, 1, .02); s.line([(5, 12), (3, 4)], c[1], 2); hoop(s, 5, 4, 2, 2, c)
@kind
def hook(s, m, c): hoop(s, 16, 5, 3, 2, m); s.rect(15, 8, 4, 10, m[1]); [s.rect(round(14 + math.cos(math.radians(a)) * 8), round(19 + math.sin(math.radians(a)) * 8), 4, 4, m[1] if a < 90 else m[2]) for a in range(-20, 190, 5)]; s.poly([(3, 19), (8, 12), (11, 19)], m[0]); s.rect(14, 11, 6, 3, c[1])
@kind
def key(s, m, c): hoop(s, 10, 10, 6, 4, m); s.ball(10, 10, 3, 3, c, 1, .02); s.line([(14, 14), (27, 27)], m[1], 4); s.line([(14, 13), (27, 26)], m[0]); s.line([(21, 25), (25, 21)], m[2], 3); s.line([(25, 29), (29, 25)], m[2], 3)
@kind
def scroll(s, m, c): s.rect(6, 6, 20, 20, CREAM[0]); s.rect(22, 6, 4, 20, CREAM[2]); s.rect(3, 3, 26, 5, CREAM[1]); s.rect(3, 25, 26, 5, CREAM[1]); s.rect(3, 3, 3, 5, m[1]); s.rect(26, 3, 3, 5, m[2]); s.rect(3, 25, 3, 5, m[1]); s.rect(26, 25, 3, 5, m[2]); [s.rect(9, y, 13 - y % 4, 1, BROWN[2]) for y in (11, 14, 17)]; s.ball(20, 21, 3, 3, c, 1, 0)
@kind
def ring(s, m, c): hoop(s, 16, 19, 9, 4, m); s.poly([(16, 1), (22, 6), (16, 13), (10, 6)], c[1]); s.poly([(16, 1), (10, 6), (16, 7)], c[0]); s.poly([(22, 6), (16, 13), (16, 7)], c[2])
@kind
def seed(s, m, c): s.ball(16, 20, 9, 10, BROWN, 1, .06); s.line([(16, 12), (16, 5)], c[2], 2); s.poly([(16, 7), (25, 1), (24, 8)], c[1]); s.poly([(15, 9), (6, 4), (8, 10)], c[0]); s.rect(12, 16, 2, 6, m[0])
@kind
def feather(s, m, c): s.poly([(28, 2), (26, 15), (14, 24), (8, 24), (9, 16), (18, 5)], c[1]); s.poly([(28, 2), (18, 5), (9, 16), (8, 24)], c[0]); s.line([(26, 5), (4, 29)], m[0], 2); [s.line([(x, 28 - x), (x + 4, 30 - x)], c[3]) for x in (12, 16, 20)]
@kind
def gem(s, m, c): s.poly([(9, 5), (23, 5), (30, 13), (16, 29), (2, 13)], c[1]); s.poly([(9, 5), (13, 13), (2, 13)], c[0]); s.poly([(9, 5), (23, 5), (19, 13), (13, 13)], WHITE); s.poly([(30, 13), (16, 29), (19, 13)], c[2]); s.poly([(2, 13), (13, 13), (16, 29)], c[1])
@kind
def coin(s, m, c): s.ball(17, 17, 13, 13, m, 1, .02); hoop(s, 17, 17, 10, 2, (m[2], m[2], m[1])); s.poly([(17, 9), (24, 17), (17, 25), (10, 17)], c[1]); s.poly([(17, 9), (10, 17), (17, 17)], c[0])
@kind
def shield(s, m, c): s.poly([(3, 4), (29, 4), (28, 18), (16, 30), (4, 18)], m[1]); s.poly([(6, 7), (26, 7), (25, 17), (16, 26), (7, 17)], c[1]); s.poly([(6, 7), (16, 7), (16, 26), (7, 17)], c[0]); s.rect(15, 7, 3, 18, m[0]); s.rect(7, 13, 18, 3, m[0])

# Land colour, then the tool of each level.
LANDS = {
  "f0a080 d0603c a03c28 6c2418": "lost-treasure lens  tallest-tower flag  mirror-lake compass  moving-window frame  toll-road book",
  "ffe08a f0b03c bc7c28 7c4c1c": "missing-number scales  lost-package torch  first-footprint boots  last-footprint lantern  sorted-shelves bell  scroll-of-halves blade  first-and-last rope  shifted-dunes compass  water-ration bottle",
  "ffb060 f0602c b43420 701c18": "stones-in-order lens  rising-bubbles bottle  smallest-ember glove  card-of-coals bag  two-rivers chain  pivot-stone hammer  ember-tally abacus  great-forge hourglass",
  "c4e88c 84b84c 508438 305424": "mirror-words mirror  shuffled-letters scales  hidden-phrase lens  no-letter-twice rope  longest-echo bell",
  "a8ecf4 50b4d8 2c7cb0 1c4c7c": "stepping-stones boots  new-bridge rope  river-reversed staff  whirlpool compass  loop-mouth whistle",
  "f4b0a8 d85c5c a03444 641c30": "plate-tower hook  matching-gates key  war-room-sums abacus  next-watchtower flag  widest-banner staff",
  "f8c8e0 e07cac a84c80 6c2c54": "market-line scroll  ring-road ring  urgent-first bottle  recent-bells bell  window-watch lens",
  "9ce8dc 44b0a4 287c78 18504c": "one-step-crate key  harbour-ledger book  two-crates chain  matching-cargo scales  longest-fleet whistle",
  "d8e8ff 94b4ec 5c78c0 384c84": "last-echo bell  echo-chain chain  two-paths staff  pack-the-bag bag  climbing-orders rope  ice-maze boots",
  "b8f07c 6cc04c 408838 285828": "family-tree staff  branch-walk rope  floor-by-floor lantern  ordered-grove compass  balanced-boughs scales  heaviest-path bottle",
  "ecf08c b8c040 7c8830 505820": "first-letters seed  finish-the-word feather  shared-trunk ring  faded-letters lens  opposite-twins mirror",
  "ffc8a0 ec8850 b85c38 783824": "road-signs book  ripple-map gem  deep-tunnels torch  cheapest-route bag  building-permits scroll",
  "f8c0dc d870a8 98447c 602c54": "remembered-steps book  palace-tiles hammer  treasure-bag bag  longest-rise flag  split-the-vault scales",
  "c8ffb0 70d070 3c9458 246040": "fewest-coins coin  leaping-stones boots  festival-day hourglass  river-boats scales  ring-of-wells bottle",
  "fff4a8 f4d44c c09c34 7c6424": "lit-lanterns lantern  the-odd-signal ring  single-lamps key  crew-rosters shield  two-odd-signals blade",
  "dcc8ff a884e8 7450b8 4c347c": "growing-towers staff  nested-halls key  halving-stairs axe  cellar-space lantern",
}


def main():
    out = ROOT / "public/art/items"; out.mkdir(parents=True, exist_ok=True)
    for i, (colour, tools) in enumerate(LANDS.items()):
        words = tools.split(); used = words[1::2]; assert len(set(used)) == len(used), used
        for level, tool in zip(words[::2], used):
            s = Sprite(33, 33); K[tool](s, GOLD if i % 2 == 0 and i != 14 else STEEL, pal(colour)); im = s.finish()
            im.resize((im.width * 3, im.height * 3), 0).save(out / f"{level}.webp", lossless=True, method=4)


if __name__ == "__main__": main()
