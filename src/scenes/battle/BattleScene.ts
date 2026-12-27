// The arena of a boss battle: the land behind, the hero and the boss in front, and the boss's defence between them.
// It knows nothing about algorithms. The page tells it who speaks, who is hit and how much of the defence still stands.
import * as Phaser from "phaser";
import type { Atmosphere } from "@/content/atmosphere";
import { POSE, type HeroId } from "@/content/heroes";
import { createHeroMoves, loadHero, moveHero } from "../heroSprite";

export type RigPart = { name: string; x: number; y: number; glow?: boolean };
export type Defence = { shape: "wall" | "ring" | "web" | "plates" | "chain"; colour: number };
export type BattleOptions = { land: string; art: string; rig: RigPart[]; defence: Defence; atmosphere: Atmosphere; hero: HeroId; /** Fewer particles, no shaking and no swaying. */ calm: boolean };
/** Feet and height of the two fighters, in page pixels. */
export type Spot = { x: number; y: number; tall: number };
export type BattleState = { boss: Spot; hero: Spot; /** Pieces of the defence still standing, out of 5. */ shield: number; beaten: boolean };

const SIZE = 100, PIECES = 5, ADD = Phaser.BlendModes.ADD;
/** How each part moves by itself: turning in degrees, rising in canvas pixels, and how long one swing takes. */
const SWAY: Record<string, { turn?: number; lift?: number; ms: number }> = {
  head: { turn: 2.4, lift: 1.4, ms: 1900 }, "arm-left": { turn: 5, ms: 1500 }, "arm-right": { turn: -5, ms: 1700 }, body: { lift: 0.9, ms: 1900 }, "neck-back": { turn: 6, ms: 2100 }, tail: { turn: 7, ms: 1600 }, back: { turn: 1.2, ms: 2600 }, lure: { turn: 7, ms: 1800 }, inner: { lift: 1.2, ms: 1100 }, "inner-2": { lift: 0.8, ms: 700 }, "legs-2": { turn: -3, ms: 1800 },
};

export class BattleScene extends Phaser.Scene {
  private boss!: Phaser.GameObjects.Container;
  private parts = new Map<string, Phaser.GameObjects.Image>();
  private aura!: Phaser.GameObjects.Image;
  private hero!: Phaser.GameObjects.Sprite;
  private shades: Phaser.GameObjects.Ellipse[] = [];
  private back!: Phaser.GameObjects.Image;
  private gloom!: Phaser.GameObjects.Rectangle;
  private shield: Phaser.GameObjects.Container[] = [];
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private motes!: Phaser.GameObjects.Particles.ParticleEmitter;
  private jaw?: Phaser.Tweens.Tween;
  private ready = false;
  private down = false;

  constructor(private o: BattleOptions, private state: BattleState, private dpr: number) { super("battle"); }

  preload() {
    this.load.image("land", `/art/lands/${this.o.land}.webp`);
    this.load.spritesheet("rig", `/art/bosses/rigs/${this.o.art}.webp`, { frameWidth: SIZE, frameHeight: SIZE });
    this.load.atlas("props", "/art/adventure/props.webp", "/art/adventure/props.json");
    loadHero(this, this.o.hero);
  }

