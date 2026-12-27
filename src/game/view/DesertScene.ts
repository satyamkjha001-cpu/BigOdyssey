import * as Phaser from "phaser";
import type { Mission } from "../rules/search";

export type ViewState = { mission: Mission | null; selected: number };
export type ViewOptions = { font: string; reducedMotion: boolean; onPick: (index: number) => void };

type Door = {
  index: number;
  x: number;
  root: Phaser.GameObjects.Container;
  slab: Phaser.GameObjects.Image;
  scroll: Phaser.GameObjects.Text;
};

const SAND = 0xdcb878;
const mix = (a: number, b: number, t: number) => {
  const c = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t);
  return (c(16) << 16) | (c(8) << 8) | c(0);
};

/** Draws a Mission. It decides nothing: it only shows the state it is given. */
export class DesertScene extends Phaser.Scene {
  private view: ViewState = { mission: null, selected: 0 };
  private seen: Mission | null = null;
  private ready = false;
  private back!: Phaser.GameObjects.Graphics;
  private front!: Phaser.GameObjects.Graphics;
  private explorer!: Phaser.GameObjects.Image;
  private scarab!: Phaser.GameObjects.Image;
  private hat!: Phaser.GameObjects.Image;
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
    this.load.svg("frame", "/art/frame.svg");
    this.load.svg("slab", "/art/slab.svg");
    this.load.svg("explorer", "/art/explorer.svg");
    this.load.svg("scarab", "/art/scarab.svg");
    this.load.svg("hat", "/art/hat.svg");
  }

  create() {
    const dot = this.make.graphics({}, false);
    dot.fillStyle(0xffffff).fillCircle(8, 8, 8).generateTexture("dot", 16, 16).destroy();
    this.back = this.add.graphics().setDepth(0);
    this.scarab = this.add.image(0, 0, "scarab").setOrigin(0.5, 1).setDepth(6);
    this.explorer = this.add.image(0, 0, "explorer").setOrigin(0.5, 1).setDepth(5);
    this.dust = this.add.particles(0, 0, "dot", {
      emitting: false, lifespan: 700, speed: { min: 40 * this.dpr, max: 160 * this.dpr }, angle: { min: 200, max: 340 },
      gravityY: 260 * this.dpr, scale: { start: 0.9 * this.dpr, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0xf7cf85, SAND, 0xd98f3a],
    }).setDepth(7);
    this.sparks = this.add.particles(0, 0, "dot", {
      emitting: false, lifespan: 1700, speed: { min: 160 * this.dpr, max: 460 * this.dpr }, angle: { min: 225, max: 315 },
      gravityY: 420 * this.dpr, scale: { start: 0.7 * this.dpr, end: 0.1 }, tint: [0xffe27a, 0xff5a2a, 0x7fe0d6, 0xffffff],
    }).setDepth(9);
    this.front = this.add.graphics().setDepth(8);
    this.hat = this.add.image(0, 0, "hat").setOrigin(0.5, 0.75).setDepth(9).setVisible(false);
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
    this.explorer.setScale((this.doorH * 0.78) / this.explorer.height);
    this.scarab.setScale((this.doorH * 0.2) / this.scarab.height);
    this.hat.setScale((this.doorH * 0.2) / this.hat.height);
    this.sync();
  }

  // ---- reacting to the mission -------------------------------------------

  private sync() {
    const { mission: m } = this.view;
    const before = this.seen;
    this.seen = m;
    const fresh = !!m && m.event === "start" && before !== m;
    if (!m || fresh) this.hat.setVisible(false);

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
        this.hat.setVisible(true).setAngle(-9).setAlpha(0);
        this.tweens.add({ targets: this.hat, alpha: 1, duration: this.ms(400) });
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
      const slab = this.add.image(0, -186 * s, "slab").setOrigin(0.5, 0).setDisplaySize(116 * s, 186 * s);
      const text = (y: number, size: number, color: string, value: string) =>
        this.add.text(0, y, value, { fontFamily: this.options.font, fontSize: `${Math.round(size)}px`, color }).setOrigin(0.5);
      const label = text(-219 * s, 34 * s, "#4a1c0c", m ? String(index + 1) : "");
      const scroll = text(-138 * s, 38 * s, "#ffe9b8", m ? String(m.values[index]) : "").setVisible(false);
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
    this.explorer.setAngle(0).setFlipX(x < this.explorer.x - 1);
    const time = this.ms(Phaser.Math.Clamp((Math.abs(x - this.explorer.x) / this.w) * 1100, 160, 900));
    this.tweens.add({ targets: this.explorer, x, duration: time, ease: "Sine.easeInOut", onComplete: () => this.explorer.setFlipX(false).setAngle(0) });
    if (!this.options.reducedMotion) {
      this.tweens.add({ targets: this.explorer, angle: { from: -4, to: 4 }, duration: 110, yoyo: true, repeat: Math.floor(time / 220) });
    }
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

  private paintBack() {
    const { w, h, ground } = this;
    const t = (this.drawnDusk = this.mood.dusk);
    const g = this.back.clear();
    const top = mix(0x138f9b, 0x2c1746, t);
    const low = mix(0xbfe8d4, 0xff7a4a, t);
    g.fillGradientStyle(top, top, low, low, 1).fillRect(0, 0, w, ground);
    // The sun goes down as torches burn out.
    const sunY = h * (0.36 + 0.26 * t);
    const r = Math.min(w, h) * 0.1;
    const sun = mix(0xfff0b0, 0xffd35c, t);
    g.fillStyle(sun, 0.22).fillCircle(w * 0.86, sunY, r * 1.6);
    g.fillStyle(sun, 1).fillCircle(w * 0.86, sunY, r);
    if (t > 0.45) {
      g.fillStyle(0xffffff, (t - 0.45) * 1.5);
      for (let i = 0; i < 46; i++) g.fillCircle(((i * 7919) % 1000) / 1000 * w, ((i * 4447) % 1000) / 1000 * h * 0.36, (0.7 + (i % 3) * 0.5) * this.dpr);
    }
    const pyramid = (x: number, size: number, light: number, dark: number) => {
      const y = h * 0.66;
      g.fillStyle(light).fillTriangle(x - size, y, x, y - size * 0.86, x + size * 0.3, y);
      g.fillStyle(dark).fillTriangle(x + size * 0.3, y, x, y - size * 0.86, x + size, y);
    };
    const u = Math.min(w * 0.3, h * 0.5);
    pyramid(w * 0.2, u * 0.8, mix(0xf3cf8e, 0xc4655a, t), mix(0xd9a35f, 0x8a3b57, t));
    pyramid(w * 0.42, u * 0.5, mix(0xf0d6a0, 0xcc6f60, t), mix(0xdab277, 0x97465c, t));
    const dune = (y: number, amp: number, waves: number, shift: number, color: number) => {
      const pts = [new Phaser.Math.Vector2(0, h)];
      for (let i = 0; i <= 48; i++) pts.push(new Phaser.Math.Vector2((w * i) / 48, y + Math.sin((i / 48) * Math.PI * 2 * waves + shift) * amp));
      pts.push(new Phaser.Math.Vector2(w, h));
      g.fillStyle(color).fillPoints(pts, true);
    };
    dune(h * 0.62, h * 0.03, 1.2, 0.6, mix(0xf3c878, 0xb9585a, t));
    dune(h * 0.7, h * 0.025, 0.9, 2.6, mix(0xeab35c, 0x9c4550, t));
    dune(h * 0.79, h * 0.012, 1.4, 4.4, mix(0xdf9c44, 0x7d3547, t));
  }

  private paintSand(time: number) {
    const { w, h } = this;
    const base = this.ground + h * 0.05;
    const full = this.ground - this.explorer.displayHeight * 1.02;
    const y = base + (full - base) * this.mood.sand;
    const amp = h * (0.008 + 0.012 * this.mood.sand);
    const at = (x: number) => y + Math.sin((x / w) * 9 + time / 1400) * amp + Math.sin((x / w) * 4 - time / 2300) * amp;
    const layer = (lift: number, color: number) => {
      const pts = [new Phaser.Math.Vector2(0, h + 2)];
      for (let i = 0; i <= 40; i++) pts.push(new Phaser.Math.Vector2((w * i) / 40, at((w * i) / 40) - lift));
      pts.push(new Phaser.Math.Vector2(w, h + 2));
      this.front.fillStyle(color).fillPoints(pts, true);
    };
    this.front.clear();
    layer(5 * this.dpr, 0xffd98c);
    layer(0, SAND);
    if (this.hat.visible) this.hat.setPosition(this.explorer.x, at(this.explorer.x) - 2 * this.dpr);
  }
}
