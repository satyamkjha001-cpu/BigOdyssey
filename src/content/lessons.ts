// The lessons of one land, loaded only when that land or one of its levels is opened.
// Pages in the browser use this file. The full lists in missions/, labs/ and bosses/ are for the server and the tests.
import type { Lab } from "@/game/labs/types";
import { battleMission } from "./bosses/mission";
import type { Battle } from "./bosses/types";
import type { Mission } from "./missions/types";

export type Lessons = { missions: Mission[]; labs: Lab[]; battle: Battle };
const pack = (quests: Mission[], labs: Lab[], battle: Battle, full: Mission[] = []): Lessons => ({ missions: [...full, ...quests, battleMission(battle)], labs, battle });

/** Every land's files. The tests check that nothing is missing. */
const LANDS: Record<string, () => Promise<Lessons>> = {
  "array-kingdom": () => Promise.all([import("./missions/quests/array"), import("./labs/array"), import("./bosses/stone-king"), import("./missions/lost-treasure"), import("./missions/tallest-tower")]).then(([q, l, b, m1, m2]) => pack(q.ARRAY_QUESTS, l.ARRAY_LABS, b.stoneKing, [m1.lostTreasure, m2.tallestTower])),
  "search-desert": () => Promise.all([import("./missions/quests/search"), import("./labs/search"), import("./bosses/dark-guardian"), import("./missions/scroll-of-halves"), import("./missions/first-and-last"), import("./missions/shifted-dunes"), import("./missions/water-ration")]).then(([q, l, b, m1, m2, m3, m4]) => pack(q.SEARCH_QUESTS, l.SEARCH_LABS, b.darkGuardian, [m1.scrollOfHalves, m2.firstAndLast, m3.shiftedDunes, m4.waterRation])),
  "sorting-volcano": () => Promise.all([import("./missions/quests/sort"), import("./labs/sort"), import("./bosses/cindermaw")]).then(([q, l, b]) => pack(q.SORT_QUESTS, l.SORT_LABS, b.cindermaw)),
  "string-woods": () => Promise.all([import("./missions/quests/string"), import("./labs/string"), import("./bosses/mirror-moth")]).then(([q, l, b]) => pack(q.STRING_QUESTS, l.STRING_LABS, b.mirrorMoth)),
  "linked-list-riverlands": () => Promise.all([import("./missions/quests/list"), import("./labs/list"), import("./bosses/river-hydra")]).then(([q, l, b]) => pack(q.LIST_QUESTS, l.LIST_LABS, b.riverHydra)),
  "stack-fortress": () => Promise.all([import("./missions/quests/stack"), import("./labs/stack"), import("./bosses/general-ironheap")]).then(([q, l, b]) => pack(q.STACK_QUESTS, l.STACK_LABS, b.generalIronheap)),
  "queue-city": () => Promise.all([import("./missions/quests/queue"), import("./labs/queue"), import("./bosses/clockwork-conductor")]).then(([q, l, b]) => pack(q.QUEUE_QUESTS, l.QUEUE_LABS, b.clockworkConductor)),
  "hash-harbour": () => Promise.all([import("./missions/quests/hash"), import("./labs/hash"), import("./bosses/crate-kraken")]).then(([q, l, b]) => pack(q.HASH_QUESTS, l.HASH_LABS, b.crateKraken)),
  "recursion-mountains": () => Promise.all([import("./missions/quests/recursion"), import("./labs/recursion"), import("./bosses/endless-echo")]).then(([q, l, b]) => pack(q.RECURSION_QUESTS, l.RECURSION_LABS, b.endlessEcho)),
  "tree-kingdom": () => Promise.all([import("./missions/quests/tree"), import("./labs/tree"), import("./bosses/rot-king")]).then(([q, l, b]) => pack(q.TREE_QUESTS, l.TREE_LABS, b.rotKing)),
  "trie-grove": () => Promise.all([import("./missions/quests/trie"), import("./labs/trie"), import("./bosses/word-eater")]).then(([q, l, b]) => pack(q.TRIE_QUESTS, l.TRIE_LABS, b.wordEater)),
  "graph-empire": () => Promise.all([import("./missions/quests/graph"), import("./labs/graph"), import("./bosses/road-weaver")]).then(([q, l, b]) => pack(q.GRAPH_QUESTS, l.GRAPH_LABS, b.roadWeaver)),
  "dynamic-programming-kingdom": () => Promise.all([import("./missions/quests/dp"), import("./labs/dp"), import("./bosses/forgetful-king")]).then(([q, l, b]) => pack(q.DP_QUESTS, l.DP_LABS, b.forgetfulKing)),
  "greedy-kingdom": () => Promise.all([import("./missions/quests/greedy"), import("./labs/greedy"), import("./bosses/hoard-dragon")]).then(([q, l, b]) => pack(q.GREEDY_QUESTS, l.GREEDY_LABS, b.hoardDragon)),
  "bit-lighthouse": () => Promise.all([import("./missions/quests/bits"), import("./labs/bits"), import("./bosses/lamp-eater")]).then(([q, l, b]) => pack(q.BIT_QUESTS, l.BIT_LABS, b.lampEater)),
  "complexity-citadel": () => Promise.all([import("./missions/quests/bigo"), import("./labs/bigo"), import("./bosses/the-keeper")]).then(([q, l, b]) => pack(q.BIGO_QUESTS, l.BIGO_LABS, b.theKeeper)),
};

const loaded = new Map<string, Lessons>();
/** The lessons of a land if they have already arrived. */
export const lessonsNow = (land: string) => loaded.get(land);
export async function loadLessons(land: string): Promise<Lessons> {
  const lessons = loaded.get(land) ?? (await LANDS[land]());
  loaded.set(land, lessons);
  return lessons;
}
