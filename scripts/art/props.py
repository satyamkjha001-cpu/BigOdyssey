"""Draws everything that moves on the world maps into one atlas: public/art/adventure/props.webp and props.json.
White sprites are coloured by the game. Everything is drawn at twice its size on the map, so it stays sharp when zoomed in."""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parents[2] / "public/art/adventure"
Q = 4                                        # Drawn this much larger, then scaled down.
SPRITES = {}
INK, WOOD, WOOD2, GOLD, RED, BLUE, TEAL, CREAM, STEEL, SKIN = "#2b2030", "#8a5a34", "#b07c4a", "#e8b43a", "#c4452f", "#3d6fa8", "#2f8f88", "#f4e8cc", "#8f98a4", "#e0a878"


def hexed(c, k=1.0): c = c.lstrip("#"); return tuple(min(255, int(int(c[i:i + 2], 16) * k)) for i in (0, 2, 4)) + (255,)


class Pen:
    """Draws in the sprite's own coordinates, with an outline-free lit look: light comes from the upper left."""
    def __init__(s, w, h): s.w, s.h = w, h; s.im = Image.new("RGBA", (w * Q, h * Q)); s.d = ImageDraw.Draw(s.im)
    def poly(s, pts, c, k=1.0): s.d.polygon([(x * Q, y * Q) for x, y in pts], hexed(c, k)); return s
    def oval(s, x, y, rx, ry, c, k=1.0): s.d.ellipse([(x - rx) * Q, (y - ry) * Q, (x + rx) * Q, (y + ry) * Q], hexed(c, k)); return s
    def ball(s, x, y, rx, ry, c): s.oval(x, y, rx, ry, c, .72); s.oval(x - rx * .1, y - ry * .1, rx * .86, ry * .86, c); s.oval(x - rx * .3, y - ry * .35, rx * .4, ry * .36, c, 1.22); return s
    def rect(s, x, y, w, h, c, k=1.0, r=0): s.d.rounded_rectangle([x * Q, y * Q, (x + w) * Q, (y + h) * Q], r * Q, hexed(c, k)); return s
    def block(s, x, y, w, h, c, r=0): s.rect(x, y, w, h, c, .74, r); s.rect(x, y, w * .72, h * .9, c, 1, r); return s
    def line(s, pts, c, w, k=1.0): s.d.line([(x * Q, y * Q) for x, y in pts], hexed(c, k), int(w * Q), "curve"); [s.d.ellipse([x * Q - w * Q / 2, y * Q - w * Q / 2, x * Q + w * Q / 2, y * Q + w * Q / 2], hexed(c, k)) for x, y in (pts[0], pts[-1])]; return s
    def ring(s, x, y, rx, ry, c, w, k=1.0): s.d.ellipse([(x - rx) * Q, (y - ry) * Q, (x + rx) * Q, (y + ry) * Q], None, hexed(c, k), int(w * Q)); return s
    def arc(s, x, y, r, a, b, c, w): s.d.arc([(x - r) * Q, (y - r) * Q, (x + r) * Q, (y + r) * Q], a, b, hexed(c), int(w * Q)); return s
    def text(s, x, y, t, size, c): f = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", int(size * Q)); s.d.text((x * Q, y * Q), t, hexed(c), f, "mm"); return s
    def blur(s, r): s.im = s.im.filter(ImageFilter.GaussianBlur(r * Q)); s.d = ImageDraw.Draw(s.im); return s
    def save(s, name): SPRITES[name] = s.im.resize((s.w, s.h), Image.LANCZOS)


