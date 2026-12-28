// The Phaser world the player walks through.
import * as Phaser from "phaser";
import type { HeroId } from "@/content/heroes";
import type { Theme } from "@/content/missions";
import { createHeroMoves, loadHero, moveHero } from "./heroSprite";
import { BESIDE, FEEL, HERO, STONE, leapAt, leapTop, towards } from "./motion";

export type RealmState = {
  values: number[];
  /** Positions whose number can be seen. */
  shown: number[];
  /** Free: the player steers. Otherwise the hero is sent to `at`. */
  free: boolean;
  at: number | null;
  best?: number;
  found?: number;
  lo?: number;
  hi?: number;
};
export type RealmOptions = { font: string; reducedMotion: boolean; theme: Theme; hero: HeroId; onReach: (index: number) => void; onPick: (index: number) => void };
export type Pad = { left: boolean; right: boolean; jump: boolean };

const LAND_OF: Record<Theme, string> = { meadow: "array-kingdom", desert: "search-desert" };
/** The world is laid out in fixed units and zoomed to fit any screen. */
const HEIGHT = 500;
const GROUND = 450;
const GAP = 280;
const FIRST = 340;
/** How high the ground under each stone is raised. A hill is as wide as the gap, so neighbours form steps. */
const HILLS = [0, 0, 90, 0, 120, 60, 0, 100, 0, 70];
/** The stone picture is a little larger than its solid part: it includes the grass around its foot. */
const STONE_ART = { w: 92, h: 115 };
const HERO_SCALE = 0.5;
/** How far the middle of the hero's picture is above the soles of the boots. */
const HERO_RISE = 52;

type Stone = { x: number; y: number; text: Phaser.GameObjects.Text; body: Phaser.GameObjects.Image; root: Phaser.GameObjects.Container };

/** A side-view world to walk, run and jump through. Each stone is one element of the array. */
export class RealmScene extends Phaser.Scene {
  readonly pad: Pad = { left: false, right: false, jump: false };
  private state: RealmState;
  private ready = false;
  private hero!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private stones: Stone[] = [];
  private marker!: Phaser.GameObjects.Graphics;
  private keys!: Record<"left" | "right" | "up" | "a" | "d" | "w" | "space" | "shift", Phaser.Input.Keyboard.Key>;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private near = -1;
  private sentTo: number | null = null;
  private wasFree = true;
  /** When the hero last stood on something, and when jump was last pressed. */
  private stoodAt = -1e9;
  private pressedAt = -1e9;
  private wasPressed = false;
  private fallSpeed = 0;
  private dust!: Phaser.GameObjects.Particles.ParticleEmitter;
  private layers: { art: Phaser.GameObjects.TileSprite | Phaser.GameObjects.Image; x: number; y: number; fx: number; fy: number }[] = [];
  private celebrated = false;

  constructor(private options: RealmOptions, initial: RealmState) {
    super({ key: "realm", physics: { default: "arcade", arcade: { gravity: { x: 0, y: FEEL.gravity } } } });
    this.state = initial;
  }

  private get worldWidth() { return FIRST * 2 + GAP * (this.state.values.length - 1); }

  preload() {
    loadHero(this, this.options.hero);
    const { theme } = this.options;
    this.load.image("sky", `/art/worlds/realm-${theme}-sky.webp`);
    // The same scenery that stands behind the player's code later on.
    for (const layer of ["far", "mid", "ground"]) this.load.image(layer, `/art/show/${LAND_OF[theme]}/${layer}.webp`);
    this.load.image("sun", "/art/worlds/sun.webp");
    this.load.image("stone", `/art/worlds/stone-${theme}.webp`);
    this.load.image("hill", `/art/worlds/hill-${theme}.webp`);
  }

