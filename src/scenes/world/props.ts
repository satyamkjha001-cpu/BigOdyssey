// Everything that moves on a world map. One small function for each kind of prop.
import * as Phaser from "phaser";
import type { Prop } from "@/content/adventure";

type Thing = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Visible;
type Make = (s: Phaser.Scene, p: Prop & { x: number; y: number }) => Thing[];

/** The atlas is drawn at twice the size of the map. */
const HALF = 0.5;
const ADD = Phaser.BlendModes.ADD;
const hue = (c = "#ffffff") => Phaser.Display.Color.HexStringToColor(c).color;
const forever = { repeat: -1 } as const;
const back = { yoyo: true, repeat: -1, ease: "Sine.easeInOut" } as const;

export const propImage = (s: Phaser.Scene, name: string, x: number, y: number, size = 1) => s.add.image(x, y, "props", name).setScale(HALF * size);
const foot = (s: Phaser.Scene, name: string, x: number, y: number, size = 1) => propImage(s, name, x, y, size).setOrigin(0.5, 1);
const glow = (s: Phaser.Scene, x: number, y: number, r: number, color?: string) => s.add.image(x, y, "props", "glow").setScale(r / 64).setTint(hue(color)).setBlendMode(ADD);
type Emit = Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;
/** Particles are reused by the emitter instead of being made anew. */
const puffs = (s: Phaser.Scene, x: number, y: number, frame: string, config: Emit) => s.add.particles(x, y, "props", { frame, maxAliveParticles: 24, ...config });
const PEOPLE = new Set(["child", "lady", "elder", "worker", "porter", "sailor", "climber", "knight"]);

/** Someone standing about, now and then turning round. */
const person = (s: Phaser.Scene, name: string, x: number, y: number) => {
  const who = foot(s, `${name}-0`, x, y);
  s.tweens.add({ targets: who, scaleY: HALF * 1.04, duration: 700 + ((x * 13) % 300), ...back });
  s.time.addEvent({ delay: 2600 + ((x * 37) % 2400), loop: true, callback: () => who.setFlipX(!who.flipX) });
  return who;
};
const pic = (s: Phaser.Scene, name: string, x: number, y: number, size?: number) => foot(s, PEOPLE.has(name) ? `${name}-0` : name, x, y, size);

/** A flag on its pole. The scene also raises these over levels that are cleared. */
export function flag(s: Phaser.Scene, x: number, y: number, color: string, size = 1): Phaser.GameObjects.Container {
  if (!s.anims.exists("flag")) s.anims.create({ key: "flag", frameRate: 9, repeat: -1, frames: [0, 1, 2, 3, 4, 5].map((i) => ({ key: "props", frame: `flag-${i}` })) });
  const cloth = s.add.sprite(1, -44, "props", "flag-0").setOrigin(0.1, 0).setScale(HALF).setTint(hue(color));
  cloth.play({ key: "flag", startFrame: Math.abs(Math.round(x)) % 6 });
  return s.add.container(x, y, [propImage(s, "pole", 0, 0).setOrigin(0.5, 1), cloth]).setScale(size * 0.8);
}

/** Moves something along points at an even speed. */
function follow(s: Phaser.Scene, what: Phaser.GameObjects.Image, path: number[], time: number, extra: Phaser.Types.Tweens.TweenBuilderConfig | object = {}, walker?: string) {
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < path.length; i += 2) pts.push(new Phaser.Math.Vector2(path[i], path[i + 1]));
  const line = new Phaser.Curves.Path(pts[0].x, pts[0].y);
  pts.slice(1).forEach((p) => line.lineTo(p.x, p.y));
  const at = { k: 0 }, spot = new Phaser.Math.Vector2();
  s.tweens.add({ targets: at, k: 1, duration: time, repeat: -1, ...extra, onUpdate: () => {
    line.getPoint(at.k, spot);
    if (Math.abs(spot.x - what.x) > 0.02) what.setFlipX(spot.x < what.x);
    what.setPosition(spot.x, spot.y);
    if (walker) what.setFrame(`${walker}-${1 + (Math.floor(s.time.now / 170) % 2)}`);
  } });
}

