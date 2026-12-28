// Every playable mission, for the server and the tests. Pages load one land at a time from ../lessons.ts.
// To add one, write its file in this folder and list it here and in ../lessons.ts, or add a quest to quests/.
import { lostTreasure } from "./lost-treasure";
import { tallestTower } from "./tallest-tower";
import { scrollOfHalves } from "./scroll-of-halves";
import { firstAndLast } from "./first-and-last";
import { shiftedDunes } from "./shifted-dunes";
import { waterRation } from "./water-ration";
import { BATTLES } from "../bosses";
import { battleMission } from "../bosses/mission";
import { ARRAY_QUESTS } from "./quests/array";
import { SEARCH_QUESTS } from "./quests/search";
import { SORT_QUESTS } from "./quests/sort";
import { STRING_QUESTS } from "./quests/string";
import { LIST_QUESTS } from "./quests/list";
import { STACK_QUESTS } from "./quests/stack";
import { QUEUE_QUESTS } from "./quests/queue";
import { HASH_QUESTS } from "./quests/hash";
import { RECURSION_QUESTS } from "./quests/recursion";
import { TREE_QUESTS } from "./quests/tree";
import { TRIE_QUESTS } from "./quests/trie";
import { GRAPH_QUESTS } from "./quests/graph";
import { DP_QUESTS } from "./quests/dp";
import { GREEDY_QUESTS } from "./quests/greedy";
import { BIT_QUESTS } from "./quests/bits";
import { BIGO_QUESTS } from "./quests/bigo";
import type { Mission } from "./types";

export type * from "./types";

/** The missions that can be played today. */
export const MISSIONS: Mission[] = [
  lostTreasure, tallestTower, scrollOfHalves, firstAndLast, shiftedDunes, waterRation, ...BATTLES.map(battleMission),
  ...ARRAY_QUESTS, ...SEARCH_QUESTS, ...SORT_QUESTS, ...STRING_QUESTS, ...LIST_QUESTS, ...STACK_QUESTS, ...QUEUE_QUESTS, ...HASH_QUESTS,
  ...RECURSION_QUESTS, ...TREE_QUESTS, ...TRIE_QUESTS, ...GRAPH_QUESTS, ...DP_QUESTS, ...GREEDY_QUESTS, ...BIT_QUESTS, ...BIGO_QUESTS,
];

const BY_SLUG = new Map(MISSIONS.map((x) => [x.slug, x]));
/** A mission's content, or undefined while it is only planned. */
export const findContent = (slug: string) => BY_SLUG.get(slug);
