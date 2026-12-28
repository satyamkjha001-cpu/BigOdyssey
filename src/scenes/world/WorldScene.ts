// One land as an adventure map: places joined by a road, a hero who walks it, and a camera to look around with.
import * as Phaser from "phaser";
import type { AdventureMap, Place } from "@/content/adventure";
import type { Atmosphere } from "@/content/atmosphere";
import type { HeroId } from "@/content/heroes";
import { POSE } from "@/content/heroes";
import { createHeroMoves, loadHero, moveHero } from "../heroSprite";
import { addProp, flag, propImage } from "./props";
import { WATER_SHADER } from "./water";

export type LevelLook = { slug: string; number: number; open: boolean; cleared: boolean; boss: boolean; /** A final boss that hasn't shown itself: only a question mark. */ hidden: boolean };
export type WorldState = { levels: LevelLook[]; /** Where the hero should be going next. */ current: string; /** Shown with a highlight, because the pointer or the keyboard is on it. */ focus: string | null };
export type WorldOptions = {
  land: string; /** The final boss's picture in public/art/bosses. */ boss?: string; map: AdventureMap; atmosphere: Atmosphere; hero: HeroId; font: string;
  /** Still pictures and no particles: for weak devices and for people who asked for less motion. */
  calm: boolean;
  /** Cleared since the last visit. Their places light up while the player watches. */
  fresh: string[];
  onPick: (slug: string) => void; onHover: (slug: string | null) => void;
  /** Where a place is on the screen, in page pixels, whenever that changes. */
  onMove: (spots: Record<string, { x: number; y: number }>) => void;
};
type Spot = { place: Place; look: LevelLook; image: Phaser.GameObjects.Image; light: Phaser.GameObjects.Image; extras: (Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Visible)[]; medal: Phaser.GameObjects.Container; gate: Phaser.GameObjects.Container; prize: Phaser.GameObjects.Container };

const ADD = Phaser.BlendModes.ADD;
const DEPTH = { sky: -20, land: 0, road: 4, shadow: 5, place: 10, light: 12, prop: 20, medal: 28, hero: 30, air: 40, cloud: 45 };
const HERO_TALL = 62;

export class WorldScene extends Phaser.Scene {
  private spots = new Map<string, Spot>();
  private road!: Phaser.GameObjects.Graphics;
  private beacon!: Phaser.GameObjects.Container;
  private hero!: Phaser.GameObjects.Sprite;
  /** The final boss in front of its lair, once it has shown itself and until it is beaten. */
  private boss?: Phaser.GameObjects.Image;
  private sky!: Phaser.GameObjects.Image;
  /** The hero's place on the road, counted in points of the path. */
  private at = 0;
  private walk?: Phaser.Tweens.Tween;
  private glide?: Phaser.Tweens.Tween;
  private speed = new Phaser.Math.Vector2();
  private dragged = 0;
  private pinch = 0;
  private told = "";

  constructor(private o: WorldOptions, private state: WorldState, private dpr: number) { super("world"); }

  preload() {
    const dir = `/art/adventure/${this.o.land}`;
    this.load.image("land", `${dir}/land.webp`);
    this.load.image("mask", `${dir}/mask.webp`);
    this.load.image("sky", `${dir}/sky.webp`);
    this.load.atlas("places", `${dir}/places.webp`, `${dir}/places.json`);
    this.load.atlas("props", "/art/adventure/props.webp", "/art/adventure/props.json");
    if (this.o.boss) this.load.image("boss", `/art/bosses/${this.o.boss}.webp`);
    loadHero(this, this.o.hero);
  }

