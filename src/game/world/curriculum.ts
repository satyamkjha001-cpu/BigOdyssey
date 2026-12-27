/**
 * The whole world as data: kingdoms (regions) hold locations (topics), which hold missions (concepts).
 * A mission is playable once `built` is true and `missions.ts` has its content.
 */
export const STAGES = ["explore", "learn", "interact", "visualise", "fill", "code", "boss"] as const;
export type Stage = (typeof STAGES)[number];

export type MissionInfo = {
  slug: string;
  name: string;
  concept: string;
  built?: boolean;
  /** A kingdom's own boss: one battle that mixes the kingdom's concepts. */
  finale?: boolean;
  /** Extra missions to clear first, besides the one before it. */
  requires?: string[];
};
export type Location = { name: string; topic: string; missions: MissionInfo[] };
export type Kingdom = { slug: string; name: string; topic: string; land: [string, string]; locations: Location[] };

const m = (slug: string, name: string, concept: string, extra: Partial<MissionInfo> = {}): MissionInfo => ({ slug, name, concept, ...extra });

export const KINGDOMS: Kingdom[] = [
  {
    slug: "array-kingdom", name: "Array Kingdom", topic: "Arrays", land: ["#a9c95a", "#7f9f3a"],
    locations: [
      { name: "Stone Field", topic: "Indexes", missions: [m("lost-treasure", "The Lost Treasure", "Indexes and traversal", { built: true })] },
      { name: "Tower Hill", topic: "Running answers", missions: [m("tallest-tower", "The Tallest Tower", "Keeping the best so far", { built: true })] },
      { name: "Mirror Lake", topic: "Two pointers", missions: [m("mirror-lake", "The Mirror Lake", "Two pointers")] },
      { name: "Caravan Road", topic: "Subarrays", missions: [m("moving-window", "The Moving Window", "Sliding window"), m("toll-road", "The Toll Road", "Prefix sums")] },
      { name: "Royal Court", topic: "Kingdom boss", missions: [m("stone-king", "The Stone King", "Traversal and best so far together", { built: true, finale: true })] },
    ],
  },
  {
    slug: "search-desert", name: "Search Desert", topic: "Searching", land: ["#f3c25f", "#d2963a"],
    locations: [
      { name: "Valley of Tombs", topic: "Binary search", missions: [m("scroll-of-halves", "The Scroll of Halves", "Binary search", { built: true })] },
      { name: "Twin Oases", topic: "Boundaries", missions: [m("first-and-last", "First and Last Oasis", "First and last position")] },
      { name: "Shifting Dunes", topic: "Harder searches", missions: [m("shifted-dunes", "The Shifted Dunes", "Searching a rotated array"), m("water-ration", "The Water Ration", "Binary search on the answer")] },
    ],
  },
  {
    slug: "sorting-volcano", name: "Sorting Volcano", topic: "Sorting", land: ["#8b5a50", "#643b38"],
    locations: [
      { name: "Ash Slopes", topic: "Simple sorts", missions: [m("rising-bubbles", "Rising Bubbles", "Bubble sort"), m("smallest-ember", "The Smallest Ember", "Selection sort"), m("card-of-coals", "Hand of Coals", "Insertion sort")] },
      { name: "Lava Forge", topic: "Divide and conquer", missions: [m("two-rivers", "Two Rivers of Fire", "Merge sort"), m("pivot-stone", "The Pivot Stone", "Quick sort")] },
    ],
  },
  {
    slug: "string-woods", name: "String Woods", topic: "Strings", land: ["#7fa95f", "#557a45"],
    locations: [
      { name: "Mirror Path", topic: "Reading both ways", missions: [m("mirror-words", "Mirror Words", "Palindromes"), m("shuffled-letters", "Shuffled Letters", "Anagrams")] },
      { name: "Owl Hollow", topic: "Words inside words", missions: [m("hidden-phrase", "The Hidden Phrase", "Substring search"), m("no-letter-twice", "No Letter Twice", "Longest substring without repeats", { requires: ["moving-window"] })] },
    ],
  },
  {
    slug: "linked-list-riverlands", name: "Linked List Riverlands", topic: "Linked lists", land: ["#8fc873", "#619b51"],
    locations: [
      { name: "Stepping Stones", topic: "Nodes and links", missions: [m("stepping-stones", "Stepping Stones", "Walking a linked list"), m("new-bridge", "The New Bridge", "Inserting and deleting")] },
      { name: "Upstream", topic: "Pointer moves", missions: [m("river-reversed", "The River Reversed", "Reversing a list"), m("whirlpool", "The Whirlpool", "Finding a loop")] },
    ],
  },
  {
    slug: "stack-fortress", name: "Stack Fortress", topic: "Stacks", land: ["#c3b59d", "#948670"],
    locations: [
      { name: "Plate Armoury", topic: "Last in, first out", missions: [m("plate-tower", "The Plate Tower", "Push and pop"), m("matching-gates", "Matching Gates", "Balanced brackets")] },
      { name: "Watchtowers", topic: "Monotonic stacks", missions: [m("next-watchtower", "The Next Watchtower", "Next greater element")] },
    ],
  },
  {
    slug: "queue-city", name: "Queue City", topic: "Queues", land: ["#e8cfa6", "#bd9d70"],
    locations: [
      { name: "Market Gate", topic: "First in, first out", missions: [m("market-line", "The Market Line", "Enqueue and dequeue"), m("ring-road", "The Ring Road", "Circular queue")] },
      { name: "Royal Hospital", topic: "Priority", missions: [m("urgent-first", "Urgent First", "Priority queues and heaps")] },
    ],
  },
  {
    slug: "hash-harbour", name: "Hash Harbour", topic: "Hash maps", land: ["#d9c08c", "#a98a58"],
    locations: [
      { name: "Numbered Docks", topic: "Keys and values", missions: [m("one-step-crate", "The One-Step Crate", "Looking up by key"), m("harbour-ledger", "The Harbour Ledger", "Counting with a map")] },
      { name: "Crowded Warehouse", topic: "How it works", missions: [m("two-crates", "Two Crates, One Number", "Collisions"), m("matching-cargo", "Matching Cargo", "Two sum")] },
    ],
  },
  {
    slug: "recursion-mountains", name: "Recursion Mountains", topic: "Recursion", land: ["#c9dce0", "#93afb8"],
    locations: [
      { name: "Echo Cave", topic: "Recursion basics", missions: [m("last-echo", "The Last Echo", "Base cases"), m("echo-chain", "The Echo Chain", "The call stack")] },
      { name: "Forked Pass", topic: "Branching", missions: [m("two-paths", "Two Paths", "Branching recursion")] },
      {
        name: "Backtracking Peaks", topic: "Backtracking",
        missions: [
          m("pack-the-bag", "Pack the Bag", "Subsets", { requires: ["last-echo", "echo-chain", "two-paths"] }),
          m("climbing-orders", "Climbing Orders", "Permutations"),
          m("ice-maze", "The Ice Maze", "Backtracking through a maze"),
        ],
      },
    ],
  },
  {
    slug: "tree-kingdom", name: "Tree Kingdom", topic: "Trees", land: ["#6fb35a", "#47823f"],
    locations: [
      { name: "Root Village", topic: "Traversals", missions: [m("branch-walk", "The Branch Walk", "Depth-first traversal", { requires: ["two-paths"] }), m("floor-by-floor", "Floor by Floor", "Level order", { requires: ["market-line"] })] },
      { name: "Ordered Grove", topic: "Search trees", missions: [m("ordered-grove", "The Ordered Grove", "Binary search trees", { requires: ["scroll-of-halves"] })] },
    ],
  },
  {
    slug: "trie-grove", name: "Trie Grove", topic: "Tries", land: ["#8fb56a", "#5f8648"],
    locations: [
      { name: "Letter Branches", topic: "Words as paths", missions: [m("first-letters", "First Letters", "Building a trie", { requires: ["branch-walk"] }), m("finish-the-word", "Finish the Word", "Autocomplete by prefix")] },
    ],
  },
  {
    slug: "graph-empire", name: "Graph Empire", topic: "Graphs", land: ["#e5b28c", "#b98260"],
    locations: [
      { name: "Old Roads", topic: "Exploring", missions: [m("ripple-map", "The Ripple Map", "Breadth-first search", { requires: ["market-line"] }), m("deep-tunnels", "Deep Tunnels", "Depth-first search", { requires: ["two-paths"] })] },
      { name: "Trade Routes", topic: "Shortest paths", missions: [m("cheapest-route", "The Cheapest Route", "Dijkstra's algorithm", { requires: ["urgent-first"] })] },
    ],
  },
  {
    slug: "dynamic-programming-kingdom", name: "Dynamic Programming Kingdom", topic: "Dynamic programming", land: ["#d5a7b8", "#a87288"],
    locations: [
      { name: "Hall of Memory", topic: "Memoisation", missions: [m("remembered-steps", "Remembered Steps", "Memoised recursion", { requires: ["two-paths"] })] },
      { name: "Tiled Palace", topic: "Tables", missions: [m("palace-tiles", "Palace Tiles", "Building a table"), m("treasure-bag", "The Treasure Bag", "Knapsack", { requires: ["pack-the-bag"] })] },
    ],
  },
  {
    slug: "greedy-kingdom", name: "Greedy Kingdom", topic: "Greedy algorithms", land: ["#e4c94f", "#b0952a"],
    locations: [{ name: "Coin Hills", topic: "Best choice now", missions: [m("fewest-coins", "Fewest Coins", "When greedy works"), m("festival-day", "Festival Day", "Interval scheduling", { requires: ["pivot-stone"] })] }],
  },
  {
    slug: "bit-lighthouse", name: "Bit Lighthouse", topic: "Bit manipulation", land: ["#a9bfa8", "#768e7a"],
    locations: [
      { name: "Lantern Row", topic: "Ones and zeros", missions: [m("lit-lanterns", "Lit Lanterns", "Reading and setting bits"), m("the-odd-signal", "The Odd Signal", "Finding the single number with XOR")] },
    ],
  },
  {
    slug: "complexity-citadel", name: "Complexity Citadel", topic: "Big O", land: ["#a99bc4", "#776894"],
    locations: [{ name: "Growing Towers", topic: "Growth", missions: [m("growing-towers", "The Growing Towers", "Time complexity"), m("final-odyssey", "The Final Odyssey", "Every idea together", { finale: true })] }],
  },
];

export const missionsOf = (k: Kingdom) => k.locations.flatMap((l) => l.missions);
export const ALL_MISSIONS = KINGDOMS.flatMap(missionsOf);
export const findKingdom = (slug: string) => KINGDOMS.find((k) => k.slug === slug);
export const findMission = (slug: string) => ALL_MISSIONS.find((x) => x.slug === slug);
export const kingdomOf = (slug: string) => KINGDOMS.find((k) => missionsOf(k).some((x) => x.slug === slug))!;
export const stagesOf = (info: MissionInfo): readonly Stage[] => (info.finale ? ["boss"] : STAGES);
