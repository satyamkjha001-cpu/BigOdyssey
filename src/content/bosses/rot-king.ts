// Tree Kingdom: the Rot King in the corrupted tree.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, click, film, seen, treeItems, type Input, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

function run({ list: tree, target = 0 }: Input) {
  const f = film(), done = new Set<number>(), path: number[] = [];
  let won: number[] | null = null;
  const has = (i: number) => i < tree.length && tree[i] !== -1;
  const show = (): Picture => {
    const t = treeItems(tree, (i) => (won?.includes(i) ? "good" : i === path.at(-1) ? "now" : path.includes(i) ? "hold" : done.has(i) ? "off" : undefined));
    return {
      ...t,
      items: [...t.items, ...path.map((i, k) => ({ id: `p${k}`, x: 87, y: 43 - k * 8, art: "card" as const, label: String(tree[i]), tone: "hold" as const }))],
      zones: [{ id: "path", x: 76, y: 8, w: 22, h: 41, label: "path from the root" }],
      words: [{ id: "t", x: 87, y: 4, text: `Goal: ${target}`, tone: "hold" }],
    };
  };
  const sum = () => path.reduce((a, i) => a + tree[i], 0);
  const facts = (): [string, string | number][] => [["sum", sum()], ["goal", target]];
  /** The node a depth-first walk visits after leaving everything below the current path. */
  const after = () => { for (let k = path.length - 1; k > 0; k--) { const parent = path[k - 1], right = 2 * parent + 2; if (path[k] === 2 * parent + 1 && has(right)) return right; } return -1; };
  const go = (i: number): boolean => {
    path.push(i);
    f.tick();
    const l = 2 * i + 1, r = 2 * i + 2, leaf = !has(l) && !has(r), s = sum();
    if (!leaf) {
      const first = has(l) ? l : r;
      f.shot(`Node ${tree[i]} is on the path now, and the sum is ${s}. It has branches below, so go deeper.`, show(), 0, { facts: facts(), ask: click("Depth first, and left before right. Which node is next?", [`i${first}`], `Go down before you go sideways. ${has(l) ? "The left child" : "There's no left child, so the right one"} of ${tree[i]} is ${tree[first]}.`) });
      for (const c of [l, r]) if (has(c) && go(c)) return true;
      path.pop(); done.add(i);
      return false;
    }
    const ok = s === target;
    f.shot(`Node ${tree[i]} is a leaf. The whole path adds up to ${s}.`, show(), 1, { facts: facts(), ask: choice(`This leaf ends a path with sum ${s}. The goal is ${target}. What now?`, ok ? ["Stop: the root is found", "Check the other leaves too", "Go one level deeper"] : ["Go back up to the last open branch", "Stop: there's no such path", "Start again from the root"], ok ? "The sum is right and the path ends at a leaf. One such path is enough." : "This path failed, but others are left. Step back only as far as the last branch you haven't tried.") });
    if (ok) { won = [...path]; f.shot(`${path.map((p) => tree[p]).join(" + ")} = ${target}. This is the root that feeds the rot.`, show(), 2, { facts: facts(), result: 1 }); return true; }
    const nx = after();
    done.add(i); path.pop();
    for (let k = path.length - 1; nx >= 0 && k >= 0 && 2 * path[k] + 2 !== nx; k--) done.add(path[k]);
    if (nx >= 0) f.shot(`${s} isn't ${target}. Step back to the last branch that is still open.`, show(), 3, { facts: facts(), ask: click("Which node is visited next?", [`i${nx}`], `Go back up until there's a right branch you haven't tried. That leads to ${tree[nx]}.`) });
    return false;
  };
  if (!has(0)) { f.shot("The tree is empty, so there's no path at all.", { items: [], words: [{ id: "t", x: 50, y: 24, text: "An empty tree" }] }, 0, { result: 0 }); return f.steps; }
  if (!go(0)) { path.length = 0; f.shot("Every path has been tried, and none adds up to the goal. The answer is 0.", show(), 3, { result: 0 }); }
  return f.steps;
}