  create() {
    const { calm, atmosphere, rig, defence } = this.o;
    for (const key of ["land", "rig", "hero"]) this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.back = this.add.image(0, 0, "land").setOrigin(0.5, 1);
    this.gloom = this.add.rectangle(0, 0, 10, 10, 0x0c0f24).setOrigin(0).setAlpha(this.state.beaten ? 0.08 : 0.5);
    this.shades = [0, 1].map(() => this.add.ellipse(0, 0, 10, 10, 0x05070f, 0.45));
    this.aura = this.add.image(0, 0, "props", "glow").setTint(defence.colour).setBlendMode(ADD).setAlpha(0.4);
    createHeroMoves(this);
    this.hero = this.add.sprite(0, 0, "hero").setOrigin(0.5, 1);
    moveHero(this.hero, "idle", calm);
    // The boss is a stack of parts. Each is placed so that it turns around its own pivot.
    this.boss = this.add.container(0, 0, rig.map((p, i) => {
      const part = this.add.image(p.x - SIZE / 2, p.y - SIZE + 4, "rig", i).setOrigin(p.x / SIZE, p.y / SIZE);
      if (p.glow) part.setBlendMode(ADD);
      this.parts.set(p.name, part);
      return part;
    }));
    this.build();
    this.sparks = this.add.particles(0, 0, "props", { frame: ["spark-star", "spark"], tint: [defence.colour, 0xffffff, 0xffe27a], lifespan: { min: 400, max: 900 }, speed: { min: 80 * this.dpr, max: 320 * this.dpr }, scale: { start: 0.5 * this.dpr, end: 0 }, gravityY: 260 * this.dpr, blendMode: "ADD", emitting: false, maxAliveParticles: 120 });
    const a = atmosphere.air;
    this.motes = this.add.particles(0, 0, "props", {
      frame: a.sprite, tint: a.colours, lifespan: 7000, frequency: calm ? -1 : 1000 / Math.min(10, a.rate), quantity: 1, maxAliveParticles: 70,
      x: { min: 0, max: this.scale.width }, y: { min: 0, max: this.scale.height * 0.8 }, speedX: { min: a.drift[0] * this.dpr * 0.5, max: a.drift[0] * this.dpr }, speedY: { min: a.drift[1] * this.dpr * 0.5, max: a.drift[1] * this.dpr },
      scale: { min: a.size[0] * this.dpr * 0.8, max: a.size[1] * this.dpr * 0.8 }, alpha: { start: 0.8, end: 0 }, rotate: { start: 0, end: 220 }, blendMode: a.glow ? "ADD" : "NORMAL",
    });
    if (!calm) this.breathe();
    this.scale.on("resize", () => this.layout(0));
    this.ready = true;
    this.down = this.state.beaten;
    this.layout(0);
    this.raise(this.state.shield, false);
    if (this.down) this.lie(0);
    this.cameras.main.fadeIn(calm ? 0 : 500, 8, 10, 24);
  }

