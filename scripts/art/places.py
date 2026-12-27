"""The ninety places: one building or wonder for each level, shaped by its story.

Each function sculpts with a Site (see terrain.py), names the things that move, and returns a function that inks fine details.
Sizes are in map units. A place is up to 36 wide and 30 high. Heights look 0.8 times as tall in the picture.
"""
import math
import numpy as np
from relief import BANDS, BRICKS, FLAT, PLAIN, RISE, WINDOWS

CREAM, STONE, DARK, WOOD, PLANK = "ecdfc3", "b9b3a7", "3a2c28", "8a6242", "a97f52"
RED, BLUE, TEAL, PURPLE, GOLD, GREEN = "b4472f", "3f6ea6", "2f8f88", "6b4a9c", "e2ac34", "5d8a35"
SAND, SANDY, IRON, RUST = "e6c485", "cfa566", "6d6a70", "8f4f38"
PLACES = {}


def place(slug):
    def add(f): PLACES[slug] = f; return f
    return add


def crate(b, x, y, s=3.0, up=0.0, col=PLANK): b.box(x, y, s, s, s * .9, col, WOOD, PLAIN, up=up)


# ---------- Array Kingdom: an island for every index ----------
@place("lost-treasure")
def _(b):
    for i in range(6): b.box(-15 + i * 6, -3, 4.4, 3, 6 if i != 5 else 7.4, "a9a295", STONE, PLAIN); b.dome(-15 + i * 6, -3, 2.2, 1.6, "b7b0a2", 6 if i != 5 else 7.4)
    b.box(11, 5, 5.4, 3.8, 2.6, "b5702f", "8a4a22", PLAIN, 1.2); b.dome(4, 5.5, 3, 1.6, "a98a5c", -.4, .4); b.tree(-17, 4, "palm", 1.3)
    b.anim("glow", 11, 5, 3, color="#ffd45e", r=60); b.anim("glint", 11, 4, 4)
    def ink(k):
        for i in range(6): k.text(-15 + i * 6, -5.0, str(i), 3.4, "4a4038")
        k.rect(11, 4.6, 5.4, .5, GOLD); k.rect(11, 5.2, 1.2, 1.4, GOLD)
    return ink


@place("tallest-tower")
def _(b):
    for x, y, r, h, cap in ((-13, 0, 3, 11, BLUE), (-5.5, 1, 3.2, 18, RED), (3, -3, 3.9, 31, GOLD), (11, 1, 3, 14, BLUE), (17, 2, 2.6, 8, RED)): b.tower(x, y, r, h, CREAM, cap, 6)
    b.anim("flag", 3, -3, 37, color="#ffd23f")
    def ink(k):
        for x, y, w in ((-13, 1.9, 2.4), (-5.5, 3, 2.6), (3, -.6, 3), (11, 2.9, 2.4), (17, 3.6, 2)): k.arch(x, y, w, 3.4)
    return ink


@place("mirror-lake")
def _(b):
    b.disc(0, 1, 15.5, -1.0, "57b7c4", water=True); b.disc(0, 1, 16.6, .5, "cfc6b2", "a59c88", inner=15.2)
    for x in (-9, 9): b.tower(x, -7, 4.2, 9, "f1ead9", TEAL, 7, PLAIN); b.tower(x, -7, 1.2, 18, GOLD, kind=PLAIN)
    for x in (-15.5, 15.5): b.tree(x, 7, "cherry", 1.0)
    b.anim("ripple", 0, 4, 0, r=70)
    def ink(k):
        for x in (-9, 9): k.arch(x, -4.4, 3, 5)
    return ink


@place("moving-window")
def _(b):
    for i, q in enumerate((RED, GOLD, BLUE, "8d9a4a", PURPLE)): b.box(-16 + i * 8, 1, 6, 3.6, 2.2, WOOD, WOOD, PLAIN, up=1); b.dome(-16 + i * 8, 1, 2.7, 3.2, q, 3)
    b.anim("shift", -8, 2.6, 5.5, sprite="frame", across=96, time=4600)
    def ink(k):
        for x in (-20, 20): k.post(x, 2.6, 1.3, 13, PLANK)
        k.beam((-21, -10.6), (21, -10.6), 1.4, PLANK)
        for i in range(5): k.oval(-18 + i * 8, 1.9, 1, 1, DARK); k.oval(-14 + i * 8, 1.9, 1, 1, DARK)
    return ink


@place("toll-road")
def _(b):
    for x in (-10, 10): b.tower(x, -1, 4, 13, STONE, RED, 6)
    b.box(0, -1, 17, 4, 5, STONE, STONE, BRICKS, up=9)
    for i, (x, h) in enumerate(((14.5, 2), (16.5, 3), (18.6, 4.2))): b.tower(x, 5, 1.1, h, GOLD, kind=PLAIN)
    b.box(-16, 3, 5, 4, 5, RED, CREAM, WINDOWS, 2); b.anim("flag", -10, -1, 19, color="#e8573f"); b.anim("flag", 10, -1, 19, color="#e8573f")
    def ink(k):
        k.rect(0, .4, 14, 9.4, DARK); k.arch(0, .4, 13, 10)
        for i in range(7): k.rect(-6 + i * 2, -2.4, 2, 1.2, "f4efe4" if i % 2 else RED)
        k.sign(0, -9.2, "+", 3.4)
    return ink


@place("stone-king")
def _(b):
    b.box(0, -4, 34, 18, 9, "a39d92", STONE, BRICKS); b.box(0, -6, 20, 12, 18, "a39d92", STONE, BRICKS)
    for x in (-17, 17): b.tower(x, 1, 4, 15, STONE, PURPLE, 8)
    for i in range(5): b.cone(-6.8 + i * 3.4, -5, 1.7, 7 if i % 2 == 0 else 4.6, GOLD, 18)
    b.box(0, -5, 15.6, 3, 1.8, GOLD, GOLD, PLAIN, up=18)
    b.anim("flag", -17, 1, 23, color="#8e63d6"); b.anim("flag", 17, 1, 23, color="#8e63d6"); b.anim("fire", -6, 5, 2); b.anim("fire", 6, 5, 2)
    def ink(k):
        k.arch(0, 1.4, 6, 6.4, rim="8d867a")
        for x in (-4.4, 4.4): k.arch(x, -8.6, 2.6, 3, "ffcf5c")
    return ink


# ---------- Search Desert: gates, a library and a bridge that turns ----------
@place("missing-number")
def _(b):
    for i in range(5):
        x = -15.2 + i * 7.6
        if i == 3: b.box(x, 0, 5.4, 5, .7, "b98f55", "a37a45", PLAIN); b.dome(x - 1, 1, 1.2, .9, "c9a36a", .6, .4); b.dome(x + 1.3, .3, .9, .8, "b98f55", .6, .4)
        else: b.box(x, 0, 6, 5.4, 6 + i % 2, "ecd29c", SANDY, PLAIN); b.dome(x, 0, 2.3, 2.6, (TEAL, RED, BLUE, "", GOLD)[i], 6 + i % 2)
    b.anim("glint", 7.6, 0, 3)
    def ink(k):
        for i in range(5):
            x = -15.2 + i * 7.6
            if i != 3: k.arch(x + 1.5, 1.7, 1.7, 2.6); k.sign(x - 1, -1.8, str(i + 1), 2.8)
            else: k.text(x, -1.8, "?", 5.4, "f6e3b4", "7a5230")
    return ink


@place("lost-package")
def _(b):
    b.box(-3, -4, 25, 12, 9, "c65f35", SANDY, PLAIN, 4.5)
    for x, y, s, u in ((11, 1, 4, 0), (15.4, 1.6, 3.6, 0), (12.6, 1, 3.4, 3.6), (8.2, 4.6, 3, 0), (14, 5.4, 3.2, 0), (-16.4, 3, 3.6, 0), (-16.6, 2.6, 2.8, 3.2)): crate(b, x, y, s, u)
    b.trip("porter", [(-14, 8), (4, 9), (12, 8)], 7000)
    def ink(k):
        for x in (-10.5, -3, 4.5): k.arch(x, -.3, 4.6, 5.6, rim="b98a4c")
        k.sign(-3, -8.6, "CARGO", 2.8, wide=.9)
        k.line([(8.9, 5.6), (9.5, 4.2)], RED, .4)
    return ink


@place("first-footprint")
def _(b):
    for x in (-9.5, 9.5): b.box(x, -1, 8, 7, 17, SAND, SANDY, BRICKS); b.box(x, -1, 9, 8, 1.4, "f3dba6", SAND, PLAIN, up=17)
    b.box(0, -1, 12, 5, 5, SAND, SANDY, BRICKS, up=9)
    b.anim("flag", -9.5, -1, 18.4, color="#2f8f88"); b.anim("flag", 9.5, -1, 18.4, color="#2f8f88")
    def ink(k):
        k.rect(0, .7, 11, 9.4, DARK); k.haze(0, -2, 6, "ffdf9a", .55); k.sign(0, -8.9, "1st", 3.6)
        for i in range(6): k.oval(-1 + (i % 2) * 2.2, 4 + i * 1.5, .62, .42, "9c7440")
        for x in (-9.5, 9.5):
            for y in (-3, -6.2, -9.4): k.text(x, y, "◆", 2.2, "a4773c")
    return ink


@place("last-footprint")
def _(b):
    b.box(-8, -2, 7, 7, 22, SAND, SANDY, BRICKS); b.box(8.4, -2, 7, 7, 15, SAND, SANDY, BRICKS); b.box(2.6, -2, 4, 5, 4.6, SAND, SANDY, BRICKS, up=10)
    for x, h in ((-16.5, 20), (16.5, 20)): b.box(x, 2, 2.6, 2.6, h, "d9b06a", "c99a55", PLAIN); b.cone(x, 2, 1.8, 3, GOLD, h, 1, True)
    b.dome(5, 4.6, 2.6, 1.7, SAND, 0, .6); b.dome(10.6, 5, 1.9, 1.3, SANDY, 0, .6)
    b.anim("fire", -16.5, 4.2, 0); b.anim("fire", 16.5, 4.2, 0)
    def ink(k):
        k.rect(.5, .1, 10, 7.8, DARK); k.haze(0, -1, 6, "ff9a5c", .5); k.sign(-8, -9, "LAST", 2.5, wide=.9)
        for i in range(6): k.oval(-1 + (i % 2) * 2.2, 4 + i * 1.5, .62, .42, "9c7440", 255 - i * 34)
    return ink


@place("sorted-shelves")
def _(b):
    b.box(0, -3, 34, 15, 1.6, "f3e4bd", SAND, PLAIN); b.box(0, -4, 30, 11, 12, "d8b877", SANDY, PLAIN, up=1.6); b.box(0, -3, 32, 12, 1.4, "f3e4bd", SAND, PLAIN, 4.2, up=13.4)
    b.dome(0, -4, 6, 5.5, TEAL, 17); b.anim("paper", -8, 4, 5)
    def ink(k):
        for i in range(8): k.post(-13.3 + i * 3.8, .9, 1.6, 9.8, "f6ead0")
        for i, q in enumerate((RED, BLUE, GOLD, GREEN, PURPLE, TEAL, RUST)):
            for j in range(4): k.rect(-12.2 + i * 3.8 + j * .52, .3, .42, 2.6 + j * .9, q)
        k.arch(0, .9, 3, 6.4); k.sign(0, -12, "A - Z", 2.4, wide=.8)
    return ink


@place("scroll-of-halves")
def _(b):
    b.cone(-2, -6, 18, 25, SAND, 0, 1, True, .12)
    b.cone(14.5, 2, 5.4, 8, SAND, 0, 1, True, .1)
    b.anim("beam", -2, -6, 21, color="#ffe9a0"); b.anim("glow", -2, -5, 20, color="#ffe28a", r=80)
    def ink(k):
        k.poly([(-2.6, 5), (-2.2, -17.5), (-1.8, -17.5), (-1.4, 5)], "ffe28a"); k.haze(-2, -8, 9, "ffe28a", .55); k.arch(-2, 5.4, 4.4, 5, rim="f3dba6")
    return ink


@place("first-and-last")
def _(b):
    for x, q in ((-10, RED), (10, BLUE)):
        b.disc(x, 2.4, 6.6, -.9, "3fb0c0", water=True); b.disc(x, 2.4, 7.4, .4, "d9c08a", "b99a62", inner=6.4); b.cone(x, -5.4, 4.6, 7.6, q, 0, .9); b.tree(x - 6.8, 2, "palm", 1.0, 2); b.tree(x + 6, -2, "palm", 1.2, 4); b.anim("ripple", x, 2.6, -.6, r=30)
        b.anim("flag", x, -5.4, 7.4, color="#ffd45e")
    b.trip("camel", [(-14, 9), (0, 10.4), (14, 9)], 16000)
    def ink(k):
        for x, t in ((-10, "FIRST"), (10, "LAST")): k.arch(x, -2.6, 2.6, 3.4); k.post(x, 9, .5, 2.4, WOOD); k.sign(x, 6.4, t, 2.0, wide=.85)
    return ink


@place("shifted-dunes")
def _(b):
    b.disc(0, 0, 15.5, -4.2, "4aa7b0", water=True); b.disc(0, 0, 16.6, .6, "d2ad6e", "a37a45", inner=15.2); b.tower(0, 0, 5, 1.6, "c9a36a", kind=BRICKS)
    for x in (-15.5, 15.5): b.box(x, 0, 4, 6, 9, SAND, SANDY, BRICKS); b.cone(x, 0, 2.8, 3, TEAL, 9, 1, True)
    b.anim("turn", 0, 0, 2.6, sprite="deck", time=9000)
    def ink(k): k.oval(0, -1.3, 2.6, 1.6, GOLD); k.sign(-15.5, -4, "0", 2.6); k.sign(15.5, -4, "N", 2.6)
    return ink


