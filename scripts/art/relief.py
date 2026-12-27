"""A small 3D engine for the map: a height for every point of the land, lit by one sun and seen from the south.

Everything on the map is a shape raised out of the ground (a hill, a tree, a house), so light and shadows always agree.
Distances are in map units. `z` is how many drawn pixels one unit covers.
"""
import numpy as np
from PIL import Image

FLAT = 0.62                       # Depth looks shorter than width from this angle, so circles are drawn as ovals.
RISE = 0.80                       # How far one unit of height moves a point up the picture.
SUN = np.array([-0.62, 0.30, 0.66]); SUN = SUN / np.linalg.norm(SUN)   # From the left, a little towards the viewer.
PLAIN, WINDOWS, BRICKS, BANDS = 0, 1, 2, 3   # Patterns for upright walls.


def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def resize(a, h, w): return np.asarray(Image.fromarray(a.astype(np.float32)).resize((w, h), Image.BICUBIC))


def noise(h, w, cell, seed, octaves=4, gain=0.5):
    """Smooth random values from about 0 to 1. `cell` is the size of the largest blobs in pixels."""
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp, total = 1.0, 0.0
    for k in range(octaves):
        c = max(2, cell / 2 ** k); gh, gw = int(h / c) + 3, int(w / c) + 3
        big = resize(r.random((gh, gw)), int(gh * c), int(gw * c)); out += big[int(c):int(c) + h, int(c):int(c) + w] * amp; total += amp; amp *= gain
    return out / total


def blur(a, r):
    """Box blur, twice: soft enough for shading, and quick."""
    for axis in (0, 1, 0, 1):
        n = a.shape[axis]; pad = [(0, 0), (0, 0)]; pad[axis] = (r + 1, r); c = np.cumsum(np.pad(a, pad, "edge"), axis, dtype=np.float64)
        a = ((np.take(c, range(2 * r + 1, n + 2 * r + 1), axis) - np.take(c, range(0, n), axis)) / (2 * r + 1)).astype(np.float32)
    return a