def person(name, coat, hat, hair="#4a3020", tall=1.0, extra=None):
    """Three frames: standing, and two steps."""
    for f, (a, b) in enumerate(((0, 0), (6, -4), (-4, 6))):
        p = Pen(44, 72); top = 8 + (1 - tall) * 48; body = 64 - top; hip = 48
        p.line([(19, hip), (19 + a, 66)], INK, 6, 1.5); p.line([(25, hip), (25 + b, 66)], INK, 6, 1.9)
        p.poly([(12, hip + 6), (16, top + 18), (28, top + 18), (32, hip + 6)], coat, .74); p.poly([(12, hip + 6), (16, top + 18), (24, top + 18), (24, hip + 6)], coat)
        p.line([(15, top + 22), (10 - b * .5, hip - 2)], coat, 5, .9); p.line([(29, top + 22), (34 + a * .5, hip - 2)], coat, 5, .68)
        p.ball(22, top + 11, 9, 9.5, SKIN); p.d.pieslice([12 * Q, (top - 1) * Q, 32 * Q, (top + 19) * Q], 180, 360, hexed(hair)); p.oval(19.5, top + 13, 1.3, 1.8, INK); p.oval(26, top + 13, 1.3, 1.8, INK)
        if hat: hat(p, top)
        if extra: extra(p, top)
        p.save(f"{name}-{f}")


def cap(c): return lambda p, t: (p.poly([(12, t + 6), (14, t - 3), (30, t - 3), (32, t + 6)], c), p.rect(10, t + 4, 24, 3.4, c, .7, 1.5))
def brim(c): return lambda p, t: (p.oval(22, t + 5, 16, 4, c, .8), p.poly([(14, t + 4), (16, t - 6), (28, t - 6), (30, t + 4)], c))
def helm(p, t): p.d.pieslice([11 * Q, (t - 3) * Q, 33 * Q, (t + 21) * Q], 180, 360, hexed(STEEL)); p.rect(20.5, t + 6, 3, 9, STEEL, .8); p.line([(22, t - 3), (30, t - 8)], RED, 4)
def spear(p, t): p.line([(37, t - 4), (37, 66)], WOOD, 2.4); p.poly([(33.6, t), (37, t - 8), (40.4, t)], STEEL)


def people():
    person("lady", "#b0486e", None, "#7a4a28", .96, lambda p, t: p.oval(22, t + 1, 7, 5, "#7a4a28")); person("child", GOLD, None, "#a8642c", .72); person("elder", "#6b5a8a", None, "#e8e4dc", .94, lambda p, t: (p.oval(22, t + 19, 6, 6, "#e8e4dc"), p.line([(37, t + 22), (37, 66)], WOOD, 2.6)))
    person("worker", "#d8702e", cap(GOLD)); person("porter", BLUE, cap(RED)); person("sailor", "#e9eef2", cap("#2c4a78"), extra=lambda p, t: p.rect(16, t + 26, 12, 2, BLUE)); person("climber", TEAL, cap("#c4452f"), extra=lambda p, t: p.block(6, t + 20, 9, 16, "#9c5a34", 3)); person("knight", STEEL, helm, extra=spear)


def boat(p, y, w, c, x=0): p.poly([(x + 4, y), (x + w - 4, y), (x + w - 16, y + 18), (x + 16, y + 18)], c, .75); p.poly([(x + 4, y), (x + w - 4, y), (x + w - 9, y + 8), (x + 9, y + 8)], c); p.line([(x + 5, y), (x + w - 5, y)], WOOD2, 3, 1.2)


