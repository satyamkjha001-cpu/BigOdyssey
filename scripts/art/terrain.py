"""Turns a world's description into a landscape: ground, water, plants, the road between levels and the places on it.

A world is one Spec in draw_worlds.py. All positions are in map units: 320 wide, 200 deep, y grows towards the viewer.
Besides the picture, a world gets three things the game needs to bring it to life:
    mask      red: water, green: how much the wind moves it, blue: how much it glows
    places    every building cut out on its own, so it can light up, darken or grow
    data      where levels, roads and moving things are, in pixels of the picture
"""
import json, math
from dataclasses import dataclass, field
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from relief import BRICKS, FLAT, PLAIN, RISE, WINDOWS, Relief, blur, noise, resize, smooth
from flora import PAINTED, sprite
from sprites import ROOT

W, H, Z = 320, 236, 7                        # The land goes on below the picture, so tall things there are not cut off.
VIEW = 200
BIG = 1.22                                   # Places are drawn this much larger than their measurements in places.py.
SIZE = (1920, 1200); PX = SIZE[0] / W        # The finished picture, and its pixels per unit.
VOID = -99
OUT = ROOT / "public/art/adventure"


def c(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


@dataclass
class Spec:
    low: str; high: str; rock: str                    # Ground colours.
    levels: dict                                      # slug: (x, y, height of the ground)
    shape: object                                     # A function of Land that sets land, hill and more.
    plants: dict = field(default_factory=dict)        # {plant: how common}
    water: tuple = ("7fd0c4", "2f93ad", "14466f")     # Shallow, middle, deep.
    road: str = "dirt"
    via: dict = field(default_factory=dict)           # slug: extra points on the way to that level
    sky: tuple = ("8fc7e8", "dcecf2")                 # Top and bottom of the sky.
    peaks: tuple = ("9db8c4", "7f9fa8")               # Far and near ridges behind the world.
    grade: tuple = (1.0, 1.0, 1.0)                    # Tint of the whole picture: dusk, night and so on.
    snow: float = 99                                  # Snow lies above this height.
    beach: str = "ead9a8"
    night: float = 0                                  # How brightly windows and lamps shine, 0 to 1.
    extra: object = None                              # Draws scenery that belongs to no level.
    horizon: float = 24
    seed: int = 1


# ---------- the canvas ----------
class Canvas(Relief):
    """A Relief that remembers which level a shape belongs to, and what the wind can move."""
    def __init__(s, *a):
        super().__init__(*a); s.tag = np.zeros((s.H, s.W), np.uint8); s.mine = 0; s.flora = []; s.shade = np.zeros((s.H, s.W), np.float32); s.floor = None

    def earth(s, x, y): return float(s.floor[min(s.H - 1, max(0, int(y * s.z))), min(s.W - 1, max(0, int(x * s.z)))])

    def dome(s, x, y, r, h, color, base=0.0, rough=0.0, seed=0, wall=None):
        p = s.patch(x, y, r + 1, r * FLAT + 1)
        if p is None: return
        at, u, v = p; n = noise(*u.shape, max(4, r * s.z * .5), seed, 4) - .5; q = (u * u + v * v) / (r * r) + n * min(rough, 1) * .7
        s.raise_(at, np.where(q < 1, base + h * np.sqrt(np.clip(1 - q, 0, 1)) + n * rough * r * .35, VOID), np.asarray(color, np.float32) * (1 + n * min(rough, 1) * .5)[..., None], wall)

    def cone(s, x, y, r, h, color, base=0.0, power=1.0, square=False, rough=0.0, seed=0, wall=None):
        p = s.patch(x, y, r + 1, r * FLAT + 1)
        if p is None: return
        at, u, v = p; q = (np.maximum(abs(u), abs(v)) if square else np.hypot(u, v)) / r; n = noise(*u.shape, max(4, r * s.z * .3), seed, 4) - .5; s.raise_(at, np.where(q < 1, base + h * np.clip(1 - q, 0, 1) ** power + n * rough * 1.6, VOID), np.asarray(color, np.float32) * (1 + n * rough * .5)[..., None], wall)

    def raise_(s, at, high, color, wall=None, kind=PLAIN, turn=None, glow=0.0):
        up = high > s.high[at]; super().raise_(at, high, color, wall, kind, turn, glow)
        s.tag[at] = np.where(up, s.mine, s.tag[at])


class Land:
    """What a shape function works with. land > 0 is dry. hill is extra height away from levels and roads."""
    def __init__(s, spec):
        s.seed = spec.seed; s.spec = spec; s.Y, s.X = np.mgrid[0:H * Z, 0:W * Z].astype(np.float32) / Z
        s.wx = s.X + (s.n(60, 1) - .5) * 34; s.wy = s.Y + (s.n(60, 2) - .5) * 26
        s.land = np.ones_like(s.X); s.hill = np.zeros_like(s.X); s.hot = np.zeros_like(s.X, bool); s.void = s.Y < spec.horizon + (s.n(26, 3) - .5) * 8; s.pave = []
        s.sea = False; s.level = np.zeros_like(s.X)        # Height of the ground itself, on top of the slope between levels.
        s.thick = None
    def n(s, cell, k, octaves=4): return noise(H * Z, W * Z, cell * Z, s.seed * 100 + k, octaves)
    def oval(s, x, y, rx, ry, rag=1.0):
        """1 in the middle, 0 at the edge, below 0 outside."""
        k = rag; return 1 - np.hypot((s.X * (1 - k) + s.wx * k - x) / rx, (s.Y * (1 - k) + s.wy * k - y) / ry)
    def line(s, pts, bend=0.0):
        """Distance to a curved line."""
        X, Y = (s.X, s.Y) if not bend else (s.X * (1 - bend) + s.wx * bend, s.Y * (1 - bend) + s.wy * bend); return distance(X, Y, spline(pts, 5))
    def ridge(s, cell, k): return 1 - abs(2 * s.n(cell, k, 6) - 1)


def distance(X, Y, pts):
    """Distance from every point to the nearest of pts, worked out small and enlarged."""
    q = 4; x, y = X[::q, ::q], Y[::q, ::q]; d = np.full(x.shape, 1e9, np.float32)
    for a, b in pts: np.minimum(d, (x - a) ** 2 + ((y - b) / FLAT) ** 2, out=d)
    return resize(np.sqrt(d), *X.shape)


def spline(pts, step=1.0):
    """A smooth curve through all points, as evenly spaced samples."""
    p = [np.array(q[:2], float) for q in pts]; p = [2 * p[0] - p[1], *p, 2 * p[-1] - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        a, b, q, d = p[i - 1:i + 3]; n = max(2, int(np.hypot(*(q - b)) / step))
        for t in np.arange(n) / n: out.append(.5 * (2 * b + (q - a) * t + (2 * a - 5 * b + 4 * q - d) * t * t + (3 * b - a - 3 * q + d) * t ** 3))
    return [*map(tuple, out), tuple(p[-2])]


# ---------- plants ----------
def plant(m, kind, x, y, seed, q=None):
    """Adds one plant or small building. Painted ones only leave a shadow now and are drawn when the picture is taken."""
    r = np.random.default_rng(seed); g = m.earth(x, y); q = q or r.uniform(.8, 1.3)
    if kind in PAINTED:
        size = round(q * 8) / 8; m.flora.append((y, x, g, kind, seed % 7, size, m.mine))
        if kind != "flower":
            wide = {"bush": 2.0, "reed": 1.3, "cactus": 1.2, "dead": 1.2, "crystal": 1.5, "mushroom": 1.6}.get(kind, 3.4) * size; tall = {"bush": .5, "reed": .5, "crystal": .8, "mushroom": .8}.get(kind, 1.7); p = m.patch(x + wide * tall * .7, y - wide * tall * .28, wide * tall * 1.7, wide * 1.3)
            if p: at, u, v = p; d = (u * .92 - v * .38) / (wide * tall * 1.25), (u * .38 + v * .92) / wide; dark = smooth(1.05, .45, np.hypot(*d)); m.shade[at] = np.maximum(m.shade[at], dark)
    elif kind == "boulder": m.dome(x, y, 1.9 * q, 1.9 * q, c("8d857b") * r.uniform(.7, 1.05), g - .3, .5, seed)
    elif kind == "cinder": m.dome(x, y, 1.8 * q, 1.9 * q, c("4a3d3c") * r.uniform(.7, 1.15), g - .3, .5, seed)
    elif kind == "house": roof = c(("b4472f", "a5623c", "3f6ea6", "b98a3e")[seed % 4]) * r.uniform(.9, 1.1); m.gable(x, y, 5, 5.4, 3.4, 2.8, roof, c("ecdfc3") * r.uniform(.88, 1.04), g)
    elif kind == "block": tall = r.uniform(4, 9); col = c(("d9b48a", "c98f6a", "e0cba4", "b9785a")[seed % 4]); m.box(x, y, 5.2, 5, tall, c(("9c4a35", "6d7f8c", "a5623c")[seed % 3]), col, g, WINDOWS, 1.6)
    elif kind == "sandhouse": tall = r.uniform(2.6, 4.6); m.box(x, y, 5, 5, tall, c("e8cf9a"), c("d9b67a") * r.uniform(.9, 1.08), g); m.dome(x, y, 1.7, 1.8, c("f0dfb4"), g + tall)
    elif kind == "tealhouse": m.gable(x, y, 4.8, 5, 3.2, 2.6, c("2f8f88") * r.uniform(.85, 1.15), c("ecdfc3"), g)


# ---------- drawing on the finished picture ----------
class Ink:
    """Details too fine to sculpt. x and y are in units from the foot of a place; up is negative."""
    def __init__(k, im, x, y, z, big=1.0): x, y, z = x / big, y / big, z * big; k.im, k.x, k.y, k.z, k.d = im, x, y, z, ImageDraw.Draw(im, "RGBA")
    def at(k, x, y): return ((k.x + x) * k.z, (k.y + y) * k.z)
    def _c(k, col, a=255): return (*[int(v * 255) for v in np.clip(c(col) if isinstance(col, str) else col, 0, 1)], a)
    def poly(k, pts, col, a=255): k.d.polygon([k.at(*p) for p in pts], fill=k._c(col, a))
    def rect(k, x, y, w, h, col, a=255): k.poly([(x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2, y), (x - w / 2, y)], col, a)
    def oval(k, x, y, rx, ry, col, a=255): (l, t), (r, b) = k.at(x - rx, y - ry), k.at(x + rx, y + ry); k.d.ellipse([l, t, r, b], fill=k._c(col, a))
    def ring(k, x, y, rx, ry, col, w, a=255): (l, t), (r, b) = k.at(x - rx, y - ry), k.at(x + rx, y + ry); k.d.ellipse([l, t, r, b], outline=k._c(col, a), width=max(1, int(w * k.z)))
    def line(k, pts, col, w, a=255): k.d.line([k.at(*p) for p in pts], fill=k._c(col, a), width=max(1, int(w * k.z)), joint="curve")
    def arch(k, x, y, w, h, col="2c2026", rim=None):
        """A round-topped opening. Its bottom centre is x, y."""
        if rim: k.arch(x, y, w + 1.4, h + .7, rim)
        r = w / 2; top = min(r, h); k.poly([(x - r, y), *[(x - math.cos(t) * r, y - (h - top) - math.sin(t) * top) for t in np.linspace(0, math.pi, 14)], (x + r, y)], col)
    def post(k, x, y, w, h, col, side=.62):
        """An upright beam or pillar, light on the left. Use it for anything one can see through or under."""
        col = c(col) if isinstance(col, str) else col
        for i in range(6): k.rect(x - w / 2 + w * (i + .5) / 6, y, w / 6 + .06, h, col * (1.08 + (side - 1.08) * i / 5))
    def beam(k, a, b, w, col):
        """A straight bar between two points, with a light upper edge."""
        col = c(col) if isinstance(col, str) else col; k.line([a, b], col * .72, w); k.line([(a[0], a[1] - w * .2), (b[0], b[1] - w * .2)], col * 1.08, w * .45)
    def wheel(k, x, y, r, col="3a2c28", hub="a97f52"): k.oval(x, y, r, r, col); k.oval(x, y, r * .66, r * .66, hub); k.line([(x - r * .7, y), (x + r * .7, y)], col, r * .2); k.line([(x, y - r * .7), (x, y + r * .7)], col, r * .2); k.oval(x, y, r * .22, r * .22, col)
    def text(k, x, y, s, size, col="3a2c28", edge=None):
        k.d.text(k.at(x, y), s, font=ImageFont.load_default(int(size * k.z)), fill=k._c(col), anchor="mm", stroke_width=max(1, int(k.z * .12)), stroke_fill=k._c(edge or col))
    def sign(k, x, y, s, size=5.0, col="ecdfc3", ink="3a2c28", wide=1.0):
        q = size * .56; p = q * wide * max(1, len(s) * .62); k.poly([(x - p - .4, y - q - .4), (x + p + .4, y - q - .4), (x + p + .4, y + q + .4), (x - p - .4, y + q + .4)], ink); k.poly([(x - p, y - q), (x + p, y - q), (x + p, y + q), (x - p, y + q)], col); k.text(x, y, s, size, ink)
    def haze(k, x, y, r, col, a):
        n = int(r * k.z); v, u = np.mgrid[-n:n + 1, -n:n + 1] / n; f = np.clip(1 - np.hypot(u, v), 0, 1) ** 1.6 * a; art = Image.fromarray(np.dstack([np.broadcast_to(c(col) * 255, (*f.shape, 3)), f * 255]).astype(np.uint8), "RGBA"); X, Y = k.at(x, y); k.im.paste(art, (int(X - n), int(Y - n)), art)


# ---------- building a place ----------
class Site:
    """Where one level stands. Shapes are placed relative to its middle; `up` lifts them off the ground.
    The land is a height map, so nothing can hang in the air: below a raised slab or roof one sees the wall it rests on, or its own colour with `own`."""
    def __init__(s, m, x, y, g, props, spec, big=BIG): s.m, s.x, s.y, s.g, s.props, s.spec, s.k = m, x, y, g, props, spec, big
    def _under(s, dx, dy, up, own, wall):
        z = s.m.z; i, j = min(s.m.H - 1, max(0, int((s.y + dy * s.k) * z))), min(s.m.W - 1, max(0, int((s.x + dx * s.k) * z)))
        if up > 0 and not own and s.m.built[i, j] and s.m.high[i, j] > s.g + 1: return s.m.wall[i, j].copy(), int(s.m.kind[i, j])
        return (None if wall is None else _c(wall)), PLAIN
    def box(s, dx, dy, w, d, h, top, wall=None, kind=WINDOWS, roof=0.0, up=0.0, turn=None, own=False):
        k = s.k; wall = _c(wall if wall is not None else top)
        if up > 0 and h <= 2 and roof <= 4.5: wall, kind = s._under(dx, dy, up, own, wall)
        s.m.box(s.x + dx * k, s.y + dy * k, w * k, d * k, h * k, _c(top), wall, s.g + up * k, kind, roof * k, turn)
    def gable(s, dx, dy, w, d, h, roof, top, wall, kind=WINDOWS, up=0.0): k = s.k; s.m.gable(s.x + dx * k, s.y + dy * k, w * k, d * k, h * k, roof * k, _c(top), _c(wall), s.g + up * k, kind)
    def tower(s, dx, dy, r, h, wall, cap=None, rh=0.0, kind=BRICKS, taper=0.0, up=0.0): k = s.k; s.m.tower(s.x + dx * k, s.y + dy * k, r * k, h * k, _c(wall), None if cap is None else _c(cap), rh * k, s.g + up * k, kind, taper * k)
    def dome(s, dx, dy, r, h, col, up=0.0, rough=0.0, wall=None, own=False): k = s.k; w, _ = s._under(dx, dy, up, own, wall); s.m.dome(s.x + dx * k, s.y + dy * k, r * k, h * k, _c(col), s.g + up * k, rough, int(abs(dx * 7 + dy * 3)) + 1, w)
    def cone(s, dx, dy, r, h, col, up=0.0, power=1.0, square=False, rough=0.0, own=False): k = s.k; w, _ = s._under(dx, dy, up, own, None); s.m.cone(s.x + dx * k, s.y + dy * k, r * k, h * k, _c(col), s.g + up * k, power, square, rough, int(abs(dx * 5 + dy)) + 1, w)
    def road(s, a, b, width, h, col): k = s.k; s.m.road((s.x + a[0] * k, s.y + a[1] * k), (s.x + b[0] * k, s.y + b[1] * k), width * k, h * k, _c(col), s.g)
    def disc(s, dx, dy, r, h, top, wall=None, up=0.0, inner=0.0, glow=0.0, water=False, own=False):
        """A flat round slab, or a ring when `inner` is given."""
        k = s.k; p = s.m.patch(s.x + dx * k, s.y + dy * k, r * k + 1, r * k * FLAT + 1)
        if p is None: return
        at, u, v = p; q = np.hypot(u, v) / k; on = (q <= r) & (q >= inner); high = s.g + (up + h) * k
        if water: rip = noise(*on.shape, 20, 5, 3); s.m.high[at] = np.where(on, high, s.m.high[at]); s.m.color[at] = np.where(on[..., None], _c(top) * (.86 + .28 * rip + .12 * (q / r) ** 3)[..., None], s.m.color[at]); s.m.water[at] |= on; s.m.built[at] &= ~on; s.m.tag[at] = np.where(on, 0, s.m.tag[at]); return
        w, kind = s._under(dx, dy, up, own, wall); s.m.raise_(at, np.where(on, high, VOID), _c(top), w, kind, np.clip(.95 - .5 * u / (r * k), .4, 1.3), glow)
    def sculpt(s, dx, dy, r, height, top, wall):
        """Any shape: height(u, v) gives how high it is at each point, or a negative number where it isn't."""
        k = s.k; at, u, v = s.m.patch(s.x + dx * k, s.y + dy * k, r * k, r * k * FLAT); u, v = u / k, v / k; h = height(u, v); top = top(u, v) if callable(top) else _c(top); s.m.raise_(at, np.where(h > 0, s.g + h * k, VOID), top, top * .85 if wall is None else _c(wall))
    def tree(s, dx, dy, kind, q=1.0, seed=1): plant(s.m, kind, s.x + dx * s.k, s.y + dy * s.k, seed + int(abs(dx) * 3), q * (1 + (s.k - 1) * .5))
    def pic(s, dx, dy, up=0.0): return [round((s.x + dx * s.k) * PX, 1), round((s.y + dy * s.k - (s.g + up * s.k) * RISE) * PX, 1)]
    def anim(s, kind, dx, dy, up=0.0, **more):
        x, y = s.pic(dx, dy, up); more = {q: round(v * s.k, 1) if q in ("r", "dist", "across", "w", "h") else v for q, v in more.items()}; s.props.append({"kind": kind, "x": x, "y": y, **more})
    def trip(s, sprite, pts, time, up=0.0, **more): s.props.append({"kind": "trip", "sprite": sprite, "path": [v for p in pts for v in s.pic(*p, up)], "time": time, **more})


def _c(x): return c(x) if isinstance(x, str) else np.asarray(x, np.float32)


# ---------- roads ----------
def pave(m, samples, ground, wet, style):
    """Lays the road, one thin slice at a time. Over water or empty air it becomes a bridge."""
    WOOD = c("a97f52"); s_ = 0.0
    for i in range(len(samples) - 1):
        (x, y), (x2, y2) = samples[i], samples[i + 1]; tx, ty = x2 - x, (y2 - y) / FLAT; L = math.hypot(tx, ty) or 1; tx, ty = tx / L, ty / L; s_ += L; over = wet[i]; g = ground[i]
        width = 3.0 if not over else 2.7; p = m.patch(x, y, 5, 5 * FLAT)
        if p is None: continue
        at, u, v = p; along, side = u * tx + v * ty, -u * ty + v * tx; near = abs(along) < .75
        if over:
            glow = .8 if style == "glow" else 0; col = {"glow": c("7fe0ff"), "rail": c("8a6a4a"), "stone": c("b9b3a7"), "belt": c("6d6a70"), "snow": c("9b7650"), "gold": c("d9a94a")}.get(style, WOOD) * (1.0 if style == "glow" else (.86 if int(s_ / 1.1) % 2 else 1.05))
            m.raise_(at, np.where(near & (abs(side) < width), g + .9, VOID), col, col * .55, glow=glow)
            if style != "glow": m.raise_(at, np.where(near & (abs(abs(side) - width) < .32), g + (2.6 if int(s_ / 4) % 2 else 1.9), VOID), col * .72, col * .5)
        else:
            on = near & (abs(side) < width + (.7 * math.sin(s_ * .9)) * (style in ("dirt", "sand"))) & ~m.water[at]; hx = (np.sin((u + x) * 91.7 + (v + y) * 47.3) * 4375.5) % 1
            tile = (int(s_ / 1.7) + (side // 1.7).astype(int)); shade = .90 + .2 * ((np.sin(tile * 12.99) * 43758.5) % 1)
            base = {"dirt": c("c29a63"), "sand": c("c9975a"), "stone": c("b7ae9f"), "plank": WOOD, "rail": c("8f8478"), "glow": c("7fe0ff"), "belt": c("55525a"), "snow": c("a9bccb"), "gold": c("e2b95a"), "moss": c("8f9a72"), "marble": c("e9dfe2"), "ash": c("8a7470")}[style]
            col = np.broadcast_to(base, (*u.shape, 3)) * (.94 + .12 * hx)[..., None]
            if style in ("stone", "marble", "gold", "moss"): col = base * shade[..., None] * np.where(((side % 1.7) < .18) | ((s_ % 1.7) < .2), .78, 1)[..., None]
            if style in ("plank",): col = base * (.84 if int(s_ / 1.1) % 2 else 1.05) * np.ones((*u.shape, 1))
            if style == "belt": col = np.where((abs(abs(side) - width + .5) < .5)[..., None], c("d9a23a") if int(s_ / 2.4) % 2 else c("2f2c33"), base * (.9 if int(s_ / 1.2) % 2 else 1.1))
            if style == "rail":
                if int(s_ / 1.5) % 2: col = np.where((abs(side) < 2.4)[..., None], c("6b4a30"), col)
                col = np.where((abs(abs(side) - 1.5) < .3)[..., None], c("c9d0d6"), col)
            rim = smooth(width - .9, width + .2, abs(side))[..., None] * (style not in ("belt", "plank", "glow")); m.color[at] = np.where(on[..., None], col * (1 - rim * .35) + m.color[at] * rim * .35, m.color[at])
            m.glow[at] = np.where(on, .8 if style == "glow" else 0, m.glow[at]); m.high[at] = np.where(on & (style in ("plank", "belt")), np.maximum(m.high[at], g + .5), m.high[at])


# ---------- the world ----------
def world(slug, spec, places):
    m = Canvas(W, H, Z); L = Land(spec); spec.shape(L); r = np.random.default_rng(spec.seed); X, Y = L.X, L.Y; g0 = 3.4
    names = list(spec.levels); spots = [spec.levels[n] for n in names]; route = [spots[0]]; legs = [0]
    for n, p in zip(names[1:], spots[1:]): route += [*spec.via.get(n, []), p]; legs.append(len(route) - 1)
    samples = spline([(p[0], p[1] + 11) for p in route], 1.0); stops = [min(range(len(samples)), key=lambda i, p=p: (samples[i][0] - p[0]) ** 2 + (samples[i][1] - p[1] - 11) ** 2) for p in spots]
    # The ground slopes gently between the heights of the levels.
    q = 8; sx, sy = X[::q, ::q], Y[::q, ::q]; num, den = np.zeros_like(sx), np.zeros_like(sx)
    for x, y, h in spots: w_ = 1 / ((sx - x) ** 2 + ((sy - y) / FLAT) ** 2 + 60) ** 2; num += w_ * h; den += w_
    slope = resize(num / den, *X.shape) + L.level
    road = distance(X, Y, samples[::3]); pads = np.min([np.hypot((X - x) / 29, (Y - y) / 18) for x, y, _ in spots], 0)
    ahead = lambda k: np.vstack([np.full((k * Z, W * Z), 99, np.float32), road[:-k * Z]])
    hides = np.minimum.reduce([road, ahead(4), ahead(8), ahead(12)]) < 5.5
    calm = np.minimum(smooth(1.0, 1.7, pads), smooth(4, 15, road)); open_ = (pads < 1.0) | hides
    for x, y, _ in spots: open_ |= (abs(X - x) < 26) & (Y > y - 3) & (Y < y + 24)       # Keep the view of each place free.
    # A giant tree would hide everything up to 45 units behind it.
    tall = np.minimum.reduce([ahead(k) for k in (4, 10, 16, 22, 28, 34)] + [road]) < 13
    for x, y, _ in spots: tall |= (abs(X - x) < 40) & (Y > y - 12) & (Y < y + 52)
    n1, n2, fine, ripple = L.n(34, 11, 6), L.n(9, 12, 5), L.n(3, 13, 3), L.n(5, 14, 3); land = np.where(pads < 1.0, np.maximum(L.land, .3 * (1 - smooth(.86, 1.0, pads))), L.land)
    shore, inland = smooth(0, .09, land), smooth(.02, .3, land)
    tide = 0 if L.sea else slope; m.high[:] = np.where(land > 0, tide + shore * (g0 + slope - tide) + inland * calm * (L.hill + n1 * 2.4) + (fine - .5) * .25 * inland, np.where(L.hot, slope + L.hill * .93 + 1.6, tide))
    # Ground colours: low and high ground, rock on steep slopes, snow, sand at the shore.
    base = c(spec.low) + (c(spec.high) - c(spec.low)) * smooth(.36, .64, n1 * .6 + fine * .4)[..., None]; base = base * (.88 + .24 * n2)[..., None]
    steep = np.hypot(np.gradient(m.high, axis=0) * Z * FLAT, np.gradient(m.high, axis=1) * Z); bare = smooth(.65, 1.25, steep + (fine - .5) * .5)[..., None]; strata = (.93 + .07 * np.sin(m.high * 1.1 + n2 * 6))[..., None]; base = base * (1 - bare) + c(spec.rock) * strata * (.86 + .3 * fine[..., None]) * bare
    snow = smooth(spec.snow - 3, spec.snow + 3, m.high + (n2 - .5) * 7)[..., None] * (1 - .8 * smooth(1.2, 2.0, steep))[..., None]; base = base * (1 - snow) + c("e4ecf4") * snow
    sand = (1 - smooth(.03, .11, land + (fine - .5) * .05))[..., None]; base = base * (1 - sand) + c(spec.beach) * (.93 + .12 * fine[..., None]) * sand
    for mask, col, k in L.pave: base = base * (1 - (mask * k)[..., None]) + _c(col) * (.92 + .14 * fine[..., None]) * (mask * k)[..., None]
    wet = land <= 0; deep = smooth(0, .6, -land + (n1 - .5) * .10)[..., None]; pale = smooth(0, .18, -land)[..., None]; a, b, d = map(c, spec.water); water = ((a * (1 - pale) + b * pale) * (1 - deep) + d * deep) * (.93 + .16 * ripple)[..., None]
    foam = (smooth(.030, .0, -land) * (ripple > .42) + (np.abs(land + .058 + (n2 - .5) * .03) < .0045) * .5) * wet; water = water + (1 - water) * np.clip(foam, 0, .8)[..., None]
    lava = c("ff7a1c") * (.75 + .6 * ripple[..., None]) + c("ffd34a") * smooth(.55, .8, ripple)[..., None] * .6
    m.color[:] = np.where(wet[..., None], np.where(L.hot[..., None], lava, water), base); m.water[:] = wet & ~L.hot; m.glow[:] = np.where(wet & L.hot, .95, 0); m.high[L.void] = VOID; m.water[L.void] = False; m.glow[L.void] = 0
    # The road.
    pix = lambda x, y: (min(H * Z - 1, max(0, int(y * Z))), min(W * Z - 1, max(0, int(x * Z)))); over = [bool(wet[pix(x, y)] or L.void[pix(x, y)]) for x, y in samples]
    level = np.array([slope[pix(x, y)] + g0 for x, y in samples]); level = np.convolve(np.pad(level, 6, "edge"), np.ones(13) / 13, "valid")
    pave(m, samples, level, over, spec.road); m.floor = m.high.copy(); heights = [float(level[i] + .9) if over[i] else m.earth(*p) for i, p in enumerate(samples)]
    # Plants, thicker in groves and never in the way.
    near_water = blur((wet | L.void).astype(np.float32), Z * 2); step = 4.2; total = sum(spec.plants.values())
    for gy in np.arange(spec.horizon + 5, H + 4, step * FLAT):
        for gx in np.arange(1, W, step):
            x, y = gx + r.uniform(-1.8, 1.8), min(H - .5, gy + r.uniform(-1.1, 1.1)); p = pix(x, y)
            if not total or open_[p] or near_water[p] > .10 or steep[p] > 1.6: continue
            grove = smooth(.38, .56, n1[p] + r.uniform(-.06, .06)); kind = r.choice(list(spec.plants), p=np.array(list(spec.plants.values())) / total)
            if kind == "giant" and tall[p]: kind = "oak"
            if r.random() > min(1, total / 9) * (.08 + .62 * grove): continue
            if kind in ("house", "block", "sandhouse", "tealhouse") and steep[p] > .5: continue
            plant(m, *(("oak", x, y, int(r.integers(1, 1 << 30)), r.uniform(2.1, 3.0)) if kind == "giant" else (kind, x, y, int(r.integers(1, 1 << 30)))))
    # Small things along the edges of clearings.
    for _ in range(260):
        x, y = r.uniform(4, W - 4), r.uniform(spec.horizon + 8, H - 3); p = pix(x, y)
        if near_water[p] < .05 and road[p] > 4.6 and pads[p] > .8 and spec.plants: plant(m, "flower" if r.random() < .6 and {"oak", "cherry", "olive", "gold"} & spec.plants.keys() else ("boulder" if "cinder" not in spec.plants else "cinder"), x, y, int(r.integers(1, 1 << 30)), .5 if r.random() < .8 else .8)
    props, inks = [], []
    free = Site(m, 0, 0, g0, props, spec, 1.0)
    if spec.extra: inks.append((spec.extra(free, m), 0, 0, 0))
    for i, (n, (x, y, h)) in enumerate(zip(names, spots)): m.mine = i + 1; site = Site(m, x, y, m.earth(x, y + 9), props, spec); before = len(props); inks.append((places[n](site), x, y - site.g * RISE, i + 1)); [p.setdefault("level", n) for p in props[before:]]
    m.mine = 0; picture(slug, spec, m, L, inks, names, spots, samples, heights, stops, props)


def picture(slug, spec, m, L, inks, names, spots, samples, heights, stops, props):
    """Takes the photograph, then cuts out everything the game needs."""
    plain = m.render().convert("RGB"); seen, cols, below, pane = m.view; a = np.asarray(plain, np.float32) / 255
    see = lambda t: t[seen, cols]; flat = below <= 1.2; wet = see(m.water) & flat; gone = see(m.high) < -50
    if L.thick is not None: gone |= below > see(L.thick) * Z * RISE
    im = plain; layer = np.asarray(im, np.int16).copy(); tags = np.where(gone, 0, see(m.tag)).astype(np.uint8); near = np.zeros(wet.shape, np.int32); sway = np.zeros(wet.shape, np.float32); shine = np.clip(np.where(pane, 1, 0) * spec.night + see(m.glow) * flat, 0, 1).astype(np.float32)
    for ink, x, y, i in inks:
        if not ink: continue
        ink(Ink(im, x, y, Z, BIG if i else 1.0)); now = np.asarray(im, np.int16)
        if i: new = np.abs(now - layer).sum(2) > 24; tags[new] = i; near[new] = int(spots[i - 1][1] * Z)       # Painted parts stand where the place stands.
        layer = now.copy()
    # Plants, back to front, each hidden by whatever stands nearer.
    a = np.asarray(im, np.float32) / 255; a = a * (1 - see(m.shade) * flat * .42)[..., None]; front = np.maximum(np.where(gone, -1, seen), near).astype(np.int32); solid = ~gone
    for y, x, g, kind, seed, q, tag in sorted(m.flora, key=lambda t: t[:2]):
        rgb, al, sw, glow, ox, oy = sprite(kind, seed, q); X, T = int(x * Z - ox), int((y - g * RISE) * Z - oy); t, l = max(0, T), max(0, X); b_, e = min(H * Z, T + al.shape[0]), min(W * Z, X + al.shape[1])
        if b_ <= t or e <= l: continue
        cut = slice(t - T, b_ - T), slice(l - X, e - X); at = slice(t, b_), slice(l, e); k = al[cut] * (front[at] <= y * Z + 2); a[at] = a[at] * (1 - k[..., None]) + rgb[cut] * k[..., None]; on = k > .5
        front[at] = np.where(on, int(y * Z), front[at]); sway[at] = np.where(on, sw[cut], sway[at]); wet[at] &= ~on; tags[at] = np.where(on, tag, tags[at]); solid[at] |= on; shine[at] = np.where(on, np.where(sw[cut] < .01, glow, 0), shine[at])
    gone = ~solid
    # Still water mirrors what stands behind it.
    rows = np.arange(H * Z)[:, None]; bank = np.maximum.accumulate(np.where(~wet, rows, 0), 0); back = np.clip(2 * bank - rows, 0, H * Z - 1); depth = (rows - bank) / Z; mirror = a[back, np.arange(W * Z)[None]]; k = np.where(wet, .42 * np.exp(-depth / 9), 0)[..., None]; a = a * (1 - k) + mirror * np.array([.75, .9, 1.0]) * k
    # Dusk and night: everything darkens except lamps, windows and lava.
    g = np.array(spec.grade, np.float32); lit = blur(shine, 3)[..., None]
    a = a * (g + (1 - g) * np.clip(lit * 1.6, 0, 1)); a = np.where((pane * spec.night > 0)[..., None], a * (1 - spec.night) + c("ffd27a") * spec.night, a); a = a + blur(shine, 16)[..., None] * c("ffb45a") * .35 * (spec.night + L.hot.any())
    a, gone, wet, sway, shine, tags, pane, lamp = (t[:VIEW * Z] for t in (a, gone, wet, sway, shine, tags, pane, see(m.glow) > .3)); alpha = (~gone).astype(np.float32); art = Image.fromarray((np.clip(np.dstack([a, alpha]), 0, 1) * 255).astype(np.uint8), "RGBA").resize(SIZE, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 50, 2))
    out = OUT / slug; out.mkdir(parents=True, exist_ok=True); art.save(out / "land.webp", quality=84, method=5, alpha_quality=90)
    Image.fromarray((np.dstack([wet & ~gone, sway * ~gone, shine]) * 255).astype(np.uint8)).resize((960, 600), Image.LANCZOS).save(out / "mask.webp", quality=80)
    # Each place on its own, and a second picture of only its lights.
    shots, data = {}, []; lamp = np.where(pane | lamp, 1, 0).astype(np.float32); s = PX / Z
    for i, (n, (x, y, h)) in enumerate(zip(names, spots)):
        own = tags == i + 1; ys, xs = np.nonzero(own); pad = 14; t, b, l, e = max(0, ys.min() - pad), min(VIEW * Z, ys.max() + pad), max(0, xs.min() - pad), min(W * Z, xs.max() + pad); size = (max(1, round((e - l) * s)), max(1, round((b - t) * s))); cut = np.asarray(Image.fromarray((own[t:b, l:e] * 255).astype(np.uint8)).resize(size, Image.LANCZOS)); x0, y0 = round(l * s), round(t * s)
        body = np.asarray(art.crop((x0, y0, x0 + size[0], y0 + size[1]))).copy(); body[..., 3] = cut; shots[n] = Image.fromarray(body)
        light = blur(lamp[t:b, l:e] * own[t:b, l:e], 2) + blur(lamp[t:b, l:e] * own[t:b, l:e], 9) * 1.1; light = np.clip(light, 0, 1); shots[n + "-lit"] = Image.fromarray((np.dstack([np.ones((*light.shape, 1)) * c("ffc861"), light]) * 255).astype(np.uint8), "RGBA").resize(size, Image.LANCZOS)
        k = stops[i]; foot = [round(samples[k][0] * PX, 1), round((samples[k][1] - heights[k] * RISE) * PX, 1)]; data.append({"slug": n, "x": round((x0 + size[0] / 2), 1), "y": round(y0 + size[1] / 2, 1), "w": size[0], "h": size[1], "foot": foot, "stop": k})
    sheet(shots, out / "places")
    way = [[round(x * PX, 1), round((y - h * RISE) * PX, 1)] for (x, y), h in zip(samples, heights)]; back = sky(spec); back.save(out / "sky.webp", quality=84)
    (ROOT / "src/content/adventure").mkdir(exist_ok=True); (ROOT / f"src/content/adventure/{slug}.json").write_text(json.dumps({"w": SIZE[0], "h": SIZE[1], "levels": data, "path": [v for p in way for v in p], "props": props}, separators=(",", ":")) + "\n")


def sheet(shots, path):
    """Packs pictures into one file, tallest first, with a list of where each one is."""
    room, x, y, row, spots = 2048, 0, 0, 0, {}
    for n, im in sorted(shots.items(), key=lambda q: -q[1].height):
        if x + im.width + 2 > room: x, y, row = 0, y + row + 2, 0
        spots[n] = (x, y); x += im.width + 2; row = max(row, im.height)
    big = Image.new("RGBA", (room, y + row)); [big.paste(shots[n], p) for n, p in spots.items()]; big.save(f"{path}.webp", quality=88, method=5, alpha_quality=95)
    open(f"{path}.json", "w").write(json.dumps({"frames": {n: {"frame": {"x": p[0], "y": p[1], "w": shots[n].width, "h": shots[n].height}} for n, p in spots.items()}, "meta": {"size": {"w": big.width, "h": big.height}}}, separators=(",", ":")))


def sky(spec):
    """What lies behind the world: sky, clouds and two far ridges. It moves slower than the land."""
    w, h = 1600, 1000; v = np.clip(np.arange(h) / 400, 0, 1)[:, None, None]; a = c(spec.sky[0]) * (1 - v) + c(spec.sky[1]) * v; a = np.broadcast_to(a, (h, w, 3)).copy(); n = noise(h, w, 150, spec.seed + 9, 6, .55); n2 = noise(h * 3, w, 260, spec.seed + 4, 5)[::3]; cl = smooth(.52, .78, n * .5 + n2 * .5)[..., None] * .55; a = a * (1 - cl) + (c(spec.sky[1]) * .5 + .5) * cl; ys = np.arange(h)[:, None]
    for i, col in enumerate(spec.peaks): edge = noise(1, w, (300, 170)[i], spec.seed + i + 20, 6, .55)[0]; top = 250 + 52 * i - (edge - .35) * (210, 150)[i]; on = smooth(-1.2, 1.2, ys - top)[..., None]; light = .5 + (noise(h, w, 60, spec.seed + i + 40, 5)[..., None] - .5) * .9; a = a * (1 - on) + (c(col) * (.82 + .3 * light) + (c(spec.sky[1]) - c(col)) * np.clip((ys - top) / 420, 0, 1)[..., None] * .8) * on
    # Below the horizon there is only mist. One sees it under floating islands.
    mist = smooth(.38, .72, noise(h, w, 210, spec.seed + 61, 6, .55))[..., None] * np.clip((ys - 330) / 200, 0, 1)[..., None]; a = a * (1 - mist * .75) + (c(spec.sky[1]) * .6 + .4) * mist * .75
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
