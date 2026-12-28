// The labs of Tree Kingdom.
import { codeOf, wordOf, wordTree } from "@/game/judge/nodes";
import { bag, pile, tree } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, nameTree, swap, textLab, treeField, word } from "./make";

const show = (t: number[], m: object = {}) => tree(t.map((v) => (v === -1 ? null : v)), m);
const has = (t: number[], i: number) => i < t.length && t[i] !== -1;
/** The same tree with names on it. */
const named = (t: number[], m: object = {}) => tree(t.map((v) => (v === -1 ? null : wordOf(v))), m);
/** The first place that breaks the order of a search tree. */
function disorder(t: number[], i = 0, low = -Infinity, high = Infinity): string | null {
  if (!has(t, i)) return null;
  if (t[i] <= low || t[i] >= high) return `${wordOf(t[i])} hangs in the wrong place. Left of a branch come earlier names, right of it later ones.`;
  return disorder(t, 2 * i + 1, low, t[i]) ?? disorder(t, 2 * i + 2, t[i], high);
}

export const TREE_LABS: Lab[] = [
  lab("family-tree", {
    fields: [nameTree("Family")],
    tries: [[wordTree("ada bo cy di ed - flo")], [wordTree("kai lia moe - nia - - - - pim")]],
    plan: ["Visit a person", "Nobody hangs here: 0 generations", "Ask the left side, then the right side", "One more than the taller side", "The root's answer counts all generations"],
    run(f, t) {
      const done: number[] = [], waiting: number[] = [], tags: Record<number, string> = {};
      const board = (m: object = {}) => [named(t, { good: done, hold: waiting, tags: { ...tags }, ...m }), pile("Waiting calls", waiting.map((i) => wordOf(t[i])))];
      const height = (i: number): number => {
        if (!has(t, i)) return 0;
        f.at(0, `Visit ${wordOf(t[i])}. How many generations begin here?`, board({ now: [i] }), {});
        waiting.push(i);
        const kids = [2 * i + 1, 2 * i + 2].filter((c) => has(t, c));
        if (!kids.length) f.at(1, `${wordOf(t[i])} has no children, so both sides answer 0. That's a leaf.`, board(), {});
        else f.at(2, `${wordOf(t[i])} has ${kids.length === 1 ? "one child" : "two children"}: ${kids.map((c) => wordOf(t[c])).join(" and ")}. Ask below first.`, board(), {});
        const left = height(2 * i + 1), right = height(2 * i + 2), h = 1 + Math.max(left, right);
        waiting.pop(); done.push(i); tags[i] = String(h);
        f.at(3, `${wordOf(t[i])}: 1 + the bigger of ${left} and ${right} = ${h}.`, board({ now: [i] }), { left, right, height: h });
        return h;
      };
      const h = height(0);
      f.at(4, `The family has ${h} ${h === 1 ? "generation" : "generations"}.`, board(), { height: h });
      return h;
    },
    tell: (r) => `The tree has ${r} ${r === 1 ? "generation" : "generations"}.`,
    hunts: [hunt("Tap the root: the only one without a parent.", "0:0", "Ada, at the top. Every way starts here."), hunt("Tap a leaf: somebody without children.", ["0:3", "0:4", "0:6"], "Di, Ed and Flo have nobody below them."), hunt("Tap the child of Cy.", "0:6", "Flo. The other place under Cy is empty.")],
    edges: ["Only the root: 1 generation.", "A single line of only children: as many generations as people.", "One side much taller than the other."],
    slips: ["Adding the two sides instead of taking the taller one.", "Forgetting to count the person themself."],
    gaps: [
      gap("return 1 + «Math.max(left, right)»;", "return 1 + «max(left, right)»", "Which side decides how tall the tree is?", "The longest way down goes through the taller side."),
      gap("const right = generations(«root.right»);", "right = generations(«root.right»)", "The left side was asked. Who is asked next?", "Each child is the root of a smaller tree, so the same function can answer for it."),
      gap("if (root === null) return «0»;", "if root is None:\n        return «0»", "How many generations does a missing child have?", "Nobody is there. This base case ends every branch."),
    ],
    guard: {
      name: "Root Regent", title: "Pretender to the Crown", motion: "sway", throws: "leaves",
      says: ["I am the root. I am also a leaf. I am ALL of them. Bow!", "That's not where the family goes on.", "Only a bump... on somebody else's branch..."],
      ask: "Whom does the walk visit next?",
      curse: swap("Math.max(left, right)", "(left + right)", "max(left, right)", "(left + right)", "The regent adds both sides together. Is that a way down?"),
      dare: { ask: "Draw a family of at least four people with as many generations as people.", done: (a, _, _s, r) => a.filter((x) => x !== -1).length >= 4 && r === a.filter((x) => x !== -1).length, answer: [wordTree("ada bo - di - - - eli")], why: "A tree without forks is just a list, and its height is n. A full tree of a million people needs only 20 generations." },
    },
  }),
  textLab("branch-walk", {
    fields: [nameTree("Villages")],
    tries: [[wordTree("oak elm yew ash fir - pine")], [wordTree("moor bay reed ayr - pond sea")]],
    plan: ["Go to a village", "No branches below: it's a leaf, so write down its name", "Go all the way down the left branch", "Then the right branch", "Both sides are done: go back up"],
    run(f, t) {
      const done: number[] = []; const leaves: number[] = [], waiting: number[] = [];
      const board = (m: object = {}) => [named(t, { good: leaves, hold: waiting, off: done.filter((x) => !leaves.includes(x)), ...m }), pile("Way back", waiting.map((i) => wordOf(t[i]))), bag("Leaves", leaves.map((i) => wordOf(t[i])))];
      const visit = (i: number): number => {
        const l = 2 * i + 1, r = l + 1;
        f.at(0, `You reach village ${wordOf(t[i])}.`, board({ now: [i] }), { leaves: leaves.length });
        if (!has(t, l) && !has(t, r)) { leaves.push(i); done.push(i); f.at(1, `Nothing hangs below ${wordOf(t[i])}. Write it down: leaf number ${leaves.length}.`, board(), { leaves: leaves.length }); return 1; }
        waiting.push(i); let n = 0;
        if (has(t, l)) { f.at(2, `Left of ${wordOf(t[i])} is ${wordOf(t[l])}. Go down.`, board(), { leaves: leaves.length }); n += visit(l); }
        if (has(t, r)) { f.at(3, `Now the right of ${wordOf(t[i])}: ${wordOf(t[r])}.`, board(), { leaves: leaves.length }); n += visit(r); }
        waiting.pop(); done.push(i);
        f.at(4, `Below ${wordOf(t[i])} there ${n === 1 ? "is 1 leaf" : `are ${n} leaves`}.`, board(), { leaves: leaves.length });
        return n;
      };
      visit(0);
      return leaves.map((i) => wordOf(t[i])).join(" ");
    },
    tell: (r) => (r.includes(" ") ? `At the ends of the branches stand ${r.split(" ").join(", ")}.` : `Only ${r} stands at the end of a branch.`),
    hunts: [hunt("The walk goes left first, as deep as it can. Tap the first leaf it reaches.", "0:3", "Oak, Elm, then Ash. Nothing is below, so it turns back."), hunt("Tap the leaf it reaches next.", "0:4", "Back to Elm, then to its right: Fir."), hunt("Tap the village that is visited right after Fir.", "0:2", "Back up to Oak, then its right side: Yew. Depth first means finishing one side before starting the other.")],
    edges: ["Only the root: it is a leaf itself.", "A village with one branch isn't a leaf.", "An empty tree has no leaves, so the text is empty."],
    slips: ["Writing down villages with one child as leaves.", "Reading the children of a village that is missing."],
    gaps: [
      gap("visit(«node.right»);", "visit(«node.right»)", "The left side was visited. What is missing?", "All leaves hang either left or right."),
      gap("names.push(«node.value»);", "names.append(«node.value»)", "A leaf was found. What is written down?", "The node itself isn't its name. The name is its value."),
      gap("if («node === null») return;", "if «node is None»:", "When is there nothing to visit?", "A missing child ends the branch. Without this check, the code would read from nothing."),
    ],
    guard: {
      name: "Bark Stalker", title: "Shadow Between Branches", motion: "lurk", throws: "leaves",
      says: ["Take the wrong branch and you'll meet me twice.", "You turned back too early!", "Every branch... and never the same one twice..."],
      ask: "Which village does the walk reach next?",
      curse: swap("node.left === null && node.right === null", "node.left === null || node.right === null", "node.left is None and node.right is None", "node.left is None or node.right is None", "The stalker calls a village a leaf as soon as one side is empty."),
      dare: { ask: "Grow a tree of exactly seven villages with as many leaves as possible.", done: (a, _, _s, r) => a.filter((x) => x !== -1).length === 7 && r.split(" ").length === 4, answer: [wordTree("oak elm yew ash fir ivy pine")], why: "4 of 7. In a full tree, about half of all nodes are leaves. The walk visits each node once: O(n) time, and O(height) memory for the way back." },
    },
  }),
  lab("floor-by-floor", {
    fields: [treeField("Villages")],
    tries: [[[5, 3, 8, 1, 4, -1, 9]], [[6, 2, 7, 1, -1, 3, 9]]],
    plan: ["The root is the first floor", "Count this floor, and keep the widest", "Hear the news in the next village of the floor", "Its children join the next floor", "No floor is left: return the widest"],
    run(f, t) {
      let floor = [0], widest = 0, n = 0; const done: number[] = [];
      f.at(0, `The news starts at ${t[0]}.`, [show(t, { hold: [0] }), bag("This floor", [t[0]]), bag("Next floor", [])], { widest });
      while (floor.length) {
        n++; widest = Math.max(widest, floor.length);
        f.at(1, `Floor ${n} has ${floor.length} ${floor.length === 1 ? "village" : "villages"}. The widest so far has ${widest}.`, [show(t, { hold: floor, off: done }), bag("This floor", floor.map((i) => t[i])), bag("Next floor", [])], { floor: n, widest });
        const next: number[] = [];
        floor.forEach((i, k) => {
          const b = (m: object = {}) => [show(t, { hold: [...floor.slice(k + 1), ...next], off: done, ...m }), bag("This floor", floor.slice(k).map((x) => t[x])), bag("Next floor", next.map((x) => t[x]))];
          f.at(2, `${t[i]} hears the news.`, b({ now: [i] }), { floor: n, widest });
          const kids = [2 * i + 1, 2 * i + 2].filter((c) => has(t, c));
          next.push(...kids);
          if (kids.length) f.at(3, `${kids.map((c) => t[c]).join(" and ")} will hear it tomorrow.`, b({ good: kids }), { floor: n, widest });
          done.push(i);
        });
        floor = next;
      }
      f.at(4, `After ${n} ${n === 1 ? "day" : "days"} everybody knows. The widest floor has ${widest}.`, [show(t), bag("This floor", []), bag("Next floor", [])], { floor: n, widest });
      return widest;
    },
    tell: (r) => `The widest floor has ${r} ${r === 1 ? "village" : "villages"}.`,
    hunts: [hunt("Tap a village on the second floor.", ["0:1", "0:2"], "3 and 8 hear the news on the same day."), hunt("On the third floor, the news goes from left to right. Tap the second village to hear it.", "0:4", "1, then 4, then 9."), hunt("On that floor one place is empty. Tap the parent it belongs to.", "0:2", "8 has only a right child. So the floor has 3 villages, not 4.")],
    edges: ["Only the root: the widest floor has 1.", "The widest floor isn't always the last.", "Empty places don't count."],
    slips: ["Using a stack. That goes deep first, and mixes up the floors.", "Taking children into the floor that is still being counted."],
    gaps: [
      gap("widest = Math.max(widest, «floor.length»);", "widest = max(widest, «len(queue)»)", "How wide is this floor?", "At the start of each round, exactly one floor is waiting."),
      gap("floor.flatMap((node) => [«node.left», node.right])", "for child in («node.left», node.right)", "Which children does a village have? The left one first.", "Both children live one floor below, so they join the next round."),
      gap("while («floor.length»)", "while «queue»:", "How long does the news travel?", "As long as somebody is there to pass it on."),
    ],
    guard: {
      name: "Canopy Heron", title: "News-Snatcher", motion: "hover", throws: "leaves",
      says: ["I snatch the news between two floors. Which village is next?", "Too deep! That's tomorrow's floor.", "The news got through... floor by floor..."],
      ask: "Which village hears the news next?",
      curse: swap("widest = Math.max(widest, floor.length);", "widest = floor.length;", "widest = max(widest, len(queue))", "widest = len(queue)", "The heron remembers only the last floor it saw."),
      dare: { ask: "Grow a tree of at least five villages where the widest floor is not the last one.", done: (a, _, shots, r) => { const c: number[] = []; a.forEach((v, i) => { if (v !== -1) { const d = Math.floor(Math.log2(i + 1)); c[d] = (c[d] ?? 0) + 1; } }); return a.filter((x) => x !== -1).length >= 5 && c.at(-1)! < r && shots.length > 0; }, answer: [[1, 2, 3, 4, 5, 6, -1, 7]], why: "You have to see all floors to be sure: O(n). The queue holds at most one floor and part of the next, up to n / 2 villages." },
    },
  }),
  lab("ordered-grove", {
    fields: [nameTree("Fruits"), word("Fruit to find")],
    tries: [[wordTree("lime fig pear apple kiwi - plum"), codeOf("kiwi")], [wordTree("mango date peach apple guava olive plum - - fig"), codeOf("fig")], [wordTree("lime fig pear"), codeOf("plum")]],
    rule: (t) => disorder(t),
    plan: ["Start at the root", "Look at the fruit here", "It's the one: return how many you looked at", "The one you want comes earlier: go left", "It comes later: go right", "Nothing hangs here: return -1"],
    run(f, t, want) {
      let i = 0, looks = 0; const out: number[] = [], way: number[] = [];
      const under = (k: number): number[] => (has(t, k) ? [k, ...under(2 * k + 1), ...under(2 * k + 2)] : []);
      f.at(0, `Look for ${wordOf(want)}. Every step rules out a whole side.`, [named(t)], { looks });
      while (has(t, i)) {
        looks++;
        f.at(1, `Look ${looks}: ${wordOf(t[i])}.`, [named(t, { now: [i], hold: way, off: out })], { looks });
        if (t[i] === want) { f.at(2, `Found it after ${looks} ${looks === 1 ? "look" : "looks"}.`, [named(t, { good: [i], hold: way, off: out })], { looks }); return looks; }
        const left = want < t[i]; way.push(i); out.push(...under(left ? 2 * i + 2 : 2 * i + 1));
        f.at(left ? 3 : 4, `${wordOf(want)} comes ${left ? "before" : "after"} ${wordOf(t[i])}. Everything ${left ? "right" : "left"} of it is ruled out.`, [named(t, { hold: way, off: out })], { looks });
        i = left ? 2 * i + 1 : 2 * i + 2;
      }
      f.at(5, `The place where ${wordOf(want)} would hang is empty.`, [named(t, { hold: way, off: out })], { looks });
      return -1;
    },
    tell: (r, _, t) => (r < 0 ? `${wordOf(t)} doesn't grow in this tree. The answer is -1.` : `${wordOf(t)} was found with ${r} ${r === 1 ? "look" : "looks"}.`),
    hunts: [hunt("You look for Kiwi. Tap where you look first.", "0:0", "The root, Lime. Kiwi comes before it, so the whole right side is out."), hunt("Tap where you look next.", "0:1", "Fig. Kiwi comes after it, so go right."), hunt("Without searching: tap the last fruit in the alphabet.", "0:6", "Always right, as far as it goes. The first is at the far left.")],
    edges: ["The fruit is the root: one look.", "It isn't there: the way ends at an empty place.", "A tree that is a single line: as slow as a list."],
    slips: ["Searching both sides. That's O(n), and the order was for nothing.", "Going left when the fruit comes later in the alphabet."],
    gaps: [
      gap("node = «target < node.value» ?", "if «target < node.value» else", "When do you go left?", "Earlier names hang on the left, and strings can be compared just like numbers."),
      gap("if (node.value === target) return «looks»;", "return «looks»\n        node =", "What is asked for: the place or the count?", "Each fruit you looked at was counted, this one too."),
      gap("}\n  return «-1»;", "return «-1»", "The way ends at an empty place. What do you say?", "If it were in the tree, it would have to hang right here."),
    ],
    guard: {
      name: "Hanging Python", title: "Swallower of Halves", motion: "coil", throws: "leaves",
      says: ["Sssooner left, later right. One wrong turn and gulp!", "Wrong ssside.", "One path... from root to fruit... I choked."],
      ask: "Which fruit do you look at next?",
      curse: swap("target < node.value ?", "target > node.value ?", "if target < node.value else", "if target > node.value else", "The python has swapped left and right."),
      dare: { ask: "Grow a search tree of at least four fruits in which finding the last one takes as many looks as there are fruits.", done: (a, _, _s, r) => { const n = a.filter((x) => x !== -1).length; return n >= 4 && r === n; }, answer: [wordTree("apple - fig - - - lime - - - - - - - plum"), codeOf("plum")], why: "Fruits planted in alphabetical order make a line, and the search is O(n). In a balanced tree it's O(log n): 20 looks for a million." },
    },
  }),
  lab("balanced-boughs", {
    fields: [treeField("Tree")],
    tries: [[[1, 2, 3, 4]], [[6, 3, 8, 1, 4, -1, 9]], [[1, 2, -1, 4]]],
    plan: ["Go to a fork, and measure both sides first", "An empty place has height 0", "The two sides differ by at most 1: pass the height up", "They differ by more: the tree is out of balance", "All forks are measured"],
    run(f, t) {
      const tags: Record<number, string> = {}, good: number[] = [], waiting: number[] = [];
      const board = (m: object = {}) => [show(t, { good, hold: waiting, tags: { ...tags }, ...m })];
      const height = (i: number): number => {
        if (!has(t, i)) return 0;
        f.at(0, `Fork ${t[i]}. Measure below it first.`, board({ now: [i] }), {});
        waiting.push(i);
        if (!has(t, 2 * i + 1) && !has(t, 2 * i + 2)) f.at(1, `Nothing hangs below ${t[i]}: both sides have height 0.`, board(), {});
        const l = height(2 * i + 1), r = l < 0 ? -1 : height(2 * i + 2);
        waiting.pop();
        if (l < 0 || r < 0) return -1;
        if (Math.abs(l - r) > 1) { f.at(3, `At ${t[i]} the left side is ${l} high and the right side ${r}. That's too much.`, board({ now: [i] }), { left: l, right: r }); return -1; }
        good.push(i); tags[i] = String(1 + Math.max(l, r));
        f.at(2, `At ${t[i]}: ${l} and ${r}. Fine. Its height is ${tags[i]}.`, board({ now: [i] }), { left: l, right: r });
        return 1 + Math.max(l, r);
      };
      const ok = height(0) >= 0 ? 1 : 0;
      f.at(4, ok ? "Every fork is balanced. The tree stands." : "One bad fork is enough. The tree will fall.", board(), { balanced: ok });
      return ok;
    },
    tell: (r) => (r ? "Every fork is in balance. The answer is 1." : "One fork is out of balance. The answer is 0."),
    hunts: [hunt("Tap the leaf on the lowest floor.", "0:3", "4. The measuring starts at the bottom."), hunt("Tap the fork whose left side is 1 high and whose right side is empty.", "0:1", "2. A difference of 1 is allowed."), hunt("At the root: tap the first fork of its shorter side.", "0:2", "3 is 1 high, the other side 2. Balanced. One more leaf below 4 would tip it.")],
    edges: ["Only the root is always balanced.", "The root looks fine, but a fork deeper down doesn't.", "A difference of exactly 1."],
    slips: ["Checking only the root.", "Measuring each side again at every fork, which costs O(n²) in a bad tree."],
    gaps: [
      gap("Math.abs(left - right) «> 1»", "abs(left - right) «> 1»", "How much may the sides differ?", "One is allowed, more isn't."),
      gap("return 1 + «Math.max(left, right)»;", "return 1 + «max(left, right)»", "How high is this fork?", "The taller side counts, plus the fork itself."),
      gap("if («left < 0» || right < 0 ||", "if «left < 0» or right < 0 or", "How does a side report that it's out of balance?", "Heights are never negative, so -1 can carry the bad news all the way up."),
    ],
    guard: {
      name: "Leaning Ent", title: "The Tree That Tips", motion: "sway", throws: "leaves",
      says: ["Creeeak. I've leaned for a thousand years. Which bough is to blame?", "Creak! You measured the wrong bough.", "Straight... at last... my poor roots."],
      ask: "Which fork is measured next?",
      curse: swap("Math.abs(left - right) > 1", "left - right > 1", "abs(left - right) > 1", "left - right > 1", "The ent notices only when it leans to one side."),
      dare: { ask: "Grow a tree where both sides of the root are equally high, and yet the tree is out of balance.", done: (a, _, shots, r) => { const h = (i: number): number => (has(a, i) ? 1 + Math.max(h(2 * i + 1), h(2 * i + 2)) : 0); return r === 0 && has(a, 0) && h(1) === h(2) && shots.length > 0; }, answer: [[1, 2, 3, 4, -1, 5, -1, 6, -1, -1, -1, 7]], why: "The root alone proves nothing: every fork counts. Passing heights upward checks all of them in one walk, O(n)." },
    },
  }),
  lab("heaviest-path", {
    fields: [treeField("Honey", 50)],
    tries: [[[2, 6, 3, 4, 1]], [[1, 9, 2, 8, 7, -1, 5]]],
    plan: ["Go to a branch, and ask both sides first", "What each side can give: its best way down", "A path that turns here takes both sides. Keep the best", "Upwards, only the better side can go on", "The best path in the whole tree"],
    run(f, t) {
      let best = 0; const tags: Record<number, string> = {}, done: number[] = [], waiting: number[] = [];
      const board = (m: object = {}) => [show(t, { good: done, hold: waiting, tags: { ...tags }, ...m })];
      const gain = (i: number): number => {
        if (!has(t, i)) return 0;
        f.at(0, `Branch ${t[i]}. Ask what is below first.`, board({ now: [i] }), { best });
        waiting.push(i);
        const l = gain(2 * i + 1), r = gain(2 * i + 2); waiting.pop();
        f.at(1, `Below ${t[i]}: the left side gives ${l}, the right side ${r}.`, board({ now: [i, ...[2 * i + 1, 2 * i + 2].filter((c) => has(t, c))] }), { left: l, right: r, best });
        const turn = t[i] + l + r, up = t[i] + Math.max(l, r); best = Math.max(best, turn);
        f.at(2, `Turning at ${t[i]}: ${l} + ${t[i]} + ${r} = ${turn}. The best is ${best}.`, board({ hold: [...waiting, i] }), { turn, best });
        done.push(i); tags[i] = String(up);
        f.at(3, `Upwards ${t[i]} can only offer ${t[i]} + ${Math.max(l, r)} = ${up}.`, board(), { up, best });
        return up;
      };
      gain(0);
      f.at(4, `The richest path holds ${best} pots of honey.`, board(), { best });
      return best;
    },
    tell: (r) => `The richest path holds ${r}.`,
    hunts: [hunt("The best path turns at the root. Tap the richest branch below it.", "0:1", "6. From there it goes on down."), hunt("Below 6, the path can take only one side. Tap the better one.", "0:3", "4 is better than 1. A path never splits."), hunt("On its other side, the path ends at a branch. Tap it.", "0:2", "4 + 6 + 2 + 3 = 15: up one side, and down the other.")],
    edges: ["Only one branch: that's the path.", "The best path doesn't touch the root at all.", "All honey is 0."],
    slips: ["Passing both sides up. That would be a fork, not a path.", "Returning what the root can offer, instead of the best path anywhere."],
    gaps: [
      gap("best = Math.max(best, node.value + «left + right»);", "best = max(best, node.value + «left + right»)", "A path that turns here goes down on both sides.", "At its highest point, a path may use both sides."),
      gap("return node.value + «Math.max(left, right)»;", "return node.value + «max(left, right)»", "What can go on to the parent?", "Whoever comes from above can only go down one side."),
      gap("gain(root);\n  return «best»;", "gain(root)\n    return «best»", "Is the best path always the one through the root?", "It may lie anywhere, so the best was kept along the way."),
    ],
    guard: {
      name: "Honey Bear", title: "Glutton of the Golden Path", motion: "stomp", throws: "leaves",
      says: ["Mmm. The richest path is mine. Show me where it turns!", "Grr! Paths don't fork.", "All that honey... in one walk... burp."],
      ask: "Which branch is looked at next?",
      curse: swap("return node.value + Math.max(left, right);", "return node.value + left + right;", "return node.value + max(left, right)", "return node.value + left + right", "The bear passes up more than one path can carry."),
      dare: { ask: "Grow a tree whose richest path doesn't touch the root, though the root has honey of its own.", done: (a, _, shots, r) => { const g = (i: number): number => (has(a, i) ? a[i] + Math.max(g(2 * i + 1), g(2 * i + 2)) : 0); return a[0] > 0 && r > a[0] + g(1) + g(2) && shots.length > 0; }, answer: [[1, 9, -1, 8, 7]], why: "8 + 9 + 7 beats every path through the root. Each branch is visited once, so all paths are compared in O(n), though there are O(n²) of them." },
    },
  }),
];