  create() {
    const { map, calm } = this.o;
    this.sky = this.add.image(map.w / 2, map.h / 2, "sky").setScale(1.42).setDepth(DEPTH.sky);
    if (this.game.renderer.type === Phaser.WEBGL && !calm) {
      this.add.shader({
        name: "land", fragmentSource: WATER_SHADER, initialUniforms: { uLand: 0, uMask: 1 },
        setupUniforms: (set: (name: string, value: unknown) => void) => { set("uTime", (this.time.now / 1000) % 3600); },
      } as unknown as Phaser.Types.GameObjects.Shader.ShaderQuadConfig, map.w / 2, map.h / 2, map.w, map.h, ["land", "mask"]).setDepth(DEPTH.land);
    } else this.add.image(map.w / 2, map.h / 2, "land").setDepth(DEPTH.land);
    this.road = this.add.graphics().setDepth(DEPTH.road);

    const lair = map.levels.find((p) => this.state.levels.some((l) => l.slug === p.slug && l.boss));
    if (this.o.boss && lair) this.boss = this.add.image(lair.foot[0], lair.foot[1] - 2, "boss").setOrigin(0.5, 1).setDisplaySize(118, 118).setDepth(DEPTH.medal - 2);
    map.levels.forEach((place) => this.addPlace(place));
    this.beacon = this.makeBeacon();
    createHeroMoves(this);
    this.hero = this.add.sprite(0, 0, "hero").setOrigin(0.5, 0.97).setScale(HERO_TALL / (POSE.height * POSE.zoom)).setDepth(DEPTH.hero);
    if (!calm) this.fillAir();

    // Start where the hero was: at the place just cleared, or at the current level.
    const from = this.o.fresh.at(-1) ?? this.state.current;
    this.at = this.spots.get(from)!.place.stop;
    this.stand();
    this.show(this.state, true);
    this.setUpCamera(from);
    if (this.o.fresh.length) this.time.delayedCall(calm ? 0 : 900, () => this.celebrate());
  }

  // ---- Places ----
  private addPlace(place: Place) {
    const look = this.state.levels.find((l) => l.slug === place.slug)!;
    const image = this.add.image(place.x, place.y, "places", place.slug).setDepth(DEPTH.place);
    const light = this.add.image(place.x, place.y, "places", `${place.slug}-lit`).setDisplaySize(place.w, place.h).setBlendMode(ADD).setAlpha(0).setDepth(DEPTH.light);
    // The picture stands on the road's side of the place, so it grows from its foot.
    [image, light].forEach((i) => i.setOrigin(0.5, 1).setY(place.y + place.h / 2));
    const extras = this.o.map.props.filter((p) => p.level === place.slug).flatMap((p) => addProp(this, p));
    extras.forEach((e) => { const d = e as unknown as Phaser.GameObjects.Components.Depth; if (d.depth === 0) d.setDepth(DEPTH.prop); });
    const [fx, fy] = place.foot;

    const plate = this.add.graphics(), number = this.add.text(0, -1, "", { fontFamily: this.o.font, fontSize: "26px", color: "#ffffff" }).setOrigin(0.5).setResolution(2), stars = propImage(this, "star", 0, -21, 0.62);
    const medal = this.add.container(fx, fy + 27, [plate, number, stars]).setDepth(DEPTH.medal).setData({ plate, number, stars });
    const gate = this.add.container(fx, fy - 4, [propImage(this, "barrier", 0, 0, 1.15).setOrigin(0.5, 1), propImage(this, "lock", 0, -20, 0.78)]).setDepth(DEPTH.medal - 1);
    const top = place.y - place.h / 2 + 14;
    const prize = this.add.container(place.x, top, [flag(this, place.w * 0.36, place.h * 0.62, "#4fae4a", 1.35), flag(this, -place.w * 0.36, place.h * 0.62, "#ffd45e", 1.35)]).setDepth(DEPTH.prop - 1);

    // Anywhere on the building or its medal counts.
    const w = Math.max(place.w, 110), h = place.h + 60;
    const zone = this.add.zone(place.x, place.y + 24, w, h).setInteractive({ useHandCursor: true }).setDepth(place.y);
    zone.on("pointerover", () => this.o.onHover(place.slug));
    zone.on("pointerout", () => this.o.onHover(null));
    zone.on("pointerup", () => { if (this.dragged < 10 * this.dpr) this.o.onPick(place.slug); });
    this.spots.set(place.slug, { place, look, image, light, extras, medal, gate, prize });
  }