export const rotKing: Battle = {
  slug: "rot-king", land: "tree-kingdom", name: "The Rot King", title: "Crown of the corrupted tree", art: "rot-king",
  defence: { name: "Corrupted Branches", shape: "web", colour: 0xa8d050 },
  story: ["The oldest tree of the kingdom is sick. The Rot King sits in its crown and drinks through one single path, from the root to a leaf.", "The healers know how much poison flows there. Cut a healthy branch, though, and a village falls."],
  taunt: "Which branch feeds me? Cut the wrong one, and the villages fall with it!",
  goal: "Find out whether a path from the root to a leaf adds up to the target.",
  understand: {
    problem: "Every node holds a number. Follow a path from the root down to a leaf and add the numbers. Is there a path that gives exactly the target?",
    input: "tree: the nodes floor by floor, with -1 for an empty place. target: the sum to find", output: "1 if there is such a path, or 0 if not", limits: ["The path has to end at a leaf: a node without children.", "The children of index i are at 2i + 1 and 2i + 2.", "An empty tree has no path, so the answer is 0."],
    example: "Root 5 with children 3 and 8: target 13 gives 1, because 5 + 8 = 13. Target 5 gives 0, because the root isn't a leaf.",
    asks: [pick("predict", "Root 4, left child 6, and nothing else. Is target 4 possible?", ["No, the path must end at a leaf", "Yes, the root is 4", "Yes, by leaving out the 6"], "4 has a child, so it isn't a leaf. The only path is 4 + 6 = 10.")],
  },
  sample: { list: [5, 4, 8, 11, -1, 13, 6, 7, 2], target: 19 }, drill: { list: [3, 9, 5, 1, 4, -1, 2], target: 10 },
  plan: ["Add this node to the path and go deeper, left first", "At a leaf, compare the sum with the target", "Equal? A path is found", "Otherwise go back to the last open branch"],
  run,
  look: ({ list }, path) => { const t = treeItems(list, seen(path)); return { ...t, items: t.items.map((x) => ({ ...x, x: x.x * 1.35 })) }; },
  why: "A path runs from the root down to a leaf, so a walk that goes deep first follows whole paths. On the way back up, it only undoes the last step and keeps the rest of the sum.",
  choose: pick("world", "Why go depth first, and not floor by floor?", ["It follows one whole path at a time", "It visits fewer nodes in every tree", "It needs no memory"], "Floor by floor, you'd have to remember the sums of a whole floor. Depth first keeps just the one path you're standing on."),
  practice: [
    bug("This finds paths that aren't there. Which line is wrong?", "def found(i, total):\n    if empty(i):\n        return total == target\n    total += tree[i]\n    return found(2*i + 1, total) or found(2*i + 2, total)", 3, "An empty place isn't a leaf. A node with only one child would count as the end of a path. An empty place has to return False, and the sum is checked at a real leaf."),
    order("Arrange a depth-first visit.", ["Stop if the place is empty", "Add the node to the sum", "If it's a leaf, compare the sum", "Otherwise visit the left side", "Then visit the right side"], "Check for an empty place before you read it, and for a leaf before you go deeper."),
  ],
  task: code({
    fn: "poisonPath", params: ["tree", "target"], gives: "count", title: "Find the poisoned path", brief: "The tree is stored floor by floor: the children of index i are at 2i + 1 and 2i + 2, and -1 marks an empty place. Return 1 if a path from the root to a leaf adds up to target, or 0 if not. An empty tree gives 0.",
    limit: (n) => Math.max(20, n * 6), hints: ["Write a helper that takes an index and the sum still needed.", "A place is empty if its index is past the end or its value is -1.", "At a leaf, both children are empty. Compare there, and only there."],
    tests: [["The old tree", [5, 4, 8, 11, -1, 13, 6, 7, 2], 1, 19], ["The other side", [3, 9, 5, 1, 4, -1, 2], 1, 10], ["No such path", [3, 9, 5, 1, 4, -1, 2], 0, 12], ["The root isn't a leaf", [5, 3, 8], 0, 5], ["One child only", [4, 6], 0, 4], ["Only a root", [7], 1, 7], ["Empty tree", [], 0, 0], ["127 nodes", { n: 127, start: 1, step: 0 }, 1, 7]],
    js: "function poisonPath(tree, target) {\n  const at = (i) => (i < tree.length ? tree[i] : -1);\n  const walk = (i, value, needed) => {\n    const left = at(2 * i + 1), right = at(2 * i + 2);\n    if (left === -1 && right === -1) return needed === value;\n    return (left !== -1 && walk(2 * i + 1, left, needed - value)) || (right !== -1 && walk(2 * i + 2, right, needed - value));\n  };\n  const root = at(0);\n  return root !== -1 && walk(0, root, target) ? 1 : 0;\n}",
    py: "def poisonPath(tree, target):\n    def at(i):\n        return tree[i] if i < len(tree) else -1\n\n    def walk(i, value, needed):\n        left, right = at(2 * i + 1), at(2 * i + 2)\n        if left == -1 and right == -1:\n            return needed == value\n        if left != -1 and walk(2 * i + 1, left, needed - value):\n            return True\n        return right != -1 and walk(2 * i + 2, right, needed - value)\n\n    root = at(0)\n    return 1 if root != -1 and walk(0, root, target) else 0",
  }),
  ways: [
    { name: "Every leaf from the root", how: "Climb from the root again for each leaf.", steps: (n) => Math.round((n / 2) * Math.log2(n + 1)), time: "O(n log n)", space: "O(log n)" },
    { name: "Depth-first walk", how: "Keep the path, and only undo the last step.", steps: (n) => n, time: "O(n)", space: "O(height)" },
  ],
  edge: pick("choice", "The target is 0 and the tree is empty. What do you return?", ["0, because there's no path", "1, because nothing adds up to 0", "-1"], "A path needs at least one node. The rules say that an empty tree gives 0, and it's easy to miss."),
  costs: [pick("cost", "How many nodes does the walk visit in the worst case?", ["All n nodes, once each", "Only one path", "n² nodes"], "If no path fits, every node has to be seen. Nobody is visited twice, so it's O(n)."), pick("cost", "How much memory does the recursion need?", ["As much as the tree is high", "One place for each node", "None"], "Only the current path is remembered. In a balanced tree that's about log n. In a tree like a long rope, it's n.")],
  lines: { hit: ["You're getting close to my root!", "That branch was my favourite.", "Deeper... you dare?"], miss: ["You jumped. Branches don't work like that.", "Leaves end a path. Nothing else does."], fail: "You cut a healthy branch! See which nodes your spell touched.", beaten: "Cut... at the root... How did you trace me?", restored: "The rot drains out of the tree, and new leaves open on every branch." },
  concepts: ["Depth-first traversal", "Root-to-leaf paths", "Leaves and empty places", "Stepping back"],
  revise: { concept: "family-tree", choice: "branch-walk", steps: "branch-walk", code: "branch-walk", edge: "balanced-boughs", cost: "floor-by-floor" },
};