  create() {
    const width = this.worldWidth;
    const dot = this.make.graphics({}, false);
    dot.fillStyle(0xffffff).fillRect(0, 0, 12, 12).generateTexture("dot", 12, 12).destroy();
    this.paint(width);

    // Everything solid. The hero is stopped from every side: nothing can be walked or jumped through.
    const solids = this.physics.add.staticGroup();
    const solid = (x: number, top: number, w: number, h: number) => solids.add(this.add.rectangle(x, top, w, h).setOrigin(0.5, 0).setVisible(false));
    solid(width / 2, GROUND, width, 90);

    this.stones = this.state.values.map((_, i) => {
      const x = FIRST + i * GAP;
      const y = GROUND - HILLS[i % HILLS.length];
      if (y < GROUND) {
        solid(x, y, GAP, GROUND - y);
        const hill = this.add.image(x, y - 4, "hill").setOrigin(0.5, 0).setScale(0.5).setDepth(2);
        hill.setCrop(0, 0, hill.width, (GROUND - y + 8) * 2); // Only the part above the ground.
      }
      solid(x, y - STONE.h, STONE.w, STONE.h);
      const body = this.add.image(0, 0, "stone").setOrigin(0.5, 1).setDisplaySize(STONE_ART.w, STONE_ART.h);
      const text = this.add.text(0, -STONE_ART.h * 0.55, "?", { fontFamily: this.options.font, fontSize: "34px", color: "#ffe27a", resolution: 3 }).setOrigin(0.5);
      const label = this.add.text(0, -21, `index ${i}`, { fontFamily: this.options.font, fontSize: "20px", color: "#ffffff", backgroundColor: "#172033", padding: { x: 6, y: 0 }, resolution: 3 }).setOrigin(0.5);
      const root = this.add.container(x, y, [body, text, label]).setDepth(3);
      body.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.options.onPick(i));
      return { x, y, text, body, root };
    });

    this.marker = this.add.graphics().setDepth(4);
    this.hero = this.physics.add.sprite(110, GROUND - 60, "hero").setDepth(6);
    this.hero.setScale(HERO_SCALE);
    // The solid part is the body only, so the cape and weapon never catch on ledges.
    this.hero.body.setSize(HERO.w / HERO_SCALE, HERO.h / HERO_SCALE).setOffset(64, 24);
    this.hero.setMaxVelocity(FEEL.run, FEEL.topFall);
    createHeroMoves(this);
    moveHero(this.hero, "idle", this.options.reducedMotion);
    this.hero.setCollideWorldBounds(true);
    this.physics.add.collider(this.hero, solids);
    this.physics.world.setBounds(0, -400, width, 400 + HEIGHT);
    this.sparks = this.add.particles(0, 0, "dot", {
      emitting: false, lifespan: 900, speed: { min: 80, max: 300 }, angle: { min: 220, max: 320 }, gravityY: 500,
      scale: { start: 0.8, end: 0 }, tint: [0xffe27a, 0xff5a2a, 0xffffff],
    }).setDepth(9);

    this.dust = this.add.particles(0, 0, "dot", { emitting: false, lifespan: 380, speed: { min: 20, max: 90 }, angle: { min: 190, max: 350 }, scale: { start: 0.7, end: 0 }, alpha: 0.7, tint: this.options.theme === "desert" ? 0xf6dfa4 : 0xd9e8b8 }).setDepth(7);

