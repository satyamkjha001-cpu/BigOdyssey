// The weather of each world: what drifts through the air, how the water glows, which birds fly by. Data only.

export type Air = { sprite: "leaf" | "flake" | "spark" | "bubble" | "puff"; colours: number[]; /** Pieces per second. */ rate: number; /** Sideways and downwards speed, in map pixels a second. */ drift: [number, number]; size: [number, number]; glow?: boolean };
export type Atmosphere = {
  /** How a visitor would describe it, for the list of worlds. */
  mood: string;
  air: Air;
  /** 0 is day, 1 is night: clouds darken and lamps glow. */
  night: number;
  clouds: number;
  birds: number;
  /** Colour of the marker road and the light around the current level. */
  light: number;
};

const petals = (colours: number[], rate = 7): Air => ({ sprite: "leaf", colours, rate, drift: [34, 40], size: [0.3, 0.6] });
const fireflies = (colours: number[], rate = 9): Air => ({ sprite: "spark", colours, rate, drift: [6, -8], size: [0.25, 0.6], glow: true });

export const ATMOSPHERES: Record<string, Atmosphere> = {
  "array-kingdom": { mood: "Sunny islands joined by bridges", air: petals([0xffffff, 0xffe9a0], 3), night: 0, clouds: 5, birds: 5, light: 0xffe27a },
  "search-desert": { mood: "Dunes, a dry canyon and buried tombs", air: { sprite: "puff", colours: [0xf3d79a], rate: 7, drift: [120, 6], size: [0.5, 1.4] }, night: 0, clouds: 2, birds: 3, light: 0xfff0b0 },
  "sorting-volcano": { mood: "Factories between rivers of lava", air: { sprite: "spark", colours: [0xff8a2a, 0xffc04a], rate: 22, drift: [14, -46], size: [0.2, 0.55], glow: true }, night: 0.6, clouds: 3, birds: 0, light: 0xffb84a },
  "string-woods": { mood: "A deep forest where letters grow", air: petals([0x8fbf4a, 0xd8c04a, 0x5f9a3a]), night: 0.3, clouds: 3, birds: 3, light: 0xd8ff9a },
  "linked-list-riverlands": { mood: "Meadows where every stream leads on", air: petals([0xffffff, 0xffd0e0, 0xfff0a0], 5), night: 0, clouds: 5, birds: 5, light: 0xbff2ff },
  "stack-fortress": { mood: "A mountain cut into terraces", air: petals([0xb8c46a, 0xe8d890], 4), night: 0, clouds: 5, birds: 4, light: 0xffe9b0 },
  "queue-city": { mood: "Rails, ticket halls and crowds", air: { sprite: "puff", colours: [0xffffff], rate: 2, drift: [22, -12], size: [0.4, 0.9] }, night: 0.3, clouds: 4, birds: 5, light: 0xffd98a },
  "hash-harbour": { mood: "Piers, cranes and crowded docks", air: petals([0xffffff], 2), night: 0, clouds: 4, birds: 8, light: 0xa8f4ea },
  "recursion-mountains": { mood: "Snowy peaks with caves inside caves", air: { sprite: "flake", colours: [0xffffff], rate: 34, drift: [26, 60], size: [0.3, 0.8] }, night: 0, clouds: 5, birds: 1, light: 0xd8f0ff },
  "tree-kingdom": { mood: "Villages among giant trees", air: petals([0xa8d84a, 0xe8e06a], 8), night: 0.1, clouds: 2, birds: 5, light: 0xe8ff9a },
  "trie-grove": { mood: "A dusk forest that spells words", air: fireflies([0xa8ffd8, 0xffe28a, 0xd0b0ff], 14), night: 0.9, clouds: 2, birds: 0, light: 0xa8ffe8 },
  "graph-empire": { mood: "Sky islands joined by roads of light", air: petals([0xffb04a, 0xe8743a], 7), night: 0.2, clouds: 8, birds: 5, light: 0x8ff0ff },
  "dynamic-programming-kingdom": { mood: "Palace gardens in blossom", air: petals([0xffd0e4, 0xffffff, 0xf7a8c8], 20), night: 0, clouds: 4, birds: 4, light: 0xffe2f2 },
  "greedy-kingdom": { mood: "A golden fair in autumn hills", air: petals([0xffd04a, 0xe8843a, 0xffe890], 12), night: 0, clouds: 3, birds: 4, light: 0xffe06a },
  "bit-lighthouse": { mood: "Lamps on black rocks at night", air: fireflies([0xbfe0ff], 5), night: 1, clouds: 5, birds: 0, light: 0xffe08a },
  "complexity-citadel": { mood: "Violet crags around the Citadel", air: { sprite: "spark", colours: [0xd8b0ff, 0xa8d8ff, 0xffffff], rate: 14, drift: [8, -16], size: [0.2, 0.5], glow: true }, night: 0.4, clouds: 5, birds: 2, light: 0xe0c8ff },
};
