// The mini-games: which land has one, and what it is called.
export type MiniGame = { name: string; /** One line for the door. */ line: string; /** The level that teaches the same idea as code. */ level: string };
export const GAMES: Record<string, MiniGame> = {
  "stack-fortress": { name: "The Shield Tower", line: "Pile up shields and hand them over in time", level: "plate-tower" },
};
