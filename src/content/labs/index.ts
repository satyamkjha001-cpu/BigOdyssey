// Every lab. To add one, write it in its world's file. The tests list what is missing.
import type { Lab } from "@/game/labs/types";
import { ARRAY_LABS } from "./array";
import { SEARCH_LABS } from "./search";
import { SORT_LABS } from "./sort";
import { STRING_LABS } from "./string";
import { BIGO_LABS } from "./bigo";
import { BIT_LABS } from "./bits";
import { GREEDY_LABS } from "./greedy";
import { DP_LABS } from "./dp";
import { GRAPH_LABS } from "./graph";
import { TRIE_LABS } from "./trie";
import { TREE_LABS } from "./tree";
import { RECURSION_LABS } from "./recursion";
import { HASH_LABS } from "./hash";
import { QUEUE_LABS } from "./queue";
import { STACK_LABS } from "./stack";
import { LIST_LABS } from "./list";

export const LABS: Lab[] = [...ARRAY_LABS, ...SEARCH_LABS, ...SORT_LABS, ...STRING_LABS, ...LIST_LABS, ...STACK_LABS, ...QUEUE_LABS, ...HASH_LABS, ...RECURSION_LABS, ...TREE_LABS, ...TRIE_LABS, ...GRAPH_LABS, ...DP_LABS, ...GREEDY_LABS, ...BIT_LABS, ...BIGO_LABS];
const BY_SLUG = new Map(LABS.map((x) => [x.slug, x]));
export const findLab = (slug: string) => BY_SLUG.get(slug);