    // No key capture: typing elsewhere on the page must keep working.
    this.keys = this.input.keyboard!.addKeys({ left: "LEFT", right: "RIGHT", up: "UP", a: "A", d: "D", w: "W", space: "SPACE", shift: "SHIFT" }, false) as typeof this.keys;
    this.cameras.main.startFollow(this.hero, true, 0.12, 0.12);
    this.fit();
    this.scale.on("resize", this.fit, this);
    this.events.once("shutdown", () => this.scale.off("resize", this.fit, this));
    this.ready = true;
    this.steer(this.state.free);
    this.wasFree = this.state.free;
    this.sync();
  }

  show(state: RealmState) {
    this.state = state;
    if (this.ready) this.sync();
  }

  private fit() {
    const zoom = this.scale.height / HEIGHT;
    const camera = this.cameras.main;
    camera.setZoom(zoom);
    const view = this.scale.width / zoom;
    const spare = Math.max(0, view - this.worldWidth) / 2;
    // The camera zooms around its centre, so slower layers need shifting to line up again.
    for (const { art, x, y, fx, fy } of this.layers) art.setPosition(x + ((this.scale.width - view) / 2) * (1 - fx), y + ((this.scale.height - HEIGHT) / 2) * (1 - fy));
    camera.setBounds(-spare, 0, Math.max(this.worldWidth, view), HEIGHT);
  }

  private sync() {
    const { values, shown, at, free, best, found, lo, hi } = this.state;
    this.stones.forEach((s, i) => {
      const visible = shown.includes(i);
      const next = visible ? String(values[i]) : "?";
      if (s.text.text !== next) {
        s.text.setText(next);
        if (visible) this.pop(s);
      }
      const out = (lo !== undefined && i < lo) || (hi !== undefined && i > hi);
      s.root.setAlpha(out ? 0.35 : 1);
    });
    this.marker.clear();
    const ring = (i: number, color: number) => {
      const s = this.stones[i];
      this.marker.lineStyle(6, color).strokeRect(s.x - STONE.w / 2 - 6, s.y - STONE.h - 4, STONE.w + 12, STONE.h + 8);
    };
    if (best !== undefined) ring(best, 0xffe27a);
    if (found !== undefined) {
      ring(found, 0xff5a2a);
      if (!this.celebrated && !this.options.reducedMotion) this.sparks.explode(50, this.stones[found].x, this.stones[found].y - STONE.h);
    }
    this.celebrated = found !== undefined;

    if (free !== this.wasFree) {
      this.wasFree = free;
      this.sentTo = null;
      this.steer(free);
    }
    if (!free && at !== null && at !== this.sentTo) this.send(at);
  }

  private pop(s: Stone) {
    if (this.options.reducedMotion) return;
    this.tweens.add({ targets: s.text, scale: { from: 1.7, to: 1 }, duration: 260, ease: "Back.easeOut" });
    this.sparks.explode(8, s.x, s.y - STONE.h * 0.6);
  }

  /** Hands the hero to the player, or takes over. While the game steers, leapAt() keeps the hero clear of the stones. */
  private steer(free: boolean) {
    this.hero.setVelocity(0, 0);
    this.hero.body.setAllowGravity(free);
    this.hero.body.checkCollision.none = !free;
  }

  /** Sends the hero to stand beside a stone: on foot when the way is clear, otherwise in a leap over the stones between. */
  private send(i: number) {
    this.sentTo = i;
    const from = { x: this.hero.x, y: this.hero.y + HERO_RISE };
    const to = { x: this.stones[i].x - BESIDE, y: this.stones[i].y };
    const top = leapTop(from, to, this.stones) ?? (Math.abs(to.y - from.y) > 4 ? Math.min(to.y, from.y) - 40 : null);
    const still = this.options.reducedMotion;
    const far = Math.abs(to.x - from.x);
    this.hero.setVelocity(0, 0);
    this.hero.setFlipX(to.x < from.x - 2);
    if (top === null) moveHero(this.hero, "walk", still);
    else { moveHero(this.hero, "jump", still); if (!still) this.dust.explode(8, from.x, from.y); }
    this.tweens.addCounter({
      from: 0, to: 1, duration: still ? 1 : Phaser.Math.Clamp(far * 2.2, 300, 950),
      onUpdate: (t) => {
        if (this.sentTo !== i) return;
        const k = t.getValue() ?? 1;
        const p = top === null ? { x: from.x + (to.x - from.x) * k, y: to.y } : leapAt(from, to, top, k);
        this.hero.setPosition(p.x, p.y - HERO_RISE);
      },
      onComplete: () => {
        if (this.sentTo !== i) return;
        this.hero.setFlipX(false);
        moveHero(this.hero, "idle", still);
        if (top !== null && !still) this.dust.explode(8, to.x, to.y);
      },
    });
  }

  /** Runs every frame while the player is steering: read the controls, move, and report a stone when it is reached. */
  update(time: number, delta: number) {
    if (!this.state.free) return;
    const { keys: k, pad, hero } = this;
    const still = this.options.reducedMotion;
    const left = k.left.isDown || k.a.isDown || pad.left;
    const right = k.right.isDown || k.d.isDown || pad.right;
    const jump = k.up.isDown || k.w.isDown || k.space.isDown || pad.jump;
    const speed = k.shift.isDown ? FEEL.run : FEEL.walk;
    const grounded = hero.body.blocked.down;

    // Speed builds up and fades, instead of switching on and off.
    const wanted = left === right ? 0 : left ? -speed : speed;
    hero.setVelocityX(towards(hero.body.velocity.x, wanted, ((grounded ? FEEL.grip : FEEL.airGrip) * delta) / 1000));
    if (left !== right) hero.setFlipX(left);

    // Forgiving jumps: slightly early and slightly late presses both count.
    if (grounded) this.stoodAt = time;
    if (jump && !this.wasPressed) this.pressedAt = time;
    this.wasPressed = jump;
    // Something solid ahead: hop over it, so nobody gets stuck. The ends of the world don't count.
    const ahead = left ? hero.body.blocked.left && hero.body.left > 2 : hero.body.blocked.right && hero.body.right < this.worldWidth - 2;
    const climb = FEEL.climbs && grounded && left !== right && ahead;
    if (climb || (jump && grounded) || (time - this.pressedAt < FEEL.earlyJump && time - this.stoodAt < FEEL.lateJump)) {
      hero.setVelocityY(-FEEL.jump);
      this.stoodAt = this.pressedAt = -1e9;
      if (!still) this.dust.explode(6, hero.x, hero.body.bottom);
    }
    if (grounded && this.fallSpeed > 300 && !still) this.dust.explode(8, hero.x, hero.body.bottom);
    this.fallSpeed = grounded ? 0 : hero.body.velocity.y;
    // Pushing against a stone looks like standing, not like walking on the spot.
    const moving = Math.abs(hero.body.velocity.x) > 20 && !(hero.body.blocked.left && left) && !(hero.body.blocked.right && right);
    moveHero(hero, !grounded ? "jump" : moving ? "walk" : "idle", still, speed > 300 ? 1.5 : 1);

    // A stone is read from either side, or from on top.
    const feet = hero.body.bottom;
    const at = grounded ? this.stones.findIndex((s) => Math.abs(s.x - hero.x) < BESIDE + 20 && (Math.abs(feet - s.y) < 6 || Math.abs(feet - s.y + STONE.h) < 6)) : this.near;
    if (at !== this.near) {
      this.near = at;
      if (at >= 0) this.options.onReach(at);
    }
  }

  // ---- painting ----------------------------------------------------------

  /**
   * Stacks the drawn layers. Far ones scroll slowly, which gives the world depth.
   * Each layer is a picture that repeats sideways, twice the size it was drawn at, like the hero.
   */
  private paint(width: number) {
    const reach = 1920; // Two repeats beyond each end, for very wide screens.
    const place = (art: Phaser.GameObjects.TileSprite | Phaser.GameObjects.Image, fx: number, fy: number) => {
      art.setOrigin(0).setScrollFactor(fx, fy);
      this.layers.push({ art, x: art.x, y: art.y, fx, fy });
    };
    const strip = (name: string, y: number, height: number, fx: number, fy = 1) => place(this.add.tileSprite(-reach, y, width + reach * 2, height, name), fx, fy);
    strip("sky", 0, 500, 0, 0);
    place(this.add.image(470, 30, "sun").setScale(2 / 3), 0, 0);
    strip("far", 170, 260, 0.25);
    strip("mid", 196, 260, 0.55);
    // Drawn from GROUND - 6 because the grass blades stand a little above the soil.
    this.add.tileSprite(-reach, GROUND - 6, width + reach * 2, 120, "ground").setOrigin(0);
  }
}
