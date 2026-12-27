/**
 * The whole world as data: kingdoms (regions) hold locations (topics), which hold missions (concepts).
 * A mission is playable once `built` is true and `missions.ts` has its content.
 */
export const STAGES = ["story", "explore", "learn", "interact", "visualise", "fill", "example", "challenge", "code", "boss"] as const;
export type Stage = (typeof STAGES)[number];
const LESSON: readonly Stage[] = ["story", "explore", "learn", "interact", "visualise", "fill", "code", "boss"];
const QUEST: readonly Stage[] = ["story", "learn", "example", "challenge"];
const CODED_QUEST: readonly Stage[] = [...QUEST, "code"];
/** Extra marks for playing well. flawless: every challenge right first time. unaided: code written without hints. */
export type Bonus = "flawless" | "unaided";
/** Anything that can be saved for a mission. */
export type Mark = Stage | Bonus;
/** 1 to 5: understand it, apply it, vary it, handle the edges, combine ideas. */
export const DIFFICULTIES = ["Beginner", "Easy", "Intermediate", "Advanced", "Expert"] as const;
export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type MissionInfo = {
  slug: string;
  name: string;
  concept: string;
  difficulty: Difficulty;
  built?: boolean;
  /** A short level: story, idea, worked example and challenges. */
  quest?: boolean;
  /** A quest that ends with code to write. */
  coded?: boolean;
  /** A kingdom's own boss: one battle that mixes the kingdom's concepts. */
  finale?: boolean;
  /** Extra missions to clear first, besides the one before it. */
  requires?: string[];
};
export type Location = { name: string; topic: string; missions: MissionInfo[] };
export type Kingdom = { slug: string; name: string; topic: string; land: [string, string]; locations: Location[] };

/** A full mission with a world to walk through, or a land's final battle. */
const m = (difficulty: Difficulty, slug: string, name: string, concept: string, extra: Partial<MissionInfo> = {}): MissionInfo => ({ slug, name, concept, difficulty, built: true, ...extra });
/** A quest with code to write. */
const q = (difficulty: Difficulty, slug: string, name: string, concept: string, requires?: string[]) => m(difficulty, slug, name, concept, { quest: true, coded: true, requires });
/** A quest without code. */
const t = (difficulty: Difficulty, slug: string, name: string, concept: string, requires?: string[]) => m(difficulty, slug, name, concept, { quest: true, requires });

