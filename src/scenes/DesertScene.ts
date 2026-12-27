// The Phaser drawing of Search Desert.
import * as Phaser from "phaser";
import { FRAMES, type HeroId } from "@/content/heroes";
import type { Mission } from "@/game/search-desert/search";
import { createHeroMoves, loadHero, moveHero } from "./heroSprite";

export type ViewState = { mission: Mission | null; selected: number };
export type ViewOptions = { font: string; reducedMotion: boolean; hero: HeroId; onPick: (index: number) => void };

type Door = {
  index: number;
  x: number;
  root: Phaser.GameObjects.Container;
  slab: Phaser.GameObjects.Image;
  scroll: Phaser.GameObjects.Text;
};

const SAND = 0xdcb878;
/** Draws a Mission. It decides nothing: it only shows the state it is given. */
export class DesertScene extends Phaser.Scene {
  private view: ViewState = { mission: null, selected: 0 };
  private seen: Mission | null = null;
  private ready = false;
  /** Sky and land by day. The night pictures lie on top and fade in. */
  private back: Phaser.GameObjects.Image[] = [];
  private night: Phaser.GameObjects.Image[] = [];
  private sun!: Phaser.GameObjects.Image;
  private front!: Phaser.GameObjects.Graphics;
  private explorer!: Phaser.GameObjects.Sprite;
  private scarab!: Phaser.GameObjects.Image;
  /** The hero's weapon, all that shows once the sand wins. */
  private token!: Phaser.GameObjects.Image;
  private dust!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private doors: Door[] = [];
  private doorsKey = "";
  private range = { lo: 0, hi: 999 };
  /** Animated values: time of day and sand height, both 0 to 1. */
  private mood = { dusk: 0, sand: 0 };
  private drawnDusk = -1;
  private walkTo = -1;

  constructor(private options: ViewOptions, private dpr: number) {
    super("desert");
  }

  preload() {
    for (const part of ["sky", "land"]) for (const time of ["day", "night"]) this.load.image(`${part}-${time}`, `/art/desert/desert-${part}-${time}.webp`);
    this.load.image("sun", "/art/worlds/sun.webp");
    this.load.image("frame", "/art/desert/tomb.webp");
    this.load.image("slab", "/art/desert/tomb-door.webp");
    loadHero(this, this.options.hero);
    this.load.image("scarab", "/art/desert/scarab.webp");
  }

  create() {
    const dot = this.make.graphics({}, false);
    dot.fillStyle(0xffffff).fillRect(0, 0, 16, 16).generateTexture("dot", 16, 16).destroy();
    const picture = (name: string) => this.add.image(0, 0, name).setOrigin(0.5, 1);
    this.back = [picture("sky-day"), picture("sky-night")];
    this.sun = this.add.image(0, 0, "sun");
    this.back.push(picture("land-day"), picture("land-night"));
    this.night = [this.back[1], this.back[3]];
    this.scarab = this.add.image(0, 0, "scarab").setOrigin(0.5, 1).setDepth(6);
    this.explorer = this.add.sprite(0, 0, "hero").setOrigin(0.5, 0.965).setDepth(5);
    createHeroMoves(this);
    moveHero(this.explorer, "idle", this.options.reducedMotion);
    this.dust = this.add.particles(0, 0, "dot", {
      emitting: false, lifespan: 700, speed: { min: 40 * this.dpr, max: 160 * this.dpr }, angle: { min: 200, max: 340 },
      gravityY: 260 * this.dpr, scale: { start: 0.9 * this.dpr, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0xf7cf85, SAND, 0xd98f3a],
    }).setDepth(7);
    this.sparks = this.add.particles(0, 0, "dot", {
      emitting: false, lifespan: 1700, speed: { min: 160 * this.dpr, max: 460 * this.dpr }, angle: { min: 225, max: 315 },
      gravityY: 420 * this.dpr, scale: { start: 0.7 * this.dpr, end: 0.1 }, tint: [0xffe27a, 0xff5a2a, 0x7fe0d6, 0xffffff],
    }).setDepth(9);
    this.front = this.add.graphics().setDepth(8);
    this.token = this.add.image(0, 0, "hero", FRAMES.token).setOrigin(0.5, 0.75).setDepth(7).setVisible(false);
    this.scale.on("resize", this.relayout, this);
    this.events.once("shutdown", () => this.scale.off("resize", this.relayout, this));
    this.ready = true;
    this.relayout();
  }

  show(view: ViewState) {
    this.view = view;
    if (this.ready) this.sync();
  }

  // ---- sizes -------------------------------------------------------------

  private get w() { return this.scale.width; }
  private get h() { return this.scale.height; }
  private get ground() { return this.h * 0.86; }
  private get slots() { return this.w / this.dpr < 640 ? 5 : 9; }
  private get doorH() { return Math.min(this.h * 0.44, (this.w / this.slots) * 1.3); }
  private ms(t: number) { return this.options.reducedMotion ? 1 : t; }