  private dress(spot: Spot, soft: boolean) {
    const { look, image, light, extras, medal, gate, prize } = spot, current = look.slug === this.state.current, night = this.o.atmosphere.night;
    // Locked places are dim and still. Cleared ones have their lights on and flags up.
    if (look.open) image.clearTint(); else image.setTint(0x6a7088);
    extras.forEach((e) => e.setVisible(look.open));
    gate.setVisible(!look.open && !look.hidden);
    if (look.boss) this.boss?.setVisible(look.open && !look.cleared);
    prize.setVisible(look.cleared);
    const bright = look.cleared ? 0.55 + night * 0.35 : look.open ? 0.12 + night * 0.4 : 0;
    this.tweens.killTweensOf(light);
    if (soft && !this.o.calm) this.tweens.add({ targets: light, alpha: bright, duration: 900 }); else light.setAlpha(bright);
    const { plate, number, stars } = medal.data.values as { plate: Phaser.GameObjects.Graphics; number: Phaser.GameObjects.Text; stars: Phaser.GameObjects.Image };
    const r = look.boss ? 24 : 19;
    plate.clear().fillStyle(0x0b1220, 0.45).fillEllipse(0, 5, r * 2.3, r * 2.1).fillStyle(look.boss ? 0x5a1a14 : 0x0b1220).fillCircle(0, 0, r + 3)
      .fillStyle(look.cleared ? 0x3f8a3a : !look.open ? 0x4a5164 : current ? 0xc0392b : 0xd9a43a).fillCircle(0, 0, r).fillStyle(0xffffff, 0.22).fillEllipse(-r * 0.2, -r * 0.42, r * 1.2, r * 0.7)
      .lineStyle(2, look.cleared || current ? 0xffe27a : 0xffffff, look.open ? 0.9 : 0.25).strokeCircle(0, 0, r);
    number.setText(look.hidden ? "?" : String(look.number)).setAlpha(look.open ? 1 : 0.6);
    stars.setVisible(look.cleared).setY(-r - 3);
  }

  /** A pillar of light over the level to play now. */
  private makeBeacon() {
    const tint = this.o.atmosphere.light;
    const ray = this.add.image(0, 0, "props", "ray").setOrigin(0, 0.5).setAngle(-90).setScale(0.9, 0.9).setTint(tint).setBlendMode(ADD), ring = this.add.image(0, 0, "props", "ring").setScale(0.62, 0.36).setTint(tint).setBlendMode(ADD);
    if (!this.o.calm) { this.tweens.add({ targets: ray, alpha: 0.45, duration: 1200, yoyo: true, repeat: -1 }); this.tweens.add({ targets: ring, scaleX: 0.95, scaleY: 0.55, alpha: 0, duration: 1700, repeat: -1 }); }
    return this.add.container(0, 0, [ray, ring]).setDepth(DEPTH.light + 1);
  }

  /** The road behind the hero is lit. The road ahead is only dotted. */
  private drawRoad() {
    const p = this.o.map.path, done = Math.max(0, ...[...this.spots.values()].filter((s) => s.look.cleared).map((s) => s.place.stop), this.spots.get(this.state.current)!.place.stop), last = p.length / 2 - 1;
    this.road.clear();
    const start = this.o.map.levels[0].stop;
    for (let i = start; i <= last; i += 8) {
      const open = i <= done, x = p[i * 2], y = p[i * 2 + 1];
      this.road.fillStyle(0x0b1220, open ? 0.35 : 0.22).fillEllipse(x, y + 1.5, 11, 7).fillStyle(open ? this.o.atmosphere.light : 0xffffff, open ? 0.95 : 0.35).fillEllipse(x, y, open ? 9 : 6, open ? 5.6 : 4);
    }
  }

  // ---- What the page asks for ----
  show(state: WorldState, first = false) {
    const before = this.state;
    this.state = state;
    if (!this.hero) return; // Still loading. create() will use the newest state.
    for (const look of state.levels) {
      const spot = this.spots.get(look.slug);
      if (!spot) continue;
      const changed = first || spot.look.open !== look.open || spot.look.cleared !== look.cleared || before.current !== state.current;
      spot.look = look;
      if (changed) this.dress(spot, !first);
      const lit = state.focus === look.slug && (first || before.focus !== state.focus), dimmed = before.focus === look.slug && state.focus !== look.slug;
      if (lit) this.lift(spot, true); else if (dimmed) this.lift(spot, false);
    }
    this.beacon.setPosition(...this.spots.get(state.current)!.place.foot).setVisible(!this.spots.get(state.current)!.look.cleared);
    if (first || before.current !== state.current || before.levels !== state.levels) this.drawRoad();
  }