def movers():
    p = Pen(140, 132); boat(p, 100, 140, WOOD); p.line([(70, 100), (70, 8)], WOOD, 4); p.poly([(74, 14), (124, 78), (74, 88)], CREAM); p.poly([(74, 60), (112, 64), (124, 78), (74, 88)], CREAM, .86); p.poly([(66, 26), (66, 88), (24, 88)], CREAM, .92); p.poly([(70, 4), (92, 10), (70, 16)], RED); p.save("ship")
    p = Pen(96, 62); boat(p, 36, 96, WOOD2); p.line([(30, 24), (12, 52)], WOOD, 3); p.line([(66, 24), (84, 52)], WOOD, 3); p.ball(48, 18, 7, 7, SKIN); p.poly([(38, 40), (42, 24), (54, 24), (58, 40)], RED); p.poly([(38, 14), (48, 6), (58, 14)], GOLD); p.save("rowboat")
    p = Pen(140, 112); p.poly([(8, 72), (120, 46), (128, 70), (100, 104), (30, 104)], WOOD, .62); p.poly([(8, 72), (120, 46), (124, 58), (16, 86)], WOOD, .8); p.line([(62, 60), (86, 6)], WOOD, 5, .7); p.poly([(84, 12), (112, 40), (74, 46)], CREAM, .62); [p.oval(38 + i * 20, 84 - i * 4, 4.6, 4.6, INK) for i in range(4)]; p.save("wreck")
    p = Pen(40, 62); p.ball(20, 44, 17, 12, RED); p.poly([(12, 38), (17, 14), (23, 14), (28, 38)], CREAM); p.rect(13, 26, 14, 6, RED); p.oval(20, 11, 5.4, 5.4, "#ffe28a"); p.save("buoy")
    p = Pen(104, 88)
    for x in (30, 40, 70, 80): p.line([(x, 48), (x - 2, 82)], "#b98448", 6, .8 if x in (40, 80) else 1)
    p.ball(55, 42, 32, 17, "#c9954f"); p.ball(55, 24, 13, 14, "#c9954f"); p.line([(84, 44), (94, 18)], "#c9954f", 9); p.ball(96, 15, 9, 6.4, "#c9954f"); p.poly([(38, 24), (72, 24), (76, 48), (34, 48)], RED); p.rect(35, 42, 40, 4, GOLD); p.oval(97, 13, 1.4, 1.6, INK); p.save("camel")
    # Trains: a steam engine, coaches and an ambulance.
    def wheels(p, xs, y): [(p.oval(x, y, 7, 7, INK), p.oval(x, y, 3, 3, STEEL)) for x in xs]
    p = Pen(112, 78); p.block(8, 20, 34, 38, RED, 3); p.rect(14, 26, 20, 14, "#ffe4a0"); p.block(38, 32, 56, 26, TEAL, 8); p.rect(80, 14, 11, 20, INK); p.rect(77, 11, 17, 6, GOLD); p.ball(62, 30, 8, 7, GOLD); p.poly([(94, 60), (110, 68), (94, 68)], GOLD); p.rect(6, 56, 92, 5, INK); wheels(p, (22, 48, 66, 84), 64); p.save("engine")
    for n, c in (("wagon-a", BLUE), ("wagon-b", GOLD)): p = Pen(88, 70); p.block(4, 16, 80, 36, c, 5); p.rect(2, 12, 84, 7, c, .6, 3); [p.rect(11 + i * 18, 24, 12, 13, "#ffe9b0") for i in range(4)]; p.rect(4, 49, 80, 5, INK); wheels(p, (20, 68), 57); p.save(n)
    p = Pen(96, 66); p.block(4, 10, 62, 40, "#f4f4f0", 5); p.block(60, 22, 30, 28, "#f4f4f0", 5); p.rect(70, 26, 14, 12, "#8fc7d8"); p.rect(4, 38, 84, 5, RED); p.rect(29, 15, 5, 18, RED); p.rect(22.5, 21.5, 18, 5, RED); p.rect(50, 4, 12, 7, "#ff5a48", 1, 3); wheels(p, (22, 74), 53); p.save("wagon-c")
    p = Pen(76, 60); [p.ball(x, y, 9, 8, c) for x, y, c in ((22, 16, GOLD), (38, 12, "#7fd6e8"), (54, 16, GOLD))]; p.poly([(6, 20), (70, 20), (60, 46), (16, 46)], STEEL, .6); p.poly([(6, 20), (46, 20), (44, 46), (16, 46)], STEEL, .8); p.rect(4, 18, 68, 5, STEEL); wheels(p, (24, 52), 50); p.save("minecart")