  private relayout() {
    if (!this.ready) return;
    this.drawnDusk = -1;
    this.doorsKey = "";
    this.walkTo = -1;
    // Cover the whole scene, keeping the dunes at the bottom.
    this.back.forEach((p) => p.setPosition(this.w / 2, this.h).setScale(Math.max(this.w / p.width, this.h / p.height)));
    this.sun.setScale(this.back[0].scale);
    this.explorer.setScale((this.doorH * 0.84) / this.explorer.height);
    this.scarab.setScale((this.doorH * 0.2) / this.scarab.height);
    this.token.setScale(this.explorer.scale);
    this.sync();
  }

  // ---- reacting to the mission -------------------------------------------

  private sync() {
    const { mission: m } = this.view;
    const before = this.seen;
    this.seen = m;
    const fresh = !!m && m.event === "start" && before !== m;
    if (!m || fresh) this.token.setVisible(false);

    const buried = !!m && !!before && m !== before && m.event === "buried";
    if (buried) this.sinkDoors(m.lo, m.hi);
    this.range = m ? { lo: m.lo, hi: m.hi } : { lo: 0, hi: 999 };
    this.layDoors(buried ? 420 : 0);

    const last = m?.openings[m.openings.length - 1];
    const opened = m && m !== before && last && (m.phase !== "choose") && last !== before?.openings[before.openings.length - 1];
    if (opened) this.openDoor(last.index);

    const used = m ? 1 - m.torches / m.maxTorches : 0;
    const lost = m?.phase === "lost";
    this.tweens.killTweensOf(this.mood);
    this.tweens.add({
      targets: this.mood, dusk: used, sand: lost ? 1 : used * 0.42,
      duration: this.ms(lost ? 2400 : 700), delay: this.ms(lost ? 500 : 0), ease: "Sine.easeInOut",
    });

    this.walk();
    this.moveScarab(m);
    if (m && m !== before && m.event === "wrong-side") this.cameras.main.shake(this.ms(260), 0.006);
    if (m && m !== before && m.phase === "won") {
      this.time.delayedCall(this.ms(500), () => this.sparks.explode(this.options.reducedMotion ? 0 : 90, this.doorX(m.targetIndex), this.ground - this.doorH * 0.5));
    }
    if (m && m !== before && lost) {
      this.time.delayedCall(this.ms(2700), () => {
        if (this.view.mission?.phase !== "lost") return;
        this.token.setVisible(true).setAngle(-9).setAlpha(0);
        this.tweens.add({ targets: this.token, alpha: 1, duration: this.ms(400) });
      });
    }
  }

  /** Evenly spaced tombs from the live range, with the chosen one always among them. */
  private sample(): number[] {
    const { lo, hi } = this.range;
    const count = Math.min(this.slots, hi - lo + 1);
    const picks = Array.from({ length: count }, (_, k) => (count === 1 ? lo : Math.floor(lo + ((hi - lo) * k) / (count - 1))));
    const { mission: m, selected } = this.view;
    if (m && selected >= lo && selected <= hi && !picks.includes(selected)) {
      let near = 0;
      picks.forEach((p, k) => { if (Math.abs(p - selected) < Math.abs(picks[near] - selected)) near = k; });
      picks[near] = selected;
    }
    return picks;
  }

