// The hero inside the game scenes: loading, standing, walking and jumping.
import type * as Phaser from "phaser";
import { FRAMES, POSE, heroSheet, type HeroId } from "@/content/heroes";

/** Loads the chosen hero. Call from a scene's preload(). */
export function loadHero(scene: Phaser.Scene, id: HeroId) {
  scene.load.spritesheet("hero", heroSheet(id), { frameWidth: POSE.width * POSE.zoom, frameHeight: POSE.height * POSE.zoom });
}

/** Registers the standing and walking movements. Call once from create(). */
export function createHeroMoves(scene: Phaser.Scene) {
  scene.anims.create({ key: "idle", frames: scene.anims.generateFrameNumbers("hero", { frames: FRAMES.idle }), frameRate: 2, repeat: -1 });
  scene.anims.create({ key: "walk", frames: scene.anims.generateFrameNumbers("hero", { frames: FRAMES.walk }), frameRate: 9, repeat: -1 });
}

/** Shows one movement. With reduced motion the hero holds a single still pose. */
export function moveHero(hero: Phaser.GameObjects.Sprite, move: "idle" | "walk" | "jump", still: boolean, speed = 1) {
  if (still || move === "jump") {
    hero.anims.stop();
    hero.setFrame(move === "jump" && !still ? FRAMES.jump : FRAMES.idle[0]);
    return;
  }
  hero.anims.timeScale = speed;
  hero.play(move, true); // `true` lets a movement that is already playing carry on.
}