const smoke: Make = (s, p) => [puffs(s, p.x, p.y, "puff", { lifespan: 3200, frequency: 420, speedY: { min: -26, max: -16 }, speedX: { min: 4, max: 16 }, scale: { start: 0.22, end: 0.8 }, alpha: { start: 0.55, end: 0 }, tint: 0xd8d2d0 })];
const sparks = (color: number, up = 50): Make => (s, p) => [puffs(s, p.x, p.y, "spark", { lifespan: 900, frequency: 130, speedY: { min: -up * 1.5, max: -up * 0.5 }, speedX: { min: -34, max: 34 }, gravityY: 90, scale: { start: 0.42, end: 0 }, tint: color, blendMode: "ADD" })];
const air = (frame: string, tint: number | number[], extra: Emit = {}): Make => (s, p) => { const r = p.r ?? 60; return [puffs(s, p.x, p.y, frame, { x: { min: -r, max: r }, y: { min: -r * 0.35, max: r * 0.35 }, lifespan: 2800, frequency: 360, scale: { min: 0.25, max: 0.5 }, alpha: { start: 1, end: 0 }, tint, ...extra })]; };

const KINDS: Record<string, Make> = {
  flag: (s, p) => [flag(s, p.x, p.y, p.color ?? "#ffd45e")],
  flags: (s, p) => { // A line of small flags between two points.
    const [bx, by] = p.to!, n = 9;
    return Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n, f = propImage(s, "flag-0", p.x + (bx - p.x) * k, p.y + (by - p.y) * k + 26 * 4 * k * (1 - k) * 0.4, 0.34).setAngle(90).setTint([0xe8573f, 0xffd45e, 0x4aa3e0, 0x5fb06a][i % 4]); s.tweens.add({ targets: f, angle: 74, duration: 700, delay: i * 90, ...back }); return f; });
  },
  banner: (s, p) => { const b = s.add.image(p.x, p.y, "props", "flag-0").setOrigin(0.5, 0.12).setScale(1.5, 1.2).setTint(0xb4472f), star = propImage(s, "star", p.x, p.y + 20, 0.9); s.tweens.add({ targets: b, scaleX: 1.44, duration: 1500, ...back }); return [b, star]; },
  glow: (s, p) => { const g = glow(s, p.x, p.y, p.r ?? 60, p.color).setAlpha(0.55); s.tweens.add({ targets: g, alpha: 0.95, scale: g.scale * 1.12, duration: p.time ?? 1500 + ((p.x * 7) % 700), ...back }); return [g]; },
  blink: (s, p) => { const g = glow(s, p.x, p.y, p.r ?? 50, p.color).setAlpha(0); s.tweens.add({ targets: g, alpha: 1, duration: 260, hold: 300, repeatDelay: p.time ?? 1800, yoyo: true, ...forever }); return [g]; },
  glint: (s, p) => { const g = propImage(s, "spark-star", p.x, p.y, 0).setBlendMode(ADD); s.tweens.add({ targets: g, scale: 0.55, angle: 120, duration: 420, yoyo: true, repeatDelay: 1500 + ((p.x * 11) % 1400), ...forever }); return [g]; },
  ripple: (s, p) => [0, 1].map((i) => { const r = propImage(s, "ring", p.x, p.y, 0).setAlpha(0.7); s.tweens.add({ targets: r, scaleX: (p.r ?? 26) / 58, scaleY: ((p.r ?? 26) / 58) * 0.55, alpha: 0, duration: 2600, delay: i * 1300, ...forever }); return r; }),
  ring: (s, p) => [0, 1, 2].map((i) => { const k = (p.r ?? 60) / 58, r = s.add.image(p.x, p.y, "props", "ring").setScale(0).setTint(hue(p.color)).setBlendMode(ADD); s.tweens.add({ targets: r, scaleX: k, scaleY: k * (p.flat ? 0.62 : 1), alpha: 0, duration: 3000, delay: i * 1000, ...forever }); return r; }),
  smoke,
  fire: (s, p) => { const k = p.big ? 1.9 : 1; return [glow(s, p.x, p.y - 4, 34 * k, "#ff8a2a").setAlpha(0.7), puffs(s, p.x, p.y, "puff", { x: { min: -4 * k, max: 4 * k }, lifespan: 620, frequency: 55, speedY: { min: -46 * k, max: -26 * k }, scale: { start: 0.26 * k, end: 0.04 }, tint: [0xffe27a, 0xff8a2a, 0xe8452a], blendMode: "ADD" })]; },
  spark: sparks(0xffd45e, 60), ember: sparks(0xff8a3a, 34), dust: air("puff", 0xffe0a8, { alpha: { start: 0.3, end: 0 } }),
  splash: (s, p) => [puffs(s, p.x, p.y, "puff", { x: { min: p.big ? -26 : -12, max: p.big ? 26 : 12 }, lifespan: 700, frequency: 70, speedY: { min: -34, max: -12 }, speedX: { min: -16, max: 16 }, scale: { start: 0.2, end: 0.5 }, alpha: { start: 0.65, end: 0 }, tint: 0xeafaff })],
  bubble: (s, p) => { const r = p.r ?? 20; return [puffs(s, p.x, p.y, "bubble", { x: { min: -r, max: r }, y: { min: -r * 0.4, max: r * 0.4 }, lifespan: 1900, frequency: 240, speedY: { min: -30, max: -14 }, scale: { min: 0.25, max: 0.7 }, alpha: { start: 0.95, end: 0 }, tint: hue(p.color) })]; },
  fall: (s, p) => { const w = p.w ?? 30, h = p.h ?? 60; return [puffs(s, p.x, p.y, "streak", { x: { min: -w / 2, max: w / 2 }, lifespan: 760, frequency: 24, maxAliveParticles: 40, speedY: h / 0.76, scaleX: 0.5, scaleY: { min: 0.2, max: 0.36 }, alpha: { min: 0.35, max: 0.85 }, tint: [0xffffff, 0xbfeaff, 0x8fd0f0] }), ...KINDS.splash(s, { ...p, y: p.y + h })]; },
  fountain: (s, p) => [puffs(s, p.x, p.y, "spark", { lifespan: 1000, frequency: 30, maxAliveParticles: 40, speedY: { min: -92, max: -72 }, speedX: { min: -22, max: 22 }, gravityY: 170, scale: { start: 0.34, end: 0.16 }, tint: 0xdff6ff })],
  beam: (s, p) => { const b = s.add.image(p.x, p.y, "props", "ray").setOrigin(0, 0.5).setAngle(-90).setScale(1.1, 0.8).setTint(hue(p.color)).setBlendMode(ADD); s.tweens.add({ targets: b, alpha: 0.4, duration: 1900, ...back }); return [b]; },
  "light-beam": (s, p) => {
    const long = (p.r ?? 160) / 256, rays = [0, Math.PI].map((a) => ({ a, b: s.add.image(p.x, p.y, "props", "ray").setOrigin(0, 0.5).setTint(0xffeeb0).setBlendMode(ADD) })), core = glow(s, p.x, p.y, 34, "#ffeeb0"), at = { k: 0 };
    // Turning on a flat map: the ray gets shorter when it points at us or away.
    s.tweens.add({ targets: at, k: Math.sign(p.time ?? 1) * Math.PI * 2, duration: Math.abs(p.time ?? 8000), ...forever, onUpdate: () => rays.forEach(({ a, b }) => { const x = Math.cos(at.k + a), y = Math.sin(at.k + a) * 0.42; b.setRotation(Math.atan2(y, x)).setScale(long * Math.hypot(x, y), 0.9 - 0.3 * Math.abs(x)).setAlpha(0.45 + 0.4 * Math.abs(x)); }) });
    return [...rays.map((r) => r.b), core];
  },
  stars: air("spark-star", [0xffffff, 0xffe9a0], { x: { min: -80, max: 80 }, y: { min: -36, max: 20 }, lifespan: 1700, frequency: 500, scale: { start: 0, end: 0.34, ease: "Sine.easeOut" }, blendMode: "ADD" }),
  notes: (s, p) => [puffs(s, p.x, p.y, "note", { x: { min: -30, max: 30 }, lifespan: 2600, frequency: 700, speedY: { min: -34, max: -20 }, speedX: { min: -14, max: 14 }, rotate: { min: -14, max: 14 }, scale: 0.42, alpha: { start: 1, end: 0 }, tint: [0xffffff, 0xffe27a, 0xa8f0ff] })],
  leaf: (s, p) => air("leaf", hue(p.color ?? "#d8e06a"), { speedY: { min: 12, max: 26 }, speedX: { min: 4, max: 20 }, rotate: { start: 0, end: 360 }, lifespan: 4200 })(s, p),
  petal: air("leaf", [0xffd0e4, 0xffffff], { speedY: { min: 14, max: 28 }, speedX: { min: 6, max: 24 }, rotate: { start: 0, end: 360 }, lifespan: 4200, frequency: 180 }),
  firefly: air("spark", [0xfff0a0, 0xc8ffb0], { speed: { min: 4, max: 16 }, lifespan: 2600, frequency: 200, blendMode: "ADD", scale: { min: 0.3, max: 0.6 } }),
  mist: air("puff", 0xcfe0ea, { lifespan: 6000, frequency: 700, speedX: { min: 5, max: 12 }, scale: { start: 0.8, end: 2 }, alpha: { start: 0.22, end: 0 } }),
  confetti: air("scrap", [0xff5a4a, 0xffd45e, 0x4aa3e0, 0x6fd06a, 0xf29fb9], { speedY: { min: 18, max: 34 }, rotate: { start: 0, end: 540 }, lifespan: 3000, frequency: 110 }),
  coin: (s, p) => [puffs(s, p.x, p.y, "coin", { lifespan: 1100, frequency: 420, speedY: { min: -100, max: -74 }, speedX: { min: -26, max: 26 }, gravityY: 210, scale: 0.42 })],
  paper: (s, p) => [puffs(s, p.x, p.y, "paper", { lifespan: 4200, frequency: 1100, speedY: { min: -20, max: -8 }, speedX: { min: 10, max: 30 }, rotate: { start: -20, end: 160 }, scale: 0.4, alpha: { start: 1, end: 0 } })],
  grow: (s, p) => [puffs(s, p.x, p.y, "spark-star", { lifespan: 1500, frequency: 160, speedY: { min: -70, max: -40 }, speedX: { min: -8, max: 8 }, scale: { start: 0.2, end: 0.7 }, alpha: { start: 1, end: 0 }, tint: hue(p.color), blendMode: "ADD" })],
  portal: (s, p) => { const k = (p.r ?? 34) / 92; const spins = [1, -1].map((d) => { const w = s.add.image(p.x, p.y, "props", "swirl").setScale(k * (d > 0 ? 1 : 0.7)).setTint(d > 0 ? hue(p.color) : 0xffffff).setBlendMode(ADD); s.tweens.add({ targets: w, angle: 360 * d, duration: (p.time ?? 6000) / (d > 0 ? 1 : 1.6), ...forever }); return w; }); return [glow(s, p.x, p.y, (p.r ?? 34) * 1.5, p.color), ...spins]; },
  whirl: (s, p) => { const k = (p.r ?? 80) / 100, w = s.add.image(0, 0, "props", "swirl").setAlpha(0.75), c = s.add.container(p.x, p.y, [w]).setScale(k, k * 0.6); s.tweens.add({ targets: w, angle: 360, duration: p.time ?? 5000, ...forever }); return [c]; },
  gear: (s, p) => { const g = s.add.image(p.x, p.y, "props", "gear").setScale((p.r ?? 20) / 48); s.tweens.add({ targets: g, angle: 360 * Math.sign(p.time ?? 1), duration: Math.abs(p.time ?? 5000), ...forever }); return [g]; },
  wheel: (s, p) => { const g = s.add.image(p.x, p.y, "props", "wheel").setScale((p.r ?? 46) / 78); s.tweens.add({ targets: g, angle: 360 * Math.sign(p.time ?? 1), duration: Math.abs(p.time ?? 6000), ...forever }); return [g]; },
  ferris: (s, p) => {
    const r = p.r ?? 58, g = s.add.image(p.x, p.y, "props", "ferris").setScale(r / 90), cabins = Array.from({ length: 10 }, (_, i) => propImage(s, `gondola-${i % 5}`, 0, 0).setOrigin(0.5, 0.1)), at = { k: 0 };
    const place = () => { g.setRotation(at.k); cabins.forEach((c, i) => c.setPosition(p.x + Math.cos(at.k + (i * Math.PI) / 5) * r, p.y + Math.sin(at.k + (i * Math.PI) / 5) * r)); };
    place(); s.tweens.add({ targets: at, k: Math.PI * 2, duration: p.time ?? 16000, onUpdate: place, ...forever });
    return [g, ...cabins];
  },
  turn: (s, p) => { // A bridge that turns, seen from an angle.
    const d = s.add.image(0, 0, "props", p.sprite!).setScale(0.92), c = s.add.container(p.x, p.y, [d]).setScale(1, 0.62);
    s.tweens.add({ targets: d, angle: 90, duration: 2400, hold: 1300, repeatDelay: 1800, ...back }); return [c];
  },
  orbit: (s, p) => {
    const cars = p.sprites!.map((n) => foot(s, n, 0, 0, 0.66)), r = p.r ?? 80, at = { k: 0 };
    const place = () => cars.forEach((c, i) => { const a = at.k - i * 0.44; c.setPosition(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.62 + 8).setFlipX(Math.sin(a) > 0).setDepth(Math.sin(a) > 0 ? 22 : 9); });
    place(); s.tweens.add({ targets: at, k: Math.PI * 2, duration: p.time ?? 9000, onUpdate: place, ...forever }); return cars;
  },
  "bird-round": (s, p) => { const b = s.add.sprite(p.x, p.y, "props", "bird-0").setScale(HALF).setTint(0x2b2030), at = { k: 0 }, r = p.r ?? 100; s.tweens.add({ targets: at, k: Math.PI * 2, duration: p.time ?? 14000, ...forever, onUpdate: () => b.setPosition(p.x + Math.cos(at.k) * r, p.y + Math.sin(at.k) * r * 0.4).setFrame(`bird-${Math.floor(s.time.now / 160) % 3}`) }); return [b]; },
  bee: (s, p) => [0, 1, 2, 3].map((i) => { const b = propImage(s, "bee", p.x, p.y, 0.8), at = { k: 0 }, r = (p.r ?? 80) * (0.5 + i * 0.17); s.tweens.add({ targets: at, k: Math.PI * 2, duration: 5200 + i * 900, ...forever, onUpdate: () => { const x = p.x + Math.cos(at.k + i * 2) * r; b.setFlipX(x > b.x).setPosition(x, p.y + Math.sin(at.k * 2 + i) * r * 0.36); } }); return b; }),
  guard: (s, p) => [person(s, p.sprite!, p.x, p.y)],
  trip: (s, p) => { const walks = PEOPLE.has(p.sprite!), what = pic(s, p.sprite!, p.path![0], p.path![1], p.sprite === "camel" ? 0.8 : 1); follow(s, what, p.path!, p.time ?? 6000, { delay: p.delay ?? 0, yoyo: !!p.yoyo, repeatDelay: p.hold ?? 0, ease: p.hold ? "Sine.easeInOut" : "Linear" }, walks ? p.sprite : undefined); return [what]; },
  bob: (s, p) => { const b = pic(s, p.sprite!, p.x, p.y, p.size ?? 1).setAngle(-1.6), d = p.dist ?? 3; s.tweens.add({ targets: b, y: p.y - d, angle: 1.6, duration: (p.time ?? 2600) / 2, ...back }); return [b]; },
  lift: (s, p) => { const c = foot(s, p.sprite!, p.x, p.y, 0.8 * (p.size ?? 1)); s.tweens.add({ targets: c, y: p.y - (p.dist ?? 30), duration: p.time ?? 3000, delay: p.delay ?? 0, hold: 700, repeatDelay: 700, ...back }); return [c]; },
  claw: (s, p) => { // A crane: rope, hook and load go down, along, and up again.
    const load = p.sprite ? pic(s, p.sprite, 0, 24, p.sprite === "girder" ? 0.8 : 1).setOrigin(0.5, 0) : null, rope = s.add.rectangle(0, 0, 1.4, 1, 0x2b2030).setOrigin(0.5, 0), hook = propImage(s, "hook", 0, 0).setOrigin(0.5, 0), grab = s.add.container(0, 0, load ? [load, hook] : [hook]), all = s.add.container(p.x, p.y, [rope, grab]), at = { k: 8 };
    s.tweens.add({ targets: at, k: 34, duration: (p.time ?? 4600) / 2, ...back, onUpdate: () => { rope.scaleY = at.k; grab.y = at.k; } });
    s.tweens.add({ targets: all, x: p.x + (p.dist ?? 24), duration: p.time ?? 4600, ...back }); return [all];
  },
  hop: (s, p) => {
    const pts: [number, number][] = []; for (let i = 0; i < p.path!.length; i += 2) pts.push([p.path![i], p.path![i + 1]]);
    const b = p.sprite ? propImage(s, p.sprite, pts[0][0], pts[0][1]).setOrigin(0.5, 0.9) : glow(s, pts[0][0], pts[0][1], 16, "#ffe9a0"), at = { k: 0 }, n = pts.length;
    s.tweens.add({ targets: at, k: n - 1, duration: p.time ?? 4000, repeatDelay: 900, ...forever, onUpdate: () => { const i = Math.min(n - 2, Math.floor(at.k)), f = at.k - i, [a, c] = [pts[i], pts[i + 1]]; b.setPosition(a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f - 34 * 4 * f * (1 - f)); } }); return [b];
  },
  steps: (s, p) => Array.from({ length: p.n ?? 7 }, (_, i) => { const g = glow(s, p.x, p.y - i * 28, 44, "#ffe28a").setScale(1.1, 0.3).setAlpha(0); s.tweens.add({ targets: g, alpha: 0.9, duration: 420, delay: i * 420, hold: ((p.n ?? 7) - i) * 420, repeatDelay: i * 420 + 900, yoyo: true, ...forever }); return g; }),
  tiles: (s, p) => Array.from({ length: p.n ?? 7 }, (_, i) => { const g = glow(s, p.x + (i - 3) * 33.6, p.y - 6, 24, "#ffe28a").setScale(0.42, 0.26).setAlpha(0); s.tweens.add({ targets: g, alpha: 1, duration: 360, delay: i * 330, repeatDelay: (p.n ?? 7) * 330, yoyo: true, ...forever }); return g; }),
  shift: (s, p) => { const f = s.add.graphics().lineStyle(4, 0xffe9a0).strokeRoundedRect(-58, -24, 116, 48, 6).lineStyle(1.5, 0x5a3a28).strokeRoundedRect(-61, -27, 122, 54, 7).setPosition(p.x, p.y); s.tweens.add({ targets: f, x: p.x + (p.across ?? 40), duration: p.time ?? 5000, hold: 400, repeatDelay: 400, ...back }); return [f]; },
  scale: (s, p) => { // Two pans that find their balance again and again.
    const r = p.r ?? 58, arm = s.add.image(p.x, p.y, "props", "beam-arm").setScale((r * 2) / 200), pans = [-1, 1].map((d) => (p.sprite ? pic(s, p.sprite, 0, 0, 0.9).setOrigin(0.5, 0) : propImage(s, "pan", 0, 0, 1.2).setOrigin(0.5, 0.05)).setData("d", d)), at = { k: 0.2 };
    s.tweens.add({ targets: at, k: -0.2, duration: (p.time ?? 4200) / 2, ...back, onUpdate: () => { arm.setRotation(at.k); pans.forEach((q) => { const d = q.getData("d") as number; q.setPosition(p.x + Math.cos(at.k) * r * d, p.y + Math.sin(at.k) * r * d + 3); }); } }); return [arm, ...pans];
  },
  swing: (s, p) => { const b = propImage(s, p.sprite!, p.x, p.y, 1.2).setOrigin(0.5, 0.06).setAngle(-16); s.tweens.add({ targets: b, angle: 16, duration: (p.time ?? 1500) / 2, ...back }); return [b]; },
  tile: (s, p) => { const t = propImage(s, p.sprite!, p.x, p.y, 0.9); s.tweens.add({ targets: t, y: p.y - 10, angle: 8, duration: 1500, delay: p.delay ?? 0, ...back }); return [t]; },
  balloon: (s, p) => { const b = propImage(s, "balloon", p.x, p.y, 1.1); s.tweens.add({ targets: b, y: p.y - 60, duration: 7000, ...back }); s.tweens.add({ targets: b, x: p.x + 24, duration: 9000, ...back }); return [b]; },
};
KINDS.bounce = KINDS.hop;

/** The kinds that can be drawn. A test checks that every map uses only these. */
export const PROP_KINDS = Object.keys(KINDS);
/** Adds one prop to the scene and returns everything it is made of. */
export const addProp = (s: Phaser.Scene, p: Prop): Thing[] => KINDS[p.kind]?.(s, { ...p, x: p.x ?? 0, y: p.y ?? 0 }) ?? [];
