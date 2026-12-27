// Starts and stops the Phaser scenes. Pages use only this file, so a 3D version can replace the scenes behind it.
import * as Phaser from "phaser";
import { DesertScene, type ViewOptions, type ViewState } from "./DesertScene";
import { BattleScene, type BattleOptions, type BattleState } from "./battle/BattleScene";
import { WorldScene, type WorldOptions, type WorldState } from "./world/WorldScene";
import { RealmScene, type Pad, type RealmOptions, type RealmState } from "./RealmScene";

/** What any view must offer. A 3D view would implement the same methods. */
export type MissionView<S = ViewState> = { show(state: S): void; destroy(): void };
export type RealmView = MissionView<RealmState> & { press(key: keyof Pad, down: boolean): void };

function mount<T extends Phaser.Scene>(parent: HTMLElement, make: (dpr: number) => T) {
  // Draw at the screen's real pixel density, capped so weak laptops stay smooth.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = () => [Math.max(1, Math.round(parent.clientWidth * dpr)), Math.max(1, Math.round(parent.clientHeight * dpr))] as const;
  const [width, height] = size();
  const scene = make(dpr);
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent, width, height, scene, banner: false,
    backgroundColor: "#4fa3d1", audio: { noAudio: true },
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr },
  });
  const observer = new ResizeObserver(() => {
    const [w, h] = size();
    if (game.isBooted && (w !== game.scale.width || h !== game.scale.height)) game.scale.resize(w, h);
  });
  observer.observe(parent);
  return { scene, destroy: () => { observer.disconnect(); game.destroy(true); } };
}

/** Draws Search Desert inside `parent`. Call destroy() when leaving. */
export function mountDesert(parent: HTMLElement, options: ViewOptions): MissionView {
  const { scene, destroy } = mount(parent, (dpr) => new DesertScene(options, dpr));
  return { show: (state) => scene.show(state), destroy };
}

/** Draws the walkable world inside `parent`. press() is for the on-screen buttons. */
export function mountRealm(parent: HTMLElement, options: RealmOptions, initial: RealmState): RealmView {
  const { scene, destroy } = mount(parent, () => new RealmScene(options, initial));
  // While developing, type `realm` in the browser console to look inside the world.
  if (process.env.NODE_ENV === "development") Object.assign(window, { realm: scene });
  return { show: (state) => scene.show(state), press: (key, down) => { scene.pad[key] = down; }, destroy };
}

export type WorldView = MissionView<WorldState> & { visit(slug: string, then: () => void): void; look(slug: string): void; zoom(k: number): void };
/** Draws the adventure map of one land inside `parent`. */
export function mountWorld(parent: HTMLElement, options: WorldOptions, initial: WorldState): WorldView {
  const { scene, destroy } = mount(parent, (dpr) => new WorldScene(options, initial, dpr));
  if (process.env.NODE_ENV === "development") Object.assign(window, { world: scene });
  return { show: (state) => scene.show(state), visit: (slug, then) => scene.visit(slug, then), look: (slug) => scene.look(slug), zoom: (k) => scene.zoom(k), destroy };
}

export type BattleView = MissionView<BattleState> & { talk(ms: number): void; strike(): void; attack(): void };
/** Draws a boss arena inside `parent`. */
export function mountBattle(parent: HTMLElement, options: BattleOptions, initial: BattleState): BattleView {
  const { scene, destroy } = mount(parent, (dpr) => new BattleScene(options, initial, dpr));
  if (process.env.NODE_ENV === "development") Object.assign(window, { battle: scene });
  return { show: (state) => scene.show(state), talk: (ms) => scene.talk(ms), strike: () => scene.strike(), attack: () => scene.attack(), destroy };
}
