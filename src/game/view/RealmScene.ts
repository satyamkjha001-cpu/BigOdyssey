import * as Phaser from "phaser";
import type { Theme } from "../world/missions";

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
export type RealmOptions = { font: string; reducedMotion: boolean; theme: Theme; onReach: (index: number) => void; onPick: (index: number) => void };
export type Pad = { left: boolean; right: boolean; jump: boolean };

const LOOKS = {
  meadow: { top: 0x2f9fb0, low: 0xd9f2c9, far: 0xa9d18a, mid: 0x86bb5e, near: 0x6aa043, ground: 0x5b8f38, edge: 0xa9c95a, soil: 0x7a5232, sun: 0xfff3bd },
  desert: { top: 0x138f9b, low: 0xf9dfa6, far: 0xf0cd86, mid: 0xe6b35f, near: 0xd99c45, ground: 0xe0a64a, edge: 0xffd98c, soil: 0xa8682c, sun: 0xfff0b0 },
};
/** The world is laid out in fixed units and zoomed to fit any screen. */
const HEIGHT = 500;
const GROUND = 450;
const GAP = 230;
const FIRST = 330;
const LEDGES = [0, 0, 90, 0, 120, 60, 0, 100, 0, 70];
const STONE = { w: 92, h: 115 };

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
  private layers: { g: Phaser.GameObjects.Graphics; fx: number; fy: number }[] = [];
  private celebrated = false;

  constructor(private options: RealmOptions, initial: RealmState) {
    super({ key: "realm", physics: { default: "arcade", arcade: { gravity: { x: 0, y: 1500 } } } });
    this.state = initial;
  }

  private get worldWidth() { return FIRST * 2 + GAP * (this.state.values.length - 1); }

  preload() {
    this.load.svg("explorer", "/art/explorer.svg");
    this.load.svg("stone", "/art/stone.svg");
  }

  create() {
    const look = LOOKS[this.options.theme];
    const width = this.worldWidth;
    const dot = this.make.graphics({}, false);
    dot.fillStyle(0xffffff).fillCircle(6, 6, 6).generateTexture("dot", 12, 12).destroy();
    this.paint(look, width);

    const floors = this.physics.add.staticGroup();
    const floor = (x: number, y: number, w: number, h: number) => {
      const r = this.add.rectangle(x, y, w, h).setOrigin(0.5, 0).setVisible(false);
      floors.add(r);
      // Ledges can be jumped through from below.
      const body = r.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    };
    floor(width / 2, GROUND, width, 90);

    const g = this.add.graphics().setDepth(2);
    this.stones = this.state.values.map((_, i) => {
      const x = FIRST + i * GAP;
      const y = GROUND - LEDGES[i % LEDGES.length];
      if (y < GROUND) {
        floor(x, y, 170, 22);
        g.fillStyle(look.soil).fillRoundedRect(x - 85, y, 170, 26, 12);
        g.fillStyle(look.edge).fillRoundedRect(x - 85, y, 170, 11, 5);
      }
      const body = this.add.image(0, 0, "stone").setOrigin(0.5, 1).setDisplaySize(STONE.w, STONE.h);
      if (this.options.theme === "desert") body.setTint(0xffd9a0);
      const text = this.add.text(0, -STONE.h * 0.54, "?", { fontFamily: this.options.font, fontSize: "28px", color: "#ffe27a", resolution: 3 }).setOrigin(0.5);
      const label = this.add.text(0, -STONE.h - 20, `index ${i}`, { fontFamily: this.options.font, fontSize: "17px", color: "#ffffff", backgroundColor: "#4a2d18", padding: { x: 9, y: 4 }, resolution: 3 }).setOrigin(0.5);
      const root = this.add.container(x, y, [body, text, label]).setDepth(3);
      body.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.options.onPick(i));
      return { x, y, text, body, root };
    });

    this.marker = this.add.graphics().setDepth(4);
    this.hero = this.physics.add.sprite(110, GROUND - 60, "explorer").setDepth(6);
    this.hero.setScale(0.24);
    this.hero.body.setSize(130, 400).setOffset(75, 38);
    this.hero.setCollideWorldBounds(true);
    this.physics.add.collider(this.hero, floors);
    this.physics.world.setBounds(0, -400, width, 400 + HEIGHT);
    this.sparks = this.add.particles(0, 0, "dot", {
      emitting: false, lifespan: 900, speed: { min: 80, max: 300 }, angle: { min: 220, max: 320 }, gravityY: 500,
      scale: { start: 0.8, end: 0 }, tint: [0xffe27a, 0xff5a2a, 0xffffff],
    }).setDepth(9);

    // No key capture: typing elsewhere on the page must keep working.
    this.keys = this.input.keyboard!.addKeys({ left: "LEFT", right: "RIGHT", up: "UP", a: "A", d: "D", w: "W", space: "SPACE", shift: "SHIFT" }, false) as typeof this.keys;
    this.cameras.main.startFollow(this.hero, true, 0.12, 0.12);
    this.fit();
    this.scale.on("resize", this.fit, this);
    this.events.once("shutdown", () => this.scale.off("resize", this.fit, this));
    this.ready = true;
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
    for (const { g, fx, fy } of this.layers) g.setPosition(((this.scale.width - view) / 2) * (1 - fx), ((this.scale.height - HEIGHT) / 2) * (1 - fy));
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
      this.marker.lineStyle(6, color).strokeRoundedRect(s.x - STONE.w / 2 - 6, s.y - STONE.h - 4, STONE.w + 12, STONE.h + 8, 26);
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
      this.hero.body.setAllowGravity(free);
    }
    if (!free && at !== null && at !== this.sentTo) this.send(at);
  }

  private pop(s: Stone) {
    if (this.options.reducedMotion) return;
    this.tweens.add({ targets: s.text, scale: { from: 1.7, to: 1 }, duration: 260, ease: "Back.easeOut" });
    this.sparks.explode(8, s.x, s.y - STONE.h * 0.6);
  }

  /** Walks, or leaps when it's far, to stand beside a stone. */
  private send(i: number) {
    this.sentTo = i;
    const s = this.stones[i];
    const x = s.x - 64;
    const y = s.y - this.hero.displayHeight * 0.5;
    const from = { x: this.hero.x, y: this.hero.y };
    this.hero.body.setAllowGravity(false);
    this.hero.setVelocity(0, 0);
    this.hero.setFlipX(x < from.x - 2);
    const far = Math.abs(x - from.x);
    const arc = Math.abs(y - from.y) > 4 || far > GAP * 1.5 ? 90 : 0;
    this.tweens.killTweensOf(this.hero);
    this.tweens.addCounter({
      from: 0, to: 1, duration: this.options.reducedMotion ? 1 : Phaser.Math.Clamp(far * 1.9, 250, 900), ease: "Sine.easeInOut",
      onUpdate: (t) => {
        if (this.sentTo !== i) return;
        const k = t.getValue() ?? 1;
        this.hero.setPosition(from.x + (x - from.x) * k, from.y + (y - from.y) * k - Math.sin(Math.PI * k) * arc);
      },
      onComplete: () => { if (this.sentTo === i) this.hero.setFlipX(false); },
    });
  }

  update(time: number) {
    if (!this.state.free) return;
    const { keys: k, pad, hero } = this;
    const left = k.left.isDown || k.a.isDown || pad.left;
    const right = k.right.isDown || k.d.isDown || pad.right;
    const jump = k.up.isDown || k.w.isDown || k.space.isDown || pad.jump;
    const speed = k.shift.isDown ? 420 : 270;
    hero.setVelocityX(left === right ? 0 : left ? -speed : speed);
    if (left !== right) hero.setFlipX(left);
    const grounded = hero.body.blocked.down;
    if (jump && grounded) hero.setVelocityY(-700);
    hero.setAngle(left !== right && grounded && !this.options.reducedMotion ? Math.sin(time / (speed > 300 ? 45 : 70)) * 5 : 0);

    const at = this.stones.findIndex((s) => Math.abs(s.x - hero.x) < 70 && Math.abs(hero.body.bottom - s.y) < 14);
    if (at !== this.near) {
      this.near = at;
      if (at >= 0) this.options.onReach(at);
    }
  }

  // ---- painting ----------------------------------------------------------

  private paint(look: (typeof LOOKS)["meadow"], width: number) {
    const reach = 1600;
    const sky = this.add.graphics().setScrollFactor(0);
    sky.fillGradientStyle(look.top, look.top, look.low, look.low, 1).fillRect(-reach, -200, reach * 2 + 1600, HEIGHT + 400);
    sky.fillStyle(look.sun, 0.25).fillCircle(520, 130, 84).fillStyle(look.sun).fillCircle(520, 130, 54);
    this.layers = [{ g: sky, fx: 0, fy: 0 }];
    const hills = (factor: number, y: number, amp: number, wave: number, color: number) => {
      const g = this.add.graphics().setScrollFactor(factor, 1);
      const pts = [new Phaser.Math.Vector2(-reach, HEIGHT + 200)];
      for (let x = -reach; x <= width + reach; x += 40) pts.push(new Phaser.Math.Vector2(x, y + Math.sin(x / wave) * amp + Math.sin(x / wave / 2.7) * amp));
      pts.push(new Phaser.Math.Vector2(width + reach, HEIGHT + 200));
      g.fillStyle(color).fillPoints(pts, true);
      this.layers.push({ g, fx: factor, fy: 1 });
    };
    hills(0.25, 300, 26, 170, look.far);
    const scenery = this.add.graphics().setScrollFactor(0.45, 1);
    this.layers.push({ g: scenery, fx: 0.45, fy: 1 });
    for (let i = 0, x = 60; x < width; i++, x += 330) {
      if (this.options.theme === "desert") {
        const s = 90 + (i % 3) * 30;
        scenery.fillStyle(0xf3cf8e).fillTriangle(x - s, 400, x, 400 - s * 1.1, x + s * 0.3, 400);
        scenery.fillStyle(0xd0954e).fillTriangle(x + s * 0.3, 400, x, 400 - s * 1.1, x + s, 400);
      } else {
        const h = 60 + (i % 3) * 18;
        scenery.fillStyle(0xfff1cf).fillRect(x, 385 - h, 62, h + 30).fillStyle(0xdcc293).fillRect(x + 42, 385 - h, 20, h + 30);
        scenery.fillStyle(i % 2 ? 0x0b6a75 : 0xc92f1b).fillTriangle(x - 10, 386 - h, x + 31, 344 - h, x + 72, 386 - h);
        scenery.fillStyle(0x5a3015).fillRect(x + 14, 372, 18, 34);
        scenery.fillStyle(0x6b4327).fillRect(x + 145, 360, 12, 50).fillStyle(0x4c9145).fillCircle(x + 151, 335, 38).fillStyle(0x7cc05b).fillCircle(x + 143, 327, 28);
      }
    }
    hills(0.45, 398, 12, 150, look.mid);
    hills(0.7, 432, 8, 110, look.near);
    const ground = this.add.graphics();
    ground.fillStyle(look.ground).fillRect(-reach, GROUND, width + reach * 2, 400);
    ground.fillStyle(look.edge).fillRect(-reach, GROUND, width + reach * 2, 12);
  }
}
