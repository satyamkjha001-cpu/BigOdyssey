// A battle as a mission, so that the map, the locks and the code runner treat it like every other level.
import type { Mission } from "../missions/types";
import type { Battle } from "./types";

export const battleMission = (b: Battle): Mission => ({ slug: b.slug, theme: "meadow", story: b.story.join(" "), boss: { name: b.name, art: b.art, taunt: b.taunt, task: b.task } });