class Relief:
    def __init__(s, w, h, z):
        s.w, s.h, s.z = w, h, z; s.W, s.H = w * z, h * z; shape = (s.H, s.W)
        s.high = np.zeros(shape, np.float32)                 # Height of the surface.
        s.color = np.zeros((*shape, 3), np.float32)          # Colour seen from above.
        s.wall = np.zeros((*shape, 3), np.float32)           # Colour of an upright side, where there is one.
        s.built = np.zeros(shape, bool); s.kind = np.zeros(shape, np.uint8); s.turn = np.ones(shape, np.float32)
        s.water = np.zeros(shape, bool); s.glow = np.zeros(shape, np.float32)

    def patch(s, x, y, rx, ry):
        """The part of the map around a point, with distances from it in units."""
        x0, x1 = max(0, int((x - rx) * s.z)), min(s.W, int((x + rx) * s.z) + 2); y0, y1 = max(0, int((y - ry) * s.z)), min(s.H, int((y + ry) * s.z) + 2)
        if x1 <= x0 or y1 <= y0: return None
        v, u = np.mgrid[y0:y1, x0:x1].astype(np.float32); return (slice(y0, y1), slice(x0, x1)), (u + 0.5) / s.z - x, ((v + 0.5) / s.z - y) / FLAT

    def raise_(s, at, high, color, wall=None, kind=PLAIN, turn=None, glow=0.0):
        """Puts a shape on the map wherever it is taller than what is already there."""
        up = high > s.high[at]; s.high[at] = np.where(up, high, s.high[at]); color = np.broadcast_to(np.asarray(color, np.float32), (*up.shape, 3)); s.color[at] = np.where(up[..., None], color, s.color[at])
        s.built[at] = np.where(up, wall is not None, s.built[at]); s.water[at] &= ~up; s.glow[at] = np.where(up, glow, s.glow[at])
        if wall is not None: s.wall[at] = np.where(up[..., None], np.asarray(wall, np.float32), s.wall[at]); s.kind[at] = np.where(up, kind, s.kind[at]); s.turn[at] = np.where(up, 1.0 if turn is None else turn, s.turn[at])

    def ground(s, x, y): return float(s.high[min(s.H - 1, max(0, int(y * s.z))), min(s.W - 1, max(0, int(x * s.z)))])

    def box(s, x, y, w, d, h, top, wall, base=0.0, kind=WINDOWS, roof=0.0, turn=None):
        """A building centred on x, y. With `roof` it gets a sloping one, ridge running left to right."""
        p = s.patch(x, y, w / 2 + 1, d / 2 * FLAT + 1)
        if p is None: return
        at, u, v = p; inside = (abs(u) <= w / 2) & (abs(v) <= d / 2); lift = h + roof * (1 - abs(v) / (d / 2)); s.raise_(at, np.where(inside, base + lift, -99), top, wall, kind, turn)

    def gable(s, x, y, w, d, h, roof, top, wall, base=0.0, kind=WINDOWS):
        """A house whose pointed end faces the viewer."""
        p = s.patch(x, y, w / 2 + 1, d / 2 * FLAT + 1)
        if p is None: return
        at, u, v = p; inside = (abs(u) <= w / 2) & (abs(v) <= d / 2); s.raise_(at, np.where(inside, base + h + roof * (1 - abs(u) / (w / 2)), -99), top, wall, kind)

    def tower(s, x, y, r, h, wall, cap=None, rh=0.0, base=0.0, kind=BRICKS, taper=0.0):
        """A round tower. `cap` colours a pointed roof that overhangs a little."""
        p = s.patch(x, y, r * 1.5 + 1, r * 1.5 * FLAT + 1)
        if p is None: return
        at, u, v = p; q = np.hypot(u, v); turn = np.clip(0.95 - 0.55 * u / r, 0.35, 1.4)
        if taper: s.raise_(at, np.where(q <= r + taper, base + h * np.clip(1 - (q - r) / taper, 0, 1), -99), wall, wall, kind, turn)
        else: s.raise_(at, np.where(q <= r, base + h, -99), np.asarray(wall) * 0.9, wall, kind, turn)
        if cap is not None: s.raise_(at, np.where(q <= r * 1.22, base + h + rh * (1 - q / (r * 1.22)), -99), cap, np.asarray(wall), kind, turn)

    def dome(s, x, y, r, h, color, base=0.0, rough=0.0, seed=0, wall=None):
        p = s.patch(x, y, r + 1, r * FLAT + 1)
        if p is None: return
        at, u, v = p; q = (u * u + v * v) / (r * r); n = np.random.default_rng(seed).random(q.shape).astype(np.float32) - 0.5
        color = np.asarray(color, np.float32) * (1 + n[..., None] * rough * 0.5); s.raise_(at, np.where(q < 1, base + h * np.sqrt(np.clip(1 - q, 0, 1)) + n * rough, -99), color, wall)

    def cone(s, x, y, r, h, color, base=0.0, power=1.0, square=False, rough=0.0, seed=0):
        p = s.patch(x, y, r + 1, r * FLAT + 1)
        if p is None: return
        at, u, v = p; q = (np.maximum(abs(u), abs(v)) if square else np.hypot(u, v)) / r; n = np.random.default_rng(seed).random(q.shape).astype(np.float32) - 0.5; s.raise_(at, np.where(q < 1, base + h * np.clip(1 - q, 0, 1) ** power + n * rough, -99), color)

    def road(s, a, b, width, h, color, base):
        """A raised road or bridge between two points."""
        steps = int(np.hypot(b[0] - a[0], b[1] - a[1]) * 1.5) + 2
        for t in np.linspace(0, 1, steps):
            x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; p = s.patch(x, y, width, width * FLAT)
            if p: at, u, v = p; s.raise_(at, np.where(np.hypot(u, v) < width / 2, base + h, -99), color, np.asarray(color) * 0.75)

    # ---------- light and camera ----------
    def shadows(s):
        """How deep each point lies in the shadow of something nearer the sun, from 0 to 1."""
        z = s.z; over = np.full(s.high.shape, -99, np.float32); climb = SUN[2] / np.hypot(SUN[0], SUN[1]); reach = float(s.high.max()) / climb * z; t = 1.0
        while t < reach:
            dx, dy = int(round(SUN[0] / 0.69 * t)), int(round(SUN[1] / 0.69 * t * FLAT)); y0, y1 = max(0, -dy), min(s.H, s.H - dy); x0, x1 = max(0, -dx), min(s.W, s.W - dx)
            here = over[y0:y1, x0:x1]; np.maximum(here, s.high[y0 + dy:y1 + dy, x0 + dx:x1 + dx] - t / z * climb, out=here); t *= 1.045; t += 0.6
        return smooth(0.05, 0.9, over - s.high)

    def render(s):
        z = s.z; dark = blur(s.shadows(), 1); gx = np.gradient(s.high, axis=1) * z; gy = np.gradient(s.high, axis=0) * z * FLAT; size = np.sqrt(gx * gx + gy * gy + 1)
        facing = np.clip((-gx * SUN[0] - gy * SUN[1] + SUN[2]) / size, 0, 1); hollow = np.clip((blur(s.high, int(2.2 * z)) - s.high) / 5, 0, 1)
        sky, sun = np.array([0.46, 0.53, 0.68], np.float32), np.array([1.02, 0.92, 0.74], np.float32)
        light = sky * (1 - 0.55 * hollow)[..., None] + sun * (facing * (1 - 0.88 * dark))[..., None]
        light = light + s.glow[..., None] * (1.35 - light); top = s.color * light
        # Which piece of land each point of the picture shows: the front-most one tall enough to reach it.
        rows, cols = np.mgrid[0:s.H, 0:s.W]; reach = np.clip(np.round(rows - s.high * RISE * z), 0, s.H - 1).astype(np.int64); seen = np.zeros((s.H, s.W), np.int32)
        np.maximum.at(seen, (reach, cols), rows.astype(np.int32)); seen = np.maximum.accumulate(seen, 0); below = rows - reach[seen, cols]
        out = top[seen, cols]; side = below > 1.2; built = s.built[seen, cols] & side
        out[side & ~built] *= np.clip(1 - below[side & ~built] / (z * 9), 0.62, 1)[:, None]
        # Upright walls get their own colour, light and pattern.
        kind, down = s.kind[seen, cols], below / (z * RISE); paint = s.wall[seen, cols]; ux = cols / z
        pane = (kind == WINDOWS) & (ux % 2.4 > 1.4) & (down % 3.4 > 1.3) & (down % 3.4 < 2.7); seam = (kind == BRICKS) & (((down % 1.7) < 0.3) | ((ux + (down // 1.7) * 1.1) % 2.2 < 0.22)); band = (kind == BANDS) & (down % 9 > 4.5)
        paint = np.where(pane[..., None], np.array([0.20, 0.24, 0.34]), paint); paint = np.where(seam[..., None], paint * 0.84, paint); paint = np.where(band[..., None], np.array([0.80, 0.20, 0.16]), paint)
        shade = 0.5 * sky + sun * (0.62 * s.turn[seen, cols] * (1 - 0.6 * dark[seen, cols]))[..., None]; eave = np.clip(0.72 + down * 0.35, 0.72, 1)[..., None]; out[built] = (paint * shade * eave)[built]
        s.view = (seen, cols, below, pane & built)   # Kept for draw_worlds.py: what each point of the picture shows.
        # A film-like curve keeps bright snow and sand from washing out.
        out = np.clip(out, 0, 2); out = out * (1 + out / 3.2) / (1 + out * 0.42); return Image.fromarray((np.clip(out, 0, 1) ** 0.94 * 255).astype(np.uint8))
