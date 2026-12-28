// Every land's final boss. To add one, write its file in this folder and list it here.
import { cindermaw } from "./cindermaw";
import { clockworkConductor } from "./clockwork-conductor";
import { crateKraken } from "./crate-kraken";
import { darkGuardian } from "./dark-guardian";
import { endlessEcho } from "./endless-echo";
import { forgetfulKing } from "./forgetful-king";
import { generalIronheap } from "./general-ironheap";
import { hoardDragon } from "./hoard-dragon";
import { lampEater } from "./lamp-eater";
import { mirrorMoth } from "./mirror-moth";
import { riverHydra } from "./river-hydra";
import { roadWeaver } from "./road-weaver";
import { rotKing } from "./rot-king";
import { stoneKing } from "./stone-king";
import { theKeeper } from "./the-keeper";
import type { Battle } from "./types";
import { wordEater } from "./word-eater";

export * from "./types";

/** In the order of the lands. */
export const BATTLES: Battle[] = [stoneKing, darkGuardian, cindermaw, mirrorMoth, riverHydra, generalIronheap, clockworkConductor, crateKraken, endlessEcho, rotKing, wordEater, roadWeaver, forgetfulKing, hoardDragon, lampEater, theKeeper];
const BY_SLUG = new Map(BATTLES.map((b) => [b.slug, b]));
/** The battle of a land's last level. */
export const findBattle = (slug: string) => BY_SLUG.get(slug);