def things():
    for t, c in zip("STAREB", (RED, TEAL, BLUE, GOLD, "#7a58a8", "#5a9a44")): p = Pen(40, 40); p.block(3, 3, 34, 34, CREAM, 6); p.text(20, 20, t, 24, c); p.save("letter-" + t)
    p = Pen(56, 56); p.block(4, 4, 48, 48, WOOD2, 2); p.line([(8, 48), (48, 8)], WOOD, 5); [p.rect(4, y, 48, 6, WOOD) for y in (4, 46)]; [p.rect(x, 4, 6, 48, WOOD) for x in (4, 46)]; p.save("crate")
    p = Pen(120, 26); p.rect(2, 2, 116, 5, "#c8553a"); p.rect(2, 19, 116, 5, "#c8553a", .75); [p.line([(6 + i * 18, 20), (15 + i * 18, 5), (24 + i * 18, 20)], "#c8553a", 3, .9) for i in range(6)]; p.save("girder")
    p = Pen(76, 24); p.oval(38, 15, 37, 9, "#8fb4d4", .7); p.oval(38, 11, 37, 9, "#c4dcec"); p.oval(38, 11, 24, 5.4, "#8fb4d4"); p.save("plate")
    p = Pen(36, 34); p.ball(18, 18, 16, 14, "#7c7680"); p.save("rock")
    p = Pen(64, 70); p.oval(32, 60, 7, 7, WOOD); p.poly([(8, 58), (16, 44), (20, 18), (32, 8), (44, 18), (48, 44), (56, 58)], GOLD, .75); p.poly([(8, 58), (16, 44), (20, 18), (32, 8), (34, 58)], GOLD); p.rect(6, 54, 52, 6, GOLD, 1.1, 3); p.save("bell")
    p = Pen(196, 58); p.poly([(8, 16), (188, 16), (188, 32), (8, 32)], WOOD2); [p.line([(8 + i * 10, 17), (8 + i * 10, 31)], WOOD, 1.4) for i in range(19)]; p.rect(8, 32, 180, 9, WOOD); p.rect(4, 6, 188, 4, WOOD); p.rect(4, 26, 188, 4, WOOD); [p.rect(4 + i * 30.6, 4, 4, 26, WOOD, .8) for i in range(7)]; p.save("deck")
    p = Pen(64, 78); p.rect(30, 0, 4, 14, INK); p.block(6, 14, 52, 54, RED, 7); p.rect(12, 24, 18, 22, "#ffe9a8"); p.rect(34, 24, 18, 22, "#ffe9a8", .86); p.rect(4, 62, 56, 7, GOLD, .9, 3); p.save("cabin")
    p = Pen(76, 72); p.block(14, 32, 48, 34, CREAM); p.poly([(4, 36), (38, 6), (72, 36)], RED); p.poly([(38, 6), (72, 36), (44, 36)], RED, .72); p.rect(30, 44, 15, 22, WOOD); p.rect(4, 66, 68, 5, WOOD); p.save("hut")
    p = Pen(140, 60); p.rect(4, 4, 132, 52, "#5a3a28", 1, 6); p.rect(10, 10, 120, 40, "#ffe9a0", 1, 3); p.save("frame")
    p = Pen(56, 60); p.ball(28, 34, 19, 22, "#8a5a34"); p.ball(28, 40, 12, 14, "#d8b07a"); p.poly([(11, 18), (12, 4), (24, 13)], "#8a5a34"); p.poly([(45, 18), (44, 4), (32, 13)], "#8a5a34"); [(p.oval(x, 22, 8, 8, CREAM), p.oval(x, 22, 4, 4.6, INK)) for x in (20, 36)]; p.poly([(25, 28), (31, 28), (28, 34)], GOLD); p.save("owl")
    p = Pen(60, 38); p.poly([(44, 18), (58, 6), (56, 32)], "#e8743a", .8); p.ball(28, 19, 22, 13, "#f0894a"); p.oval(16, 15, 3.4, 3.4, "#fff8e8"); p.oval(15.4, 15, 1.7, 1.9, INK); p.save("fish")
    p = Pen(48, 42); p.ball(24, 26, 19, 13, "#5fb04a"); [(p.ball(x, 11, 7, 7, "#5fb04a"), p.oval(x, 10, 3, 3.4, INK)) for x in (15, 33)]; p.arc(24, 22, 9, 20, 160, "#2c5a24", 2); p.ball(7, 35, 7, 4.6, "#4f9a3c"); p.ball(41, 35, 7, 4.6, "#4f9a3c"); p.save("frog")
    p = Pen(64, 64); p.ball(32, 32, 28, 28, GOLD); p.ring(32, 32, 21, 21, GOLD, 3, .72); p.poly(star(32, 32, 15, 6.5), "#fff4c4"); p.save("seal")
    p = Pen(48, 48); p.poly(star(24, 24, 22, 9), "#fff2b0"); p.save("spark-star")
    p = Pen(28, 28); p.ball(14, 14, 12, 12, GOLD); p.ring(14, 14, 8, 8, GOLD, 1.8, .7); p.save("coin")
    p = Pen(34, 28); p.oval(22, 9, 8, 5, "#dff1f7"); p.oval(12, 8, 7, 5, "#dff1f7", .9); p.ball(17, 18, 12, 8, GOLD); p.rect(12, 11, 4, 14, INK); p.rect(20, 11, 4, 14, INK); p.save("bee")
    p = Pen(40, 32); p.poly([(3, 10), (28, 3), (37, 22), (12, 29)], CREAM); [p.line([(10 + i * 2, 13 + i * 5), (26 + i * 2, 8 + i * 5)], "#a88a5a", 1.4) for i in range(3)]; p.save("paper")
    p = Pen(30, 40); p.oval(9, 32, 8, 6, "#ffffff"); p.rect(14, 5, 3, 28, "#ffffff"); p.poly([(14, 5), (28, 10), (28, 18), (16, 13)], "#ffffff"); p.save("note")
    p = Pen(84, 112); [p.poly([(42 + (x - 42) * .16 * 1, 78), (x, 44), (x + 13, 44)], CREAM, .8) for x in (12, 60)]; p.ball(42, 36, 34, 34, RED); [p.d.chord([(42 - r) * Q, 2 * Q, (42 + r) * Q, 70 * Q], 0, 360, hexed(c)) for r, c in ((24, CREAM), (12, RED))]; [p.line([(x, 66), (x2, 88)], WOOD, 1.6) for x, x2 in ((26, 33), (58, 51))]; p.block(31, 86, 22, 16, WOOD2, 3); p.save("balloon")
    # Machines that turn.
    p = Pen(100, 100); [p.poly([(50 + math.cos(a + d) * r, 50 + math.sin(a + d) * r) for d, r in ((-.17, 36), (-.11, 48), (.11, 48), (.17, 36))], "#b9a07a") for a in [i * math.pi / 5 for i in range(10)]]; p.ball(50, 50, 38, 38, "#b9a07a"); p.oval(50, 50, 22, 22, INK, 1.4); [p.line([(50, 50), (50 + math.cos(a) * 25, 50 + math.sin(a) * 25)], "#b9a07a", 6) for a in [i * math.pi / 2 for i in range(4)]]; p.ball(50, 50, 9, 9, GOLD); p.save("gear")
    p = Pen(160, 160); p.ring(80, 80, 72, 72, WOOD, 8); p.ring(80, 80, 50, 50, WOOD, 5); [(p.line([(80, 80), (80 + math.cos(a) * 70, 80 + math.sin(a) * 70)], WOOD2, 5), p.line([(80 + math.cos(a) * 66 - math.sin(a) * 9, 80 + math.sin(a) * 66 + math.cos(a) * 9), (80 + math.cos(a) * 78 + math.sin(a) * 4, 80 + math.sin(a) * 78 - math.cos(a) * 4)], WOOD2, 7)) for a in [i * math.pi / 5 for i in range(10)]]; p.ball(80, 80, 12, 12, STEEL); p.save("wheel")
    p = Pen(200, 200); p.ring(100, 100, 90, 90, "#e9e2d4", 5); p.ring(100, 100, 74, 74, RED, 3); [p.line([(100, 100), (100 + math.cos(a) * 90, 100 + math.sin(a) * 90)], "#e9e2d4", 3) for a in [i * math.pi / 5 for i in range(10)]]; p.ball(100, 100, 11, 11, GOLD); p.save("ferris")
    for n, c in enumerate((RED, GOLD, TEAL, BLUE, "#8a5ab0")): p = Pen(30, 34); p.line([(15, 0), (15, 10)], INK, 2); p.d.pieslice([2 * Q, 6 * Q, 28 * Q, 30 * Q], 180, 360, hexed(c)); p.poly([(4, 20), (26, 20), (22, 32), (8, 32)], c, .8); p.save(f"gondola-{n}")
    p = Pen(26, 54); p.line([(13, 0), (13, 24)], INK, 2.4); p.ball(13, 27, 7, 7, STEEL); p.arc(13, 40, 9, -60, 170, STEEL, 4); p.save("hook")
    p = Pen(200, 24); p.block(4, 8, 192, 8, GOLD, 4); p.ball(100, 12, 11, 11, GOLD); p.save("beam-arm")
    p = Pen(64, 60); p.line([(32, 2), (6, 42)], INK, 1.6); p.line([(32, 2), (58, 42)], INK, 1.6); p.d.chord([4 * Q, 26 * Q, 60 * Q, 58 * Q], 0, 180, hexed(GOLD)); p.oval(32, 42, 28, 4.6, GOLD, .7); p.save("pan")
    # What closes a level that isn't open yet, and marks one that is done.
    p = Pen(120, 76); [p.block(x, 16, 9, 56, WOOD, 2) for x in (10, 101)]
    for y in (24, 46): p.rect(2, y, 116, 14, CREAM); [p.poly([(4 + i * 24, y + 14), (14 + i * 24, y), (26 + i * 24, y), (16 + i * 24, y + 14)], RED) for i in range(5) if 26 + i * 24 <= 124]
    p.save("barrier")
    p = Pen(60, 72); p.arc(30, 27, 18, 180, 360, STEEL, 7); [p.rect(x, 26, 7, 14, STEEL) for x in (12, 41)]; p.block(6, 34, 48, 34, GOLD, 6); p.oval(30, 48, 5.4, 5.4, INK); p.poly([(28, 49), (32, 49), (34, 60), (26, 60)], INK); p.save("lock")
    p = Pen(56, 56); p.poly(star(28, 29, 26, 11.5), GOLD, .7); p.poly(star(28, 27, 25, 11), GOLD); p.poly(star(26.6, 25, 14, 6), "#ffe9a0"); p.save("star")