  private lift(spot: Spot, up: boolean) {
    const k = up ? 1.05 : 1, w = spot.place.w / spot.light.frame.width;
    if (up) spot.image.setTint(spot.look.open ? 0xffffff : 0x8a90a8); else if (!spot.look.open) spot.image.setTint(0x6a7088);
    if (this.o.calm) { spot.image.setScale(k); spot.light.setScale(w * k); return; }
    this.tweens.add({ targets: spot.image, scale: k, duration: 180, ease: "Back.easeOut" });
    this.tweens.add({ targets: spot.light, scale: w * k, alpha: up ? Math.max(0.5, spot.light.alpha) : spot.look.cleared ? 0.55 + this.o.atmosphere.night * 0.35 : 0.12 + this.o.atmosphere.night * 0.4, duration: 180 });
    this.tweens.add({ targets: spot.medal, scale: up ? 1.18 : 1, duration: 180 });
  }

  /** Walks the hero along the road, then calls back. A locked place only shakes its gate. */
  visit(slug: string, then: () => void) {
    const spot = this.spots.get(slug);
    if (!spot) return then();
    if (!spot.look.open) {
      if (!this.o.calm) this.tweens.add({ targets: spot.gate, x: spot.place.foot[0] + 5, duration: 60, yoyo: true, repeat: 3, onComplete: () => spot.gate.setX(spot.place.foot[0]) });
      return then();
    }
    this.goTo(spot.place.stop, then);
    this.look(slug, 0.9);
  }

  private goTo(stop: number, then?: () => void) {
    this.walk?.stop();
    const far = Math.abs(stop - this.at);
    if (this.o.calm || far < 2) { this.at = stop; this.stand(); return then?.(); }
    const step = { k: this.at };
    this.walk = this.tweens.add({
      targets: step, k: stop, duration: Math.min(1500, 260 + far * 4.5), ease: "Sine.easeInOut",
      onUpdate: () => { const x = this.hero.x; this.at = step.k; this.place(); if (Math.abs(this.hero.x - x) > 0.05) this.hero.setFlipX(this.hero.x < x); moveHero(this.hero, "walk", false, 1.7); },
      onComplete: () => { this.at = stop; this.stand(); then?.(); },
    });
  }
  private place() {
    const p = this.o.map.path, i = Phaser.Math.Clamp(Math.floor(this.at), 0, p.length / 2 - 2), f = this.at - i;
    this.hero.setPosition(p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * f, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * f);
  }
  private stand() { this.place(); moveHero(this.hero, "idle", this.o.calm); }

  /** A place just cleared lights up, then the hero walks to the one that opened. */
  private celebrate() {
    const spot = this.spots.get(this.o.fresh.at(-1)!)!, { x, y, w, h } = spot.place;
    if (!this.o.calm) {
      spot.light.setAlpha(1);
      this.tweens.add({ targets: spot.light, alpha: 0.55, duration: 2400 });
      this.tweens.add({ targets: spot.prize, y: { from: spot.prize.y + 40, to: spot.prize.y }, duration: 800, ease: "Back.easeOut" });
      const burst = this.add.particles(x, y - h * 0.2, "props", { frame: ["spark-star", "scrap", "spark"], tint: [0xffe27a, 0xff6a4a, 0x7fd46a, 0x5fb8ea, 0xffffff], lifespan: 1700, speed: { min: 60, max: 190 }, angle: { min: 210, max: 330 }, gravityY: 190, rotate: { start: 0, end: 400 }, scale: { start: 0.6, end: 0.2 }, x: { min: -w / 3, max: w / 3 }, emitting: false }).setDepth(DEPTH.air);
      burst.explode(70);
      this.time.delayedCall(2200, () => burst.destroy());
    }
    const next = this.spots.get(this.state.current)!;
    // The last item is won: the final boss shows itself.
    if (this.boss && next.look.boss && next !== spot && !this.o.calm) {
      const at = this.boss.y;
      this.boss.setAlpha(0).setY(at + 26);
      this.tweens.add({ targets: this.boss, alpha: 1, y: at, duration: 1300, delay: 2600, ease: "Back.easeOut", onStart: () => this.cameras.main.shake(700, 0.004) });
    }
    if (next !== spot) this.time.delayedCall(this.o.calm ? 0 : 1300, () => { this.goTo(next.place.stop); this.look(next.place.slug); });
  }