  /** Small movements that never stop, so the boss looks alive. */
  private breathe() {
    for (const [name, part] of this.parts) {
      const s = SWAY[name];
      if (name === "spin") this.tweens.add({ targets: part, angle: 360, duration: 26000, repeat: -1 });
      else if (name === "hand") this.tweens.add({ targets: part, angle: 360, duration: 6000, repeat: -1 });
      else if (name === "eyes") this.tweens.add({ targets: part, alpha: { from: 1, to: 0.55 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      else if (s) this.tweens.add({ targets: part, angle: s.turn ? { from: -s.turn / 2, to: s.turn / 2 } : 0, y: part.y - (s.lift ?? 0), duration: s.ms, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      // Eyes and jaw belong to the head and move with it.
    }
    const head = this.parts.get("head"), follow = ["eyes", "jaw"].map((n) => this.parts.get(n)).filter((x) => x !== undefined), at = follow.map((p) => p.y), base = head?.y ?? 0;
    if (head) this.events.on("update", () => follow.forEach((p, i) => { p.y = at[i] + head.y - base + (p === this.parts.get("jaw") ? this.gape : 0); }));
    this.tweens.add({ targets: this.aura, alpha: 0.65, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }
  private gape = 0;

  /** The defence, in five pieces around the boss. Each shape is drawn once and only moved afterwards. */
  private build() {
    const { shape, colour } = this.o.defence, light = Phaser.Display.Color.IntegerToColor(colour).brighten(35).color;
    this.shield = Array.from({ length: PIECES }, (_, i) => {
      const g = this.add.graphics(), c = this.add.container(0, 0, [g]), a = Phaser.Math.DegToRad(238 + (i - 2) * 33);
      if (shape === "ring") { g.lineStyle(5, colour, 0.9).beginPath().arc(0, -46, 62, a - 0.27, a + 0.27).strokePath().lineStyle(1.6, light, 1).beginPath().arc(0, -46, 58, a - 0.27, a + 0.27).strokePath(); }
      if (shape === "wall") { for (let k = 0; k < 2; k++) g.fillStyle(colour, 0.5).fillRect(-72 + k * 9 + (i % 2) * 4, -19 * (i + 1), 8, 17).lineStyle(1.2, light, 0.9).strokeRect(-72 + k * 9 + (i % 2) * 4, -19 * (i + 1), 8, 17); }
      if (shape === "plates") { const x = Math.cos(a) * 62, y = -46 + Math.sin(a) * 58; g.fillStyle(colour, 0.5).fillPoints([[0, -13], [9, -8], [9, 5], [0, 14], [-9, 5], [-9, -8]].map(([p, q]) => new Phaser.Math.Vector2(x + p, y + q)), true).lineStyle(1.4, light, 1).strokePoints([[0, -13], [9, -8], [9, 5], [0, 14], [-9, 5], [-9, -8]].map(([p, q]) => new Phaser.Math.Vector2(x + p, y + q)), true); }
      if (shape === "chain") for (let k = 0; k < 3; k++) { const b = a + (k - 1) * 0.19; g.lineStyle(2.6, k % 2 ? light : colour, 0.95).strokeEllipse(Math.cos(b) * 63, -46 + Math.sin(b) * 56, k % 2 ? 5 : 11, k % 2 ? 11 : 7); }
      if (shape === "web") { g.lineStyle(1.3, light, 0.85).lineBetween(Math.cos(a) * 22, -46 + Math.sin(a) * 22, Math.cos(a) * 70, -46 + Math.sin(a) * 66); for (const r of [36, 50, 64]) g.lineStyle(2, colour, 0.8).beginPath().arc(0, -46, r, a - 0.29, a + 0.29).strokePath(); }
      return c.setVisible(false);
    });
  }
  private raise(n: number, show: boolean) {
    this.shield.forEach((piece, i) => {
      const stands = i < n && !this.down;
      if (stands && !piece.visible) { piece.setVisible(true).setAlpha(show ? 0 : 1).setScale(this.scaleOf()); if (show) this.tweens.add({ targets: piece, alpha: 1, duration: 500 }); }
      if (!stands && piece.visible) {
        const at = Phaser.Math.DegToRad(238 + (i - 2) * 33), k = this.scaleOf();
        if (show) { this.burst(piece.x + Math.cos(at) * 62 * k, piece.y + (-46 + Math.sin(at) * 60) * k, 26); this.tweens.add({ targets: piece, alpha: 0, scale: k * 1.25, duration: this.o.calm ? 1 : 420, onComplete: () => piece.setVisible(false) }); }
        else piece.setVisible(false);
      }
    });
  }

  private scaleOf() { return (this.state.boss.tall * this.dpr) / SIZE; }
  private layout(ms: number) {
    if (!this.ready) return;
    const { width: w, height: h } = this.scale, { boss, hero } = this.state, d = this.dpr, k = this.scaleOf();
    // The ground of the picture meets the feet of whoever stands lowest.
    const grow = Math.max(w / 1440, h / 600);
    this.back.setPosition(w / 2, h).setScale(grow);
    this.gloom.setSize(w, h);
    this.motes.updateConfig?.({ x: { min: 0, max: w }, y: { min: 0, max: h * 0.8 } });
    const move = (targets: object, to: object) => { this.tweens.killTweensOf(targets); if (ms && !this.o.calm) this.tweens.add({ targets, ...to, duration: ms, ease: "Cubic.easeInOut" }); else Object.assign(targets, to); };
    move(this.boss, { x: boss.x * d, y: boss.y * d, scaleX: k, scaleY: k });
    for (const piece of this.shield) move(piece, { x: boss.x * d, y: boss.y * d, scaleX: k, scaleY: k });
    const hk = (hero.tall * d) / (POSE.height * POSE.zoom);
    move(this.hero, { x: hero.x * d, y: hero.y * d, scaleX: hk, scaleY: hk });
    [boss, hero].forEach((s, i) => { this.shades[i].setPosition(s.x * d, s.y * d).setSize(s.tall * d * (i ? 0.5 : 0.85), s.tall * d * 0.11); });
    this.aura.setPosition(boss.x * d, (boss.y - boss.tall * 0.46) * d).setScale((boss.tall * d * 1.7) / 128);
  }

  show(next: BattleState) {
    const old = this.state;
    this.state = next;
    if (!this.ready) return;
    if (JSON.stringify([old.boss, old.hero]) !== JSON.stringify([next.boss, next.hero])) this.layout(520);
    if (next.beaten && !this.down) this.defeat();
    else this.raise(next.shield, true);
  }

  /** Back to their places, so quick answers in a row never push anyone away. */
  private settle() {
    const { boss, hero } = this.state, d = this.dpr;
    this.tweens.killTweensOf([this.boss, this.hero]);
    this.boss.setPosition(boss.x * d, boss.y * d).setScale(this.scaleOf()).setAngle(0);
    this.hero.setPosition(hero.x * d, hero.y * d).setScale((hero.tall * d) / (POSE.height * POSE.zoom));
  }
  private burst(x: number, y: number, n: number) { this.sparks.explode(this.o.calm ? Math.ceil(n / 4) : n, x, y); }
  /** Opens and closes the jaw while words appear. */
  talk(ms: number) {
    const jaw = this.parts.get("jaw");
    if (!this.ready || !jaw || this.down || this.o.calm) return;
    this.jaw?.stop(); this.gape = 0;
    this.jaw = this.tweens.add({ targets: this, gape: 4.5, duration: 95, yoyo: true, repeat: Math.max(1, Math.round(ms / 190)), onComplete: () => { this.gape = 0; } });
  }
  /** The boss answers a mistake: it leans in, and a pulse washes over the hero. Nothing is lost. */
  attack() {
    if (!this.ready || this.down) return;
    this.settle();
    const { boss, hero } = this, d = this.dpr;
    const ring = this.add.image(boss.x, boss.y - this.state.boss.tall * d * 0.45, "props", "ring").setTint(this.o.defence.colour).setBlendMode(ADD).setScale(0.2 * d);
    this.tweens.add({ targets: ring, x: hero.x, y: hero.y - this.state.hero.tall * d * 0.5, scale: d, alpha: 0, duration: 520, onComplete: () => ring.destroy() });
    if (this.o.calm) return;
    this.tweens.add({ targets: boss, x: boss.x + Math.sign(hero.x - boss.x) * 18 * d, duration: 130, yoyo: true, ease: "Quad.easeOut" });
    for (const n of ["arm-left", "arm-right"]) { const p = this.parts.get(n); if (p) this.tweens.add({ targets: p, scale: 1.12, duration: 160, yoyo: true }); }
    this.tweens.add({ targets: hero, x: hero.x - Math.sign(boss.x - hero.x) * 9 * d, duration: 90, delay: 330, yoyo: true });
  }
  /** A right answer strikes: the hero jumps, and light flies at the boss. */
  strike() {
    if (!this.ready || this.down) return;
    this.settle();
    const { boss, hero, o } = this, d = this.dpr, x = boss.x, y = boss.y - this.state.boss.tall * d * 0.5;
    const land = () => { this.burst(x, y, 34); if (o.calm) return; this.cameras.main.shake(160, 0.004); this.parts.forEach((p) => p.setTintMode(Phaser.TintModes.FILL).setTint(0xffffff)); this.time.delayedCall(90, () => this.parts.forEach((p) => p.setTintMode(Phaser.TintModes.MULTIPLY).clearTint())); this.tweens.add({ targets: boss, angle: 4, duration: 80, yoyo: true, repeat: 1, onComplete: () => boss.setAngle(0) }); };
    if (o.calm) return land();
    moveHero(hero, "jump", false);
    this.tweens.add({ targets: hero, y: hero.y - 26 * d, duration: 170, yoyo: true, ease: "Quad.easeOut", onComplete: () => moveHero(hero, "idle", false) });
    const bolt = this.add.image(hero.x, hero.y - this.state.hero.tall * d * 0.6, "props", "spark-star").setBlendMode(ADD).setScale(0.8 * d);
    this.tweens.add({ targets: bolt, x, y, angle: 540, duration: 300, delay: 90, onComplete: () => { bolt.destroy(); land(); } });
  }
  private lie(ms: number) {
    this.jaw?.stop();
    this.tweens.killTweensOf([...this.parts.values(), this.boss]);
    const eyes = this.parts.get("eyes"), jaw = this.parts.get("jaw");
    eyes?.setVisible(false);
    if (jaw) this.gape = 2;
    this.parts.forEach((p, n) => { if (n === "head" || n === "jaw") this.tweens.add({ targets: p, angle: -9, duration: ms || 1 }); if (n.startsWith("arm")) this.tweens.add({ targets: p, angle: n === "arm-left" ? -22 : 22, duration: ms || 1 }); });
    this.tweens.add({ targets: this.boss, scaleY: this.scaleOf() * 0.86, alpha: 0.72, duration: ms || 1, ease: "Bounce.easeOut" });
    this.aura.setVisible(false);
  }
  /** The defence is gone, the boss gives in, and daylight returns to the land. */
  private defeat() {
    this.raise(0, true);
    this.down = true;
    this.settle();
    const { boss, hero, o } = this, d = this.dpr, y = boss.y - this.state.boss.tall * d * 0.5;
    this.tweens.add({ targets: this.gloom, alpha: 0.08, duration: o.calm ? 1 : 2200 });
    for (let i = 0; i < (o.calm ? 1 : 6); i++) this.time.delayedCall(i * 170, () => this.burst(boss.x + Math.sin(i * 7) * 50 * d, y + Math.cos(i * 5) * 50 * d, 40));
    this.time.delayedCall(o.calm ? 1 : 900, () => this.lie(700));
    if (o.calm) return;
    this.cameras.main.shake(700, 0.007);
    this.tweens.add({ targets: hero, y: hero.y - 34 * d, duration: 260, yoyo: true, repeat: 4, delay: 1300, ease: "Quad.easeOut" });
  }
}