/** All lands in playing order. Clearing one opens the next. */
export const KINGDOMS: Kingdom[] = [
  {
    slug: "array-kingdom", name: "Array Kingdom", topic: "Arrays", land: ["#a9c95a", "#7f9f3a"],
    locations: [
      { name: "Stone Field", topic: "Indexes", missions: [m(1, "lost-treasure", "The Lost Treasure", "Indexes and traversal")] },
      { name: "Tower Hill", topic: "Running answers", missions: [m(2, "tallest-tower", "The Tallest Tower", "Keeping the best so far")] },
      { name: "Mirror Lake", topic: "Two pointers", missions: [q(3, "mirror-lake", "The Mirror Lake", "Two pointers")] },
      { name: "Caravan Road", topic: "Subarrays", missions: [q(3, "moving-window", "The Moving Window", "Sliding window"), q(4, "toll-road", "The Toll Road", "Prefix sums")] },
      { name: "Royal Court", topic: "Final boss", missions: [m(5, "stone-king", "The Stone King", "Traversal and best so far together", { finale: true })] },
    ],
  },
  {
    slug: "search-desert", name: "Search Desert", topic: "Searching", land: ["#f3c25f", "#d2963a"],
    locations: [
      { name: "Trading Post", topic: "Looking one by one", missions: [q(1, "missing-number", "The Missing Number", "Finding a gap in a full set"), q(1, "lost-package", "The Lost Package", "Linear search")] },
      { name: "Footprint Pass", topic: "Repeated values", missions: [q(2, "first-footprint", "The First Footprint", "First occurrence"), q(2, "last-footprint", "The Last Footprint", "Last occurrence")] },
      { name: "Valley of Tombs", topic: "Sorted data", missions: [q(2, "sorted-shelves", "The Sorted Shelves", "Searching a sorted array"), m(3, "scroll-of-halves", "The Scroll of Halves", "Binary search")] },
      { name: "Twin Oases", topic: "Boundaries", missions: [m(3, "first-and-last", "First and Last Oasis", "First and last position by halving")] },
      { name: "Shifting Dunes", topic: "Harder searches", missions: [m(4, "shifted-dunes", "The Shifted Dunes", "Searching a rotated array"), m(5, "water-ration", "The Water Ration", "Binary search on the answer")] },
      { name: "The Sealed Vault", topic: "Final boss", missions: [m(5, "dark-guardian", "The Dark Guardian", "Halving to the first match", { finale: true })] },
    ],
  },
  {
    slug: "sorting-volcano", name: "Sorting Volcano", topic: "Sorting", land: ["#8b5a50", "#643b38"],
    locations: [
      { name: "Ash Slopes", topic: "Simple sorts", missions: [q(1, "stones-in-order", "Stones in Order", "What sorted means"), q(2, "rising-bubbles", "Rising Bubbles", "Bubble sort"), q(2, "smallest-ember", "The Smallest Ember", "Selection sort"), q(2, "card-of-coals", "Hand of Coals", "Insertion sort")] },
      { name: "Lava Forge", topic: "Divide and conquer", missions: [q(3, "two-rivers", "Two Rivers of Fire", "Merge sort"), q(3, "pivot-stone", "The Pivot Stone", "Quick sort")] },
      { name: "The Crater", topic: "Beyond comparing", missions: [q(4, "ember-tally", "The Ember Tally", "Counting sort"), q(5, "great-forge", "The Great Forge", "Sorting as a tool: overlapping shifts")] },
      { name: "The Burning Throne", topic: "Final boss", missions: [m(5, "cindermaw", "Cindermaw", "Sorting to find neighbours", { finale: true })] },
    ],
  },
  {
    slug: "string-woods", name: "String Woods", topic: "Strings", land: ["#7fa95f", "#557a45"],
    locations: [
      { name: "Mirror Path", topic: "Reading both ways", missions: [q(1, "mirror-words", "Mirror Words", "Palindromes"), q(2, "shuffled-letters", "Shuffled Letters", "Anagrams")] },
      { name: "Owl Hollow", topic: "Words inside words", missions: [q(3, "hidden-phrase", "The Hidden Phrase", "Substring search"), q(4, "no-letter-twice", "No Letter Twice", "Longest substring without repeats", ["moving-window"]), q(5, "longest-echo", "The Longest Echo", "Longest palindromic substring")] },
      { name: "The Moth's Hollow", topic: "Final boss", missions: [m(5, "mirror-moth", "The Mirror Moth", "Mirrors with one false letter", { finale: true })] },
    ],
  },
  {
    slug: "linked-list-riverlands", name: "Linked List Riverlands", topic: "Linked lists", land: ["#8fc873", "#619b51"],
    locations: [
      { name: "Stepping Stones", topic: "Nodes and links", missions: [q(1, "stepping-stones", "Stepping Stones", "Walking a linked list"), t(2, "new-bridge", "The New Bridge", "Inserting and deleting")] },
      { name: "Upstream", topic: "Pointer moves", missions: [q(3, "river-reversed", "The River Reversed", "Reversing a list"), q(4, "whirlpool", "The Whirlpool", "Finding a loop"), q(5, "loop-mouth", "The Mouth of the Loop", "Where a loop begins")] },
      { name: "The Last Crossing", topic: "Final boss", missions: [m(5, "river-hydra", "The River Hydra", "Counting from the end of a chain", { finale: true })] },
    ],
  },
  {
    slug: "stack-fortress", name: "Stack Fortress", topic: "Stacks", land: ["#c3b59d", "#948670"],
    locations: [
      { name: "Plate Armoury", topic: "Last in, first out", missions: [q(1, "plate-tower", "The Plate Tower", "Push and pop"), q(2, "matching-gates", "Matching Gates", "Balanced brackets"), q(3, "war-room-sums", "War Room Sums", "Evaluating postfix")] },
      { name: "Watchtowers", topic: "Monotonic stacks", missions: [q(4, "next-watchtower", "The Next Watchtower", "Next greater element"), q(5, "widest-banner", "The Widest Banner", "Largest rectangle")] },
      { name: "The High Keep", topic: "Final boss", missions: [m(5, "general-ironheap", "General Ironheap", "A stack that cancels pairs", { finale: true })] },
    ],
  },
  {
    slug: "queue-city", name: "Queue City", topic: "Queues", land: ["#e8cfa6", "#bd9d70"],
    locations: [
      { name: "Market Gate", topic: "First in, first out", missions: [q(1, "market-line", "The Market Line", "Enqueue and dequeue"), q(2, "ring-road", "The Ring Road", "Circular queue")] },
      { name: "Royal Hospital", topic: "Priority", missions: [q(3, "urgent-first", "Urgent First", "Priority queues and heaps")] },
      { name: "Bell Tower", topic: "Moving windows", missions: [q(4, "recent-bells", "Recent Bells", "A queue as a time window"), q(5, "window-watch", "The Window Watch", "Sliding window maximum")] },
      { name: "The Grand Terminus", topic: "Final boss", missions: [m(5, "clockwork-conductor", "The Clockwork Conductor", "A queue that goes in circles", { finale: true })] },
    ],
  },
  {
    slug: "hash-harbour", name: "Hash Harbour", topic: "Hash maps", land: ["#d9c08c", "#a98a58"],
    locations: [
      { name: "Numbered Docks", topic: "Keys and values", missions: [t(1, "one-step-crate", "The One-Step Crate", "Looking up by key"), q(2, "harbour-ledger", "The Harbour Ledger", "Counting with a map")] },
      { name: "Crowded Warehouse", topic: "How it works", missions: [q(3, "two-crates", "Two Crates, One Number", "Collisions"), q(4, "matching-cargo", "Matching Cargo", "Two sum"), q(5, "longest-fleet", "The Longest Fleet", "Longest consecutive run")] },
      { name: "The Black Pier", topic: "Final boss", missions: [m(5, "crate-kraken", "The Crate Kraken", "The first value without a copy", { finale: true })] },
    ],
  },
  {
    slug: "recursion-mountains", name: "Recursion Mountains", topic: "Recursion", land: ["#c9dce0", "#93afb8"],
    locations: [
      { name: "Echo Cave", topic: "Recursion basics", missions: [q(1, "last-echo", "The Last Echo", "Base cases"), t(2, "echo-chain", "The Echo Chain", "The call stack")] },
      { name: "Forked Pass", topic: "Branching", missions: [q(3, "two-paths", "Two Paths", "Branching recursion")] },
      { name: "Backtracking Peaks", topic: "Backtracking", missions: [q(4, "pack-the-bag", "Pack the Bag", "Subsets", ["last-echo", "echo-chain", "two-paths"]), q(4, "climbing-orders", "Climbing Orders", "Permutations"), q(5, "ice-maze", "The Ice Maze", "Backtracking through a maze")] },
      { name: "The Howling Summit", topic: "Final boss", missions: [m(5, "endless-echo", "The Endless Echo", "Branching with a base case", { finale: true })] },
    ],
  },
  {
    slug: "tree-kingdom", name: "Tree Kingdom", topic: "Trees", land: ["#6fb35a", "#47823f"],
    locations: [
      { name: "Root Village", topic: "Traversals", missions: [t(1, "family-tree", "The Family Tree", "Roots, leaves and height"), q(2, "branch-walk", "The Branch Walk", "Depth-first traversal", ["two-paths"]), q(3, "floor-by-floor", "Floor by Floor", "Level order", ["market-line"])] },
      { name: "Ordered Grove", topic: "Search trees", missions: [q(3, "ordered-grove", "The Ordered Grove", "Binary search trees", ["scroll-of-halves"]), q(4, "balanced-boughs", "Balanced Boughs", "Checking balance"), q(5, "heaviest-path", "The Heaviest Path", "Best path through any node")] },
      { name: "The Corrupted Crown", topic: "Final boss", missions: [m(5, "rot-king", "The Rot King", "Paths from the root to a leaf", { finale: true })] },
    ],
  },
  {
    slug: "trie-grove", name: "Trie Grove", topic: "Tries", land: ["#8fb56a", "#5f8648"],
    locations: [
      { name: "Letter Branches", topic: "Words as paths", missions: [q(1, "first-letters", "First Letters", "Building a trie", ["branch-walk"]), q(2, "finish-the-word", "Finish the Word", "Autocomplete by prefix")] },
      { name: "Deep Grove", topic: "Using the tree", missions: [q(3, "shared-trunk", "The Shared Trunk", "Longest common prefix"), t(4, "faded-letters", "Faded Letters", "Wildcard search"), q(5, "opposite-twins", "Opposite Twins", "A trie of bits")] },
      { name: "The Bitten Glade", topic: "Final boss", missions: [m(5, "word-eater", "The Word Eater", "The shortest prefix that is unique", { finale: true })] },
    ],
  },
  {
    slug: "graph-empire", name: "Graph Empire", topic: "Graphs", land: ["#e5b28c", "#b98260"],
    locations: [
      { name: "Old Roads", topic: "Exploring", missions: [t(1, "road-signs", "Road Signs", "Storing a graph"), q(2, "ripple-map", "The Ripple Map", "Breadth-first search", ["market-line"]), q(3, "deep-tunnels", "Deep Tunnels", "Depth-first search", ["two-paths"])] },
      { name: "Trade Routes", topic: "Costs and order", missions: [q(4, "cheapest-route", "The Cheapest Route", "Dijkstra's algorithm", ["urgent-first"]), q(5, "building-permits", "Building Permits", "Topological order")] },
      { name: "The Heart of the Web", topic: "Final boss", missions: [m(5, "road-weaver", "The Road Weaver", "Breadth-first distances", { finale: true })] },
    ],
  },
  {
    slug: "dynamic-programming-kingdom", name: "Dynamic Programming Kingdom", topic: "Dynamic programming", land: ["#d5a7b8", "#a87288"],
    locations: [
      { name: "Hall of Memory", topic: "Memoisation", missions: [q(1, "remembered-steps", "Remembered Steps", "Memoised recursion", ["two-paths"])] },
      { name: "Tiled Palace", topic: "Tables", missions: [q(2, "palace-tiles", "Palace Tiles", "Building a table"), q(3, "treasure-bag", "The Treasure Bag", "Knapsack", ["pack-the-bag"]), q(4, "longest-rise", "The Longest Rise", "Longest increasing subsequence"), q(5, "split-the-vault", "Split the Vault", "Partitioning into two halves")] },
      { name: "The Throne of Sums", topic: "Final boss", missions: [m(5, "forgetful-king", "The Forgetful King", "The cheapest way with a table", { finale: true })] },
    ],
  },
  {
    slug: "greedy-kingdom", name: "Greedy Kingdom", topic: "Greedy algorithms", land: ["#e4c94f", "#b0952a"],
    locations: [
      { name: "Coin Hills", topic: "Best choice now", missions: [q(1, "fewest-coins", "Fewest Coins", "When greedy works"), q(2, "leaping-stones", "Leaping Stones", "Furthest reach")] },
      { name: "Fairground", topic: "Sort, then choose", missions: [q(3, "festival-day", "Festival Day", "Interval scheduling", ["pivot-stone"]), q(4, "river-boats", "River Boats", "Pairing light with heavy"), q(5, "ring-of-wells", "The Ring of Wells", "Choosing a starting point")] },
      { name: "The River of Gold", topic: "Final boss", missions: [m(5, "hoard-dragon", "Aurix the Hoarder", "The choice that reaches farthest", { finale: true })] },
    ],
  },
  {
    slug: "bit-lighthouse", name: "Bit Lighthouse", topic: "Bit manipulation", land: ["#a9bfa8", "#768e7a"],
    locations: [
      { name: "Lantern Row", topic: "Ones and zeros", missions: [q(1, "lit-lanterns", "Lit Lanterns", "Reading and setting bits"), q(2, "the-odd-signal", "The Odd Signal", "Finding the single number with XOR")] },
      { name: "Signal Tower", topic: "Masks", missions: [q(3, "single-lamps", "Single Lamps", "Powers of two"), q(4, "crew-rosters", "Crew Rosters", "Sets as bitmasks"), q(5, "two-odd-signals", "Two Odd Signals", "Splitting by one bit")] },
      { name: "The Dark Cape", topic: "Final boss", missions: [m(5, "lamp-eater", "The Lamp Eater", "XOR to find what is missing", { finale: true })] },
    ],
  },
  {
    slug: "complexity-citadel", name: "Complexity Citadel", topic: "Big O", land: ["#a99bc4", "#776894"],
    locations: [
      { name: "Growing Towers", topic: "Growth", missions: [t(1, "growing-towers", "The Growing Towers", "Time complexity"), t(2, "nested-halls", "Nested Halls", "Loops inside loops"), t(3, "halving-stairs", "The Halving Stairs", "Logarithms")] },
      { name: "The Vault", topic: "Trade-offs", missions: [t(4, "cellar-space", "The Cellar", "Space complexity"), m(5, "final-odyssey", "The Final Odyssey", "Every idea together", { finale: true })] },
    ],
  },
];

/** All missions of a land, in order. */
export const missionsOf = (k: Kingdom) => k.locations.flatMap((l) => l.missions);
/** Every mission, planned ones included. */
export const ALL_MISSIONS = KINGDOMS.flatMap(missionsOf);
/** Looks a land up by its slug. */
export const findKingdom = (slug: string) => KINGDOMS.find((k) => k.slug === slug);
/** Looks a mission up by its slug. */
export const findMission = (slug: string) => ALL_MISSIONS.find((x) => x.slug === slug);
/** The land a mission belongs to. */
export const kingdomOf = (slug: string) => KINGDOMS.find((k) => missionsOf(k).some((x) => x.slug === slug))!;
/** The stages of a mission, in order. A finale is one boss battle. */
export const stagesOf = (info: MissionInfo): readonly Stage[] => (info.finale ? ["boss"] : !info.quest ? LESSON : info.coded ? CODED_QUEST : QUEST);
/** The bonuses a mission offers. */
export const bonusesOf = (info: MissionInfo): readonly Bonus[] => (info.finale ? [] : !info.quest ? ["unaided"] : info.coded ? ["flawless", "unaided"] : ["flawless"]);