  // ---- Sky and weather ----
  private fillAir() {
    const { atmosphere: a, map } = this.o, { air } = a;
    this.add.particles(0, 0, "props", {
      frame: air.sprite, x: { min: -100, max: map.w }, y: air.drift[1] < 0 ? { min: 200, max: map.h } : { min: -20, max: map.h * 0.8 }, lifespan: 6000, frequency: 1000 / air.rate, maxAliveParticles: Math.min(200, Math.ceil(air.rate * 6)),
      speedX: { min: air.drift[0] * 0.5, max: air.drift[0] * 1.5 }, speedY: { min: air.drift[1] * 0.6, max: air.drift[1] * 1.4 }, rotate: air.sprite === "leaf" ? { start: 0, end: 420 } : 0,
      scale: { min: air.size[0], max: air.size[1] }, alpha: { values: [0, air.sprite === "puff" ? 0.28 : 0.9, 0.9, 0].map((v) => (air.sprite === "puff" ? Math.min(v, 0.28) : v)) }, tint: air.colours, blendMode: air.glow ? "ADD" : "NORMAL",
    }).setDepth(DEPTH.air).fastForward(5000);
    // Clouds between us and the land, each with its shadow below.
    const dark = Phaser.Display.Color.Interpolate.RGBWithRGB(255, 255, 255, 70, 78, 120, 100, a.night * 100), tint = Phaser.Display.Color.GetColor(dark.r, dark.g, dark.b);
    for (let i = 0; i < a.clouds; i++) {
      const y = 60 + ((i * 397) % (map.h - 160)), k = 0.7 + ((i * 53) % 60) / 100, time = 90000 + i * 9000;
      const cloud = this.add.image(0, y, "props", "cloud").setScale(k).setTint(tint).setAlpha(0.3).setDepth(DEPTH.cloud), shade = this.add.image(0, y + 130, "props", "cloud").setScale(k * 1.05, k * 0.7).setTint(0x0b1220).setAlpha(0.13).setDepth(DEPTH.shadow);
      const t = this.tweens.add({ targets: [cloud, shade], x: { from: -260, to: map.w + 260 }, duration: time, repeat: -1 });
      t.seek(((i * 0.618) % 1) * time);
    }
    for (let i = 0; i < a.birds; i++) {
      const y = 90 + ((i * 263) % (map.h * 0.6)), bird = this.add.image(-60, y, "props", "bird-0").setScale(0.42).setTint(a.night > 0.4 ? 0xcfd8ea : 0x33283a).setAlpha(0.85).setDepth(DEPTH.cloud), time = 26000 + i * 3300;
      const t = this.tweens.add({ targets: bird, x: map.w + 60, y: y - 120 + ((i * 97) % 200), duration: time, repeat: -1, repeatDelay: 1500, onUpdate: () => bird.setFrame(`bird-${Math.floor(this.time.now / 170 + i) % 3}`) });
      t.seek(((i * 0.37) % 1) * time);
    }
  }