def star(x, y, r, q, n=5): return [(x + math.sin(i * math.pi / n) * (r if i % 2 == 0 else q), y - math.cos(i * math.pi / n) * (r if i % 2 == 0 else q)) for i in range(n * 2)]


def effects():
    """White shapes. The game gives them their colours."""
    W = "#ffffff"
    for f in range(6):
        p = Pen(76, 60); wave = lambda x: 4.6 * math.sin(x * .1 - f * math.pi / 3) * (x / 60); xs = range(0, 62, 3); p.poly([(8 + x, 8 + wave(x)) for x in xs] + [(8 + x, 40 + wave(x)) for x in reversed(xs)], W)
        for x in xs: p.poly([(8 + x, 8 + wave(x)), (11.4 + x, 8 + wave(x + 3)), (11.4 + x, 40 + wave(x + 3)), (8 + x, 40 + wave(x))], W, .84 + .16 * math.cos(x * .1 - f * math.pi / 3)) if x < 60 else None
        p.save(f"flag-{f}")
    p = Pen(8, 96); p.rect(2, 4, 4, 92, "#6b4a30"); p.ball(4, 4, 4, 4, GOLD); p.save("pole")
    def soft(n, name, power):
        im = Image.new("RGBA", (n, n)); px = im.load()
        for y in range(n):
            for x in range(n): d = math.hypot(x - n / 2 + .5, y - n / 2 + .5) / (n / 2); px[x, y] = (255, 255, 255, int(255 * max(0, 1 - d) ** power))
        SPRITES[name] = im
    soft(128, "glow", 2.0); soft(24, "spark", 1.0)
    p = Pen(64, 64); [p.oval(x, y, r, r, W) for x, y, r in ((26, 34, 16), (39, 30, 15), (32, 24, 13), (32, 40, 13))]; p.blur(3.6).save("puff")
    p = Pen(128, 128); p.ring(64, 64, 58, 58, W, 5); p.blur(1).save("ring")
    p = Pen(256, 96); im = p.im; g = Image.new("L", (256, 96)); q = g.load()
    for x in range(256):
        for y in range(96): spread = 4 + x * .17; q[x, y] = int(190 * (1 - x / 256) ** 1.2 * max(0, 1 - abs(y - 48) / spread) ** .8)
    im = Image.new("RGBA", (256, 96), (255, 255, 255, 0)); im.putalpha(g); SPRITES["ray"] = im
    for f, (a, b) in enumerate(((-13, -9), (-2, 1), (9, 7))): p = Pen(44, 34); p.line([(22, 17), (12, 17 + a * .8), (2, 17 + b)], W, 3.4); p.line([(22, 17), (32, 17 + a * .8), (42, 17 + b)], W, 3.4); p.oval(22, 18, 5, 3, W); p.save(f"bird-{f}")
    p = Pen(24, 18); p.d.chord([1 * Q, -6 * Q, 23 * Q, 16 * Q], 10, 170, hexed(W)); p.d.chord([1 * Q, 3 * Q, 23 * Q, 25 * Q], 190, 350, hexed(W)); p.save("leaf")
    p = Pen(20, 20); [p.line([(10 - math.cos(a) * 9, 10 - math.sin(a) * 9), (10 + math.cos(a) * 9, 10 + math.sin(a) * 9)], W, 1.8) for a in (0, math.pi / 3, 2 * math.pi / 3)]; p.save("flake")
    p = Pen(14, 10); p.rect(1, 1, 12, 8, W); p.save("scrap")
    p = Pen(24, 24); p.ring(12, 12, 10, 10, W, 2); p.oval(8, 8, 2.4, 2.4, W); p.save("bubble")
    p = Pen(200, 200)
    for k in range(3): pts = [(100 + math.cos(k * 2.094 + t * .16) * (8 + t * 2.9), 100 + math.sin(k * 2.094 + t * .16) * (8 + t * 2.9)) for t in range(31)]; [p.line(pts[i:i + 2], W, 9 * (1 - i / 34) + 1) for i in range(30)]
    p.blur(1.4).save("swirl")
    p = Pen(340, 170); [p.oval(x, y, r, r * .66, W) for x, y, r in ((92, 96, 40), (136, 74, 44), (190, 68, 48), (242, 92, 42), (168, 100, 62))]; p.blur(9).save("cloud")
    p = Pen(16, 80); p.rect(5, 4, 6, 72, W, 1, 3); p.blur(2).save("streak")


def pack():
    """Shelves, tallest first."""
    x = y = shelf = 0; w = 1024; at = {}
    for n, im in sorted(SPRITES.items(), key=lambda t: (-t[1].height, t[0])):
        if x + im.width + 2 > w: x, y, shelf = 0, y + shelf + 2, 0
        at[n] = (x, y); x += im.width + 2; shelf = max(shelf, im.height)
    sheet = Image.new("RGBA", (w, y + shelf)); frames = {}
    for n, im in SPRITES.items(): sheet.paste(im, at[n]); X, Y = at[n]; W, H = im.size; frames[n] = {"frame": {"x": X, "y": Y, "w": W, "h": H}}
    sheet.save(OUT / "props.webp", quality=88, method=6, exact=True); (OUT / "props.json").write_text(json.dumps({"frames": frames, "meta": {"image": "props.webp", "size": {"w": w, "h": sheet.height}, "scale": "1"}}, separators=(",", ":")))
    return sheet


if __name__ == "__main__":
    people(); movers(); things(); effects(); sheet = pack(); print(len(SPRITES), "sprites", sheet.size)