@place("water-ration")
def _(b):
    b.dome(0, -5, 19, 9, "c99f60", -.5, .8); b.tower(-7, -4, 7, 14, SAND, kind=BRICKS, up=4); b.dome(-7, -4, 7, 7.4, "7d8fa8", 18); b.box(-7, -2.2, 1.4, 9, 7, "2c2c3c", "2c2c3c", PLAIN, up=18)
    b.tower(9, -3, 5, 8, CREAM, kind=BRICKS, up=4); b.disc(9, -3, 4.3, .2, "49b3c4", up=12); b.tower(17, 1, 2, 5, CREAM, TEAL, 3)
    b.anim("fall", 9, .2, 11.4, w=26, h=62); b.anim("glow", -7, -2, 22, color="#bfe3ff", r=60); b.anim("stars", -7, -6, 28)
    def ink(k): k.arch(-7, .4 - 2.4, 3.6, 4.6); k.sign(9, -8, "24", 2.6); k.beam((-6.6, -15.6), (-2.6, -19.4), 1.5, "d9b45a")
    return ink


# ---------- Sorting Volcano: factories, belts and furnaces ----------
@place("stones-in-order")
def _(b):
    for i in range(6): b.tower(-15 + i * 6, -1, 2.5, 4 + i * 3.2, IRON, "8a868e", 1.4, PLAIN); b.disc(-15 + i * 6, -1, 2.7, .7, GOLD, up=2 + i * 2.4)
    b.box(0, 4.6, 36, 3, 1.2, "4a474e", "35323a", PLAIN)
    for i in range(5): b.trip("rock", [(-18, 4.4), (18, 4.4)], 9000, delay=i * 1800, up=1)
    def ink(k):
        for i in range(6): k.sign(-15 + i * 6, -.6 - i * .5, str(i + 1), 2.3, "f2b33c")
        for i in range(12): k.oval(-16.5 + i * 3, 5.6, .5, .5, "9a96a0")
    return ink


@place("rising-bubbles")
def _(b):
    for x, r, q in ((-11, 6, "7bd06a"), (3, 7, "e9a13c"), (15, 4.6, "5fc6d8")): b.tower(x, -1, r, 7.5, IRON, kind=BRICKS); b.disc(x, -1, r - .9, .1, q, up=7.4, glow=.7); b.anim("bubble", x, -1, 8, color="#" + q, r=r * 4)
    b.box(-4, -7, 26, 3, 15, "57525a", "4a464e", PLAIN); b.tower(9, -7, 1.6, 22, RUST, kind=BANDS); b.anim("smoke", 9, -7, 23)
    def ink(k):
        for x in (-11, 3): k.beam((x, -13.5), (x, -8), 1.2, "a05a3c")
        k.beam((-11, -13.5), (3, -13.5), 1.2, "b06a48")
        for x in (-11, 3, 15): k.oval(x, 0, 1.3, 1.3, "f4efe4"); k.line([(x, 0), (x + .7, -.7)], RED, .3)
    return ink


@place("smallest-ember")
def _(b):
    for w, h in ((26, 2), (19, 4.4), (12, 6.8)): b.box(0, -1, w, w * .62, h, "7d6a66", "5f4f4e", BRICKS)
    b.disc(0, -1, 3.8, .3, "ff8a2a", up=6.9, glow=.95); b.tower(-15, -2, 1.3, 20, "5a565e", kind=PLAIN)
    b.anim("fire", 0, -1, 7.6, big=True); b.anim("claw", -5, -2, 18, time=4200, dist=34)
    def ink(k):
        k.beam((-17, -17.2), (3, -17.2), 1.3, GOLD); k.line([(-15, -21), (3, -17.2)], DARK, .25); k.line([(-15, -21), (-15, -16)], DARK, .6)
        for i, r in enumerate((1.7, 1.3, .95, .6)): k.oval(8 + i * 3.6, 6.4, r, r * .9, "4a3432"); k.oval(8 + i * 3.6 - .2, 6.2, r * .6, r * .5, "ff7a2a")
    return ink


@place("card-of-coals")
def _(b):
    b.box(-4, -3, 24, 9, 8, "6f7f8c", "556470", PLAIN); b.box(-10, -3, 7, 7, 6, GOLD, "c78a26", PLAIN, up=8); b.cone(-10, -3, 5.6, -4, "e2ac34", 18, 1, True); b.box(12.5, 1, 10, 6, 3, IRON, "4a464e", PLAIN)
    b.anim("gear", 3, -.4, 5, r=22, time=5200); b.anim("gear", 8.2, -.4, 3.4, r=15, time=-3600); b.anim("smoke", -1, -4, 12)
    def ink(k):
        for i in range(5): k.poly([(8.3 + i * 2.1, 1.3 - i * .1), (10.1 + i * 2.1, 1.0 - i * .1), (10.1 + i * 2.1, -2.8 - i * .5), (8.3 + i * 2.1, -2.5 - i * .5)], ("8f3b2a", "b4502e", "d8702e", "efa03c", "ffd45e")[i])
        k.rect(-6, -.2, 5, 3.4, "2a2228"); k.haze(-6, -1.8, 4, "ff8a2a", .9); k.beam((-16, 3.4), (18, 3.4), .8, "3a363e")
    return ink


@place("two-rivers")
def _(b):
    b.box(0, -6, 20, 9, 13, RUST, "7a4a3c", BRICKS, 3); b.tower(-7, -8, 1.8, 24, "8a5a48", kind=BANDS); b.tower(7, -8, 1.8, 24, "8a5a48", kind=BANDS)
    for s in (-1, 1):
        for t in np.linspace(0, 1, 12): b.disc(s * (16 - 14.5 * t), -5 + 10 * t, 2.4, .5, "ff8a24", "5a3a30", glow=.95)
    b.disc(0, 6.4, 4.4, .6, "ffb03a", "5a3a30", glow=.95)
    b.anim("smoke", -7, -8, 25); b.anim("smoke", 7, -8, 25); b.anim("spark", 0, 6, 1)
    def ink(k):
        for x in (-5.4, 5.4): k.arch(x, -3.2, 3.6, 5.6, "ffb347", rim="4a2f28")
        k.sign(0, -6.6, "1 + 1", 2.4, "f2b33c", wide=.8)
    return ink


@place("pivot-stone")
def _(b):
    b.cone(0, 0, 6, 9, "6a5a58", 0, 1.2, rough=.4); b.dome(0, 0, 4.6, 8, "a39aa0", 7.4, .5)
    for x, q in ((-12.6, "5f86a8"), (12.6, "b4563c")): b.box(x, -1, 8.6, 8, 10, q, IRON, BRICKS); b.box(x, -1, 6.6, 6, 1, "2c2a30", "2c2a30", PLAIN, up=10)
    b.anim("glow", 0, 0, 12, color="#ffb35a", r=54); b.anim("spark", 0, 2, 9); b.anim("gear", -12.6, 1.4, 5, r=15, time=4000); b.anim("gear", 12.6, 1.4, 5, r=15, time=-4000)
    def ink(k): k.sign(-12.6, -8.4, "<", 3, "f2b33c"); k.sign(12.6, -8.4, ">", 3, "f2b33c"); k.text(0, -8.2, "P", 4.6, "4a3f44")
    return ink