  // ---- Camera ----
  /** The land always fills the view. */
  private get least() { return Math.max(this.scale.width / this.o.map.w, this.scale.height / this.o.map.h); }
  private get most() { return Math.max(this.least * 1.2, 1.7 * this.dpr); }
  private setUpCamera(from: string) {
    const cam = this.cameras.main, { map } = this.o;
    cam.setBounds(0, 0, map.w, map.h).setZoom(this.least).centerOn(map.w / 2, map.h / 2);
    // The land comes closer while the page opens.
    if (this.scale.width / this.dpr < 700 || this.scale.height / this.scale.width > 0.9) cam.centerOn(...this.spots.get(from)!.place.foot);
    if (!this.o.calm) { cam.fadeIn(500, 11, 18, 32); this.time.delayedCall(350, () => this.look(from, 1)); }
    this.scale.on("resize", () => cam.setZoom(Phaser.Math.Clamp(cam.zoom, this.least, this.most)));
    this.input.addPointer(1);
    this.input.on("pointerdown", () => { this.dragged = 0; this.speed.reset(); this.glide?.stop(); });
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      const { pointer1: a, pointer2: b } = this.input;
      if (a.isDown && b.isDown) { const d = Phaser.Math.Distance.BetweenPoints(a, b); if (this.pinch) this.zoomBy(d / this.pinch, (a.x + b.x) / 2, (a.y + b.y) / 2); this.pinch = d; this.dragged = 99; return; }
      this.pinch = 0;
      if (!p.isDown) return;
      const dx = p.x - p.prevPosition.x, dy = p.y - p.prevPosition.y;
      this.dragged += Math.abs(dx) + Math.abs(dy);
      cam.scrollX -= dx / cam.zoom; cam.scrollY -= dy / cam.zoom;
      this.speed.set(-dx / cam.zoom, -dy / cam.zoom);
    });
    this.input.on("pointerup", () => { this.pinch = 0; });
    this.input.on("wheel", (p: Phaser.Input.Pointer, _: unknown, _x: number, dy: number) => { this.glide?.stop(); this.zoomBy(Math.exp(-dy * 0.0016), p.x, p.y); });
  }
  /** Zooms while keeping the point under the finger where it is. */
  private zoomBy(k: number, x: number, y: number) {
    const cam = this.cameras.main, a = cam.getWorldPoint(x, y);
    cam.setZoom(Phaser.Math.Clamp(cam.zoom * k, this.least, this.most)); cam.preRender();
    const b = cam.getWorldPoint(x, y);
    cam.scrollX += a.x - b.x; cam.scrollY += a.y - b.y;
  }
  /** For the plus and minus buttons. */
  zoom(k: number) {
    const cam = this.cameras.main, to = Phaser.Math.Clamp(cam.zoom * k, this.least, this.most);
    this.glideTo(cam.midPoint.x, cam.midPoint.y, to, 260);
  }
  /** Glides to a place. `near` from 0 to 1 is how close to come. Without it the zoom stays. */
  look(slug: string, near?: number) {
    const spot = this.spots.get(slug);
    if (!spot) return;
    const zoom = near === undefined ? this.cameras.main.zoom : Math.max(this.cameras.main.zoom, this.least * (1 + 0.28 * near));
    this.glideTo((spot.place.foot[0] + spot.place.x) / 2, spot.place.y + 30, zoom, 950);
  }
  private glideTo(x: number, y: number, zoom: number, time: number) {
    const cam = this.cameras.main, from = { x: cam.midPoint.x, y: cam.midPoint.y, z: cam.zoom }, k = { t: 0 }, set = () => { cam.setZoom(Phaser.Math.Clamp(from.z + (zoom - from.z) * k.t, this.least, this.most)); cam.centerOn(from.x + (x - from.x) * k.t, from.y + (y - from.y) * k.t); };
    this.speed.reset(); this.glide?.stop();
    if (this.o.calm) { k.t = 1; set(); return; }
    this.glide = this.tweens.add({ targets: k, t: 1, duration: time, ease: "Cubic.easeInOut", onUpdate: set });
  }

  update() {
    const cam = this.cameras.main;
    if (!this.input.activePointer.isDown && this.speed.lengthSq() > 0.02) { cam.scrollX += this.speed.x; cam.scrollY += this.speed.y; this.speed.scale(0.92); }
    cam.scrollX = cam.clampX(cam.scrollX); cam.scrollY = cam.clampY(cam.scrollY);
    // The sky moves less than the land, so the islands seem to float in front of it.
    this.sky.setPosition(this.o.map.w / 2 + (cam.midPoint.x - this.o.map.w / 2) * 0.16, this.o.map.h / 2 + (cam.midPoint.y - this.o.map.h / 2) * 0.12);
    const now = `${cam.scrollX.toFixed(1)} ${cam.scrollY.toFixed(1)} ${cam.zoom.toFixed(3)} ${cam.width}`;
    if (now === this.told) return;
    this.told = now;
    const view = cam.worldView, k = cam.zoom / this.dpr;
    if (!view.width) { this.told = ""; return; }
    this.o.onMove(Object.fromEntries([...this.spots].map(([slug, { place: q }]) => [slug, { x: (q.x - view.x) * k, y: (q.y - q.h / 2 - view.y) * k }])));
  }
}
