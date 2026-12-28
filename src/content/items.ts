// The item each level gives. An item is that level's technique as a tool: the land's final boss raises one ward for each, and only the right tool breaks it.
import { missionsOf, type Kingdom } from "./curriculum";

export type Item = {
  /** The level that gives it. Its picture is public/art/items/<level>.webp. */
  level: string;
  name: string;
  /** What it does, in one sentence. */
  power: string;
  /** The sign in a problem that calls for it. */
  when: string;
  /** What the final boss asks, so that this item fits and no other of its land does. */
  ward: string;
};
/** Name, power, when to reach for it, and the ward it breaks. */
const ROWS: Record<string, [name: string, power: string, when: string, ward: string]> = {
  // Array Kingdom
  "lost-treasure": ["Index Lens", "Visits every index once, from the first to the last.", "You want to know where a value stands, and the row is in no order.", "My stones lie in no order at all. At which index is the number I name?"],
  "tallest-tower": ["High-Water Flag", "Remembers the best value seen so far.", "You want the largest or smallest value of a whole row.", "How high is my highest tower? Walk the row once, and remember a single height."],
  "mirror-lake": ["Twin Compass", "Moves two pointers towards each other through sorted values.", "The values are sorted and you're looking for a pair.", "These depths are sorted. Do two of them add up to my number? You have no time to compare every pair."],
  "moving-window": ["Sliding Frame", "Slides a window of fixed size: one value enters, one leaves.", "The question is about neighbours, and always the same number of them.", "Which group of neighbouring carts holds the most gold? Every group has the same number of carts."],
  "toll-road": ["Running Ledger", "Keeps running totals, so any stretch is one subtraction.", "Stretches of any length have to add up to a sum, and values may be negative.", "How many stretches of neighbouring gates, short or long, add up to my toll? Some tolls are below zero."],
  // Search Desert
  "missing-number": ["Full-Set Scales", "Weighs what should be there against what is there.", "You know exactly which values a full set has.", "Every number from 0 upwards should be here once, in any order. One is gone. Which?"],
  "lost-package": ["Courier's Torch", "Checks one thing after another until it finds a match.", "Nothing is sorted and each value appears once.", "My packages lie in no order, and no number appears twice. Where is the one I name?"],
  "first-footprint": ["Tracker's Boots", "Walks from the front and stops at the first match.", "A value repeats in an unsorted row, and you want its beginning.", "The tracks are unsorted, and one size comes again and again. Where does it appear for the first time?"],
  "last-footprint": ["Homeward Lantern", "Walks from the back, so its first match is the last one in the row.", "A value repeats in an unsorted row, and you want its end.", "The tracks are unsorted, and one size comes again and again. Where does it appear for the last time?"],
  "sorted-shelves": ["Stop Bell", "Walks along sorted values and stops as soon as they are too big.", "The row is sorted, but you can only step from one to the next.", "My shelves are sorted, but you may only step from one to the next. No jumping! When can you stop looking?"],
  "scroll-of-halves": ["Halving Blade", "Cuts a sorted row in half with every look.", "The row is sorted, you can jump anywhere, and each value is there once.", "Sorted tombs, every number different, and you may jump to any of them. Your torch lasts for only a few looks."],
  "first-and-last": ["Boundary Rope", "Halves on towards the edge, even after it has found a match.", "The row is sorted, values repeat, and you want where they begin or end.", "These wells are sorted, and many are equally deep. Where does that depth begin? You have only a few looks."],
  "shifted-dunes": ["Dune Compass", "Finds the half that is still in order, and halves a turned row.", "A sorted row was cut in two and the parts were swapped.", "The wind cut my sorted row in two and swapped the parts. Find my number in only a few looks."],
  "water-ration": ["Ration Flask", "Halves the range of possible answers instead of a row of things.", "You can test an answer, and once one fails, all bigger ones fail too.", "What is the most you can drink each day and still arrive? You can only try a ration: it lasts, or it doesn't."],
  // Sorting Volcano
  "stones-in-order": ["Slope Lens", "Compares neighbours and shows where the order breaks.", "You only need to know how sorted a row is.", "Don't move a single stone. In how many places is a stone bigger than the one after it?"],
  "rising-bubbles": ["Bubbling Flask", "Swaps neighbours until none is in the wrong order.", "Only neighbours may change places.", "Sort my row, but you may only ever swap two neighbours. How many swaps does it take?"],
  "smallest-ember": ["Ember Glove", "Picks the smallest one left and puts it straight into its place.", "Moving things is expensive, and looking is cheap.", "These embers burn your hands. Look as often as you like, but sort them with as few lifts as you can."],
  "card-of-coals": ["Coal Satchel", "Slips each new value into the part that is already sorted.", "Values arrive one by one, and the rest must stay in order.", "Coals reach you one at a time. After each one, everything you hold must be in order."],
  "two-rivers": ["River Clasp", "Sorts two halves, then merges them in one walk.", "It has to be fast in every case, and two sorted parts can be joined.", "Split my row, sort both halves and join them in a single walk. It must never be slow, whatever row I give you."],
  "pivot-stone": ["Pivot Hammer", "Splits values around a pivot: smaller on one side, larger on the other.", "You need one rank, not the whole order.", "Which stone has the rank I name? Don't sort them all: throw away the side that can't hold it."],
  "ember-tally": ["Tally Abacus", "Counts how often each value comes, without comparing any two.", "There are many values, but only a few different ones.", "Many embers, but only a few different levels. Sort them without comparing one ember with another."],
  "great-forge": ["Shift Hourglass", "Sorts beginnings and ends, then counts how many overlap.", "Things begin and end, and you want the busiest moment.", "Smiths come and go at set times. How many anvils are in use at the busiest moment?"],
  // String Woods
  "mirror-words": ["Folding Mirror", "Compares both ends of a word and moves inwards.", "You have to check whether one whole word is a mirror.", "Here is one word. Does the whole of it read the same from both ends?"],
  "shuffled-letters": ["Letter Scales", "Counts letters and ignores their order.", "Two texts may be shuffled, so only the letters matter.", "Two signs, their letters in any order. How many must change until one is a shuffle of the other?"],
  "hidden-phrase": ["Phrase Lens", "Lays a phrase on every position and compares it there.", "You're looking for a known phrase inside a longer text.", "I say my opening phrase again and again. How often does it stand in the text?"],
  "no-letter-twice": ["Stretching Band", "Grows a window, and shrinks it when a letter repeats.", "You want the longest stretch that follows a rule.", "Find my longest stretch in which no letter comes twice."],
  "longest-echo": ["Echo Bell", "Grows outwards from each centre while both sides match.", "The mirror may hide anywhere inside the text.", "Somewhere inside this text hides a piece that reads the same both ways. How long is the longest?"],
  // Linked List Riverlands
  "stepping-stones": ["River Boots", "Follows one arrow after another until there is none.", "You have to visit every node of a chain.", "My stones lie scattered, and each one knows only the next. How many are on the path?"],
  "new-bridge": ["Bridge Rope", "Changes a single arrow to add or remove a node.", "One node joins or leaves, and the rest stays as it is.", "Take one stone out of the path without losing the others. Whose arrow has to change?"],
  "river-reversed": ["Turning Oar", "Turns each arrow round, and remembers the way ahead first.", "The whole chain has to run the other way.", "The river turns, and every arrow must turn with it. Where does the arrow of my stone point then?"],
  whirlpool: ["Two-Speed Compass", "Sends a slow and a fast walker. In a loop, they meet.", "A path may never end, and you can't mark where you've been.", "Does this path end, or does it go round for ever? You may not mark a single stone."],
  "loop-mouth": ["Meeting Whistle", "Starts a second walker at the beginning, and they meet where the loop starts.", "You know there's a loop, and want its first node.", "This path does go round for ever, I promise you. At which stone does the circle begin?"],
  // Stack Fortress
  "plate-tower": ["Plate Hook", "Takes only from the top: last in, first out.", "Things are piled up, and the newest leaves first.", "Shields go onto the pile and come off again. Which one lies on top at the end?"],
  "matching-gates": ["Gate Key", "Remembers the open gates and closes the newest first.", "Pairs are nested inside each other.", "Gates of three kinds, one inside the other. Is each of them closed by its own kind, in the right order?"],
  "war-room-sums": ["War Abacus", "Keeps numbers waiting until their sign arrives.", "Each sign belongs to the last two results.", "My orders put the sign after its numbers: 2 3 +. What are they worth?"],
  "next-watchtower": ["Signal Flag", "Keeps towers waiting until a taller one comes.", "Everyone looks for the next bigger value.", "Each tower signals to the next one taller than itself. How far do all the signals travel?"],
  "widest-banner": ["Banner Rod", "Finds how far each height reaches to both sides.", "You want the largest rectangle under uneven heights.", "Hang one banner on this uneven wall. How large can a rectangle be?"],
  // Queue City
  "market-line": ["Numbered Ticket", "Serves whoever came first: first in, first out.", "Things are handled in the order they arrive.", "People join at the back and leave at the front, one after the other. Who is at the front now?"],
  "ring-road": ["Ring of Turns", "Wraps round with a remainder instead of moving everyone.", "After the last place comes the first one again.", "My wagons go round in a ring, more than a thousand turns. Who stands at the gate? Don't push a single wagon."],
  "urgent-first": ["Healer's Flask", "Keeps the most urgent on top, whatever order they came in.", "Importance decides who is next, not the time of arrival.", "It isn't the first to come who is treated here, but the most urgent. Who is called at the turn I name?"],
  "recent-bells": ["Time Bell", "Lets old events leave at the front as new ones arrive.", "Only what happened within a stretch of time counts.", "Alarms rang at these times. What is the most that fell within one stretch of time?"],
  "window-watch": ["Watchman's Lens", "Keeps only the values that can still be the largest in view.", "You need the largest value of every window.", "A view slides along my flames. Name the tallest in every view, without looking at them all each time."],
  // Hash Harbour
  "one-step-crate": ["Dock Key", "Turns a name straight into a place.", "You want to find things again without searching.", "Put my crates away so that each is found again with a single look."],
  "harbour-ledger": ["Counting Ledger", "Counts every value in one pass.", "The question is how often things appear.", "Which type of crate comes most often? You may read the list once."],
  "two-crates": ["Dock Chain", "Links values together that land in the same place.", "Two different keys lead to the same place.", "I have too few warehouses! How often does a crate arrive where another already stands?"],
  "matching-cargo": ["Partner Scales", "Asks the map for the part that is still missing.", "Two unsorted values have to add up to a number.", "My crates are in no order. When have you seen two that weigh my number together? Look at each only once."],
  "longest-fleet": ["Fleet Whistle", "Starts counting only where no smaller neighbour exists.", "You look for numbers in a row, and sorting would be too slow.", "The ships come in no order. How long is the longest run of numbers without a gap? You may not sort."],
  // Recursion Mountains
  "last-echo": ["Quiet Bell", "Gives the smallest case an answer, so the calls can stop.", "A call hands over a smaller problem and must end somewhere.", "My echo adds up a row by calling itself, and never stops. When must it answer without calling again?"],
  "echo-chain": ["Chain of Calls", "Keeps each call waiting until the one it made is done.", "You need to know in which order calls finish.", "Each echo wakes the next one first, and speaks only afterwards. In what order do you hear them?"],
  "two-paths": ["Forked Staff", "Adds up the answers of two smaller calls.", "Every step has the same two ways to go on.", "You climb one ledge or two at a time, and some are broken. How many ways lead to the top?"],
  "pack-the-bag": ["Choice Satchel", "Tries each thing twice: once taken, once left.", "Every thing is either in or out, and order doesn't matter.", "Take a stone or leave it, just as you like. How many selections weigh exactly my number?"],
  "climbing-orders": ["Climber's Rope", "Puts everyone in the next place once, then takes them back.", "Everyone takes part, and the order matters.", "The whole team has to climb, one after the other. How many orders are safe?"],
  "ice-maze": ["Retreat Boots", "Marks a tile, tries every way on, and unmarks it on the way back.", "You explore a map and must not cross your own path.", "How many routes lead through my maze without using a tile twice?"],
  // Tree Kingdom
  "family-tree": ["Measuring Staff", "Takes the taller side of each node and adds one.", "You want the height of a tree.", "How many generations hang below my crown, on the longest way down?"],
  "branch-walk": ["Deep Rope", "Follows one branch to its end before it starts the next.", "You have to visit whole branches, and collect the leaves in order.", "Name all my leaves from left to right. Finish each branch before you begin another."],
  "floor-by-floor": ["Floor Lantern", "Handles one whole floor, then the next, with a queue.", "The question is about the floors of a tree.", "How many live on my fullest floor?"],
  "ordered-grove": ["Grove Compass", "Goes left for smaller and right for bigger, down one single path.", "The tree is ordered and you're looking for one value.", "In this tree, smaller names hang left and bigger ones right. Find my fruit without searching the whole crown."],
  "balanced-boughs": ["Bough Scales", "Compares the heights of both sides and passes an alarm upwards.", "Every single fork has to follow a rule about its two sides.", "Will I topple? At every fork, the two sides may differ by one floor at most."],
  "heaviest-path": ["Honey Jar", "Joins the best arm on the left with the best arm on the right.", "The best path may bend at any node.", "Which path is the richest? It may begin and end anywhere, and needn't touch my root."],
  // Trie Grove
  "first-letters": ["Sharing Seed", "Grows words letter by letter, and equal beginnings share a branch.", "You have to store many words that begin alike.", "Store all of these names, with as few branches as you can."],
  "finish-the-word": ["Prefix Feather", "Keeps a count at each letter: how many words go on from here.", "You're given a beginning and want to know how many words continue it.", "I give you a beginning. How many of my names go on from it?"],
  "shared-trunk": ["Trunk Ring", "Walks down for as long as there is only one way.", "You want the beginning that all words have in common.", "How many letters do all of my names share at the start?"],
  "faded-letters": ["Wild Lens", "Follows every branch where a letter has faded.", "Some letters of the word are unknown.", "I bit a letter out of the middle of this name. How many of my names could it be?"],
  "opposite-twins": ["Twin Mirror", "Turns to the opposite bit wherever it can.", "You want the pair of numbers that differs most, bit by bit.", "Which two of my numbers give the largest XOR? You have no time to try every pair."],
  // Graph Empire
  "road-signs": ["Road Atlas", "Keeps a list of neighbours for every town.", "You often ask which places are next to one.", "Write my roads down so that the neighbours of any town are found at once."],
  "ripple-map": ["Ripple Stone", "Explores in rings: near towns first, far ones later.", "All roads count the same, and you want the shortest way.", "All my roads are equally long. What is the fewest you need to reach my town?"],
  "deep-tunnels": ["Tunnel Torch", "Follows each road to its end and marks every town it has seen.", "You want to know what is connected with what.", "I cut my web apart. How many separate groups of towns are left?"],
  "cheapest-route": ["Toll Purse", "Always goes on from the cheapest town reached so far.", "The roads have different prices.", "Each of my roads has its own price. What is the cheapest way, even if it uses more roads?"],
  "building-permits": ["Permit Scroll", "Signs whatever waits for nothing, then crosses it off everywhere.", "Some things have to be done before others.", "Some of my works must be finished before others begin. Can all of them be done?"],
  // Dynamic Programming Kingdom
  "remembered-steps": ["Memory Book", "Writes each answer down the first time it is found.", "A recursion asks the same question again and again.", "How many ways lead up my stairs? My recursion asks the same thing over and over. Keep it, but never solve a stair twice."],
  "palace-tiles": ["Tile Hammer", "Fills a table from the start: take this one, or skip it.", "Taking one thing rules out its neighbour.", "Take as much of my gold as you can, but never from two tiles side by side."],
  "treasure-bag": ["Measured Bag", "Notes every weight that can be reached so far.", "Things are chosen once each, up to a limit.", "My bag bursts above its limit. How full can you pack it, using each treasure once?"],
  "longest-rise": ["Pillar Flag", "Keeps the longest climb that ends at each place.", "You may leave things out, but must keep their order.", "Leave out any pillars you like, but don't move them. How long a climb can you make?"],
  "split-the-vault": ["Heir's Scales", "Looks for a selection as close to half of everything as it can get.", "Everything has to be divided between two sides.", "Two heirs, and every treasure must go to one of them. How close can their shares be?"],
  // Greedy Kingdom
  "fewest-coins": ["Great Coin", "Takes the largest coin that still fits.", "Each coin divides the next bigger one, so the largest is always safe.", "Each of my coins is worth twice the one before it. Pay my price with as few as you can."],
  "leaping-stones": ["Far-Leap Boots", "Remembers the furthest place that can be reached.", "Each place says how far you can go from it.", "Each stone says how far you may leap from it. How far do you get?"],
  "festival-day": ["Festival Hourglass", "Takes the show that ends first, then the next one that fits.", "Things overlap in time, and you want as many as possible.", "My shows overlap, and you can only be at one at a time. How many can you see from start to end?"],
  "river-boats": ["Boat Scales", "Pairs the lightest with the heaviest.", "Two may share a place, up to a weight.", "Each boat carries two people at most, and sinks above its limit. How few boats will do?"],
  "ring-of-wells": ["Well Flask", "Starts afresh right after the place where the water ran out.", "You ride in a ring, and gain and lose on the way.", "Each well fills or drains your flask. Where must you start to ride all the way round?"],
  // Bit Lighthouse
  "lit-lanterns": ["Counting Lantern", "Reads the lamps one bit at a time.", "You want to know how many bits are set.", "How many lamps are lit in all of my signals together?"],
  "the-odd-signal": ["Cancelling Ring", "Combines everything with XOR, so that pairs cancel out.", "Everything comes in pairs, except one.", "Every signal came twice, and only one came alone. Which? You may remember a single number."],
  "single-lamps": ["Lowest-Lamp Key", "Puts out the lowest lit lamp with n & (n - 1).", "You want to know whether a number is a power of two.", "How many of my signals have exactly one lit lamp? Take one step for each, and don't count lamps."],
  "crew-rosters": ["Mask Shield", "Compares two whole groups with a single AND.", "Each number stands for a set of things.", "Each number is a crew, and each bit a sailor. How many pairs of crews have nobody in common?"],
  "two-odd-signals": ["Splitting Blade", "Splits numbers by one bit, then cancels the pairs on each side.", "Two values are alone, and a single XOR mixes them.", "Now two signals came alone, and the rest in pairs. XOR all of them, and the two are mixed. Name the smaller."],
  // Complexity Citadel
  "growing-towers": ["Growth Rod", "Compares how fast things grow, not how big they are now.", "Several ways solve a problem, and the input will grow.", "One tower doubles each time, and others are higher today. From when on is it higher than all of them?"],
  "nested-halls": ["Hall Key", "Counts the rounds of a loop inside a loop.", "Everything is compared with everything else.", "For each door, my guards check all the doors after it. How many comparisons do they make?"],
  "halving-stairs": ["Halving Axe", "Counts how often a number can be halved.", "Each step throws away half of what is left.", "Each step takes half of my stairs away. How many steps until only one stair is left?"],
  "cellar-space": ["Cellar Lantern", "Counts the extra memory a method needs.", "Memory is short, and the data can stay where it is.", "My lists are sorted. Count the different ones, but bring no more than two variables with you."],
};

export const ITEMS: Item[] = Object.entries(ROWS).map(([level, [name, power, when, ward]]) => ({ level, name, power, when, ward }));
const BY_LEVEL = new Map(ITEMS.map((x) => [x.level, x]));
export const itemOf = (level: string) => BY_LEVEL.get(level);
/** All items of a land, in the order of its levels. */
export const itemsOf = (land: Kingdom) => missionsOf(land).flatMap((x) => itemOf(x.slug) ?? []);
/** The land's items in the order its final boss asks for them. It is never the order of the levels. */
export function wardsOf(land: Kingdom): Item[] {
  const all = itemsOf(land), n = all.length, shared = (a: number, b: number): number => (b ? shared(b, a % b) : a);
  let step = 2;
  while (shared(step, n) > 1) step++;
  return all.map((_, i) => all[(i * step + 1) % n]);
}
