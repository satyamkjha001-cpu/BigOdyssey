/**
 * The two heroes a player can choose between.
 * Their pictures come from scripts/art/draw_heroes.py: one row of eight poses per file.
 */
export type HeroId = "blade" | "mage";
export type Hero = { id: HeroId; name: string; role: string; about: string };

/** Add a hero here and draw its picture to offer a third. */
export const HEROES: Hero[] = [
  { id: "blade", name: "Kael", role: "Crystal blade", about: "Charges in first and reads the map later." },
  { id: "mage", name: "Nyra", role: "Star mage", about: "Reads the stars, then takes the shortest path." },
];
/** Shown until the player has chosen. */
export const DEFAULT_HERO: HeroId = "blade";
/** Guards against old or damaged saved values. */
export const isHeroId = (x: unknown): x is HeroId => HEROES.some((h) => h.id === x);

/** One pose is 48 x 56 pixels, stored four times larger so the pixels stay sharp. */
export const POSE = { width: 48, height: 56, zoom: 4, count: 8 };
/** Which pictures in the row make up each movement. `token` is the weapon alone. */
export const FRAMES = { idle: [0, 1], walk: [2, 3, 4, 5], jump: 6, token: 7 };
/** Address of a hero's picture. */
export const heroSheet = (id: HeroId) => `/art/heroes/${id}.webp`;
