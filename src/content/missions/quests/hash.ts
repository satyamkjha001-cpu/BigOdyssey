// The quests of Hash Harbour.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

export const HASH_QUESTS: Mission[] = [
  quest("one-step-crate", "meadow", {
    tale: ["Ten thousand crates come ashore each day, and the harbour master finds any of them in one step.", "She's ill today, and her helpers walk along every warehouse reading labels.", "Learn how she turns a crate's name straight into a place.", "A ship leaves at noon with or without its cargo, and it carries the bread for three islands."],
    idea: ["Hash map", "A small calculation, the hash, turns a key into a place. Store the value there and find it there again.", "Use it when you look things up by name or number and don't need them in order.", "O(1) on average, O(n) when everything collides", "O(n)", "A sorted array finds things in O(log n) and also knows the order. A list needs O(n). A map is fastest, but has no first, last or next."],
    example: [
      frame("The harbour has 5 warehouses. The rule: crate number % 5.", [row("Warehouses", ["", "", "", "", ""])]),
      frame("Crate 12 arrives.", [row("Warehouses", ["", "", "", "", ""]), bag("Crate", [12], { now: [0] })], ["Where does it go?", ["Warehouse 2", "Warehouse 12", "The first empty one"], "12 % 5 = 2."]),
      frame("Crate 12 is in warehouse 2. Crate 9 goes to 4.", [row("Warehouses", ["", "", 12, "", 9], { good: [2, 4] })]),
      frame("To find crate 9, do the same sum again and look only in warehouse 4. No searching.", [row("Warehouses", ["", "", 12, "", 9], { now: [4] })]),
    ],
    asks: [
      pick("choice", "There are 8 places and the rule is key % 8. Where does key 21 go?", ["5", "2", "21"], "21 = 2 × 8 + 5."),
      pick("predict", "What does this print?", ["2 None", "2 0", "3 None"], "Setting a key again replaces its value. get returns None for a missing key.", "stock = {\"rope\": 3}\nstock[\"rope\"] = 2\nprint(stock[\"rope\"], stock.get(\"tar\"))"),
      pick("world", "For which job is a hash map the wrong choice?", ["Listing all prices from low to high", "Finding a phone number by name", "Checking if a username is taken"], "A map doesn't keep keys in sorted order. The other two look up one exact key."),
      pick("choice", "Why must a key's hash never change while it's stored?", ["You'd look in a different place and not find it", "The map would become sorted", "The value would be deleted"], "The same calculation has to lead back to the same place. That's why keys should be unchangeable."),
    ],
    twist: {
      story: "The harbour is so full that many crates had to move on to a later place. The harbour master now starts at the right place and walks on until she has the crate.",
      why: "Being in the wrong place no longer means being lost. What counts is how far a crate stands from where it belongs, and that walk can lead past the end and back to place 0.",
      task: code({
        fn: "placesOpened", params: ["places"], gives: "count", title: "Count her steps", brief: "places[i] is the crate that stands at place i, or -1 if the place is empty. To find crate c, the harbour master opens place c % n first, then the next one and so on, until she finds it. After the last place comes place 0. Return how many places she opens in all to find every crate once.",
        hints: ["A crate in its right place needs one opening.", "How many steps lead from place 4 to place 1 when there are 5 places?", "(i - home + n) % n gives the steps from home to i, also past the end."],
        tests: [["Five places", [10, 6, 3, -1, 14], 8], ["All in place", [0, 1, 2, 3], 4], ["Past the end", [4, -1, 2, 3, 9], 5], ["All one step on", [2, 0, 1], 6], ["Empty places only", [-1, -1], 0], ["No harbour", [], 0], ["500 crates in place", { n: 500, start: 0, step: 1 }, 500]],
        js: `function placesOpened(places) {
  const n = places.length;
  let opened = 0;
  for (let i = 0; i < n; i++) {
    const crate = places[i];
    if (crate !== -1) opened += ((i - (crate % n) + n) % n) + 1;
  }
  return opened;
}`,
        py: `def placesOpened(places):
    n = len(places)
    opened = 0
    for i in range(n):
        crate = places[i]
        if crate != -1:
            opened += (i - crate % n) % n + 1
    return opened`,
      }),
    },
    task: code({
      fn: "cratesFound", params: ["places"], gives: "count", title: "Check the harbour", brief: "places[i] is the crate that stands at place i, or -1 if the place is empty. The harbour master looks for crate c only at place c % n, where n is the number of places. Return how many crates she would find.",
      hints: ["For each place, work out where its crate should stand: crate % places.length.", "Count the crates whose place is right. Skip the empty places."],
      tests: [["Five places", [10, 6, 3, -1, 14], 3], ["All in place", [0, 1, 2, 3], 4], ["All wrong", [1, 2, 0], 0], ["Empty places only", [-1, -1], 0], ["No harbour", [], 0], ["500 places", { n: 500, start: 0, step: 1 }, 500]],
      js: `function cratesFound(places) {
  let found = 0;
  for (let i = 0; i < places.length; i++) {
    const crate = places[i];
    if (crate !== -1 && crate % places.length === i) found++;
  }
  return found;
}`,
      py: `def cratesFound(places):
    found = 0
    for i in range(len(places)):
        crate = places[i]
        if crate != -1 and crate % len(places) == i:
            found += 1
    return found`,
    }),
  }),
  quest("harbour-ledger", "meadow", {
    tale: ["Every crate that lands is written in the ledger by its type, one line each, thousands a day.", "The guild wants to know the most common type, and the clerk counts the whole ledger again for each type.", "Count all types in one pass and name the most common.", "The guild builds next year's warehouses for that type. Name the wrong one, and the grain rots in the rain."],
    idea: ["Counting with a map", "The key is the item and the value is how often it was seen. Add 1 for each line.", "Use it for the most common, the first unique, or any question about how often.", "O(n)", "O(k) for k different items", "Counting again for each type is O(n × k). Sorting first puts equal items together, at O(n log n)."],
    example: [
      frame("Go through the ledger once.", [bag("Ledger", ["tea", "salt", "tea", "silk", "tea"]), bag("Counts", [])]),
      frame("tea is new, so it starts at 1. So does salt.", [bag("Ledger", ["tea", "salt", "tea", "silk", "tea"], { now: [1], off: [0] }), bag("Counts", ["tea 1", "salt 1"])]),
      frame("tea again.", [bag("Ledger", ["tea", "salt", "tea", "silk", "tea"], { now: [2], off: [0, 1] }), bag("Counts", ["tea 1", "salt 1"], { hold: [0] })], ["What happens in the map?", ["tea becomes 2", "A second tea is added"], "Each key exists once. Its value changes."]),
      frame("After one pass, tea leads with 3.", [bag("Counts", ["tea 3", "salt 1", "silk 1"], { good: [0] })]),
    ],
    asks: [
      pick("fill", "Which line counts each item correctly, even the first time?", ["counts[x] = counts.get(x, 0) + 1", "counts[x] += 1", "counts[x] = 1"], "get gives 0 for a new key. The second line fails on new keys, and the third never goes past 1.", "counts = {}\nfor x in ledger:\n    ________"),
      pick("choice", "How do you find the first item that appears only once?", ["Count everything, then walk the list again and stop at a count of 1", "Take the first key in sorted order", "Stop at the first new item"], "You only know that an item is unique after seeing everything."),
      pick("cost", "There are a million lines but only 20 types. How big does the map get?", ["20 entries", "A million entries", "1,000 entries"], "It has one entry for each different key."),
    ],
    twist: {
      story: "The guild has set a limit. The first type to reach it gets no more room in the harbour, and the clerk has to call out while the ledger is still being written.",
      why: "The answer depends on the order of the lines, not only on the final counts. So you look at the count right after each line, and stop as soon as one is full.",
      task: code({
        fn: "firstToFill", params: ["ledger", "target"], gives: "amount", title: "Call out the full type", brief: "Go through the ledger in order. Return the first type that has appeared target times, or -1 if none does. The last test allows few steps, so stop as soon as you know.", limit: (size) => (size > 100 ? 100 : 30),
        hints: ["After which line can a type reach the limit?", "Check the count right after you raise it.", "You don't need a second walk over the map."],
        tests: [["Monday", [7, 3, 7, 9, 3], 7, 2], ["Not the most common", [5, 2, 2, 5, 5], 2, 2], ["The limit is one", [8, 1], 8, 1], ["Nobody gets there", [1, 2, 1], -1, 3], ["An empty ledger", [], -1, 1], ["1,000 lines", Array.from({ length: 1000 }, (_, i) => (i % 10) + 1), 1, 5]],
        js: `function firstToFill(ledger, target) {
  const counts = new Map();
  for (let i = 0; i < ledger.length; i++) {
    const type = ledger[i], count = (counts.get(type) ?? 0) + 1;
    if (count === target) return type;
    counts.set(type, count);
  }
  return -1;
}`,
        py: `def firstToFill(ledger, target):
    counts = {}
    for kind in ledger:
        counts[kind] = counts.get(kind, 0) + 1
        if counts[kind] == target:
            return kind
    return -1`,
      }),
    },
    task: code({
      fn: "commonCargo", params: ["ledger"], gives: "value", title: "Name the top cargo", brief: "Return the type that appears most often. If several are equally common, return the smallest of them. There is always at least one line.",
      hints: ["Build the counts in one pass.", "Then go through the map. Replace the best if a count is higher, or equal with a smaller type."],
      tests: [["Monday", [7, 3, 7, 9, 7], 7], ["A tie", [8, 2, 8, 2], 2], ["One line", [6], 6], ["All different", [5, 4, 9], 4], ["700 equal crates", { n: 700, start: 12, step: 0 }, 12]],
      js: `function commonCargo(ledger) {
  const counts = new Map();
  for (let i = 0; i < ledger.length; i++) {
    const type = ledger[i];
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  let best = null, most = 0;
  for (const [type, count] of counts) {
    if (count > most || (count === most && type < best)) {
      best = type;
      most = count;
    }
  }
  return best;
}`,
      py: `def commonCargo(ledger):
    counts = {}
    for cargo in ledger:
        counts[cargo] = counts.get(cargo, 0) + 1
    return min(counts, key=lambda c: (-counts[c], c))`,
    }),
  }),
  quest("two-crates", "meadow", {
    tale: ["One stormy night, two crates were given the same warehouse number. One of them was Isolde's.", "The night porter put the second on top of the first, and the first hasn't been seen since.", "Work out how often crates meet in the same warehouse, so that none is lost.", "Isolde's crate holds the last piece of the harbour map. It's still there, under something."],
    idea: ["Collisions", "Two keys can get the same place. Keep a short list in each place, or move on to the next free one.", "Know about it when you choose a map's size, or wonder why a map has become slow.", "O(1) on average with enough room, O(n) if all collide", "O(n + places)", "Lists in each place are simple and never fill up. Moving on to the next free place saves memory but slows down when nearly full. Both resize when crowded."],
    example: [
      frame("5 warehouses, crate % 5. Crates 7 and 3 are stored.", [grid("Warehouses", [["", "", 7, 3, ""]], { good: [[0, 2], [0, 3]] }, ["0", "1", "2", "3", "4"])]),
      frame("Crate 12 arrives, and 12 % 5 = 2. Warehouse 2 already holds 7.", [grid("Warehouses", [["", "", 7, 3, ""]], { now: [[0, 2]] }, ["0", "1", "2", "3", "4"])], ["What should the map do?", ["Keep both in warehouse 2", "Replace 7 with 12", "Refuse 12"], "They're different keys that share a place, so both must stay."]),
      frame("Warehouse 2 now holds a short list: 7, then 12.", [grid("Warehouses", [["", "", 7, 3, ""], ["", "", 12, "", ""]], { good: [[0, 2], [1, 2]] }, ["0", "1", "2", "3", "4"])]),
      frame("To find 12, go to warehouse 2 and compare the real keys: 7 isn't it, 12 is.", [grid("Warehouses", [["", "", 7, 3, ""], ["", "", 12, "", ""]], { off: [[0, 2]], now: [[1, 2]] }, ["0", "1", "2", "3", "4"])]),
    ],
    asks: [
      pick("choice", "With 10 places and key % 10, which keys collide?", ["14 and 34", "14 and 41", "10 and 11"], "Both leave the remainder 4."),
      pick("choice", "Why does a map store the key as well as the value?", ["To tell apart keys that share a place", "To sort them", "To make the hash faster"], "The place alone doesn't say which key was meant."),
      pick("faster", "A map with 8 places holds 800 keys and is slow. What helps?", ["More places, and spreading the keys again", "Fewer places", "Sorting the keys"], "Each place holds about 100 keys. Real maps grow by themselves before this happens."),
    ],
    twist: {
      story: "After the storm the guild pays for new warehouses. This time, no two crates may ever meet.",
      why: "One count of meetings isn't enough. You try one size after another, each with a fresh, empty set, and give up on a size at its first meeting.",
      time: "O(n × sizes tried)",
      task: code({
        fn: "warehousesNeeded", params: ["crates", "target"], gives: "amount", title: "Build enough warehouses", brief: "Each crate goes to warehouse crate % n, where n is the number of warehouses. Return the smallest n, starting from target, at which every crate has a warehouse of its own. All crate numbers are different and not negative, and target is at least 1.",
        hints: ["Copy the crates first, because you will go over them more than once.", "Try n = target, then target + 1, and so on. Each try needs a new, empty set.", "Can n ever be smaller than the number of crates?"],
        tests: [["The stormy night", [7, 3, 12, 2], 6, 5], ["Plenty of room", [1, 2, 3], 10, 10], ["All in one place", [10, 20, 30], 11, 10], ["Too few warehouses", [0, 1, 2, 3], 4, 1], ["No crates", [], 4, 4], ["200 crates", { n: 200, start: 0, step: 3 }, 200, 100]],
        js: `function warehousesNeeded(crates, target) {
  const all = [...crates];
  const fits = (n) => {
    const used = new Set();
    for (const crate of all) {
      if (used.has(crate % n)) return false;
      used.add(crate % n);
    }
    return true;
  };
  let n = target;
  while (!fits(n)) n++;
  return n;
}`,
        py: `def warehousesNeeded(crates, target):
    crates = list(crates)

    def fits(n):
        used = set()
        for crate in crates:
            if crate % n in used:
                return False
            used.add(crate % n)
        return True

    n = target
    while not fits(n):
        n += 1
    return n`,
      }),
    },
    task: code({
      fn: "countMeetings", params: ["crates", "target"], gives: "count", title: "Count the collisions", brief: "Each crate goes to warehouse crate % target. Return how many crates arrive at a warehouse that isn't empty. All crate numbers are different and not negative.",
      hints: ["Remember which warehouses are in use.", "If the warehouse is in use already, count 1. Otherwise mark it."],
      tests: [["The stormy night", [7, 3, 12, 2], 2, 5], ["Plenty of room", [1, 2, 3], 0, 10], ["Everyone in one place", [10, 20, 30], 2, 10], ["No crates", [], 0, 4], ["500 crates, 100 places", { n: 500, start: 0, step: 1 }, 400, 100]],
      js: `function countMeetings(crates, target) {
  const used = new Set();
  let meetings = 0;
  for (let i = 0; i < crates.length; i++) {
    const place = crates[i] % target;
    if (used.has(place)) meetings++;
    used.add(place);
  }
  return meetings;
}`,
      py: `def countMeetings(crates, target):
    used = set()
    meetings = 0
    for crate in crates:
        place = crate % target
        if place in used:
            meetings += 1
        used.add(place)
    return meetings`,
    }),
  }),
  quest("matching-cargo", "meadow", {
    tale: ["A ship sails safely only if its two cargo crates together weigh exactly what the captain asks.", "Crates come ashore in no order, and trying every pair takes until the tide is out.", "Find the two crates that make up the weight, as early as possible.", "An unbalanced ship turns over at the harbour mouth. It has happened twice this month."],
    idea: ["Two sum with a map", "For each item, work out the partner it needs, and ask the map whether that partner has already come by.", "Use it when you look for a pair that fits together and the data isn't sorted.", "O(n)", "O(n)", "Two pointers need no memory, but the data has to be sorted, and sorting loses the original positions. Trying all pairs is O(n²)."],
    example: [
      frame("The captain wants 10 in total.", [row("Crates", [7, 2, 5, 8]), bag("Seen", [])]),
      frame("7 needs a 3. Nothing has been seen yet, so remember 7.", [row("Crates", [7, 2, 5, 8], { now: [0] }), bag("Seen", [7])]),
      frame("2 needs an 8, which hasn't been seen. 5 needs another 5.", [row("Crates", [7, 2, 5, 8], { now: [2] }), bag("Seen", [7, 2])], ["Can crate 5 pair with itself?", ["No, so ask the map before adding it", "Yes, 5 + 5 = 10"], "Checking first and adding afterwards makes sure that you use two different crates."]),
      frame("8 needs a 2, and 2 has been seen. That's the pair.", [row("Crates", [7, 2, 5, 8], { good: [1, 3] }), bag("Seen", [7, 2, 5], { good: [1] })]),
    ],
    asks: [
      bug("The target is 6 and the list is [3, 4]. This wrongly finds a pair. What is wrong?", "seen = set()\nfor x in crates:\n    seen.add(x)\n    if target - x in seen:\n        return True\nreturn False", 3, "3 is added before the check, so it pairs with itself. Add it after the check."),
      pick("cost", "What do you pay for getting from O(n²) down to O(n)?", ["O(n) extra memory", "Correctness", "The data has to be sorted"], "The set remembers what you've seen. This trade of memory for time is very common."),
      pick("world", "Your bank shows a total of two payments, and you want to know which two. What do you do?", ["For each payment, look up total minus payment", "Sort by date", "Take the two biggest"], "It is two sum again."),
    ],
    twist: {
      story: "The ship will sail many times, and each trip takes one pair of the right weight. The captain asks how many different pairs she can choose from.",
      why: "Knowing that a partner was there isn't enough any more. Several earlier crates can have the same weight, and each of them makes a pair, so the set becomes a map with counts.",
      task: code({
        fn: "pairsOfWeight", params: ["crates", "target"], gives: "count", title: "Count every pair", brief: "Return how many pairs of crates weigh exactly target together. Two crates of equal weight are still different crates, and the order within a pair doesn't matter.",
        hints: ["For each crate, ask how many earlier crates have the missing weight.", "A set can only say yes or no. What do you need instead?", "Count the partners first, and only then write down the crate itself. Otherwise it could pair with itself."],
        tests: [["The practice load", [7, 2, 5, 8, 3], 2, 10], ["Not with itself", [3, 4], 0, 6], ["Three equal crates", [3, 3, 3], 3, 6], ["Partners that repeat", [1, 5, 1, 5], 4, 6], ["No crates", [], 0, 5], ["600 equal crates", { n: 600, start: 4, step: 0 }, 179700, 8]],
        js: `function pairsOfWeight(crates, target) {
  const seen = new Map();
  let pairs = 0;
  for (let i = 0; i < crates.length; i++) {
    const weight = crates[i];
    pairs += seen.get(target - weight) ?? 0;
    seen.set(weight, (seen.get(weight) ?? 0) + 1);
  }
  return pairs;
}`,
        py: `def pairsOfWeight(crates, target):
    seen = {}
    pairs = 0
    for weight in crates:
        pairs += seen.get(target - weight, 0)
        seen[weight] = seen.get(weight, 0) + 1
    return pairs`,
      }),
    },
    task: code({
      fn: "secondCrate", params: ["crates", "target"], title: "Balance the ship", brief: "Go through the crates in order. Return the index of the first crate that, together with an earlier one, weighs exactly target. Return -1 if there is none.",
      hints: ["Keep a set of the weights seen so far.", "Check for target minus the weight before you add the weight itself."],
      tests: [["The practice load", [7, 2, 5, 8], 3, 10], ["Not with itself", [3, 4], -1, 6], ["Two equal crates", [3, 9, 3], 2, 6], ["The earliest pair wins", [1, 5, 4, 0], 2, 9], ["No crates", [], -1, 5], ["900 crates", { n: 900, start: 1, step: 1 }, 899, 1799]],
      js: `function secondCrate(crates, target) {
  const seen = new Set();
  for (let i = 0; i < crates.length; i++) {
    const weight = crates[i];
    if (seen.has(target - weight)) return i;
    seen.add(weight);
  }
  return -1;
}`,
      py: `def secondCrate(crates, target):
    seen = set()
    for i, weight in enumerate(crates):
        if target - weight in seen:
            return i
        seen.add(weight)
    return -1`,
    }),
  }),
  quest("longest-fleet", "meadow", {
    tale: ["Ships of one fleet carry numbers in a row, such as 41, 42, 43. A storm has mixed several fleets in the bay.", "Sorting the whole register takes too long, because ships are still arriving.", "Find the size of the largest fleet with no number missing.", "The admiral will send all supplies to the largest complete fleet, and it must sail before the ice comes."],
    idea: ["Runs in a set", "Put all numbers in a set. Start counting only where a run begins: where number - 1 is missing.", "Use it for unbroken runs in unsorted data.", "O(n): each number is counted in one run", "O(n)", "Sorting makes runs easy to see, but costs O(n log n). Counting from every number, not just the starts, is O(n²)."],
    example: [
      frame("The register holds 8, 3, 5, 4, 9. Put it into a set.", [bag("Ships", [8, 3, 5, 4, 9])]),
      frame("Does a run begin at 8? 7 is missing, so yes: 8, 9. Length 2.", [bag("Ships", [8, 3, 5, 4, 9], { good: [0, 4] }), bag("Best", [2])]),
      frame("Now 3. 2 is missing: 3, 4, 5. Length 3.", [bag("Ships", [8, 3, 5, 4, 9], { good: [1, 2, 3] }), bag("Best", [3])]),
      frame("Now 5.", [bag("Ships", [8, 3, 5, 4, 9], { now: [2] }), bag("Best", [3])], ["Do you count from 5?", ["No, 4 is there, so 5 isn't a start", "Yes, every ship counts"], "The run through 5 has already been counted from 3."]),
      frame("4 and 9 aren't starts either. The largest fleet has 3 ships.", [bag("Ships", [8, 3, 5, 4, 9], { good: [1, 2, 3] }), bag("Best", [3], { good: [0] })]),
    ],
    asks: [
      pick("choice", "Which numbers in {10, 11, 12, 20} are starts?", ["10 and 20", "Only 10", "All four"], "9 and 19 are missing. 11 and 12 have a neighbour below."),
      pick("cost", "There's a while loop inside the for loop. Why is it still O(n)?", ["It only runs from starts, so each number is counted once", "Sets are sorted", "Runs are always short"], "All the runs together contain each number exactly once."),
      bug("This works, but is very slow on one long run. Which line causes it?", "s = set(ships)\nbest = 0\nfor x in s:\n    if True:\n        n = 1\n        while x + n in s: n += 1\n        best = max(best, n)", 4, "It counts from every ship. The condition should be: if x - 1 not in s."),
    ],
    twist: {
      story: "Every fleet has to pay harbour tax, large or small. A ship that sails alone is no fleet and pays nothing.",
      why: "The length doesn't matter any more, only where a run begins. A ship begins a fleet if nobody comes before it and somebody comes after it, so no run has to be walked.",
      task: code({
        fn: "countFleets", params: ["ships"], gives: "count", title: "Count the fleets", brief: "A fleet is a run of two or more whole numbers in a row, such as 3, 4, 5, with nothing before and nothing after it. Return how many fleets there are. The ships are in any order, and a number may appear twice.",
        hints: ["How can you tell from the set that x is the first ship of its fleet?", "How can you tell that a ship is alone?", "Go over the set, not over the list, or a repeated number counts twice."],
        tests: [["The bay", [8, 3, 5, 4, 9], 2], ["A repeated number", [1, 2, 2, 3, 1], 1], ["Everyone alone", [10, 20, 30], 0], ["One alone, one fleet", [7, 1, 2], 1], ["Below zero", [-1, 0, 5, 6], 2], ["Empty bay", [], 0], ["600 ships in pairs", Array.from({ length: 600 }, (_, i) => i + (i >> 1) * 3), 300]],
        js: `function countFleets(ships) {
  const all = new Set([...ships]);
  let fleets = 0;
  for (const x of all) {
    if (!all.has(x - 1) && all.has(x + 1)) fleets++;
  }
  return fleets;
}`,
        py: `def countFleets(ships):
    all_ships = set(ships)
    fleets = 0
    for x in all_ships:
        if x - 1 not in all_ships and x + 1 in all_ships:
            fleets += 1
    return fleets`,
      }),
    },
    task: code({
      fn: "largestFleet", params: ["ships"], gives: "count", title: "Find the largest fleet", brief: "Return the length of the longest run of whole numbers in a row, such as 3, 4, 5. The ships are in any order, and a number may appear twice.",
      hints: ["Put all ships in a set.", "Only start counting at x if x - 1 isn't in the set."],
      tests: [["The bay", [8, 3, 5, 4, 9], 3], ["A repeated number", [1, 2, 2, 3], 3], ["No neighbours", [10, 20, 30], 1], ["Empty bay", [], 0], ["Below zero", [-1, 0, 1, 5], 3], ["2,000 ships", { n: 2000, start: 2000, step: -1 }, 2000]],
      js: `function largestFleet(ships) {
  const fleet = new Set([...ships]);
  let best = 0;
  for (const x of fleet) {
    if (fleet.has(x - 1)) continue;
    let size = 1;
    while (fleet.has(x + size)) size++;
    best = Math.max(best, size);
  }
  return best;
}`,
      py: `def largestFleet(ships):
    fleet = set(ships)
    best = 0
    for x in fleet:
        if x - 1 in fleet:
            continue
        size = 1
        while x + size in fleet:
            size += 1
        best = max(best, size)
    return best`,
    }),
  }),
];