@place("ember-tally")
def _(b):
    b.box(0, -7, 34, 6, 11, "5a565e", "4a464e", PLAIN, 2)
    for i, n in enumerate((3, 1, 4, 2, 5)):
        x = -14 + i * 7; b.box(x, 1.4, 5.4, 5, 2.6, "3a363e", RUST, PLAIN)
        for j in range(n): b.dome(x + (j % 2 - .5) * 1.9, 1.4 + (j // 2) * .5, 1.35, 1.6, ("ff8a2a", "ffb03a")[j % 2], 2 + (j // 2) * 1.5)
        b.anim("ember", x, 1, 4)
    def ink(k):
        for i, n in enumerate((3, 1, 4, 2, 5)): k.sign(-14 + i * 7, -8.4, str(n), 3.4, "2c2a30", "ffcf5c")
    return ink


@place("great-forge")
def _(b):
    b.box(0, -5, 34, 15, 13, "4f4a52", "6a4a40", BRICKS); b.box(-6, -6, 18, 11, 21, "4f4a52", "6a4a40", WINDOWS, 3); b.dome(11, -5, 6, 6, "b4563c", 13)
    for x, h in ((-16, 27), (-10, 31), (4, 29), (17, 23)): b.tower(x, -9, 2, h, RUST, kind=BANDS); b.anim("smoke", x, -9, h + 1)
    b.box(0, 5.6, 9, 4, 1, IRON, IRON, PLAIN); b.anim("spark", 0, 5, 3); b.anim("gear", 11, 2, 7, r=28, time=7000); b.anim("glow", 0, 3, 3, color="#ff8a2a", r=120)
    def ink(k): k.arch(0, -.4, 9, 7.4, "ff8a24", rim="2c2226"); k.arch(0, -.4, 5.4, 4.6, "ffd45e"); k.poly([(-2.6, 4), (2.6, 4), (1.4, 5.4), (3, 7), (-3, 7), (-1.4, 5.4)], "2c2a30")
    return ink


# ---------- String Woods: letters among the trees ----------
@place("mirror-words")
def _(b):
    for i, x in enumerate((-13.5, -4.5, 4.5, 13.5)): b.box(x, 0, 7.4, 3, 9.4, "a9b38e", "8f9a78", PLAIN); b.dome(x, 0, 2.6, .8, "6d9a3e", 9.2, .4)
    b.disc(0, 6.4, 3.2, -.4, "4fb0bc", water=True); b.anim("ripple", 0, 6.4, 0, r=22)
    def ink(k):
        for t, x in zip("NOON", (-13.5, -4.5, 4.5, 13.5)): k.text(x, -2.8, t, 7.2, "fbf3d6", "4f5a3e")
    return ink


@place("shuffled-letters")
def _(b):
    b.gable(-7, -4, 16, 11, 7, 6, "8f4f38", CREAM, WINDOWS); b.tower(-12, -5, 1.3, 15, STONE, kind=BRICKS); b.anim("smoke", -12, -5, 16)
    for t, x, y, u in (("T", 7, -2, 0), ("A", 12.6, 0, 0), ("E", 10, -1.4, 4.4), ("R", 5.4, 4.8, 0), ("S", 16.6, 3, 0)): b.box(x, y, 4.6, 4, 4.4, "f3e4bd", "e0cb98", PLAIN, up=u)
    for i, t in enumerate("RATES"): b.anim("tile", 2 + i * 3.4, -4, 14 + (i % 2) * 3, sprite="letter-" + t, delay=i * 500)
    def ink(k):
        k.arch(-5, -.6, 3, 4.2); k.sign(-9.6, -5.2, "ABC", 2)
        for t, x, y, u in (("T", 7, -2, 0), ("A", 12.6, 0, 0), ("E", 10, -1.4, 4.4), ("R", 5.4, 4.8, 0), ("S", 16.6, 3, 0)): k.text(x, y + 1.24 - (u + 2.2) * RISE, t, 3.4, "5d402a")
    return ink


@place("hidden-phrase")
def _(b):
    b.tower(0, -2, 6, 17, "7a5a3a", kind=PLAIN, taper=3); b.cone(0, -2, 9, 9, "8f4f38", 16, .9); b.tower(-12, 1, 2.4, 6, "7a5a3a", "8f4f38", 4, PLAIN)
    for x, y in ((-16, -4), (13, -5), (16, 2)): b.tree(x, y, "darkoak", 1.3)
    b.anim("bob", 0, 0, 13, sprite="owl", dist=2, time=2600); b.anim("firefly", 0, 4, 8, r=110)
    def ink(k):
        k.arch(0, 2.6, 4.4, 6); k.oval(0, -8.6, 2.9, 2.9, "ffcf6a"); k.ring(0, -8.6, 3.2, 3.2, "4a3324", .6)
        k.poly([(6, 4.6), (16, 3.8), (16.4, 7.4), (6.4, 8.2)], "f3e4bd"); k.text(11.2, 6, "..owl..", 2.1, "7a5a3a")
    return ink


@place("no-letter-twice")
def _(b):
    for x in (-15, 0, 15): b.tower(x, -1, 1.1, 17, "6b4a30", kind=PLAIN); b.tree(x, -1.6, "darkoak", 1.5, 3)
    def ink(k):
        for a in (-15, 0):
            pts = [(a + 15 * t, -13 + 14 * t * (1 - t)) for t in np.linspace(0, 1, 9)]; k.line(pts, "d8c393", .3)
        for i, t in enumerate("ABCDEF"):
            q = (i % 3 + 1) / 4; a = -15 if i < 3 else 0; x, y = a + 15 * q, -13 + 14 * q * (1 - q); k.line([(x, y), (x, y + 1.6)], "4a3324", .25); k.oval(x, y + 3.6, 2, 2.3, "ffd87a"); k.ring(x, y + 3.6, 2, 2.3, "a5623c", .35); k.text(x, y + 3.6, t, 2.5, "6b3a20")
    for i in range(6): q = (i % 3 + 1) / 4; b.anim("glow", (-15 if i < 3 else 0) + 15 * q, -13 + 14 * q * (1 - q) + 3.6 + b.g * RISE, b.g * 0 - 0, color="#ffd27a", r=42)
    return ink


@place("longest-echo")
def _(b):
    for i, r in enumerate((17, 14, 11, 8)): b.disc(0, -2, r, 6 - i * 1.6, "bfc4a6", "98a080", inner=r - 3)
    b.disc(0, -2, 5.2, .4, "d9caa0"); b.tower(0, -9, 3.4, 13, "8f9a78", kind=BRICKS); b.dome(0, -9, 4, 5, GOLD, 13)
    b.anim("ring", 0, -2, 4, color="#fff1b8", r=100); b.anim("notes", 0, -4, 8)
    def ink(k): k.poly([(-8.5, 9.6), (8.5, 9.6), (5.4, 1), (-5.4, 1)], "cdbf97"); k.text(0, -.6, "LEVEL", 2.6, "6b5a34"); k.arch(0, -6.8, 3, 5)
    return ink


# ---------- Linked List Riverlands: everything is joined by water ----------
@place("stepping-stones")
def _(b):
    b.disc(0, 3, 17, -.8, "49a9c0", water=True)
    for i in range(5): b.tower(-13.6 + i * 6.8, 4 + (i % 2) * 2.4 - 1, 2.7, 1.8, "b7b3a4", kind=PLAIN)
    b.gable(0, -8, 10, 8, 5, 4.4, "c65f35", CREAM, WINDOWS); b.anim("bob", 9, 7, 0, sprite="fish", dist=20, time=3000); b.anim("ripple", 9, 7, 0, r=26)
    def ink(k):
        for i in range(5):
            x, y = -13.6 + i * 6.8, 4 + (i % 2) * 2.4 - 1 - 1.4; k.text(x, y, str((5, 9, 2, 7, 4)[i]), 2.6, "5a564a")
            if i < 4: y2 = 4 + ((i + 1) % 2) * 2.4 - 1 - 1.4; k.line([(x + 2.3, y), (x + 4.3, (y + y2) / 2)], "fff1c0", .5)
    return ink


@place("new-bridge")
def _(b):
    b.disc(0, 1, 9, -.9, "49a9c0", water=True)
    for x in (-12, 12): b.box(x, 0, 6, 9, 6, STONE, "a29b8c", BRICKS)
    b.gable(-14, -8, 7, 6, 4, 3, TEAL, CREAM, WINDOWS); crate(b, 16, 6, 3); crate(b, -17, 5, 2.6)
    b.anim("claw", 2, -2, 17, time=5200, dist=26, sprite="girder"); b.trip("worker", [(9, 8), (17, 9)], 5200)
    def ink(k):
        k.post(13, -1.6, 1.4, 17, GOLD); k.beam((-3, -18), (17, -18), 1.2, GOLD); k.line([(13, -21), (-2, -18)], DARK, .25); k.line([(13, -21), (17, -18)], DARK, .25)
        for x in (-7.8, 7.8): k.beam((x - 1.6, -3.4), (x + 1.8, -3.4), 1.4, PLANK)
        k.beam((-9, -3.4), (-3.4, -2.6), 1.2, PLANK); k.beam((9, -3.4), (4.4, -2.8), 1.2, PLANK); k.sign(-12, -1, "A", 2.6); k.sign(12, -1, "C", 2.6)
    return ink


@place("river-reversed")
def _(b):
    b.box(0, -4, 15, 10, 9, CREAM, "d9c9a4", WINDOWS); b.gable(0, -4, 16.5, 11, .4, 7.4, "a5623c", "d9c9a4", PLAIN, up=9)
    b.disc(-13, 3.4, 5, -.8, "49a9c0", water=True); b.disc(13, 3.4, 5, -.8, "49a9c0", water=True)
    b.anim("wheel", -11.6, .4, 4, r=46, time=6500); b.anim("wheel", 11.6, .4, 4, r=46, time=-6500); b.anim("splash", -12, 4, 0); b.anim("splash", 12, 4, 0)
    def ink(k): k.arch(0, -.9, 3.4, 5); k.line([(-4, -9.6), (4, -9.6)], "7a3f2a", .7); k.poly([(-6, -9.6), (-3.6, -11), (-3.6, -8.2)], "7a3f2a"); k.poly([(6, -9.6), (3.6, -11), (3.6, -8.2)], "7a3f2a")
    return ink


@place("whirlpool")
def _(b):
    b.disc(0, 1, 15, -1.2, "2f8fb0", water=True); b.disc(0, 1, 17, .8, PLANK, WOOD, inner=14.6)
    for a in range(6): t = a * math.pi / 3 + .3; b.tower(math.cos(t) * 15.8, 1 + math.sin(t) * 15.8 * FLAT, 1, 4, WOOD, RED if a % 2 else CREAM, 1.6, PLAIN)
    b.gable(0, -11, 7, 6, 5, 4, TEAL, CREAM, WINDOWS); b.anim("whirl", 0, 1, -1.2, r=88, time=5200)
    return None


@place("loop-mouth")
def _(b):
    b.disc(0, 0, 12.5, 5, "49a9c0", water=True); b.disc(0, 0, 16.5, 8, "a9a295", STONE, inner=12.4)
    for x in (-11, 11): b.tower(x, 5, 3.6, 17, STONE, TEAL, 7)
    b.tower(0, -9.6, 3, 21, CREAM, GOLD, 7); b.anim("fall", 0, 10.2, 7.4, w=54, h=66); b.anim("splash", 0, 10.6, 0, big=True); b.anim("flag", 0, -9.6, 27, color="#ffd45e")
    def ink(k):
        k.rect(0, 10.4, 9, 6.6, "2f6f88"); k.arch(0, -7.4, 2.4, 4)
        for x in (-11, 11): k.arch(x, 7.4, 2.2, 4)
    return ink


# ---------- Stack Fortress: everything is piled up ----------
@place("plate-tower")
def _(b):
    for i, (r, q) in enumerate(((8.4, "c98a4a"), (7.8, STONE), (7.2, BLUE), (6.6, STONE), (6.0, RED), (5.2, GOLD))): b.tower(-4, -1, r, 2.6 + i * 3.2, q, kind=PLAIN); b.disc(-4, -1, r + .5, .5, q, up=2.2 + i * 3.2, own=True)
    b.tower(12, -1, 1, 23, WOOD, kind=PLAIN); b.box(12, 3.4, 6, 5, 1.4, PLANK, WOOD, PLAIN); b.anim("claw", 3.4, -1, 23, time=4600, dist=18, sprite="plate")
    def ink(k): k.beam((1, -19.2), (15, -19.2), 1.1, PLANK); k.beam((12, -13), (7, -19), .7, WOOD)
    return ink


@place("matching-gates")
def _(b):
    for i, (w, h, y) in enumerate(((36, 8, 3), (25, 13, -2), (14, 18, -7))):
        for s in (-1, 1): b.box(s * (w / 2 - 2), y, 4, 4.4, h, ("a39d92", "b7a98e", "c9b27a")[i], STONE, BRICKS); b.box(s * (w / 2 - 2), y, 4.6, 5, 1, (RED, BLUE, GOLD)[i], (RED, BLUE, GOLD)[i], PLAIN, up=h)
    b.anim("flag", -5, -7, 19, color="#e2ac34"); b.anim("flag", 5, -7, 19, color="#e2ac34"); b.anim("guard", -12, 7.4, 0, sprite="knight"); b.anim("guard", 12, 7.4, 0, sprite="knight")
    def ink(k):
        for (w, y, h, o, z) in ((36, 3, 8, "(", ")"), (25, -2, 13, "[", "]"), (14, -7, 18, "{", "}")):
            for s, t in ((-1, o), (1, z)): k.text(s * (w / 2 - 2), y + 1.4 - h * .44, t, 4, "fff3cf", "5a5248")
        k.arch(0, -5.2, 4, 7)
    return ink


@place("war-room-sums")
def _(b):
    b.tower(0, -3, 11, 9, STONE, kind=BRICKS); b.tower(0, -3, 7.6, 17, "c9c1ae", RED, 7)
    for i in range(10): t = i * math.pi / 5; b.box(math.cos(t) * 10, -3 + math.sin(t) * 10 * FLAT, 2.2, 2, 11, STONE, STONE, PLAIN)
    for x in (-15.6, 15.6): b.box(x, 3, 5, 4, 4.6, "f3e4bd", "e0cb98", PLAIN)
    b.anim("flag", 0, -3, 24, color="#3f6ea6"); b.anim("fire", -6, 6, 1); b.anim("fire", 6, 6, 1)
    def ink(k):
        k.arch(0, 3.8, 4, 5.4, rim="8d867a"); k.text(-15.6, 2.4, "3", 3.4, "5d402a"); k.text(15.6, 2.4, "4", 3.4, "5d402a")
        for x, t in ((-6.4, "+"), (6.4, "×")): k.sign(x, -1.2, t, 3)
    return ink


@place("next-watchtower")
def _(b):
    for i, h in enumerate((11, 7, 15, 9, 23)): b.tower(-15 + i * 7.5, -1 + (i % 2), 2.6, h, STONE, kind=BRICKS); b.disc(-15 + i * 7.5, -1 + (i % 2), 3.4, 1.6, WOOD, PLANK, up=h); b.cone(-15 + i * 7.5, -1 + (i % 2), 3.2, 3.4, (RED, BLUE, GOLD, TEAL, PURPLE)[i], h + 3.4)
    b.anim("fire", 15, -1, 25); b.anim("bird-round", 0, -2, 24, r=120, time=14000)
    def ink(k):
        for i, h in enumerate((11, 7, 15, 9, 23)): y = .6 + (i % 2) - h * RISE; k.rect(-15 + i * 7.5, y - 1.2, 3.6, 1.5, "ffcf6a" if i == 4 else DARK); k.arch(-15 + i * 7.5, .6 + (i % 2), 1.9, 3)
    return ink


@place("widest-banner")
def _(b):
    for i, h in enumerate((14, 21, 27, 27, 21, 14)): b.box(-15 + i * 6, -4, 6.2, 11, h, "a39d92", STONE, BRICKS); [b.box(-17 + i * 6 + j * 2, -1.4, 1.1, 1, 1.4, STONE, STONE, PLAIN, up=h) for j in range(3)]
    b.anim("flag", -3, -5, 28, color="#b4472f"); b.anim("flag", 3, -5, 28, color="#b4472f"); b.anim("banner", 0, -.4, 12.6)
    def ink(k): k.arch(0, -.5, 5, 5, rim="8d867a"); k.rect(-12, -3, 1.4, 2.4, "ffcf6a"); k.rect(12, -3, 1.4, 2.4, "ffcf6a")
    return ink


# ---------- Queue City: trains, tickets and waiting halls ----------
@place("market-line")
def _(b):
    for i, q in enumerate((RED, TEAL, GOLD)): b.box(-12 + i * 12, -4, 9, 6, 6, CREAM, "d9c9a4", PLAIN); b.box(-12 + i * 12, -3, 10.4, 8, .8, q, q, PLAIN, 2.4, up=6)
    for i in range(6): b.anim("guard", -13 + i * 3.6, 5.6 + (i % 2) * .3, 0, sprite=("lady", "porter", "elder", "worker", "child", "lady")[i])
    def ink(k):
        for i in range(3): k.rect(-12 + i * 12, -3.4, 5, 2.6, "3a2c28"); k.sign(-12 + i * 12, -8.6, "TICKETS", 1.7, wide=.85); [k.rect(-16.2 + i * 12 + j * 1.7, -4.4, .85, 1.3, "fffaf0") for j in range(6)]
        k.line([(-17, 8.4), (9, 8.4)], RED, .35); [k.post(-17 + j * 5.2, 9, .4, 2.2, GOLD) for j in range(6)]
    return ink


@place("ring-road")
def _(b):
    b.disc(0, 1, 17, .5, "8f8478", "6f665c", inner=12.4); b.disc(0, 1, 15.9, .2, "c9d0d6", up=.5, inner=15.4); b.disc(0, 1, 13.9, .2, "c9d0d6", up=.5, inner=13.4)
    b.tower(0, 0, 4, 11, CREAM, BLUE, 6, WINDOWS); b.dome(6, 2.4, 2, 1.6, "8ab450"); b.dome(-6, 2, 2.2, 1.6, "709e40")
    b.anim("orbit", 0, 1, 1, sprites=["engine", "wagon-a", "wagon-b"], r=88, time=9000); b.anim("flag", 0, 0, 16.6, color="#ffd45e")
    def ink(k): k.oval(0, -5, 2.1, 2.1, "fffaf0"); k.line([(0, -5), (0, -6.4)], DARK, .35); k.line([(0, -5), (1.1, -4.6)], DARK, .35); k.arch(0, 2.4, 2.4, 3)
    return ink


@place("urgent-first")
def _(b):
    b.box(0, -4, 30, 12, 9, "e9eef0", "f4f1ea", WINDOWS); b.box(0, -3, 12, 13, 14, "e9eef0", "fbf8f1", PLAIN); b.dome(0, -4, 4.6, 5, RED, 14)
    b.trip("wagon-c", [(-24, 9.4), (-4, 9.4)], 5200, hold=2200); b.anim("glow", 0, 1, 11, color="#ff6a5a", r=46)
    def ink(k): k.rect(0, -4.4, 1.9, 5.4, RED); k.rect(0, -6.1, 5.4, 1.9, RED); k.arch(0, 1, 4.6, 4.2, "8fc7d8", rim="b8c4c8"); k.sign(-10.5, -6.4, "1", 2.4); k.sign(10.5, -6.4, "2", 2.4)
    return ink


@place("recent-bells")
def _(b):
    b.box(0, -3, 11, 10, 17, CREAM, "e0cba4", BRICKS); b.box(0, -3, 12.4, 11.4, 1.2, STONE, STONE, PLAIN, up=17); b.cone(0, -3, 6.6, 8, BLUE, 26.6, 1, True)
    b.gable(-12.6, 0, 9, 8, 5, 4, RED, CREAM, WINDOWS); b.gable(12.6, 0, 9, 8, 5, 4, "a5623c", CREAM, WINDOWS)
    b.anim("swing", 0, .4, 26, sprite="bell", time=1500); b.anim("ring", 0, .4, 22, color="#fff1b8", r=80)
    def ink(k):
        for x in (-5, 5): k.post(x, -14, 1.3, 7.6, CREAM)
        k.beam((-5.6, -21.2), (5.6, -21.2), .9, WOOD); k.oval(0, -7.4, 2.6, 2.6, "fffaf0"); k.ring(0, -7.4, 2.8, 2.8, GOLD, .5); k.line([(0, -7.4), (0, -9.3)], DARK, .35); k.line([(0, -7.4), (1.4, -7)], DARK, .35); k.arch(0, .1, 3.4, 4.6)
    return ink


@place("window-watch")
def _(b):
    b.box(0, -6, 36, 14, 11, "a5623c", "d9b48a", BRICKS, 2); b.sculpt(0, -6, 13, lambda u, v: np.where((abs(u) < 11) & (abs(v) < 9), 9 + 11 * np.sqrt(np.clip(1 - (u / 11.4) ** 2, 0, 1)), -1), "8cb8c7", "d9b380")
    for x in (-15.6, 15.6): b.tower(x, -3, 3.4, 19, CREAM, RED, 7, WINDOWS)
    b.anim("flag", -15.6, -3, 25.6, color="#3f6ea6"); b.anim("flag", 15.6, -3, 25.6, color="#3f6ea6"); b.anim("glow", 0, 0, 10, color="#ffe0a0", r=90)
    def ink(k):
        r = 9.6; k.poly([(-r, -.4), *[(-math.cos(t) * r, -7.4 - math.sin(t) * 8.2) for t in np.linspace(0, math.pi, 20)], (r, -.4)], "ffdf9a")
        for i in range(-3, 4): x = i * 2.7; k.line([(x, -.4), (x, -7.4 - 8.2 * math.sqrt(max(0, 1 - (x / r) ** 2)))], "6b4a30", .45)
        for y in (-3.6, -7.4, -11): w = r * (math.sqrt(1 - ((-y - 7.4) / 8.2) ** 2) if y < -7.4 else 1); k.line([(-w, y), (w, y)], "6b4a30", .4)
        k.rect(0, -.3, 19.6, 3, "3a2c28"); k.sign(0, -17.4, "GRAND CENTRAL", 1.9, wide=.85)
    return ink


# ---------- Hash Harbour: numbered docks and crowded warehouses ----------
@place("one-step-crate")
def _(b):
    for i, q in enumerate((TEAL, GOLD, RED, BLUE)): b.gable(-13.5 + i * 9, -3, 8.6, 11, 8, 6, q, CREAM, PLAIN)
    crate(b, -5, 5, 3); crate(b, 13.6, 5.4, 3.2); b.trip("crate", [(-13.5, 10), (4.5, 3)], 4200, up=1.2, hold=900)
    def ink(k):
        for i in range(4): x = -13.5 + i * 9; k.arch(x, .4, 4.2, 4.4); k.sign(x, -7.4, str(i), 3.4)
    return ink


@place("harbour-ledger")
def _(b):
    b.box(0, -4, 22, 12, 10, "cdbb96", CREAM, WINDOWS); b.box(0, -3.6, 23.4, 13, 1, TEAL, TEAL, PLAIN, 4, up=10); b.box(0, -3, 7, 8, 18, CREAM, "f6ead0", PLAIN); b.cone(0, -3, 4.6, 6, TEAL, 18, 1, True)
    b.anim("flag", 0, -3, 24, color="#e2ac34"); b.anim("paper", 8, 3, 6); b.anim("guard", -10, 5, 0, sprite="elder")
    def ink(k):
        k.oval(0, -10.4, 2.2, 2.2, "fffaf0"); k.line([(0, -10.4), (0, -12)], DARK, .35); k.line([(0, -10.4), (1.2, -10)], DARK, .35); k.arch(0, -.5, 3.4, 5)
        k.poly([(7, 6), (12, 5), (17, 6), (17, 9), (12, 8), (7, 9)], "fbf3dc"); k.line([(12, 5), (12, 8)], "b9a070", .3)
        for i, n in enumerate((4, 2, 5)): [k.line([(8 + j * .8, 6.7 + i * .7 - j * .1), (8.4 + j * .8, 6.6 + i * .7 - j * .1)], "7a5a3a", .25) for j in range(n)]
    return ink


@place("two-crates")
def _(b):
    b.box(-6, -5, 20, 11, 11, "8f6f4a", "b08a5a", PLAIN, 4)
    r = np.random.default_rng(4)
    for i in range(14): x, y = r.uniform(2, 17), r.uniform(-3, 5); crate(b, x, y, r.uniform(2.6, 3.8), (i % 3) * 2.7, ("a97f52", "bf8f58", "8f6a44")[i % 3])
    b.tower(11, -9, 1.2, 25, GOLD, kind=PLAIN); b.anim("claw", 4, -5, 25, time=4800, dist=30, sprite="crate")
    def ink(k):
        k.beam((1, -23), (16, -23), 1.2, GOLD); k.line([(11, -26), (2, -23)], DARK, .25); k.arch(-6, -1.6, 7, 7); k.sign(-6, -10, "2", 3.2)
        k.text(9.6, -4.4, "!", 5, "ffde6a", "8a2f1c")
    return ink


@place("matching-cargo")
def _(b):
    b.disc(0, 5, 15, -1, "3596b0", water=True); b.box(0, -7, 14, 7, 8, TEAL, CREAM, WINDOWS, 3); b.tower(0, .6, 2, 15, STONE, kind=BRICKS)
    b.anim("bob", -11, 6.6, 0, sprite="ship", dist=3, time=2800); b.anim("bob", 11, 6.6, 0, sprite="ship", dist=3, time=3300)
    b.anim("scale", 0, .6, 17.4, r=58, time=4200)
    def ink(k): k.oval(0, -14, 1.2, 1.2, GOLD); k.sign(0, -4, "= 9", 2.4, wide=.8)
    return ink


@place("longest-fleet")
def _(b):
    b.disc(0, 5, 18, -1, "3596b0", water=True); b.box(0, -5, 36, 4, 2, PLANK, WOOD, PLAIN); b.dome(13, -9, 6, 4, "8a857e", -.4, .7); b.tower(13, -9, 3, 21, "f4efe4", kind=BANDS); b.tower(13, -9, 2.4, 25, "ffe487", RED, 4, PLAIN)
    b.anim("light-beam", 13, -9, 23.4, r=150, time=7000)
    for i in range(4): b.anim("bob", -14 + i * 7.6, 6.4 + (i % 2) * 1.4 + 1, 0, sprite="ship", dist=3, time=2600 + i * 260, size=.72)
    def ink(k):
        for i in range(4): k.sign(-14 + i * 7.6, -4, str(41 + i), 2.2)
    return ink


# ---------- Recursion Mountains: caves inside caves ----------
@place("last-echo")
def _(b):
    b.dome(0, -5, 18, 21, "8a93a6", -1, 1.0); b.dome(-9, -3, 9, 10, "7d869a", -1, .9); b.dome(5, -7, 10, 9, "f1f6fb", 13, .7)
    b.anim("ring", 0, 3.4, 5, color="#bfe6ff", r=64); b.anim("notes", 0, 4, 6)
    def ink(k):
        for i, q in enumerate(("2c3247", "8fb7cc", "2c3247", "a9d3da", "2c3247", "ffe9a0")): k.arch(0, 5.8, 16 - i * 2.7, 11.4 - i * 2.0, q)
    return ink


@place("echo-chain")
def _(b):
    for i in range(4): b.box(-4 + i * 1.5, -7 + i * 3.4, 26 - i * 1.5, 6, 24 - i * 6.6, "dfe8f0", "79839a", PLAIN)
    b.gable(3, -7, 7, 5, 4, 3, RED, WOOD, WINDOWS, up=24)
    for i in range(3): b.anim("lift", -11 + i * 7, -3.4 + i * 3.4, 17.6 - i * 6.6 - 2, sprite="cabin", dist=26, time=2600 + i * 500, delay=i * 400)
    def ink(k):
        for i in range(4): k.sign(8.2 + i * .4, -5.8 + i * 3.4 - (24 - i * 6.6) * .4, str(3 - i), 2.6)
    return ink


@place("two-paths")
def _(b):
    for x, q in ((-11, BLUE), (11, RED)): b.tower(x, -4, 4.4, 13, "8a93a6", q, 7); b.disc(x, -4, 5, 1, "eef4f8", up=0)
    b.dome(0, -7, 5, 12, "79839a", 0, .9); b.dome(0, -7, 3.4, 4, "f4f8fb", 9.4, .6)
    b.anim("flag", -11, -4, 19.6, color="#7fb4ec"); b.anim("flag", 11, -4, 19.6, color="#e8735f")
    def ink(k):
        for s in (-1, 1): k.arch(s * 11, -1.3, 3.4, 5.4); k.line([(0, 8.5), (s * 4, 3), (s * 11, -.6)], "a9bccb", 2.4); k.line([(0, 8.5), (s * 4, 3), (s * 11, -.6)], "c9d8e4", 1.2)
        k.post(0, 7, .8, 7.4, WOOD); k.poly([(-6, -.4), (-1, -1.6), (-1, 1), (-6, 1.4), (-7.4, .5)], PLANK); k.poly([(6, .8), (1, 0), (1, 2.4), (6, 2.8), (7.4, 1.8)], PLANK); k.text(-3.6, .1, "+1", 1.9); k.text(3.6, 1.4, "+2", 1.9)
    return ink


@place("pack-the-bag")
def _(b):
    for x, y, q in ((-11, -3, "d8702e"), (1, -6, "3f8f8c"), (12, -2, "d9a33a")):
        b.sculpt(x, y, 5.4, lambda u, v: np.where((abs(u) < 4.8) & (abs(v) < 4.6), .1 + 6.4 * (1 - abs(u) / 4.8), -1), q, None)
    b.dome(-1, 4.4, 3.4, 5.4, "9c5a34", 0, .1); b.dome(-1, 5.2, 2.4, 3, "b8703f", 0, .1); b.tower(7.4, 5.4, 1.2, 2, STONE, kind=PLAIN); crate(b, -8.6, 5.4, 2.6)
    b.anim("fire", 7.4, 5.4, 1.6); b.anim("guard", 11.4, 5.4, 0, sprite="climber"); b.anim("smoke", 7.4, 5.4, 4)
    def ink(k):
        for x, y in ((-11, -3), (1, -6), (12, -2)): k.poly([(x - 1.5, y + 2.8), (x, y - .8), (x + 1.5, y + 2.8)], DARK)
        k.rect(-1, 5.4, 4.6, .6, "5d3420"); k.rect(-1, 4.6, 1.1, 1.3, GOLD); k.sign(-8.6, 3.9, "5", 1.7)
    return ink


@place("climbing-orders")
def _(b):
    b.dome(0, -6, 17, 15, "79839a", -1, 1.0); b.box(0, -7, 15, 7, 6, RED, CREAM, WINDOWS, 3, up=13); b.box(0, -7, 8, 5, 5, RED, CREAM, WINDOWS, 3.4, up=20)
    for i, s in enumerate((-1, 1)): b.tower(s * 12, -4, 1.8, 15, CREAM, RED, 4, PLAIN)
    b.anim("flags", -12, -4, 19, to=b.pic(12, -4, 19)); b.trip("climber", [(-9, 9), (-3, 6), (3, 3.4), (0, 0)], 9000)
    def ink(k):
        for i in range(9): w = 3.4 - i * .12; k.rect(-3 + 3 * math.sin(i * .8), 6.6 - i * 1.7, w * 2, 1.2, ("e4ebf2", "c3cfdb")[i % 2])
    return ink


@place("ice-maze")
def _(b):
    rows = ("#########", "#...#...#", "#.#.#.#.#", "#.#...#.#", "#.#####.#", "#.......#", "####.####")
    for j, r in enumerate(rows):
        for i, t in enumerate(r):
            if t == "#": b.box(-16 + i * 4, -9 + j * 2.6, 4.05, 4.25, 5.6, "d6effb", "8cc3e4", PLAIN)
    b.tower(0, -11, 3, 15, "a9d8f0", "e6f7ff", 8, PLAIN); b.anim("glow", 0, -8, 12, color="#a9e4ff", r=90); b.anim("glint", -8, 0, 5); b.anim("glint", 10, 3, 5)
    return None


# ---------- Tree Kingdom: villages in the branches ----------
def giant(b, x, y, h, r, leaves, seed=1):
    """A tree big enough to live in: a thick trunk and a crown inked by crown()."""
    b.tower(x, y, r, h, "7a5636", kind=PLAIN, taper=r * .9)


def crown(k, x, y, parts, col, seed=0):
    from flora import LEAVES, Brush, c
    from PIL import Image
    w = max(abs(px) + r for px, _, r in parts); h = max(-py + r for _, py, r in parts); low = max(py + r for _, py, r in parts); b = Brush(w * 2 + 3, h + max(0, low) + 3, 1.0); b.v = b.v + max(0, low); hue = c(LEAVES[col][seed % 3])
    for i, (px, py, r) in enumerate(sorted(parts, key=lambda t: -t[1])): b.ball(px, py, r, hue * (.78 + .05 * i), seed * 17 + i, .22)
    art = Image.fromarray((np.clip(np.dstack([b.rgb, b.a]), 0, 1) * 255).astype(np.uint8), "RGBA"); X, Y = k.at(x, y); k.im.paste(art, (int(X - b.ox), int(Y - b.oy + max(0, low) * b.q)), art)


def hut(k, x, y, w=5, h=4, roof=RED, lamp=True):
    k.rect(x, y, w, h, CREAM); k.rect(x + w * .32, y, w * .36, h, "cbb890"); k.poly([(x - w * .72, y - h + .4), (x, y - h - w * .62), (x + w * .72, y - h + .4)], roof); k.poly([(x, y - h - w * .62), (x + w * .72, y - h + .4), (x + w * .1, y - h + .4)], "8a3422" if roof == RED else "2c5078"); k.arch(x - w * .1, y, w * .28, h * .6); k.beam((x - w * .75, y + .3), (x + w * .75, y + .3), .8, WOOD)
    if lamp: k.rect(x + w * .28, y - h * .35, w * .16, h * .3, "ffcf6a")


@place("family-tree")
def _(b):
    giant(b, 0, -3, 12, 4.4, "oak"); b.anim("leaf", 0, -3, 22, r=90); b.anim("guard", 9, 6.6, 0, sprite="lady"); b.anim("guard", 12, 6.8, 0, sprite="child")
    def ink(k):
        crown(k, 0, -8, [(-11, -4, 6.4), (11, -4, 6.4), (0, -5, 7), (-6, -11, 7), (6, -11, 7), (0, -15, 6.4)], "oak", 1)
        k.arch(0, .4, 4.6, 6.4, rim="5d402a"); pts = {0: (0, -21), 1: (-6.4, -15.4), 2: (6.4, -15.4), 3: (-10.6, -10), 4: (-2.8, -10), 5: (10, -10)}
        for a, c_ in ((0, 1), (0, 2), (1, 3), (1, 4), (2, 5)): k.line([pts[a], pts[c_]], "e9d9a8", .55)
        for i, (x, y) in pts.items(): k.oval(x, y, 2.3, 2.5, GOLD); k.oval(x, y, 1.8, 2.0, "f6ead0"); k.oval(x, y - .4, .75, .85, ("8a5a3a", "5d402a", "c98a4a")[i % 3]); k.poly([(x - 1.2, y + 1.5), (x, y + .3), (x + 1.2, y + 1.5)], (RED, BLUE, TEAL)[i % 3])
    return ink


@place("branch-walk")
def _(b):
    for x, h in ((-13, 9), (1, 13), (14, 8)): giant(b, x, -2, h, 1.7, "oak")
    b.trip("child", [(-10, -.6), (-1, -1.0)], 5200, up=8.4, yoyo=True)
    def ink(k):
        for x, y, s in ((-13, -9, 3), (1, -13, 5), (14, -8, 6)): crown(k, x, y, [(-3.6, -2, 4.4), (3.8, -2, 4.4), (0, -5.6, 5)], "oak", s)
        for a, c_ in (((-9.4, -7.2), (-2.4, -9.6)), ((4.4, -9.6), (10.6, -6.4))):
            pts = [(a[0] + (c_[0] - a[0]) * t, a[1] + (c_[1] - a[1]) * t + 5 * t * (1 - t)) for t in np.linspace(0, 1, 10)]; k.line(pts, "8a6242", 1.1); k.line([(x, y - 2) for x, y in pts], "d8c393", .25); [k.line([(x, y), (x, y - 2)], "d8c393", .2) for x, y in pts[::2]]
        hut(k, -13, -7.2, 5.4, 4); hut(k, 1, -9.6, 6, 4.4, BLUE); hut(k, 14, -6.4, 5, 3.8)
        for x, y in ((-13, 1.6), (1, 1.6), (14, 1.6)): [k.line([(x - .7, y - i * 1.1), (x + .7, y - i * 1.1)], "d8c393", .3) for i in range(6)]
    return ink


@place("floor-by-floor")
def _(b):
    b.tower(0, -3, 3.4, 27, "7a5636", kind=PLAIN, taper=2)
    for i, (r, h) in enumerate(((13, 5), (10, 13), (7, 21))): b.disc(0, -3, r, 1, PLANK, WOOD, up=h); b.cone(0, -3, r + 1, 3.6, (TEAL, "4a9a6a", GREEN)[i], h + 4.4, .8, own=True)
    b.cone(0, -3, 4.6, 6, GOLD, 28); b.anim("flag", 0, -3, 33.4, color="#e8573f"); b.anim("lift", 12.4, 2, 1, sprite="cabin", dist=66, time=5200, size=.7)
    def ink(k):
        for i, (r, h) in enumerate(((13, 5), (10, 13), (7, 21))):
            y = -3 + r * FLAT - (h + 1) * RISE; n = 2 ** (2 - i) + (i == 2) * 0
            for j in range(n): x = (j - (n - 1) / 2) * r * 1.7 / max(1, n); k.rect(x, y - .4, 1.7, 2.3, "ffcf6a"); k.rect(x, y - .4, .3, 2.3, "6b4a30")
        k.line([(12.4, 3.4), (12.4, -20)], DARK, .22)
    return ink


@place("ordered-grove")
def _(b):
    for i in range(7): b.tree(-16 + i * 5.4, -4 + (i % 2) * .6, "oak", .55 + i * .12, 1)
    b.box(0, 5, 34, .8, 1.6, PLANK, WOOD, PLAIN); b.anim("guard", 8, 8, 0, sprite="porter"); b.anim("leaf", 6, -4, 10, r=100)
    def ink(k):
        for i in range(7): k.post(-16 + i * 5.4, 4.4, .5, 2.4, WOOD); k.sign(-16 + i * 5.4, 1.4, str((1, 3, 4, 5, 8, 9, 12)[i]), 2.1, wide=1)
    return ink


@place("balanced-boughs")
def _(b):
    giant(b, 0, -3, 17, 3, "oak"); b.anim("scale", 0, -1, 16.6, r=72, time=5200, sprite="hut")
    def ink(k): crown(k, 0, -15, [(-6, 0, 5.6), (6, 0, 5.6), (0, -4.6, 6.4)], "olive", 3); k.arch(0, 1, 3.4, 5, rim="5d402a"); k.sign(0, -8, "=", 3)
    return ink


@place("heaviest-path")
def _(b):
    giant(b, 0, -4, 14, 5, "gold"); b.tower(-13, 3, 2.6, 4, GOLD, "c98a2a", 3, PLAIN); b.tower(13, 3, 2.6, 4, GOLD, "c98a2a", 3, PLAIN)
    b.anim("bee", 0, 0, 14, r=100); b.anim("glow", 0, 0, 13, color="#ffc94a", r=80)
    def ink(k):
        crown(k, 0, -10, [(-11, -2, 6), (11, -2, 6), (-5, -8, 7), (6, -8, 7), (0, -13, 6.4), (0, -3, 6)], "gold", 2); k.arch(0, .4, 5, 7, "ffc94a", rim="5d402a")
        for x, y, r in ((-8, -10, 2.8), (8.4, -11, 2.6), (0, -17, 3), (-2, -9, 2.4)):
            for j in range(4): k.oval(x, y - r + j * r * .52, r * (.55, .85, .9, .6)[j], r * .36, ("d98f24", "efb23c")[j % 2])
            k.oval(x, y + r * .1, r * .25, r * .25, "5d3420")
    return ink


# ---------- Trie Grove: a dusk forest that spells ----------
@place("first-letters")
def _(b):
    for x, h in ((-12, 4), (-4, 7), (4.6, 10), (13.4, 14)): b.tower(x, 0, .7, h, "6b4a30", kind=PLAIN)
    b.anim("firefly", 0, 2, 8, r=120)
    for x, h in ((-12, 4), (-4, 7), (4.6, 10), (13.4, 14)): b.anim("glow", x, 0, h + 3, color="#a8ffd8", r=40)
    def ink(k):
        for (x, h), t, s in zip(((-12, 4), (-4, 7), (4.6, 10), (13.4, 14)), "ABCD", (1, 2, 3, 4)): crown(k, x, -h * RISE, [(-1.8, -.6, 2.2 + s * .3), (1.8, -.6, 2.2 + s * .3), (0, -2.6, 2.4 + s * .3)], "teal", s); k.oval(x, -h * RISE - 1.4, 2.1, 2.1, "eafff2"); k.text(x, -h * RISE - 1.4, t, 2.9, "1f5a5c")
    return ink


@place("finish-the-word")
def _(b):
    giant(b, 0, -3, 12, 5, "teal"); b.anim("glow", 0, 0, 7, color="#ffe28a", r=60)
    for i, t in enumerate("TRB"): b.anim("tile", 9 + i * 4.4, 2, 8 + i * 2.4, sprite="letter-" + t, delay=i * 600)
    def ink(k):
        crown(k, 0, -9, [(-9, -1, 6), (9, -1, 6), (-4, -7, 6.6), (5, -7, 6.4), (0, -11, 5.4)], "teal", 2)
        for x in (-2.2, 2.2): k.oval(x, -7.4, 1.3, 1.5, "ffe28a"); k.oval(x + .3, -7.2, .55, .75, DARK)
        k.oval(0, -2.6, 2.7, 1.9, "33222a"); k.poly([(-14, 3), (-4.6, 3), (-4.6, 7.4), (-14, 7.4)], "f3e4bd"); k.text(-9.3, 5.2, "CA_", 3.4, "2f5f5c")
    return ink


@place("shared-trunk")
def _(b):
    b.tower(0, -2, 5.6, 10, "7a5a48", kind=PLAIN, taper=4); b.anim("leaf", 0, -3, 24, r=110, color="#8fe0d0"); b.anim("guard", 8, 6.6, 0, sprite="elder")
    def ink(k):
        for x, y, q, s in ((-12, -15, "teal", 1), (0, -19, "violet", 2), (12, -15, "gold", 3)):
            for w, q2 in ((3.4, "5d4236"), (1.6, "8f6a52")): k.line([(0, -6), (x * .55, y * .62), (x, y + 2)], q2, w)
            crown(k, x, y, [(-3.4, 0, 4.2), (3.4, 0, 4.2), (0, -3.4, 4.8)], q, s)
        k.text(0, -3.4, "TR", 5, "ffe9b8", "4a3324")
        for x, y, t in ((-12, -16, "EE"), (0, -20, "AY"), (12, -16, "IM")): k.sign(x, y, t, 2.6)
    return ink


@place("faded-letters")
def _(b):
    for x, h, y in ((-12, 11, 0), (-4, 13, -2), (4, 9, -2), (12, 12, 0)): b.box(x, y, 6.6, 3, h, "8fa39a", "758a84", PLAIN)
    b.dome(6, 4.6, 2, 1.4, "758a84", 0, .5); b.dome(-7, 5, 1.6, 1.1, "8fa39a", 0, .5); b.tree(-17, 2, "mushroom", 1.2); b.tree(17, 3, "mushroom", 1.0, 2)
    b.anim("firefly", 0, 3, 7, r=110); b.anim("mist", 0, 6, 1, r=130)
    def ink(k):
        for x, y, h, t, q in ((-12, 0, 11, "C", "eafff2"), (-4, -2, 13, "?", "ffe28a"), (4, -2, 9, "?", "ffe28a"), (12, 0, 12, "T", "eafff2")): k.text(x, y + .9 - h * .42, t, 5.4, q, "3f5552"); k.line([(x - 2, y + .9), (x - 1, y - 2)], "566a66", .25)
    return ink


@place("opposite-twins")
def _(b):
    for x in (-10, 10): giant(b, x, -3, 11, 2.6, "x")
    b.disc(0, 2, 5.6, .5, "9fb8b4", "6d8682"); b.tower(-4.4, 0, 1, 11, "9fb8b4", kind=PLAIN); b.tower(4.4, 0, 1, 11, "9fb8b4", kind=PLAIN)
    b.anim("portal", 0, .6, 6, r=34, color="#a9b8ff", time=6000); b.anim("glow", 10, -3, 18, color="#fff3b0", r=80); b.anim("glow", -10, -3, 18, color="#8a7cff", r=70)
    def ink(k):
        crown(k, -10, -11, [(-4.6, 0, 5.4), (4.6, 0, 5.4), (0, -5.4, 6.2)], "violet", 1); crown(k, 10, -11, [(-4.6, 0, 5.4), (4.6, 0, 5.4), (0, -5.4, 6.2)], "gold", 2)
        k.text(-10, -13, "0", 5.4, "d9d0ff", "3a2a68"); k.text(10, -13, "1", 5.4, "6b4a10", "ffe9a8"); k.ring(0, -4.6, 5.2, 5.2, "9fb8b4", 1.1)
    return ink


# ---------- Graph Empire: islands in the sky joined by light ----------
@place("road-signs")
def _(b):
    b.disc(0, 1, 12, .5, "d6c7a4", "a99a78"); b.disc(0, 1, 6, .4, "7fe0ff", up=.5, inner=5.2, glow=.8)
    for x, q in ((-13, RED), (13, TEAL)): b.gable(x, -6, 8, 7, 5, 4, q, CREAM, WINDOWS)
    b.anim("guard", 5, 6, 0, sprite="porter")
    def ink(k):
        k.post(0, 2, 1.2, 17, WOOD)
        for i, (s, t, q) in enumerate(((1, "B", RED), (-1, "C", BLUE), (1, "D", GOLD), (-1, "E", TEAL))): y = -13.6 + i * 3.4; k.poly([(0, y - 1.3), (s * 8, y - 1.3), (s * 9.8, y), (s * 8, y + 1.3), (0, y + 1.3)], q); k.text(s * 4.6, y, t, 2.2, "fffaf0", DARK)
        k.oval(0, -16.4, 1.2, 1.2, GOLD)
    return ink


@place("ripple-map")
def _(b):
    b.box(0, -6, 13, 8, 7, "8ea6b4", "6f8896", WINDOWS); b.tower(0, -6, 1.4, 19, "c9d5dc", kind=PLAIN); b.tower(-5, -6, 1, 11, RED, kind=BANDS)
    b.disc(0, 5, 9, .4, "2f5a78", "24465e"); [b.disc(0, 5, r, .1, "7fe0ff", up=.4, inner=r - .5, glow=.8) for r in (2.4, 5, 7.6)]
    b.anim("ring", 0, 5, .6, color="#7fe0ff", r=70, flat=True); b.anim("ring", 0, -5, 21, color="#bff1ff", r=60)
    def ink(k): [k.oval(x, y, .7, .7, q) for x, y, q in ((0, 4.6, GOLD), (4.4, 3.4, "bff1ff"), (-3.6, 6.4, "bff1ff"), (6, 6.4, "bff1ff"), (-6.4, 3.4, "bff1ff"))]; k.poly([(-7.6, -23.4), *[(-7.6 * math.cos(t), -23.4 + 6.6 * math.sin(t)) for t in np.linspace(0, math.pi, 18)]], "9fb4c0"); k.oval(0, -23.4, 7.6, 2.5, "eaf4f8"); k.oval(.5, -23.1, 6.4, 1.8, "c4d8e2"); k.beam((-3.6, -22.8), (0, -27), .5, "8ea6b4"); k.beam((3.6, -22.8), (0, -27), .5, "8ea6b4"); k.oval(0, -27.2, 1.1, 1.1, RED)
    return ink


@place("deep-tunnels")
def _(b):
    b.dome(0, -5, 17, 15, "a3785a", -1, 1.0); b.dome(9, -3, 8, 8, "8f684e", -1, .9)
    b.trip("minecart", [(0, 1), (3, 5), (12, 9)], 4600, hold=1200, yoyo=True); b.anim("glow", 0, 1, 4, color="#ffb35a", r=60)
    def ink(k):
        for x, y, w, h in ((0, 4, 8.4, 7.4), (-10.6, 2.6, 5, 5), (10.6, 3.6, 5, 5)): k.rect(x, y, w, h, "241a20"); k.post(x - w / 2, y, 1, h, PLANK); k.post(x + w / 2, y, 1, h, WOOD); k.beam((x - w / 2 - 1, y - h), (x + w / 2 + 1, y - h), 1.3, PLANK)
        for s in (-.9, .9): k.line([(s, 3), (3 + s, 5.6), (12 + s, 9.2)], "c9d0d6", .35)
    return ink


@place("cheapest-route")
def _(b):
    b.box(0, -5, 20, 9, 9, "c98f6a", CREAM, WINDOWS, 3.4)
    for x, h, q in ((-15, 16, "4adfa8"), (15, 16, "ff8a6a"), (0, 24, "ffd45e")): b.tower(x, -2 if x else -7, 1.5, h, "b7c4cc", kind=PLAIN); b.tower(x, -2 if x else -7, 2.2, 2, q, up=h, kind=PLAIN); b.anim("glow", x, -2 if x else -7, h + 1, color="#" + q, r=52)
    for i in range(4): b.tower(8 + i * 2, 5, .9, 1 + i * .9, GOLD, kind=PLAIN)
    b.anim("ring", 0, -7, 25, color="#ffe9a0", r=64)
    def ink(k): k.arch(0, -.7, 4, 5.4); k.sign(-15, -2, "7", 2.6); k.sign(15, -2, "2", 2.6); k.sign(0, -8.4, "$ MIN", 1.9, wide=.85)
    return ink


@place("building-permits")
def _(b):
    b.box(-3, -5, 24, 11, 9, "d8c39a", CREAM, WINDOWS); b.box(-7, -6, 13, 8, 17, "d8c39a", CREAM, WINDOWS); b.dome(-7, -6, 5, 5, PURPLE, 17); b.box(8, -5, 6, 6, 13, "c9a878", "b8946a", BRICKS)
    b.anim("claw", 8, -4, 24, time=5200, dist=22, sprite="girder"); b.trip("worker", [(-12, 7), (12, 7.6)], 9000, yoyo=True)
    def ink(k):
        for x in (3, 8, 13): k.post(x, -1, .6, 13, PLANK)
        for y in (-5, -9, -13): k.beam((2, y), (14, y), .6, PLANK)
        k.post(16, 0, 1.2, 23, GOLD); k.beam((1, -23), (19, -23), 1.1, GOLD); k.line([(16, -26), (2, -23)], DARK, .25); k.arch(-7, -1.6, 3, 4.6)
        k.poly([(-17, 3.4), (-9, 2.6), (-9, 7), (-17, 7.8)], "cfe6f4"); k.line([(-15.6, 6.2), (-13, 4.4), (-10.4, 5.4)], BLUE, .4); [k.oval(x, y, .6, .6, BLUE) for x, y in ((-15.6, 6.2), (-13, 4.4), (-10.4, 5.4))]
    return ink


# ---------- Dynamic Programming Kingdom: halls that remember ----------
@place("remembered-steps")
def _(b):
    for i in range(7): b.box(0, 6 - i * 2.2, 22 - i * 1.6, 5, 1.6 + i * 1.7, "f3e6ea" if i != 3 else "ffe28a", "dcc6cf", PLAIN)
    b.box(0, -11, 13, 5, 19, "f3e6ea", CREAM, PLAIN); b.cone(0, -11, 7, 6, PURPLE, 19, 1, True)
    for x in (-8.6, 8.6): b.tower(x, -9, 1.6, 20, CREAM, PURPLE, 5, PLAIN)
    b.anim("steps", 0, 7, 1.4, n=7); b.anim("petal", 0, -4, 18, r=110)
    def ink(k):
        k.arch(0, -10, 5, 6, "ffd98a", rim="b79ac0")
        for i in range(7): k.text(0, 6 - i * 2.2 + 1.5 - (1.6 + i * 1.7) * RISE + .5, str((1, 1, 2, 3, 5, 8, 13)[i]), 1.7, "8a5a78")
    return ink


@place("palace-tiles")
def _(b):
    for j in range(5):
        for i in range(7): b.box(-13.8 + i * 4.6, -7 + j * 2.9, 4.4, 4.4, .8, "ffd45e" if (i + j) % 2 == 0 and j == 2 else ("f7edf0" if (i + j) % 2 else "c79ab8"), "a87f98", PLAIN)
    for x in (-17.4, 17.4):
        for y in (-8, 6): b.tower(x, y, 1.3, 8, CREAM, PURPLE, 3, PLAIN)
    b.anim("tiles", 0, 0, 1, n=7); b.anim("fountain", 0, -10, 4)
    def ink(k):
        for i, n in enumerate((2, 7, 9, 3, 1, 8, 4)): k.text(-13.8 + i * 4.6, -1.9, str(n), 2.1, "7a4a68")
    b.tower(0, -11, 3.4, 3, CREAM, kind=PLAIN); b.disc(0, -11, 2.8, .2, "6fc4d8", up=2.9)
    return ink


@place("treasure-bag")
def _(b):
    b.box(-6, -5, 21, 11, 11, "cdb8c6", "e2d0da", BRICKS); b.dome(-6, -5, 7.4, 6, GOLD, 11); b.dome(11, 2.4, 5.6, 8.6, "b07a4a", 0, .15); b.tower(11, 2.4, 2, 2, "8a5a34", up=7.4, kind=PLAIN); b.disc(11, 2.4, 2.8, .8, "b07a4a", up=9.4)
    for x, y in ((3, 6), (5.6, 7.4), (16.8, 6), (-15, 5.4)): b.box(x, y, 3, 1.8, 1.4, GOLD, "c98a2a", PLAIN)
    b.anim("glint", 11, 4, 6); b.anim("glint", -15, 5, 2); b.anim("coin", 11, 2.4, 11)
    def ink(k): k.oval(-6, -4.2, 4.2, 4.2, "8f8a98"); k.ring(-6, -4.2, 4.2, 4.2, "5d5868", .8); [k.line([(-6, -4.2), (-6 + math.cos(t) * 2.8, -4.2 + math.sin(t) * 2.8)], "ece6ee", .5) for t in np.arange(6) * math.pi / 3]; k.oval(-6, -4.2, .9, .9, GOLD); k.text(11, 3.6 - 3, "10", 3.6, "ffe9b8", "5d3420")
    return ink


@place("longest-rise")
def _(b):
    hs = (8, 4, 12, 6, 17, 10, 23)
    for i, h in enumerate(hs): x = -15.6 + i * 5.2; on = h in (4, 6, 10, 23) and i in (1, 3, 5, 6); b.tower(x, -1 + (i % 2) * 2, 2.1, h, "ffe0a0" if on else "eadde3", kind=PLAIN); b.disc(x, -1 + (i % 2) * 2, 2.7, .8, GOLD if on else PURPLE, up=h)
    b.anim("bob", 15.6, -1, 27, sprite="seal", dist=6, time=2400); b.anim("glow", 15.6, -1, 28, color="#ffe28a", r=60)
    b.anim("hop", 0, 0, 0, path=[v for i in (1, 3, 5, 6) for v in b.pic(-15.6 + i * 5.2, -1 + (i % 2) * 2, hs[i] + .8)], sprite="spark-star", time=4200)
    return None


@place("split-the-vault")
def _(b):
    for s, q in ((-1, PURPLE), (1, TEAL)):
        b.box(s * 9.4, -5, 15, 13, 14, "e9dce2", CREAM, WINDOWS); b.dome(s * 9.4, -5, 5.4, 6.4, q, 14); b.tower(s * 16.4, 1, 2.4, 19, CREAM, q, 7, PLAIN); b.anim("flag", s * 16.4, 1, 25.6, color="#8e63d6" if s < 0 else "#2f8f88")
    b.anim("glow", 0, 0, 7, color="#ffd45e", r=80); b.anim("coin", 0, 2, 3)
    def ink(k):
        k.haze(0, -4, 6, "ffd45e", .8); k.line([(0, 5), (-.6, 0), (.5, -4), (-.4, -9), (.3, -14)], "ffe9a8", 1.2)
        for s in (-1, 1): k.arch(s * 9.4, -1, 3.8, 5.4, rim="b79ac0"); k.sign(s * 9.4, -8.6, "15", 2.6)
    return ink


# ---------- Greedy Kingdom: a fair where everything glitters ----------
@place("fewest-coins")
def _(b):
    for i, (x, n, r) in enumerate(((-14, 7, 2.6), (-7.6, 5, 2.2), (-2, 9, 1.8), (2.8, 3, 1.5))):
        for j in range(n): b.disc(x, 1.6, r, 1.15, ("f2c84a", "d99f2c")[j % 2], "c08a24", up=j * 1.2)
    b.box(11.6, -2, 12, 7, 6.4, CREAM, "d9c9a4", PLAIN); b.box(11.6, -1, 13.6, 9.4, .8, RED, RED, PLAIN, 3, up=6.4)
    b.anim("coin", -8, 1.6, 12); b.anim("glint", -14, 2, 8); b.anim("guard", 11.6, 6, 0, sprite="lady")
    def ink(k):
        k.rect(11.6, -1.3, 8, 3, DARK); k.sign(11.6, -8.4, "CHANGE", 1.9, wide=.85); [k.rect(5.8 + j * 1.95, -3.2, .98, 1.5, "fffaf0") for j in range(7)]
        for x, t in ((-14, "50"), (-7.6, "10"), (-2, "5"), (2.8, "1")): k.sign(x, 5.6, t, 1.9)
    return ink


@place("leaping-stones")
def _(b):
    b.disc(0, 1, 17.5, -1, "d9b64a", water=True); b.disc(0, 1, 18.4, .5, "e9d08a", "b9983e", inner=17.2)
    for i, x in enumerate((-13, -7, .5, 6.6, 13)): b.tower(x, 1 + (i % 2) * 3 - 1, 2.6, 1.6, "f2ead0", kind=PLAIN)
    b.anim("hop", 0, 0, 0, path=[v for i, x in enumerate((-13, .5, 13)) for v in b.pic(x, 0, 2)], sprite="frog", time=3800); b.anim("glint", -4, 6, 0); b.anim("glint", 8, -3, 0); b.tree(-18, -5, "gold", 1); b.tree(18, -5, "gold", 1.1)
    def ink(k):
        for i, x in enumerate((-13, -7, .5, 6.6, 13)): k.text(x, 1 + (i % 2) * 3 - 1 - 1.3, str((2, 1, 3, 0, 1)[i]), 2.4, "8a6a20")
    return ink


@place("festival-day")
def _(b):
    stripes = lambda u, v: np.where((np.floor(np.arctan2(v, u) / (math.pi / 8)).astype(int) % 2 == 0)[..., None], np.array([.86, .25, .2]), np.array([.98, .95, .88])).astype(np.float32)
    b.sculpt(-6, -2, 13, lambda u, v: np.where(np.hypot(u, v) < 12, 5 + 13 * np.clip(1 - np.hypot(u, v) / 12, 0, 1) ** 1.35, -1), stripes, None)
    b.anim("flag", -6, -2, 18, color="#3f6ea6"); b.anim("ferris", 12.4, .6, 11.4, r=58, time=16000); b.anim("balloon", -17, 4, 8); b.anim("confetti", -6, 4, 14, r=120); b.anim("guard", -16, 6.6, 0, sprite="child"); b.anim("guard", 2.6, 7, 0, sprite="lady")
    def ink(k): k.poly([(-8.4, 5.2), (-6, -.6), (-3.6, 5.2)], DARK); k.line([(8, 1.4), (12.4, -8.6)], WOOD, .9); k.line([(16.8, 1.4), (12.4, -8.6)], WOOD, .9)
    return ink


@place("river-boats")
def _(b):
    b.disc(2, 5, 16, -1, "4a9fb4", water=True); b.gable(-9, -7, 12, 8, 6, 5, "c98a2a", CREAM, WINDOWS); b.box(8, -4.4, 16, 3, 1.6, PLANK, WOOD, PLAIN)
    b.trip("rowboat", [(-8, 6), (14, 7.6)], 9000, yoyo=True); b.trip("rowboat", [(12, 3.6), (-6, 3)], 11000, yoyo=True)
    b.anim("guard", 6, -3.6, 1.6, sprite="elder"); b.anim("guard", 9.4, -3.6, 1.6, sprite="child")
    def ink(k): k.arch(-9, -4.4, 3.6, 4.4); k.sign(14, -7.6, "MAX 2", 1.9, wide=.85); k.post(14, -4.6, .5, 2, WOOD)
    return ink


@place("ring-of-wells")
def _(b):
    b.dome(0, -2, 8, 7, "eab83c", -1, .8)
    for i in range(7): b.dome(math.cos(i) * 4.4, -2 + math.sin(i) * 2.6, 1.5, 1.2, "ffd95e", 4.4 - i % 2)
    for i in range(5): b.cone(-4.6 + i * 2.3, -2.6, 1.3, 6 if i % 2 == 0 else 4, "ffd04a", 7.4)
    b.box(0, -2.6, 11, 3, 2, "ffd04a", "d99f2c", PLAIN, up=5.8)
    for i in range(7):
        t = i * 2 * math.pi / 7 + .55; x, y = math.cos(t) * 16, 1 + math.sin(t) * 15 * FLAT; b.tower(x, y, 1.9, 2.4, STONE, kind=BRICKS); b.disc(x, y, 1.4, .1, "4fb0d0", up=2.4)
    b.anim("glint", 0, -2, 14); b.anim("glow", 0, -2, 12, color="#ffd95e", r=100); b.trip("camel", [(-15, 8), (0, 12), (15, 8)], 15000)
    def ink(k): [k.oval(x, -8.4 - (i % 2 == 0) * 0, .7, .7, (RED, "4aa3e0")[i % 2]) for i, x in enumerate((-4, -1.4, 1.4, 4))]
    return ink


# ---------- Bit Lighthouse: lamps in the night ----------
def lamp_post(k, x, y, h, on, text=None):
    k.post(x, y, .7, h, "4a4a55"); k.rect(x, y - h, 3.4, 4.4, "2c2c38"); k.rect(x, y - h - .5, 2.6, 3.4, "ffd96a" if on else "4f5a6c"); k.poly([(x - 2.2, y - h - 4.2), (x, y - h - 6), (x + 2.2, y - h - 4.2)], "2c2c38")
    if on: k.haze(x, y - h - 2.2, 5.4, "ffe08a", .55)
    if text: k.text(x, y - h - 2.2, text, 2.2, "5a4010" if on else "9aa6b8", "ffd96a" if on else "4f5a6c")


@place("lit-lanterns")
def _(b):
    b.box(0, -6, 36, 3, 4, "6a7480", "56606c", BRICKS)
    for i, on in enumerate((1, 0, 1, 1)):
        if on: b.anim("glow", -13.5 + i * 9, 3, 12.6, color="#ffd96a", r=74)
    def ink(k): [lamp_post(k, -13.5 + i * 9, 3, 7.6, on, str(on)) for i, on in enumerate((1, 0, 1, 1))]; [k.text(-13.5 + i * 9, 5.6, t, 2, "c9d4e0", "3a4450") for i, t in enumerate("8421")]
    return ink


@place("the-odd-signal")
def _(b):
    b.disc(2, 3, 16, -1, "1f5a78", water=True); b.dome(-13, -4, 7, 5, "5f6670", -.6, .8); b.tower(-13, -4, 2.2, 13, "8a939e", BLUE, 5); b.dome(12, 5, 3, 2, "5f6670", -1, .7)
    b.anim("bob", 6, 5, 0, sprite="wreck", dist=2, time=3800); b.anim("glow", -13, -2, 11, color="#ffd96a", r=50); b.anim("blink", 6, 3, 9, color="#ff6a5a", r=60, time=2200)
    for x, y in ((-3, 2), (0, -2)): b.anim("bob", x, y, 0, sprite="buoy", dist=2, time=2600 + x * 90)
    def ink(k): k.rect(-13, -10.2, 1.6, 2, "ffd96a"); k.text(-13, -5, "^", 4, "e6edf4")
    return ink


@place("single-lamps")
def _(b):
    b.box(0, -4, 12, 11, 7, "6a7480", "7d8894", BRICKS); b.box(0, -4, 8, 8, 19, "6a7480", "8a95a1", BRICKS)
    b.box(0, -4, 10, 9.4, 1.2, "56606c", "56606c", PLAIN, up=19); b.anim("glow", 0, -1.6, 22, color="#ffe08a", r=120); b.anim("light-beam", 0, -1.6, 22, r=170, time=9000)
    def ink(k):
        for i in range(8): on = i == 3; x, y = -2.4 + (i % 2) * 4.8, -2.4 - (i // 2) * 3.2; k.oval(x, y, 1.1, 1.1, "2c2c38"); k.oval(x, y, .8, .8, "ffd96a" if on else "46505e"); (k.haze(x, y, 3.4, "ffe08a", .8) if on else None)
        k.post(-3.4, -17, .7, 5, "4a4a55"); k.post(3.4, -17, .7, 5, "4a4a55"); k.oval(0, -19, 2.6, 2.6, "ffe9a0"); k.beam((-4.4, -22), (4.4, -22), 1.4, "3a4450")
    return ink


@place("crew-rosters")
def _(b):
    b.disc(0, 7, 13, -1, "1f5a78", water=True); b.gable(-6, -5, 17, 11, 7, 6, "3f5f80", "9aa6b2", WINDOWS); b.box(11, -3, 10, 2, 9, "7a5a3a", "8a6242", PLAIN)
    b.anim("bob", -7, 7.4, 0, sprite="rowboat", dist=2, time=2600); b.anim("bob", 6, 8, 0, sprite="rowboat", dist=2, time=3100); b.anim("guard", 1, 1.4, 0, sprite="sailor"); b.anim("guard", 16.6, 1, 0, sprite="sailor"); b.anim("glow", -6, 0, 4, color="#ffd27a", r=60)
    def ink(k):
        k.arch(-6, -1.6, 7, 5.6, "ffce78", rim="5a4a3a")
        for j, row in enumerate(("1010", "0101", "0011")): [(k.oval(7.6 + i * 2.2, -7.4 + j * 2.3, .75, .75, "ffd96a" if t == "1" else "4a3626")) for i, t in enumerate(row)]
    return ink


@place("two-odd-signals")
def _(b):
    b.dome(0, -5, 18, 7, "5f6670", -1, 1.0)
    for x, h in ((-8, 25), (8.6, 18)): b.tower(x, -5, 3.4, h, "eef0f2", kind=BANDS, up=4); b.tower(x, -5, 2.7, h + 4.4, "ffe487", RED, 5, PLAIN, up=4); b.disc(x, -5, 4.2, .9, "3a4450", up=h + 4)
    b.anim("light-beam", -8, -5, 31.4, r=220, time=8000); b.anim("light-beam", 8.6, -5, 24.4, r=190, time=-6400); b.anim("splash", -14, 6, 0); b.anim("splash", 13, 6, 0)
    def ink(k): k.arch(-8, -3, 2.6, 4); k.arch(8.6, -3, 2.6, 4)
    return ink


# ---------- Complexity Citadel: size is everything ----------
@place("growing-towers")
def _(b):
    p = "cfc6e2"
    for i, (h, q) in enumerate(((3, TEAL), (6, BLUE), (12, PURPLE), (25, RED))): b.tower(-14 + i * 9.2, -1, 3.4, h, p, q, 3 + i * 1.4)
    b.anim("grow", 13.6, -1, 31, color="#ff8a6a"); b.anim("glow", 13.6, 1, 20, color="#ff9a7a", r=70)
    def ink(k): [k.sign(-14 + i * 9.2, 3.4, t, 1.9, wide=.9) for i, t in enumerate(("1", "log n", "n", "2^n"))]; [k.arch(-14 + i * 9.2, 1.1, 2, 2 + i * .5) for i in range(4)]
    return ink


@place("nested-halls")
def _(b):
    for i, (w, h) in enumerate(((34, 6), (24, 11), (14, 16))): q = ("bdb2d6", "cfc6e2", "e2dcf0")[i]; b.box(0, -3 - i * .6, w, w * .56, h, q, q, BRICKS)
    b.cone(0, -4, 5, 7, PURPLE, 16, 1, True); b.anim("flag", 0, -4, 22.4, color="#b08cf0"); b.anim("guard", -7, 8.6, 0, sprite="knight"); b.anim("guard", 7, 8.6, 0, sprite="knight")
    def ink(k): k.arch(0, 2.9, 6, 4, "3a2c48", rim="8d80ac"); k.arch(0, .4 - 4.8, 4, 3.2, "3a2c48", rim="8d80ac"); k.arch(0, -1.8 - 8.8, 2.6, 2.8, "ffd98a", rim="8d80ac")
    return ink


@place("halving-stairs")
def _(b):
    w = 34.0; x = -17.0
    for i in range(6): d = w / 2; b.box(x + d / 2, -2, d, 11 - i, 18 * .62 ** i + .6, ("e2dcf0", "bdb2d6")[i % 2], "a99bc4", PLAIN); x += d; w = d
    b.tower(-12, -4, 2.8, 24, "cfc6e2", PURPLE, 7); b.anim("bounce", 0, 0, 0, path=[v for q, h in ((-9, 18.6), (4, 11.8), (10.6, 7.5), (14, 4.9), (17, 2)) for v in b.pic(q, 0, h + 1)], time=3600)
    def ink(k): [k.text(px, -2 + (11 - i) * .31 - (18 * .62 ** i) * .4, t, s, "5a4a7c") for i, (px, t, s) in enumerate(((-8.5, "n", 5), (4.2, "n/2", 3), (10.6, "n/4", 1.7)))]
    return ink


@place("cellar-space")
def _(b):
    b.box(0, -6, 18, 8, 9, "bdb2d6", "cfc6e2", BRICKS, 4); b.box(0, 4, 19, 11, 1.4, "8d80ac", "776894", PLAIN)
    r = np.random.default_rng(2)
    for i in range(9): crate(b, r.uniform(-17, -11.6) if i % 2 else r.uniform(11.6, 17), r.uniform(-3, 6), r.uniform(2.4, 3.4), (i // 3) * 2.2, ("9a86b8", "b39acb", "7f6aa0")[i % 3])
    b.anim("glow", 0, 4, 1, color="#ffcf7a", r=70); b.anim("dust", 0, 4, 3, r=60)
    def ink(k): k.poly([(-7.4, 6), (7.4, 6), (6, .2), (-6, .2)], "2a1f36"); [k.poly([(-6.6 + i * .5, 5.4 - i * 1.2), (6.6 - i * .5, 5.4 - i * 1.2), (6.4 - i * .5, 4.7 - i * 1.2), (-6.4 + i * .5, 4.7 - i * 1.2)], (.75 - i * .13) * np.array([.9, .75, .6])) for i in range(4)]; k.poly([(-7.4, 6), (-9.8, 1.6), (-8.2, -3.4), (-6, .2)], WOOD); k.poly([(7.4, 6), (9.8, 1.6), (8.2, -3.4), (6, .2)], PLANK); k.arch(0, -3.6, 3.6, 4.6); k.sign(0, -9.4, "O(1)", 2, wide=.85)
    return ink


@place("final-odyssey")
def _(b):
    p = "d9d2ea"; b.box(0, -4, 36, 13, 10, p, p, BRICKS); b.box(0, -7, 24, 10, 18, p, p, BRICKS)
    for x, y, r, h, q in ((-17, 0, 3.6, 17, 8), (17, 0, 3.6, 17, 8), (-9, -7, 3.6, 27, 10), (9, -7, 3.6, 27, 10), (0, -8, 5.4, 32, 14)): b.tower(x, y, r, h, p, PURPLE, q)
    b.anim("flag", 0, -8, 45, color="#ffd45e"); b.anim("flag", -17, 0, 24.6, color="#b08cf0"); b.anim("flag", 17, 0, 24.6, color="#b08cf0"); b.anim("portal", 0, .4, 4, r=30, color="#ffcf6a", time=7000); b.anim("stars", 0, -8, 40)
    def ink(k):
        k.arch(0, .2, 7, 7, "ffd46a", rim="8d80ac"); k.haze(0, -3, 7, "ffe08a", .5)
        for x, y in ((-9, -17), (9, -17), (0, -20), (0, -15), (-17, -8), (17, -8)): k.arch(x, y, 1.5, 2.6, "ffdc7a")
    return ink


# ---------- The lairs of the final bosses, at the end of each world's road ----------
@place("dark-guardian")
def _(b):
    b.cone(0, -5, 20, 26, "caa060", square=True, power=1.0); b.box(0, 5, 14, 8, 9, "e6c485", SANDY, BRICKS)
    for x in (-15, 15): b.box(x, 6, 4, 4, 15, SAND, SANDY, BRICKS); b.cone(x, 6, 2.6, 4, GOLD, 15, square=True)
    b.anim("fire", -9.6, 10, 2); b.anim("fire", 9.6, 10, 2); b.anim("beam", 0, -5, 25, color="#ffb84a"); b.anim("glow", 0, 9, 4, color="#ffb84a", r=70)
    def ink(k):
        k.arch(0, 9, 6, 7, "ffb84a", rim="8a6a3a"); k.oval(0, -4.6, 2.2, 1.3, GOLD); k.oval(0, -4.6, .8, 1.1, "2c2026")
    return ink


@place("cindermaw")
def _(b):
    b.cone(0, -4, 20, 24, "54363a", power=.8, rough=1.4); b.disc(0, -4, 5, .8, "ffb03a", up=19, glow=1); b.dome(-14, 5, 5, 5, "4a2e34", rough=1); b.dome(14, 5, 5, 5, "4a2e34", rough=1)
    for x in (-6, -2, 2, 6): b.cone(x, 9.4, 1.4, 6, "e8dcc0")
    b.anim("smoke", 0, -4, 24); b.anim("ember", 0, -3, 22); b.anim("ember", 0, 8, 3); b.anim("glow", 0, 7, 5, color="#ff7a2a", r=90)
    def ink(k): k.arch(0, 8.4, 15, 8, "ff8a2a", rim="33202a"); k.haze(0, 5, 9, "ffb03a", .6)
    return ink


@place("mirror-moth")
def _(b):
    b.tree(-13, -4, "darkoak", 2.1); b.tree(13, -4, "darkoak", 2.1); b.tree(0, -10, "darkoak", 2.3); b.dome(0, 1, 7, 17, "c8a8e8", 4, .5); b.disc(0, 4, 9, .8, "8fa0b8", water=True)
    b.anim("firefly", 0, 3, 10, r=100); b.anim("glow", 0, 1, 12, color="#c090ff", r=80); b.anim("ripple", 0, 6, 0, r=56)
    def ink(k):
        for y in (-13, -9.4, -5.8, -2.2): k.line([(-5.4, y + 1.6), (0, y), (5.4, y + 1.6)], "8a62b8", .6)
    return ink


@place("river-hydra")
def _(b):
    b.disc(0, 2, 17, -1, "4aa8b8", water=True)
    for x, y, h, r in ((-9, 0, 15, 2.8), (0, -3, 23, 3.4), (9, 0, 17, 2.8)):
        b.tower(x, y, r, h, "3aa890", kind=PLAIN, taper=.8); b.dome(x, y + 1.4, r * 1.3, 4.4, "45bfae", h - .6); b.cone(x, y - .4, 1.4, 4, RED, h + 3.2)
    for x, y in ((-15, 7), (15, 6), (-4, 10)): b.dome(x, y, 2.6, 1.8, "a9a295", rough=.4)
    b.anim("splash", -9, 3, 0); b.anim("splash", 9, 3, 0); b.anim("ripple", 0, 6, 0, r=90)
    def ink(k):
        for x, y in ((-9, -11.6), (0, -21), (9, -13.2)): k.rect(x - 1.5, y, 1.1, .9, GOLD); k.rect(x + 1.5, y, 1.1, .9, GOLD); k.rect(x, y + 2, 3.4, .6, "fffaf0")
    return ink


@place("general-ironheap")
def _(b):
    b.box(0, -3, 34, 14, 10, "8d8f98", IRON, BRICKS)
    for i, (r, q) in enumerate(((9, "a3afbd"), (7.6, GOLD), (6.2, "a3afbd"), (4.8, RED), (3.4, "a3afbd"))): b.disc(0, -4, r, 3.4, q, IRON, up=10 + i * 3.4)
    for x in (-17, 17): b.tower(x, 1, 4, 17, "8d8f98", RED, 7)
    b.anim("banner", 0, 4.2, 9); b.anim("flag", -17, 1, 24, color="#d9483a"); b.anim("flag", 17, 1, 24, color="#d9483a"); b.anim("guard", -10, 8.4, 0, sprite="knight")
    def ink(k):
        k.arch(0, 4.2, 6, 7, rim="4a4f5c")
        for x in (-11, 11): k.oval(x, -1.4, 2.2, 2.4, RED); k.oval(x, -1.4, 1, 1.1, GOLD)
    return ink


@place("clockwork-conductor")
def _(b):
    b.box(0, -3, 36, 12, 9, "c9b48a", CREAM, WINDOWS); b.gable(0, -3, 38, 13, 5, 5, BLUE, CREAM, up=6); b.box(0, 0, 9, 9, 25, "d8c49a", CREAM, PLAIN); b.cone(0, 0, 6.6, 9, BLUE, 25, square=True)
    b.anim("gear", -12, 3.4, 4.4, r=30, time=6200); b.anim("gear", 12, 3.4, 4.4, r=30, time=5200); b.anim("smoke", 15, -4, 14); b.anim("flag", 0, 0, 34, color="#ffd23f")
    def ink(k):
        k.oval(0, -12.4, 3.6, 3.6, GOLD); k.oval(0, -12.4, 2.9, 2.9, "fffaf0"); k.line([(0, -12.4), (0, -14.6)], "2c2026", .5); k.line([(0, -12.4), (1.6, -11.6)], "2c2026", .5); k.arch(0, 4.4, 4.6, 6)
    return ink


@place("crate-kraken")
def _(b):
    b.disc(0, 5, 18, -.8, "2f9cb4", water=True); b.dome(0, 1, 8.4, 19, "d85c62"); b.dome(0, 4, 10, 5, "b8465a")
    for x, y, h in ((-15, 3, 14), (15, 3, 16), (-11, 9, 9), (11, 9, 8)): b.tower(x, y, 1.9, h, "d85c62", kind=PLAIN, taper=1.1)
    crate(b, -15, 3, 4.6, 13.6); crate(b, 15, 3, 4.6, 15.6); crate(b, -18, 10, 3.6); crate(b, 18, 9, 3.6)
    b.anim("splash", -11, 10, 0); b.anim("splash", 11, 10, 0); b.anim("ripple", 0, 9, 0, r=96)
    def ink(k):
        for x in (-3.4, 3.4): k.oval(x, -4, 2.2, 2.2, "fffaf0"); k.oval(x, -3.7, 1.1, 1.4, "18142c")
        k.poly([(-1.6, 0), (1.6, 0), (0, 2.6)], GOLD)
    return ink


@place("endless-echo")
def _(b):
    b.cone(0, -5, 20, 28, "b4c4d8", power=.8, rough=1.6); b.dome(-15, 3, 5, 9, "c8d6e6", rough=1); b.dome(15, 3, 5, 10, "c8d6e6", rough=1)
    b.anim("ring", 0, 4, 6, color="#bff2ff", r=110); b.anim("portal", 0, 4, 6, r=30, color="#9fe8ff", time=6000); b.anim("mist", 0, 8, 1, r=120)
    def ink(k):
        for w, h, q in ((15, 13, "5a6f92"), (11, 9.6, "7f9cc0"), (7.4, 6.4, "3c5478"), (4, 3.6, "bff2ff")): k.arch(0, 6, w, h, q)
        for x in (-3.4, 3.4): k.poly([(x - 2, -10), (x + 2, -9 if x < 0 else -10), (x, -7)], "22304a")
    return ink


@place("rot-king")
def _(b):
    b.tower(0, -2, 8, 20, "5a4630", kind=PLAIN, taper=2)
    for x, y, r in ((-12, -5, 7), (12, -5, 7), (0, -7, 9), (-6, -3, 6), (7, -2, 6)): b.dome(x, y, r, 8, "7d9438", 17, .7)
    for x in (-11, -5, 5, 11): b.dome(x, 6, 3.2, 2.6, "5a4630", rough=.6)
    for i in range(5): b.cone(-5 + i * 2.5, 3.4, 1.1, 4.6 if i % 2 else 3.2, GOLD, 13)
    b.anim("leaf", 0, -3, 20, r=90); b.anim("glow", 0, 5, 5, color="#b8e04a", r=80); b.anim("firefly", 0, 5, 8, r=90)
    def ink(k):
        for x in (-3, 3): k.poly([(x - 1.8, -5), (x + 1.8, -5), (x, -3.2)], "d8f07a")
        k.arch(0, 4.6, 6.4, 5.4, "2c241e"); [k.poly([(x - .7, -.4), (x + .7, -.4), (x, 1)], "fffaf0") for x in (-2, 0, 2)]
    return ink


@place("word-eater")
def _(b):
    b.dome(0, -2, 15, 21, "3aa098", rough=.6); b.cone(-9, -4, 3, 13, "e8dcc0", 13); b.cone(9, -4, 3, 13, "e8dcc0", 13)
    for i in range(7): b.cone(-9 + i * 3, 9, 1.3, 4.4, "fffaf0")
    for x in (-17, 17): b.tree(x, 2, "violet", 1.1); b.box(x * .9, 9, 4.4, 4, 4, CREAM, "d6c6a0", PLAIN)
    b.anim("notes", 0, 4, 8); b.anim("firefly", 0, 4, 10, r=110); b.anim("glow", 0, 8, 4, color="#a8ffe8", r=80)
    def ink(k):
        for x in (-4.6, 4.6): k.oval(x, -9, 3, 3, "fffaf0"); k.oval(x, -8.6, 1.6, 1.9, "18142c")
        k.arch(0, 9, 20, 9, "18142c"); k.text(-15.4, 6.4, "A", 4, RED); k.text(15.4, 6.4, "C", 4, BLUE)
    return ink


@place("road-weaver")
def _(b):
    for i in range(6): a = i * math.pi / 3 + .5; b.tower(math.cos(a) * 16, math.sin(a) * 9, 1.8, 17, "8a5a86", PURPLE, 5)
    b.dome(0, -1, 7.4, 9, "b05a94", 6); b.dome(0, 5, 4.6, 6, "73366c", 6); b.tower(0, 0, 5, 7, "6a4468", kind=PLAIN); b.cone(0, 5, 2.6, 4, GOLD, 11.6)
    b.anim("glow", 0, 4, 9, color="#ffb0d8", r=90); b.anim("ring", 0, 0, 14, color="#ffc8e4", r=120)
    def ink(k):
        p = [(math.cos(i * math.pi / 3 + .5) * 16, math.sin(i * math.pi / 3 + .5) * 9 - 13) for i in range(6)]
        for q in (1, .7, .4): k.line([(x * q, (y + 9) * q - 9) for x, y in p + p[:1]], "ffe4f2", .5, 230)
        for x, y in p: k.line([(0, -9), (x, y)], "ffe4f2", .5, 230)
        for x in (-1.5, 1.5): k.oval(x, -3.6, 1, 1, "ff6e96")
    return ink


@place("forgetful-king")
def _(b):
    p = "f4e4ec"; b.box(0, -4, 34, 12, 11, p, p, WINDOWS); b.dome(0, -4, 8, 9, "f0a8c8", 11); b.tower(0, -4, 1.6, 6, GOLD, GOLD, 4, up=19)
    for x in (-15, 15): b.tower(x, 1, 3.8, 17, p, "c06c98", 9)
    for i in range(6): b.box(-12.5 + i * 5, 9, 4.2, 4, 1 + i * .5, "fff3d2" if i % 2 else "f0a8c8", "b890b0", PLAIN)
    b.anim("paper", -8, 7, 6); b.anim("petal", 0, -2, 20, r=110); b.anim("flag", 0, -4, 29, color="#ffd23f")
    def ink(k):
        k.arch(0, 2, 6, 7, "7c4070", rim="ffffff")
        for i in range(6): k.text(-12.5 + i * 5, 7.6 - i * .4, "123123"[i], 2.6, "7c4070")
    return ink


@place("hoard-dragon")
def _(b):
    b.cone(0, -5, 19, 25, "a07a44", power=.8, rough=1.4)
    for x, y, r, h in ((-10, 6, 7, 6), (10, 6, 7, 5.4), (0, 9, 8, 4), (-16, 9, 4, 3), (16, 9, 4, 3)): b.dome(x, y, r, h, GOLD, rough=.7)
    b.cone(-5, -4, 2, 8, "f0dca0", 18); b.cone(5, -4, 2, 8, "f0dca0", 18); b.box(-10, 8, 4, 3, 7, "8a4a22", WOOD, PLAIN)
    b.anim("glint", -9, 7, 5); b.anim("glint", 11, 7, 5); b.anim("coin", 0, 9, 5); b.anim("smoke", 3, 1, 14); b.anim("glow", 0, 5, 5, color="#ffd45e", r=90)
    def ink(k):
        k.arch(0, 5, 12, 11, "3a2418", rim="6a4a26"); k.haze(0, 2, 6, "ffd45e", .5)
        for x in (-2.4, 2.4): k.poly([(x - 1.4, -2), (x + 1.4, -2), (x, -.6)], "78ffc8")
    return ink


@place("lamp-eater")
def _(b):
    b.dome(0, 0, 17, 15, "3a3a5c", rough=1.2); b.dome(-13, 5, 5, 5, "44466a", rough=.8); b.dome(13, 5, 5, 5, "44466a", rough=.8)
    for i in range(7): b.cone(-9 + i * 3, 9.6, 1.2, 5, "e8dcc0")
    b.tower(-3, -4, 1.2, 29, "5a62a0", "ffdc7a", 4, kind=PLAIN); b.dome(-3, -4, 2.4, 3, "ffdc7a", 27, wall="5a62a0")
    b.anim("blink", -3, -3, 29, color="#ffd76a", r=80, time=2600); b.anim("splash", -14, 9, 0); b.anim("splash", 14, 9, 0); b.anim("ripple", 0, 10, 0, r=90)
    def ink(k):
        k.arch(0, 8.6, 21, 8, "0b0a1c")
        for x in (-5, 5): k.oval(x, -7, 2.2, 2.2, "fffaf0"); k.oval(x, -6.8, 1.1, 1.3, "18142c")
        for x, y in ((-5, 4), (2, 5), (6, 3.4)): k.oval(x, y, .9, .9, "ffd45e")
    return ink
