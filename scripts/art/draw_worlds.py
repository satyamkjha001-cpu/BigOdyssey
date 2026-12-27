"""Draws the sixteen adventure maps: public/art/adventure/<world>/ and src/content/adventure/<world>.json.

Run from the project folder: python3 scripts/art/draw_worlds.py [world ...]   (needs numpy and Pillow)

terrain.py turns a description into a landscape, places.py builds what stands at each level, props.py draws the moving things.
This file says what each world looks like.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from places import PLACES
from relief import smooth
from terrain import Spec, world


def isles(L):
    """Array Islands: one island for each level, and a few small ones."""
    f = np.full_like(L.X, -1.0)
    for x, y, _ in L.spec.levels.values(): f = np.maximum(f, L.oval(x, y + 1, 42, 27, .7))
    for x, y, r in ((20, 60, 14), (180, 180, 18), (300, 178, 24), (205, 44, 15), (14, 110, 11), (268, 130, 13), (110, 46, 12), (312, 40, 16)): f = np.maximum(f, L.oval(x, y, r, r * .62, .5))
    L.sea = True; L.land = f; L.hill = 5 * L.ridge(24, 5) ** 2; L.void = L.Y < 21


def desert(L):
    """Long dunes, a dry canyon with a river at the bottom, and table mountains at the back."""
    dune = 1 - abs(np.sin(L.X * .055 + L.Y * .12 + L.n(50, 5) * 5)); L.hill = 7 * dune + 26 * smooth(74, 34, L.Y) * smooth(.45, .7, L.ridge(40, 6))
    river = L.line([(330, 118), (268, 122), (196, 134), (118, 132), (60, 134), (-10, 128)], .25); L.level = -2.0 * smooth(22, 9, river); L.land = np.minimum(1, (river - 6) / 24)


def volcano(L):
    """A cone with a burning crater. Its lava runs through the factories to the edge of the map."""
    d = np.hypot(L.X - 62, (L.Y - 62) / .62) / 58; a = np.arctan2((L.Y - 62) / .62, L.X - 62); L.hill = 11 * L.ridge(30, 5) ** 2 + np.where(d < 1, 44 * np.clip(1 - d, 0, 1) ** 1.1 + np.sin(a * 9 + d * 5) * 1.6 * np.clip(d * 5, 0, 1), 0) + 15 * smooth(60, 30, L.Y)
    flow = np.minimum(L.line([(62, 62), (76, 100), (60, 124), (90, 134), (180, 132), (250, 138), (330, 126)], .2), L.line([(180, 132), (198, 152), (200, 210)], .2)); L.land = np.minimum(1, (flow - 3.6) / 20); L.land = np.where(d < .14, -.4, L.land); L.hot |= L.land <= 0
    L.pave.append((smooth(16, 5, flow), "2b2224", .8))


def woods(L):
    """Deep forest with a stream and clearings."""
    s = L.line([(180, 20), (176, 70), (206, 104), (170, 124), (172, 170), (150, 210)], .5); L.land = np.minimum(1, (s - 3.4) / 22); L.hill = 7 * L.ridge(36, 5) ** 2 + 9 * smooth(70, 30, L.Y)


def riverlands(L):
    """Broad water meadows, with a cliff at the back from which the river falls."""
    f = L.line([(230, 60), (190, 84), (120, 92), (70, 116), (74, 140), (150, 148), (214, 136), (290, 128), (330, 150)], .35); g = L.line([(150, 148), (120, 176), (60, 186), (-10, 184)], .4); h = L.line([(214, 136), (206, 170), (230, 210)], .4); d = np.minimum(np.minimum(f, g), h); L.land = np.minimum(1, (d - 7.5) / 26)
    L.hill = 4 * L.ridge(30, 5) ** 2 + 14 * smooth(66, 36, L.Y)


def fortress(L):
    """A mountain cut into terraces, each one higher than the last."""
    d = np.hypot((L.X - 170) / 190, (L.Y - 46) / 170) + (L.n(40, 6) - .5) * .12; L.level = 9 * smooth(.62, .56, d) + 7 * smooth(.40, .35, d); L.hill = 5 * L.ridge(30, 5) ** 2 + 18 * smooth(60, 30, L.Y) * smooth(110, 200, abs(L.X - 170))


def city(L):
    """Streets and squares, with a canal through the middle."""
    canal = L.line([(-10, 118), (60, 120), (120, 126), (190, 122), (250, 128), (330, 118)], .1); L.land = np.minimum(1, (canal - 5.4) / 18); L.hill = 1.5 * L.ridge(40, 5) + 8 * smooth(56, 30, L.Y)
    block = np.minimum(abs((L.X + L.Y * .3) % 34 - 17), abs((L.Y - L.X * .12) % 26 - 13) * 1.4); L.pave.append((smooth(2.6, 1.6, block), "c9bda6", .8))


def harbour(L):
    """A bay full of piers. The town climbs the hill behind it."""
    coast = 118 + 14 * np.sin(L.X * .035 + .6) + (L.n(40, 5) - .5) * 22; L.land = np.clip((coast - L.Y) / 34, -1, 1)
    for x, y, rx, ry in ((14, 176, 34, 18), (306, 190, 32, 16)): L.land = np.maximum(L.land, L.oval(x, y, rx, ry, .6))
    L.sea = True; L.hill = 3 * L.ridge(30, 5) + 20 * smooth(74, 36, L.Y)


def peaks(L):
    """Snowy mountains with a frozen lake."""
    lake = L.oval(168, 128, 34, 13, .8); L.land = np.minimum(1, .02 - lake * 1.0 + 0) ; L.land = np.where(lake > 0, -lake, np.minimum(1, -lake * 1.4)); L.hill = 30 * L.ridge(44, 5) ** 2.2 + 24 * smooth(80, 36, L.Y) * L.ridge(30, 6)


def treetops(L):
    """Rolling woodland with ponds joined by a brook."""
    b = L.line([(320, 128), (240, 122), (170, 118), (110, 126), (84, 110), (60, 116), (-10, 104)], .5); L.land = np.minimum(1, (b - 3.2) / 22); L.land = np.minimum(L.land, np.where(L.oval(176, 122, 24, 11, .8) > 0, -L.oval(176, 122, 24, 11, .8), 1)); L.hill = 6 * L.ridge(36, 5) ** 2 + 10 * smooth(60, 30, L.Y)


def grove(L):
    """A dusk forest around a still black lake."""
    a = L.oval(160, 112, 58, 19, .9); L.land = np.where(a > 0, -a, np.minimum(1, -a * 1.6)); L.hill = 8 * L.ridge(32, 5) ** 2 + 12 * smooth(66, 32, L.Y)


def skies(L):
    """Islands floating in the evening sky. Their rocky undersides are drawn by `thick`."""
    f = np.full_like(L.X, -1.0); L.thick = np.zeros_like(L.X); spots = [(x, y + 2, 38, 24) for x, y, _ in L.spec.levels.values()] + [(20, 58, 17, 9), (178, 178, 20, 10), (302, 188, 16, 8), (206, 40, 14, 7), (118, 108, 11, 6)]
    for i, (x, y, rx, ry) in enumerate(spots):
        o = L.oval(x, y, rx, ry, .5); f = np.maximum(f, o); side = np.clip(1 - ((L.X - x) / (rx * 1.02)) ** 2, 0, 1); L.thick = np.where(o > -.02, rx * (.10 + .62 * side ** .8 * (.55 + .9 * L.n(10, 30, 3))), L.thick)
    L.void = f < 0; L.land = np.maximum(f, .0) + .001; L.land = np.where(f >= 0, .2 + f, .5); L.hill = 5 * L.ridge(24, 5) ** 2; L.level = np.zeros_like(L.X)


def palace(L):
    """Formal gardens: square pools, straight hedges and tiled courts."""
    canal = np.minimum(np.where(abs(L.Y - 118) < 5.4, -1, 1), 1) * 1.0; d = np.minimum(abs(L.Y - 118) - 5.0, np.maximum(abs(L.X - 160) - 5.5, 0) + np.where((L.Y > 70) & (L.Y < 118), 0, 99)); L.land = np.clip(d / 14, -.35, 1)
    L.hill = 3 * L.ridge(40, 5) + 10 * smooth(58, 30, L.Y); grid = np.minimum(abs(L.X % 40 - 20), abs(L.Y % 24 - 12) * 1.6); L.pave.append((smooth(2.0, 1.2, grid) * (L.Y > 60), "efdfe6", .85))


def fairground(L):
    """Golden hills around a lake, with a river on its way out."""
    a = L.oval(196, 116, 40, 15, .8); r = L.line([(196, 116), (120, 124), (60, 112), (-10, 120)], .4); L.land = np.minimum(np.where(a > 0, -a, np.minimum(1, -a * 1.5)), (r - 4.4) / 22); L.land = np.minimum(L.land, 1); L.hill = 9 * L.ridge(40, 5) ** 1.5 + 9 * smooth(62, 30, L.Y)


def cape(L):
    """Black rocks and islands in a cold sea at night."""
    f = np.full_like(L.X, -1.0)
    for x, y, _ in L.spec.levels.values(): f = np.maximum(f, L.oval(x, y, 41, 25, 1.0))
    for x, y, r in ((168, 118, 16), (20, 104, 15), (306, 118, 17), (150, 40, 12), (306, 40, 20), (24, 44, 14)): f = np.maximum(f, L.oval(x, y, r, r * .6, 1.0))
    L.sea = True; L.land = f; L.hill = 13 * L.ridge(22, 5) ** 2; L.void = L.Y < 21


def crags(L):
    """Violet crags in rings around the Citadel."""
    d = np.hypot((L.X - 210) / 1.0, (L.Y - 60) / .66); ring = .5 + .5 * np.cos(d * .115); L.level = 5 * smooth(120, 70, d); L.hill = 24 * L.ridge(34, 5) ** 2 * (.4 + .8 * ring) + 14 * smooth(60, 30, L.Y)
    s = L.line([(-10, 126), (50, 122), (104, 112), (128, 122), (170, 130), (210, 210)], .5); L.land = np.minimum(1, (s - 3.4) / 20)


def at(names, *spots): return dict(zip(names.split(), spots))


NIGHT = (.56, .64, .92)
WORLDS = {
    "array-kingdom": Spec("7fa94a", "a9c463", "a08c68", at("lost-treasure tallest-tower mirror-lake moving-window toll-road stone-king", (46, 156, 0), (124, 150, 0), (62, 88, 0), (148, 84, 0), (224, 128, 0), (262, 66, 0)),
        isles, {"palm": 3, "oak": 2.4, "bush": 3, "house": .7}, road="plank", via={"mirror-lake": [(104, 118)], "stone-king": [(276, 102)]}, sky=("5fb4e6", "d9f0f4"), peaks=("8fc0cf", "6fa9b4"), seed=3),
    "search-desert": Spec("dcb06a", "efcf92", "b9804a", at("missing-number lost-package first-footprint last-footprint sorted-shelves scroll-of-halves first-and-last shifted-dunes water-ration dark-guardian", (36, 164, 0), (98, 168, 0), (160, 164, 0), (222, 168, 0), (284, 158, 0), (270, 96, 2), (204, 92, 2), (132, 98, 2), (64, 74, 6), (150, 54, 8)),
        desert, {"palm": 1.0, "cactus": .8, "boulder": .7, "sandhouse": .5}, road="sand", via={"scroll-of-halves": [(298, 130)]}, sky=("f0b46a", "fbe6bd"), peaks=("e0a870", "c98a58"), beach="d9b377", water=("8fd6c4", "3fa0a8", "24687c"), seed=5),
    "sorting-volcano": Spec("54454a", "77605a", "4c3b3e", at("stones-in-order rising-bubbles smallest-ember card-of-coals two-rivers pivot-stone ember-tally great-forge cindermaw", (40, 162, 0), (108, 166, 0), (164, 168, 0), (240, 166, 0), (286, 108, 2), (224, 100, 2), (152, 98, 2), (206, 52, 8), (276, 56, 10)),
        volcano, {"cinder": 2.4, "dead": 1.8}, road="belt", via={"two-rivers": [(290, 140)], "great-forge": [(150, 78)]}, sky=("3b2430", "d9653a"), peaks=("6b3a3c", "45292f"), beach="3a2c2c", grade=(1.06, .94, .92), night=.8, seed=7),
    "string-woods": Spec("4c7a3a", "6b9545", "77705a", at("mirror-words shuffled-letters hidden-phrase no-letter-twice longest-echo mirror-moth", (50, 156, 0), (118, 104, 1), (222, 154, 0), (264, 84, 3), (172, 56, 6), (78, 58, 6)),
        woods, {"darkoak": 7, "pine": 6, "bush": 2, "mushroom": .8}, road="moss", via={"hidden-phrase": [(136, 146)], "no-letter-twice": [(286, 122)]}, sky=("8fc6b8", "e6f1c9"), peaks=("8fb79a", "5f8f74"), grade=(.80, .90, .80), night=.7, seed=9),
    "linked-list-riverlands": Spec("7fb052", "a3c866", "8a8a72", at("stepping-stones new-bridge river-reversed whirlpool loop-mouth river-hydra", (46, 156, 0), (122, 120, 0), (182, 172, 0), (270, 164, 0), (246, 76, 7), (140, 62, 6)),
        riverlands, {"oak": 1.4, "reed": 3, "bush": 2, "flower": 2, "house": .3}, road="dirt", via={"loop-mouth": [(300, 126), (276, 100)]}, sky=("74c0ea", "e2f4ee"), peaks=("9cc6bf", "78aa98"), seed=11),
    "stack-fortress": Spec("949a5c", "b6b176", "9c8a70", at("plate-tower matching-gates war-room-sums next-watchtower widest-banner general-ironheap", (44, 164, 0), (146, 160, 2), (262, 152, 4), (76, 98, 12), (190, 74, 26), (280, 64, 22)),
        fortress, {"olive": 4, "boulder": 1.2, "pine": 1.4, "bush": 2}, road="stone", via={"next-watchtower": [(226, 126), (140, 122)]}, sky=("7fa6d6", "f4e3c4"), peaks=("b0aeb0", "8d8a8c"), seed=13),
    "queue-city": Spec("a8a878", "c4bc8c", "93866a", at("market-line ring-road urgent-first recent-bells window-watch clockwork-conductor", (44, 158, 0), (142, 162, 0), (252, 156, 0), (250, 80, 1), (120, 74, 2), (40, 76, 2)),
        city, {"block": 9, "house": 3, "olive": 1.4, "bush": 1}, road="rail", via={"recent-bells": [(302, 122)], "window-watch": [(190, 100)]}, sky=("8db4d4", "f6dcb8"), peaks=("bfa99c", "a08a84"), night=.35, seed=15),
    "hash-harbour": Spec("b9ae74", "d2c18a", "a08c68", at("one-step-crate harbour-ledger two-crates matching-cargo longest-fleet crate-kraken", (48, 92, 1), (130, 84, 3), (98, 158, 0), (188, 144, 0), (270, 104, 0), (226, 60, 3)),
        harbour, {"tealhouse": 3.4, "palm": 3, "bush": 2}, road="plank", via={"two-crates": [(150, 122), (120, 142)]}, sky=("6bb8de", "f3ead0"), peaks=("94b8c0", "74a0a4"), water=("7fd6c8", "2f9cb4", "155a80"), seed=17),
    "recursion-mountains": Spec("cfdbe4", "eef4f8", "68728a", at("last-echo echo-chain two-paths pack-the-bag climbing-orders ice-maze endless-echo", (44, 160, 0), (122, 162, 2), (212, 166, 2), (284, 128, 8), (206, 84, 16), (84, 84, 14), (142, 54, 20)),
        peaks, {"snowpine": 6, "boulder": .5}, road="snow", via={"climbing-orders": [(252, 100)]}, sky=("6f9fd2", "e4eef6"), peaks=("a9bdd6", "7f96b6"), snow=1, water=("cdeaf4", "9fd0e6", "6fa8cc"), beach="e6eef4", seed=19),
    "tree-kingdom": Spec("5c923e", "82b04e", "7d755c", at("family-tree branch-walk floor-by-floor ordered-grove balanced-boughs heaviest-path rot-king", (44, 158, 0), (124, 166, 0), (212, 158, 0), (276, 92, 2), (196, 78, 3), (96, 78, 4), (34, 84, 3)),
        treetops, {"giant": 2.2, "oak": 2, "bush": 3, "flower": 1.6, "mushroom": .3}, road="dirt", via={"ordered-grove": [(276, 134)]}, sky=("7cc4e4", "eaf6d4"), peaks=("8fbf9a", "629a70"), seed=21),
    "trie-grove": Spec("3f6f62", "578a72", "586a70", at("first-letters finish-the-word shared-trunk faded-letters opposite-twins word-eater", (54, 154, 0), (168, 162, 0), (266, 136, 0), (226, 72, 3), (92, 74, 3), (30, 100, 2)),
        grove, {"teal": 6, "violet": 3, "mushroom": 2.6, "pine": 1.4, "bush": .8}, road="moss", via={"faded-letters": [(282, 98)]}, sky=("2a2f5e", "b77fb0"), peaks=("5a5488", "3f416e"), water=("4a8fa0", "24546e", "152f4c"), beach="6a7f74", grade=(.62, .66, .92), night=.9, seed=23),
    "graph-empire": Spec("a98f5a", "cbb070", "8a6a54", at("road-signs ripple-map deep-tunnels cheapest-route building-permits road-weaver", (50, 146, 0), (140, 132, 3), (228, 150, 0), (264, 74, 5), (130, 66, 6), (56, 76, 6)),
        skies, {"autumn": 4, "gold": 1.6, "bush": 1.6, "house": .5, "flower": 1}, road="glow", sky=("6a6fc0", "f8c8a4"), peaks=("b59ac4", "8f82b8"), beach="b89a66", night=.4, seed=25),
    "dynamic-programming-kingdom": Spec("93ab68", "b3bf80", "a08c90", at("remembered-steps palace-tiles treasure-bag longest-rise split-the-vault forgetful-king", (50, 156, 0), (160, 160, 0), (268, 156, 0), (254, 80, 2), (96, 76, 3), (166, 62, 4)),
        palace, {"cherry": 5, "bush": 2.4, "flower": 1.6}, road="marble", via={"longest-rise": [(290, 118)]}, sky=("e4a8c4", "fbeee2"), peaks=("d9b0c4", "b890b0"), water=("a4dcd8", "5fb0c4", "3a7ca0"), beach="efdfe6", seed=27),
    "greedy-kingdom": Spec("bb9c48", "dcbd62", "a08050", at("fewest-coins leaping-stones festival-day river-boats ring-of-wells hoard-dragon", (48, 158, 0), (138, 166, 0), (240, 160, 0), (270, 88, 1), (120, 72, 4), (46, 84, 4)),
        fairground, {"gold": 5, "autumn": 4, "bush": 1.6, "flower": 1.4, "house": .4}, road="gold", via={"ring-of-wells": [(200, 72)]}, sky=("f0c070", "fdf0cc"), peaks=("dcb27c", "c0905c"), seed=29),
    "bit-lighthouse": Spec("566a58", "71836a", "5c646c", at("lit-lanterns the-odd-signal single-lamps crew-rosters two-odd-signals lamp-eater", (52, 154, 0), (150, 164, 0), (246, 152, 0), (222, 82, 0), (86, 74, 3), (30, 108, 0)),
        cape, {"darkpine": 5, "boulder": 2, "bush": 1}, road="plank", via={"two-odd-signals": [(156, 84)]}, sky=("0f1840", "4a5f96"), peaks=("2c3a68", "1f2b52"), water=("4f9ab4", "27607e", "102c50"), beach="8a8a80", grade=NIGHT, night=1, seed=31),
    "complexity-citadel": Spec("a196bc", "c8c0dc", "655c80", at("growing-towers nested-halls halving-stairs cellar-space final-odyssey", (48, 158, 0), (142, 162, 1), (246, 158, 2), (94, 88, 6), (210, 72, 16)),
        crags, {"snowpine": 3, "crystal": 3, "violet": 2, "boulder": .8}, road="stone", via={"cellar-space": [(196, 118), (140, 104)]}, sky=("5a4f98", "e4c4dc"), peaks=("9a8cc4", "7468a4"), snow=17, grade=(.92, .88, 1.0), night=.5, seed=33),
}


def draw(slug): world(slug, WORLDS[slug], PLACES)


if __name__ == "__main__":
    pick = [a for a in sys.argv[1:]] or list(WORLDS)
    with ProcessPoolExecutor(min(5, len(pick))) as pool: list(pool.map(draw, pick))
