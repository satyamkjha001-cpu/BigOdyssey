// The mission "The Water Ration".
import { largestTrace } from "@/game/lessons/search-traces";
import { RATIONS, scattered } from "./numbers";
import { code } from "./quests/make";
import type { Mission } from "./types";

export const waterRation: Mission = {
  slug: "water-ration", theme: "desert",
  story: "You carry 48 jugs of water, and the next town is 7 days away. Drink too much and you run dry. Drink too little and you can barely walk.",
  tale: { scene: "Your expedition has 48 jugs of water and a long desert ahead.", problem: "Drink too much each day and the water runs out. Drink too little and nobody can walk.", goal: "Find the biggest daily ration that still lasts the whole crossing.", stakes: "There is no well on this road. The ration you choose is the difference between arriving and not." },
  idea: { name: "Binary search on the answer", what: "Search the possible answers, not the data. Try the middle one, check if it works, and drop half.", when: "Use it when you can test an answer, and every answer on one side works while every answer on the other fails.", time: "O(log n) tests of an answer", space: "O(1)", versus: "Trying every ration from the smallest works too, but takes O(n) tests. The halving needs that clean split between working and failing." },
  lesson: {
    thing: "stone", values: RATIONS,
    exploreGoal: "Read all 10 stones. Stone 4 tells you how many days the water lasts if you drink 4 jugs a day.",
    exploreDone: "The more you drink each day, the fewer days the water lasts. The numbers never go back up, and that order is all a search needs.",
    cards: [
      { title: "Here the index is the answer", text: "The index is a choice: how many jugs a day. The value is what happens: how many days the water lasts. You want the biggest choice that still gives at least 7 days.", strip: { values: RATIONS, mark: [6], caption: "6 jugs a day lasts 8 days. 7 jugs a day lasts only 6." } },
      { title: "Works, works, works, then fails", text: "If 5 jugs a day is safe, then 4 is safe too. If 7 runs out, then 8 does too. So the row splits once, and you search for the split.", strip: { values: RATIONS, faded: [7, 8, 9], caption: "Indexes 0 to 6 work. Indexes 7 to 9 fail." } },
      { title: "Halve the choices", text: "Try the middle choice. If it works, save it and try bigger ones. If it fails, try smaller ones. The last one you saved is the answer." },
      { title: "It works without a list, too", text: "Sometimes no row is given, and you calculate whether a choice works. Halving the choices is still right. This is called binary search on the answer, and the boss will ask you for it." },
    ],
    quiz: [
      { ask: "4 jugs a day lasts long enough. What does that tell you?", options: ["5 will work too", "3 will work too", "Nothing about the others"], right: 1, why: "Drinking less makes the water last longer, so every smaller ration works as well." },
      { ask: "The middle choice works. What next?", options: ["Return it at once", "Save it and try smaller", "Save it and try bigger"], right: 2, why: "You want the biggest one that works, so there may be a better one above it." },
      { ask: "When can you binary search the answer?", options: ["When choices switch from working to failing only once", "Only when a sorted list is given", "Whenever there are many choices"], right: 0, why: "One switch means that each try rules out everything on one side." },
    ],
    interact: "steps", interactGoal: "Find the biggest daily ration that lasts at least 7 days. Always try the middle of what is left.",
    trace: largestTrace(RATIONS, 7),
    task: {
      fn: "bestRation", params: ["days", "target"], title: "Find the biggest safe ration",
      brief: "days[r] tells how many days the water lasts at r jugs a day. The numbers never rise, and days[0] is always enough. Return the biggest r where days[r] is at least target. You may read at most 1,000 numbers.",
      starter: "function bestRation(days, target) {\n  let best = 0;\n  // Try the middle ration. Does it last long enough?\n\n  return best;\n}\n",
      hints: ["Use lo and hi for the smallest and biggest ration still worth trying.", "If days[mid] is at least target, the ration works. Save it in best and set lo = mid + 1.", "If it doesn't work, set hi = mid - 1. When the loop ends, return best."],
      limit: () => 1000,
      tests: [
        { name: "Seven days to town", list: RATIONS, target: 7, expected: 6 },
        { name: "Exactly enough", list: [50, 20, 10, 5], target: 10, expected: 2 },
        { name: "Every ration works", list: [9, 8, 7], target: 5, expected: 2 },
        { name: "Only drinking nothing works", list: [99, 3, 2, 1], target: 4, expected: 0 },
        { name: "A million rations", list: { n: 1_000_000, start: 3_000_000, step: -3 }, target: 1_000_000, expected: 666_666 },
      ],
      answer: "function bestRation(d, x) { let lo = 0, hi = d.length - 1, best = 0; while (lo <= hi) { const m = Math.floor((lo + hi) / 2); if (d[m] >= x) { best = m; lo = m + 1; } else hi = m - 1; } return best; }",
    },
  },
  twist: {
    story: "The jugs turn out to hold different amounts. Everyone fills one cup of the same size, and nobody may mix water from two jugs.",
    why: "Nobody hands you a list to search any more. You search the cup sizes themselves, and work out for each one you try how many cups the jugs would fill.",
    time: "O(n log m): one look at every jug for each size tried, where m is the largest jug", space: "O(1): three numbers",
    task: code({
      fn: "biggestCup", params: ["jugs", "target"], gives: "amount", title: "Choose the biggest cup", brief: "jugs[i] is how many litres are in each jug. target people each fill one cup, each from a single jug, and a jug can fill several cups. Return the largest whole cup size that gives everyone a full cup, or 0 if there isn't even enough for cups of 1 litre.", limit: (n) => Math.max(200, n * 30),
      hints: ["A jug with j litres fills j / size cups, rounded down.", "If a size works, every smaller one works too. So you can halve the range of sizes.", "The smallest size to try is 1, and the biggest is the largest jug. If a size works, save it and try bigger ones."],
      tests: [["Four jugs, eight people", [9, 7, 12, 5], 3, 8], ["One jug for everyone", [10], 3, 3], ["Two people, uneven jugs", [4, 11], 5, 2], ["Exactly one litre each", [1, 1, 1], 1, 3], ["Not enough water", [1, 2], 0, 5], ["1,000 jugs", scattered(1000), 143, 3000]],
      js: `function biggestCup(jugs, target) {
  let lo = 1, hi = 1, best = 0;
  for (let i = 0; i < jugs.length; i++) hi = Math.max(hi, jugs[i]);
  while (lo <= hi) {
    const size = Math.floor((lo + hi) / 2);
    let cups = 0;
    for (let i = 0; i < jugs.length; i++) cups += Math.floor(jugs[i] / size);
    if (cups >= target) {
      best = size;
      lo = size + 1;
    } else hi = size - 1;
  }
  return best;
}`,
      py: `def biggestCup(jugs, target):
    lo, hi, best = 1, 1, 0
    for i in range(len(jugs)):
        hi = max(hi, jugs[i])
    while lo <= hi:
        size = (lo + hi) // 2
        cups = 0
        for i in range(len(jugs)):
            cups += jugs[i] // size
        if cups >= target:
            best = size
            lo = size + 1
        else:
            hi = size - 1
    return best`,
    }),
  },
  boss: {
    name: "Thirst Djinn", art: "djinn", taunt: "No list this time, little one. Work it out before the sun does!",
    task: {
      fn: "smallestBucket", params: ["wells", "days"], gives: "amount", title: "Choose the smallest bucket",
      brief: "wells[i] is how many litres are in each well. Every day you pick one well and take out one bucket, or whatever is left in it. Return the size of the smallest bucket that empties every well within the given number of days. There are always at least as many days as wells.",
      // Enough for halving the bucket size, and far too few for trying every size in turn.
      starter: "function smallestBucket(wells, days) {\n\n}\n", hints: [], limit: (n) => Math.max(200, n * 30),
      tests: [
        { name: "Four wells, eight days", list: [3, 6, 7, 11], target: 8, expected: 4 },
        { name: "One day for each well", list: [30, 11, 23, 4, 20], target: 5, expected: 30 },
        { name: "One day to spare", list: [30, 11, 23, 4, 20], target: 6, expected: 23 },
        { name: "Plenty of time", list: [5], target: 9, expected: 1 },
        { name: "1,000 wells", list: scattered(1000), target: 3000, expected: 201 },
      ],
      answer: "function smallestBucket(w, days) { let lo = 1, hi = 1; for (let i = 0; i < w.length; i++) hi = Math.max(hi, w[i]); while (lo < hi) { const m = Math.floor((lo + hi) / 2); let need = 0; for (let i = 0; i < w.length; i++) need += Math.ceil(w[i] / m); if (need <= days) hi = m; else lo = m + 1; } return lo; }",
    },
  },
};
