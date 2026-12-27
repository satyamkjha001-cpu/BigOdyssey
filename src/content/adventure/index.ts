// The maps made by scripts/art/draw_worlds.py. Each one is loaded only when its land is opened.

/** Something that moves. What each kind looks like is decided in scenes/world/props.ts. */
export type Prop = {
  kind: string; x?: number; y?: number; level?: string; sprite?: string; sprites?: string[]; color?: string; r?: number; time?: number; dist?: number; delay?: number;
  across?: number; w?: number; h?: number; path?: number[]; to?: number[]; n?: number; size?: number; hold?: number; yoyo?: boolean; big?: boolean; flat?: boolean;
};
export type Place = { slug: string; x: number; y: number; w: number; h: number; /** Where the hero stands. */ foot: [number, number]; /** Which point of the path that is. */ stop: number };
export type AdventureMap = { w: number; h: number; levels: Place[]; /** x and y in turn, from the first level to the last. */ path: number[]; props: Prop[] };

/** The map of one land. */
export const loadMap = (land: string): Promise<AdventureMap> => import(`./${land}.json`).then((x) => x.default as unknown as AdventureMap);