  private layDoors(delay: number) {
    const picks = this.sample();
    const m = this.view.mission;
    const key = `${picks.join()}|${m ? m.targetIndex : "-"}`;
    if (key === this.doorsKey) return;
    // Only the chosen tomb changed: swap in place, with no entrance animation.
    const quiet = this.doorsKey !== "" && delay === 0 && this.doors.length === picks.length;
    this.doorsKey = key;
    this.doors.forEach((d) => d.root.destroy());
    const slot = this.w / picks.length;
    const s = this.doorH / 290;
    const width = Math.min(slot, this.doorH * 1.25);
    const start = (this.w - width * picks.length) / 2;
    this.doors = picks.map((index, k) => {
      const x = start + width * (k + 0.5);
      const frame = this.add.image(0, 0, "frame").setOrigin(0.5, 1).setDisplaySize(200 * s, 290 * s);
      const slab = this.add.image(0, -186 * s, "slab").setOrigin(0.5, 0).setDisplaySize(121 * s, 187 * s);
      const text = (y: number, size: number, color: string, value: string) =>
        this.add.text(0, y, value, { fontFamily: this.options.font, fontSize: `${Math.round(size)}px`, color }).setOrigin(0.5);
      const label = text(-219 * s, 46 * s, "#4a1c0c", m ? String(index + 1) : "");
      const scroll = text(-138 * s, 48 * s, "#ffe9b8", m ? String(m.values[index]) : "").setVisible(false);
      const root = this.add.container(x, this.ground, [frame, scroll, slab, label]).setDepth(3);
      frame.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        if (this.view.mission?.phase === "choose") this.options.onPick(index);
      });
      if (m && m.phase !== "choose" && m.openings[m.openings.length - 1]?.index === index) {
        slab.scaleY *= 0.08;
        scroll.setVisible(true);
      }
      if (!quiet) {
        root.y = this.ground + this.doorH;
        this.tweens.add({ targets: root, y: this.ground, duration: this.ms(520), delay: this.ms(delay + k * 35), ease: "Back.easeOut", easeParams: [0.8] });
      }
      return { index, x, root, slab, scroll };
    });
  }

  private sinkDoors(lo: number, hi: number) {
    // Leave copies of the buried tombs behind to sink while the new row rises.
    for (const d of this.doors) {
      if (d.index >= lo && d.index <= hi) continue;
      const ghost = this.add.image(d.x, this.ground, "frame").setOrigin(0.5, 1).setDepth(4);
      ghost.setDisplaySize((this.doorH * 200) / 290, this.doorH);
      this.tweens.add({ targets: ghost, y: this.ground + this.doorH * 1.05, duration: this.ms(520), ease: "Quad.easeIn", onComplete: () => ghost.destroy() });
      if (!this.options.reducedMotion) this.dust.explode(16, d.x, this.ground);
    }
  }

  private openDoor(index: number) {
    const d = this.doors.find((x) => x.index === index);
    if (!d) return;
    d.slab.setScale((this.doorH / 290) * 0.5);
    d.scroll.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: d.slab, scaleY: d.slab.scaleY * 0.08, duration: this.ms(480), delay: this.ms(120), ease: "Cubic.easeInOut" });
    this.tweens.add({ targets: d.scroll, alpha: 1, duration: this.ms(300), delay: this.ms(420) });
    if (!this.options.reducedMotion) this.dust.explode(10, d.x, this.ground);
  }

  private doorX(index: number) {
    return this.doors.find((d) => d.index === index)?.x ?? this.w / 2;
  }

  private walk() {
    const m = this.view.mission;
    const target = m ? this.doorX(this.view.selected) : this.w * 0.5;
    const gap = this.doorH * 0.42;
    // Stand to the left of the tomb, or to its right at the edge of the screen.
    const x = target - gap < this.explorer.displayWidth * 0.5 ? target + gap : target - gap;
    this.explorer.y = this.ground + this.h * 0.03;
    if (x === this.walkTo) return;
    if (this.walkTo < 0) this.explorer.x = x;
    this.walkTo = x;
    this.tweens.killTweensOf(this.explorer);
    this.explorer.setFlipX(x < this.explorer.x - 1);
    moveHero(this.explorer, "walk", this.options.reducedMotion);
    const time = this.ms(Phaser.Math.Clamp((Math.abs(x - this.explorer.x) / this.w) * 1100, 160, 900));
    this.tweens.add({ targets: this.explorer, x, duration: time, ease: "Sine.easeInOut", onComplete: () => { this.explorer.setFlipX(false); moveHero(this.explorer, "idle", this.options.reducedMotion); } });
  }

  /** The rival checks one tomb per torch, so it is left behind once the row zooms in. */
  private moveScarab(m: Mission | null) {
    const steps = m ? m.openings.length : 0;
    const visible = !m || m.lo <= steps;
    this.scarab.y = this.ground + this.h * 0.035;
    const x = this.w * 0.03 + this.scarab.displayWidth * 0.5 + steps * 3 * this.dpr;
    this.tweens.add({ targets: this.scarab, x, alpha: visible ? 1 : 0, duration: this.ms(500) });
  }

  // ---- painting ----------------------------------------------------------

  update(time: number) {
    if (Math.abs(this.mood.dusk - this.drawnDusk) > 0.002) this.paintBack();
    this.paintSand(this.options.reducedMotion ? 0 : time);
  }

/** Fades from day to night as torches burn out, while the sun goes down behind the dunes. */
  private paintBack() {
    const t = (this.drawnDusk = this.mood.dusk);
    this.night.forEach((picture) => picture.setAlpha(t));
    this.sun.setPosition(this.w * 0.84, this.h * (0.3 + 0.42 * t)).setTint(t > 0.5 ? 0xffc070 : 0xffffff);
  }

  /** The rising sand, drawn in square steps so that it matches the pixel art. */
  private paintSand(time: number) {
    const { w, h } = this;
    const base = this.ground + h * 0.05;
    const full = this.ground - this.explorer.displayHeight * 1.02;
    const y = base + (full - base) * this.mood.sand;
    const amp = h * (0.008 + 0.012 * this.mood.sand);
    const px = Math.max(2, Math.round(this.back[0].scale * 3)); // The size of one drawn pixel.
    const at = (x: number) => Math.round((y + Math.sin((x / w) * 9 + time / 1400) * amp + Math.sin((x / w) * 4 - time / 2300) * amp) / px) * px;
    const g = this.front.clear();
    for (let x = 0; x < w; x += px * 2) {
      const top = at(x);
      g.fillStyle(0xfff0bd).fillRect(x, top - px * 2, px * 2, px);
      g.fillStyle(0xf0cf86).fillRect(x, top - px, px * 2, px * 2);
      g.fillStyle(SAND).fillRect(x, top + px, px * 2, h);
    }
    if (this.token.visible) this.token.setPosition(this.explorer.x, at(this.explorer.x) - 2 * this.dpr);
  }
}
