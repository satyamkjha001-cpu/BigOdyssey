// The labs of Tree Kingdom.
import { bag, pile, tree } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, number, swap, treeField } from "./make";

const show = (t: number[], m: object = {}) => tree(t.map((v) => (v === -1 ? null : v)), m);
const has = (t: number[], i: number) => i < t.length && t[i] !== -1;
/** The first place that breaks the order of a search tree. */
function disorder(t: number[], i = 0, low = -Infinity, high = Infinity): string | null {
  if (!has(t, i)) return null;
  if (t[i] <= low || t[i] >= high) return `${t[i]} hangs in the wrong place. Left of a branch everything is smaller, right of it bigger.`;
  return disorder(t, 2 * i + 1, low, t[i]) ?? disorder(t, 2 * i + 2, t[i], high);
}

export const TREE_LABS: Lab[] = [
  lab("family-tree", {
    fields: [treeField("Family")],
    tries: [[[5, 3, 8, 1, 4, -1, 9]], [[7, 2, 6, -1, 5, -1, -1, -1, -1, 9]]],
    plan: ["Visit a person", "Nobody hangs here: 0 generations", "Ask the left side, then the right side", "One more than the taller side", "The root's answer counts all generations"],
    run(f, t) {
      const done: number[] = [], waiting: number[] = [], tags: Record<number, string> = {};
      const board = (m: object = {}) => [show(t, { good: done, hold: waiting, tags: { ...tags }, ...m }), pile("Waiting calls", waiting.map((i) => t[i]))];
      const height = (i: number): number => {
        if (!has(t, i)) return 0;
        f.at(0, `Visit ${t[i]}. How many generations begin here?`, board({ now: [i] }), {});
        waiting.push(i);
        const kids = [2 * i + 1, 2 * i + 2].filter((c) => has(t, c));
        if (!kids.length) f.at(1, `${t[i]} has no children, so both sides answer 0. That's a leaf.`, board(), {});
        else f.at(2, `${t[i]} has ${kids.length === 1 ? "one child" : "two children"}: ${kids.map((c) => t[c]).join(" and ")}. Ask below first.`, board(), {});
        const left = height(2 * i + 1), right = height(2 * i + 2), h = 1 + Math.max(left, right);
        waiting.pop(); done.push(i); tags[i] = String(h);
        f.at(3, `${t[i]}: 1 + the bigger of ${left} and ${right} = ${h}.`, board({ now: [i] }), { left, right, height: h });
        return h;
      };
      const h = height(0);
      f.at(4, `The family has ${h} ${h === 1 ? "generation" : "generations"}.`, board(), { height: h });
      return h;
    },
    tell: (r) => `The tree has ${r} ${r === 1 ? "generation" : "generations"}.`,
    hunts: [hunt("Tap the root: the only one without a parent.", "0:0", "5, at the top. Every way starts here."), hunt("Tap a leaf: somebody without children.", ["0:3", "0:4", "0:6"], "1, 4 and 9 have nobody below them."), hunt("Tap the child of 8.", "0:6", "9. The other place under 8 is empty.")],
    edges: ["Only the root: 1 generation.", "A single line of only children: as many generations as people.", "One side much taller than the other."],
    slips: ["Adding the two sides instead of taking the taller one.", "Forgetting to count the person themself."],
    gaps: [
      gap("return 1 + «Math.max(left, right)»;", "return 1 + «max(left, right)»", "Which side decides how tall the tree is?", "The longest way down goes through the taller side."),
      gap("const right = height(«2 * i + 2»);", "right = height(«2 * i + 2»)", "Where does the right child stand?", "The children of i are at 2i + 1 and 2i + 2."),
      gap("t[i] === -1) return «0»;", "t[i] == -1:\n            return «0»", "How many generations does an empty place have?", "Nobody is there. This base case ends every branch."),
    ],
    guard: {
      name: "Root Regent", title: "Pretender to the Crown", motion: "sway", throws: "leaves",
      says: ["I am the root. I am also a leaf. I am ALL of them. Bow!", "That's not where the family goes on.", "Only a bump... on somebody else's branch..."],
      ask: "Whom does the walk visit next?",
      curse: swap("Math.max(left, right)", "(left + right)", "max(left, right)", "(left + right)", "The regent adds both sides together. Is that a way down?"),
      dare: { ask: "Draw a family of at least four people with as many generations as people.", done: (a, _, _s, r) => a.filter((x) => x !== -1).length >= 4 && r === a.filter((x) => x !== -1).length, answer: [[1, 2, -1, 3, -1, -1, -1, 4]], why: "A tree without forks is just a list, and its height is n. A full tree of a million people needs only 20 generations." },
    },
  }),
  lab("branch-walk", {
    fields: [treeField("Villages")],
    tries: [[[5, 3, 8, 1, 4, -1, 9]], [[6, 2, 7, 1, -1, 3, 9]]],
    plan: ["Go to a village", "No branches below: it's a leaf, so count it", "Go all the way down the left branch", "Then the right branch", "Both sides are done: go back up"],
    run(f, t) {
      const done: number[] = []; const leaves: number[] = [], waiting: number[] = [];
      const board = (m: object = {}) => [show(t, { good: leaves, hold: waiting, off: done.filter((x) => !leaves.includes(x)), ...m }), pile("Way back", waiting.map((i) => t[i]))];
      const visit = (i: number): number => {
        const l = 2 * i + 1, r = l + 1;
        f.at(0, `You reach village ${t[i]}.`, board({ now: [i] }), { leaves: leaves.length });
        if (!has(t, l) && !has(t, r)) { leaves.push(i); done.push(i); f.at(1, `Nothing hangs below ${t[i]}. Leaf number ${leaves.length}.`, board(), { leaves: leaves.length }); return 1; }
        waiting.push(i); let n = 0;
        if (has(t, l)) { f.at(2, `Left of ${t[i]} is ${t[l]}. Go down.`, board(), { leaves: leaves.length }); n += visit(l); }
        if (has(t, r)) { f.at(3, `Now the right of ${t[i]}: ${t[r]}.`, board(), { leaves: leaves.length }); n += visit(r); }
        waiting.pop(); done.push(i);
        f.at(4, `Below ${t[i]} there ${n === 1 ? "is 1 leaf" : `are ${n} leaves`}.`, board(), { leaves: leaves.length });
        return n;
      };
      return visit(0);
    },
    tell: (r) => `${r} ${r === 1 ? "village stands" : "villages stand"} at the end of a branch.`,
    hunts: [hunt("The walk goes left first, as deep as it can. Tap the first leaf it reaches.", "0:3", "5, 3, then 1. Nothing is below, so it turns back."), hunt("Tap the leaf it reaches next.", "0:4", "Back to 3, then to its right: 4."), hunt("Tap the village that is visited right after 4.", "0:2", "Back up to 5, then its right side: 8. Depth first means finishing one side before starting the other.")],
    edges: ["Only the root: it is a leaf itself.", "A village with one branch isn't a leaf.", "An empty tree has 0 leaves."],
    slips: ["Counting villages with one child as leaves.", "Counting empty places."],
    gaps: [
      gap("if (!has(2 * i + 1) «&&» !has(2 * i + 2))", "if not has(2 * i + 1) «and» not has(2 * i + 2):", "One child missing, or both?", "A leaf has neither a left nor a right child."),
      gap("return visit(2 * i + 1) + «visit(2 * i + 2)»;", "return visit(2 * i + 1) + «visit(2 * i + 2)»", "The left side is counted. What is missing?", "All leaves hang either left or right."),
      gap("return «1»;\n    return visit", "return «1»\n        return visit", "A leaf was found. What does it add?", "Each leaf counts once. All others just add up what is below."),
    ],
    guard: {
      name: "Bark Stalker", title: "Shadow Between Branches", motion: "lurk", throws: "leaves",
      says: ["Take the wrong branch and you'll meet me twice.", "You turned back too early!", "Every branch... and never the same one twice..."],
      ask: "Which village does the walk reach next?",
      curse: swap("if (!has(i)) return 0;", "if (!has(i)) return 1;", "if not has(i):\n            return 0", "if not has(i):\n            return 1", "The stalker counts something where nothing hangs."),
      dare: { ask: "Grow a tree of exactly seven villages with as many leaves as possible.", done: (a, _, _s, r) => a.filter((x) => x !== -1).length === 7 && r === 4, answer: [[1, 2, 3, 4, 5, 6, 7]], why: "4 of 7. In a full tree, about half of all nodes are leaves. The walk visits each node once: O(n) time, and O(height) memory for the way back." },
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
      gap("floor.flatMap((i) => [«2 * i + 1», 2 * i + 2])", "for c in («2 * i + 1», 2 * i + 2)", "Which children does village i have? The left one first.", "Left child at 2i + 1, right child at 2i + 2."),
      gap("while («floor.length»)", "while «queue»:", "How long does the news travel?", "As long as somebody is there to pass it on."),
    ],
    guard: {
      name: "Canopy Heron", title: "News-Snatcher", motion: "hover", throws: "leaves",
      says: ["I snatch the news between two floors. Which village is next?", "Too deep! That's tomorrow's floor.", "The news got through... floor by floor..."],
      ask: "Which village hears the news next?",
      curse: swap(".filter(has);", ".filter((c) => c < t.length);", "if has(c))", "if c < len(t))", "The heron counts places where nobody lives."),
      dare: { ask: "Grow a tree of at least five villages where the widest floor is not the last one.", done: (a, _, shots, r) => { const c: number[] = []; a.forEach((v, i) => { if (v !== -1) { const d = Math.floor(Math.log2(i + 1)); c[d] = (c[d] ?? 0) + 1; } }); return a.filter((x) => x !== -1).length >= 5 && c.at(-1)! < r && shots.length > 0; }, answer: [[1, 2, 3, 4, 5, 6, -1, 7]], why: "You have to see all floors to be sure: O(n). The queue holds at most one floor and part of the next, up to n / 2 villages." },
    },
  }),
  lab("ordered-grove", {
    fields: [treeField("Fruits"), number("Fruit to find", 0, 99)],
    tries: [[[5, 3, 8, 1, 4, -1, 9], 4], [[20, 10, 30, 5, 15, 25, 40, -1, -1, 12], 12], [[5, 3, 8], 9]],
    rule: (t) => disorder(t),
    plan: ["Start at the root", "Look at the fruit here", "It's the one: return how many you looked at", "The one you want is smaller: go left", "It is bigger: go right", "Nothing hangs here: return -1"],
    run(f, t, want) {
      let i = 0, looks = 0; const out: number[] = [], way: number[] = [];
      const under = (k: number): number[] => (has(t, k) ? [k, ...under(2 * k + 1), ...under(2 * k + 2)] : []);
      f.at(0, `Look for ${want}. Every step rules out a whole side.`, [show(t)], { looks });
      while (has(t, i)) {
        looks++;
        f.at(1, `Look ${looks}: ${t[i]}.`, [show(t, { now: [i], hold: way, off: out })], { looks });
        if (t[i] === want) { f.at(2, `Found it after ${looks} ${looks === 1 ? "look" : "looks"}.`, [show(t, { good: [i], hold: way, off: out })], { looks }); return looks; }
        const left = want < t[i]; way.push(i); out.push(...under(left ? 2 * i + 2 : 2 * i + 1));
        f.at(left ? 3 : 4, `${want} is ${left ? "smaller" : "bigger"} than ${t[i]}. Everything ${left ? "right" : "left"} of it is ruled out.`, [show(t, { hold: way, off: out })], { looks });
        i = left ? 2 * i + 1 : 2 * i + 2;
      }
      f.at(5, `The place where ${want} would hang is empty.`, [show(t, { hold: way, off: out })], { looks });
      return -1;
    },
    tell: (r, _, t) => (r < 0 ? `${t} doesn't grow in this tree. The answer is -1.` : `${t} was found with ${r} ${r === 1 ? "look" : "looks"}.`),
    hunts: [hunt("You look for 4. Tap where you look first.", "0:0", "The root, 5. 4 is smaller, so the whole right side is out."), hunt("Tap where you look next.", "0:1", "3. Now 4 is bigger, so go right."), hunt("Without searching: tap the biggest fruit.", "0:6", "Always right, as far as it goes. The smallest is at the far left.")],
    edges: ["The fruit is the root: one look.", "It isn't there: the way ends at an empty place.", "A tree that is a single line: as slow as a list."],
    slips: ["Searching both sides. That's O(n), and the order was for nothing.", "Going left when the fruit is bigger."],
    gaps: [
      gap("i = «target < fruit» ?", "if «target < fruit» else", "When do you go left?", "Smaller ones hang on the left."),
      gap("if (fruit === target) return «looks»;", "return «looks»\n        i =", "What is asked for: the place or the count?", "Each fruit you looked at was counted, this one too."),
      gap("if (fruit === -1) return «-1»;", "if fruit == -1:\n            return «-1»", "The way ends at an empty place. What do you say?", "If it were in the tree, it would have to hang right here."),
    ],
    guard: {
      name: "Hanging Python", title: "Swallower of Halves", motion: "coil", throws: "leaves",
      says: ["Ssssmaller left, bigger right. One wrong turn and gulp!", "Wrong ssside.", "One path... from root to fruit... I choked."],
      ask: "Which fruit do you look at next?",
      curse: swap("target < fruit ?", "target > fruit ?", "if target < fruit else", "if target > fruit else", "The python has swapped left and right."),
      dare: { ask: "Grow a search tree of at least four fruits in which finding the last one takes as many looks as there are fruits.", done: (a, _, _s, r) => { const n = a.filter((x) => x !== -1).length; return n >= 4 && r === n; }, answer: [[1, -1, 2, -1, -1, -1, 3, -1, -1, -1, -1, -1, -1, -1, 4], 4], why: "Fruits planted in rising order make a line, and the search is O(n). In a balanced tree it's O(log n): 20 looks for a million." },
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
      gap("best = Math.max(best, t[i] + «left + right»);", "best = max(best, t[i] + «left + right»)", "A path that turns here goes down on both sides.", "At its highest point, a path may use both sides."),
      gap("return t[i] + «Math.max(left, right)»;", "return t[i] + «max(left, right)»", "What can go on to the parent?", "Whoever comes from above can only go down one side."),
      gap("gain(0);\n  return «best»;", "gain(0)\n    return «best»", "Is the best path always the one through the root?", "It may lie anywhere, so the best was kept along the way."),
    ],
    guard: {
      name: "Honey Bear", title: "Glutton of the Golden Path", motion: "stomp", throws: "leaves",
      says: ["Mmm. The richest path is mine. Show me where it turns!", "Grr! Paths don't fork.", "All that honey... in one walk... burp."],
      ask: "Which branch is looked at next?",
      curse: swap("return t[i] + Math.max(left, right);", "return t[i] + left + right;", "return t[i] + max(left, right)", "return t[i] + left + right", "The bear passes up more than one path can carry."),
      dare: { ask: "Grow a tree whose richest path doesn't touch the root, though the root has honey of its own.", done: (a, _, shots, r) => { const g = (i: number): number => (has(a, i) ? a[i] + Math.max(g(2 * i + 1), g(2 * i + 2)) : 0); return a[0] > 0 && r > a[0] + g(1) + g(2) && shots.length > 0; }, answer: [[1, 9, -1, 8, 7]], why: "8 + 9 + 7 beats every path through the root. Each branch is visited once, so all paths are compared in O(n), though there are O(n²) of them." },
    },
  }),
];
