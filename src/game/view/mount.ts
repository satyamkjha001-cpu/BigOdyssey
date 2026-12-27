import * as Phaser from "phaser";
import { DesertScene, type ViewOptions, type ViewState } from "./DesertScene";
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
    backgroundColor: "#138f9b", audio: { noAudio: true },
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr },
  });
  const observer = new ResizeObserver(() => {
    const [w, h] = size();
    if (game.isBooted && (w !== game.scale.width || h !== game.scale.height)) game.scale.resize(w, h);
  });
  observer.observe(parent);
  return { scene, destroy: () => { observer.disconnect(); game.destroy(true); } };
}

export function mountDesert(parent: HTMLElement, options: ViewOptions): MissionView {
  const { scene, destroy } = mount(parent, (dpr) => new DesertScene(options, dpr));
  return { show: (state) => scene.show(state), destroy };
}

export function mountRealm(parent: HTMLElement, options: RealmOptions, initial: RealmState): RealmView {
  const { scene, destroy } = mount(parent, () => new RealmScene(options, initial));
  return { show: (state) => scene.show(state), press: (key, down) => { scene.pad[key] = down; }, destroy };
}
