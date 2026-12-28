// The labs of the Linked List Riverlands.
import { net, type Tone } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { chainText, walkOf } from "@/game/judge/nodes";
import { gap, hunt, lab, number, numbers, ring, swap, textLab } from "./make";

type Marks = Partial<Record<Tone, number[]>> & { tags?: Record<string, string> };
/** Stones around a pond, with an arrow from each to the next. */
const pond = (next: number[], m: Marks = {}) => net(ring(next.length), next.flatMap((to, i): [string, string][] => (to >= 0 ? [[String(i), String(to)]] : [])), { way: true, tags: m.tags, ...Object.fromEntries((["now", "hold", "good", "off"] as Tone[]).map((t) => [t, (m[t] ?? []).map(String)])) });
const arrows = (max = 8) => numbers("Where each stone points", { min: 1, max, low: -1, high: max - 1, help: "For stone 0, then 1, then 2 and so on. -1 points nowhere." });
/** The path from one stone to its end, as the code's answer is written. */
const from = (next: number[], i: number) => { const out: number[] = []; for (; i !== -1; i = next[i]) out.push(i); return chainText({ path: out }); };
const inWords = (r: string) => (r ? `The path now runs ${r.replaceAll(" -> ", ", ")}.` : "No stone is left on the path.");
const real = (a: number[]) => (a.some((v) => v >= a.length) ? `There are only the stones 0 to ${a.length - 1}.` : null);
const ending = (a: number[]) => real(a) ?? (walkOf(a).back === null ? null : "This path runs in a circle and never ends. One stone on it has to point to -1.");
const tag = (...pairs: [number, string][]) => { const out: Record<string, string> = {}; for (const [i, name] of pairs) if (i >= 0) out[i] = out[i] ? `${out[i]}, ${name}` : name; return out; };

export const LIST_LABS: Lab[] = [
  lab("stepping-stones", {
    fields: [arrows()],
    tries: [[[2, 3, 1, -1]], [[4, 5, 1, -1, 2, 3]]],
    rule: ending,
    plan: ["Stand on stone 0, the head of the path", "Count this stone", "Follow its arrow to the next stone", "The arrow points nowhere: the path is over"],
    run(f, next) {
      let stone = 0, count = 0; const done: number[] = [];
      f.at(0, "The path begins at stone 0. The numbers say nothing about the order.", [pond(next)], { count });
      while (stone !== -1) {
        count++;
        f.at(1, `You stand on stone ${stone}. That makes ${count}.`, [pond(next, { now: [stone], good: done })], { stone, count });
        done.push(stone); const to = next[stone];
        if (to !== -1) f.at(2, `Stone ${stone} points to stone ${to}.`, [pond(next, { good: done })], { next: to, count });
        stone = to;
      }
      f.at(3, `Stone ${done.at(-1)} points nowhere. The path has ${count} ${count === 1 ? "stone" : "stones"}.`, [pond(next, { good: done })], { count });
      return count;
    },
    tell: (r, a) => `The path has ${r} ${r === 1 ? "stone" : "stones"}${r < a.length ? `. The other ${a.length - r} can't be reached` : ""}.`,
    hunts: [hunt("The path starts at stone 0. Tap the stone it points to.", "0:2", "Stone 2, not stone 1. In a linked list only the arrows give the order."), hunt("Tap the last stone of the path.", "0:3", "It points nowhere. That's how you know the end."), hunt("Tap the stone right before the last one.", "0:1", "You had to walk there. No arrow leads back.")],
    edges: ["No stones: there is nothing to count.", "One stone that points nowhere.", "Stones that don't belong to the path."],
    slips: ["Using the number painted on the last stone as the count. The numbers say nothing about the order.", "Reading the next arrow after the last stone."],
    gaps: [
      gap("while (stone !== «null»)", "while stone is not «None»:", "What comes after the last stone?", "Nothing. JavaScript calls that null, and Python calls it None."),
      gap("«count++»;", "«count += 1»", "What do you do on every stone?", "Each stone on the path counts once."),
      gap("stone = «stone.next»;", "stone = «stone.next»", "Where does the arrow of this stone lead?", "Each node holds its own arrow in next. There is no other way on."),
    ],
    guard: {
      name: "Mossback Toad", title: "Lump on the Path", motion: "bounce", throws: "waves",
      says: ["I sit where the arrows lead. Hop wrong and you're wet!", "Splash! That stone isn't next.", "You followed every arrow... to my very seat."],
      ask: "Which stone do you step on next?",
      curse: swap("while (stone !== null)", "while (stone.next !== null)", "while stone is not None", "while stone.next is not None", "The toad ends the walk too early, on a stone you still stand on."),
      dare: { ask: "Lay at least five stones where the path has only two stones.", done: (a, _, _s, r) => a.length >= 5 && r === 2, answer: [[3, 0, 1, -1, 2]], why: "The other stones even point into the path, but no arrow leads to them. A list is what you can reach from its head." },
    },
  }),
  textLab("new-bridge", {
    fields: [arrows(), number("Stone to take out", 0, 7)],
    tries: [[[2, 3, 1, -1], 1], [[3, 5, 1, 4, 2, -1], 1], [[3, -1, 1, -1], 2]],
    rule: (a, t) => ending(a) ?? (t >= a.length ? `There is no stone ${t}.` : null),
    plan: ["Stand on stone 0. Nothing lies before it", "Is this the stone to take out?", "If not, remember it, and follow its arrow", "Yes: let the stone before it point past it", "The path is over, and the stone wasn't on it"],
    run(f, next, t) {
      let stone = 0, before = -1;
      f.at(0, `Stone ${t} has to go. The stone before it must learn the new way.`, [pond(next, { tags: tag([t, "out"]) })], { before });
      while (stone !== -1) {
        f.at(1, `Stone ${stone}. ${stone === t ? "This is the one." : `Not ${t}.`}`, [pond(next, { now: [stone], hold: before < 0 ? [] : [before], tags: tag([before, "before"], [t, "out"]) })], { stone, before });
        if (stone === t) {
          const after = [...next]; if (before >= 0) after[before] = next[t]; after[t] = -1;
          f.at(3, before < 0 ? "It is the first stone, so no arrow has to change. The path simply starts one later." : `Stone ${before} now points to ${next[t] < 0 ? "nowhere" : `stone ${next[t]}`}. One arrow, and stone ${t} is out.`, [pond(after, { good: before < 0 ? [] : [before], off: [t] })], { before });
          return before < 0 ? from(next, next[t]) : from(after, 0);
        }
        before = stone; stone = next[stone];
        f.at(2, `Remember stone ${before}.`, [pond(next, { hold: [before], tags: tag([before, "before"], [t, "out"]) })], { stone, before });
      }
      f.at(4, `Stone ${t} isn't on the path. Nothing changes.`, [pond(next)], { before });
      return from(next, 0);
    },
    tell: (r) => inWords(r),
    hunts: [hunt("Stone 1 is to be taken out. Tap the stone that points to it.", "0:2", "Stone 2. Only its arrow has to change."), hunt("Tap the stone that 2 has to point to afterwards.", "0:3", "Exactly where stone 1 pointed. Read that arrow before you lose it."), hunt("Tap the stone that nobody points to.", "0:0", "The head. To take it out, the path just begins at the next stone.")],
    edges: ["The first stone: there is no stone before it.", "The last stone: the one before it becomes the end.", "The stone isn't on the path."],
    slips: ["Changing the arrow before reading where the old one led. The rest of the path is lost.", "Looking for the stone before by its number instead of walking."],
    gaps: [
      gap("if («stone.value === target»)", "if «stone.value == target»:", "When do you stop walking?", "You stand on the stone that has to go."),
      gap("before = «stone»;", "before = «stone»\n", "Which stone will lie behind you after the next step?", "It has to be saved before you move on."),
      gap("before.next = «stone.next»;", "before.next = «stone.next»", "Where does the stone before have to point now?", "Past the stone that goes: to wherever that one pointed."),
    ],
    guard: {
      name: "Beaver Baron", title: "Breaker of Bridges", motion: "stomp", throws: "stones",
      says: ["One stone out, and your whole path floats away. Chomp!", "Snap! There goes the rest of the river.", "You... rejoined it? With one arrow?"],
      ask: "Which stone do you step on next?",
      curse: swap("before = stone;\n    stone = stone.next;", "stone = stone.next;\n    before = stone;", "before = stone\n        stone = stone.next", "stone = stone.next\n        before = stone", "The baron swapped two lines. What does before remember now?"),
      dare: { ask: "Lay at least five stones, all on the path, and take out the last one.", done: (a, t, _, r) => a.length >= 5 && walkOf(a).path.length === a.length && a[t] === -1 && !!r, answer: [[1, 2, 3, 4, -1], 4], why: "Taking a stone out costs one arrow, O(1). Finding the stone before it costs the walk, O(n). An array would have to move everything behind the gap." },
    },
  }),
  textLab("river-reversed", {
    fields: [arrows()],
    tries: [[[2, 3, 1, -1]], [[3, 4, 1, 2, -1]]],
    rule: ending,
    plan: ["Start at stone 0, with nothing behind you", "Save where the arrow leads", "Turn the arrow back", "Step on to the saved stone", "The path is over: the last stone you turned is the new head"],
    run(f, src) {
      const next = [...src], turned: number[] = []; let prev = -1, node = 0;
      f.at(0, "Every arrow has to turn round.", [pond(next)], { prev });
      while (node !== -1) {
        const after = next[node];
        f.at(1, `Stone ${node} points to ${after < 0 ? "nowhere" : `stone ${after}`}. Save that.`, [pond(next, { now: [node], good: turned, tags: tag([prev, "prev"], [after, "after"]) })], { prev, node, after });
        next[node] = prev;
        f.at(2, `Turn it: stone ${node} now points ${prev < 0 ? "nowhere. It is the new end" : `back to stone ${prev}`}.`, [pond(next, { hold: [node], good: turned, tags: tag([prev, "prev"], [after, "after"]) })], { prev, node, after });
        turned.push(node); prev = node; node = after;
        f.at(3, node < 0 ? "Nothing was saved, so this was the last one." : `Go on to stone ${node}.`, [pond(next, { good: turned, tags: tag([prev, "prev"], [node, "node"]) })], { prev, node });
      }
      f.at(4, `Every arrow is turned. The path now begins at stone ${prev}.`, [pond(next, { good: turned, tags: { [prev]: "head" } })], { prev });
      return from(next, prev);
    },
    tell: (r) => inWords(r),
    hunts: [hunt("Stone 1 points to stone 3. Tap the stone it will point to when the river has turned.", "0:2", "The one that points to it now. Every arrow turns round."), hunt("Tap the stone that will be the new end.", "0:0", "The old head. Nothing points to it now, so afterwards it points nowhere."), hunt("And which stone will be the new head? Tap it.", "0:3", "The old end.")],
    edges: ["One stone: nothing changes.", "The old head becomes the end, and points nowhere.", "Two stones simply swap roles."],
    slips: ["Turning the arrow before saving where it led.", "Returning head at the end. It is the last stone now, and the new head is prev."],
    gaps: [
      gap("const after = «node.next»;", "after = «node.next»", "What gets lost when you turn the arrow?", "The way on. It has to be saved first."),
      gap("node.next = «prev»;", "node.next = «prev»", "Where shall the arrow point now?", "Back to the stone you came from."),
      gap("node = «after»;", "prev, node = node, «after»", "The arrow of this stone now leads back. How do you go on?", "Only the saved stone still knows the way forward."),
    ],
    guard: {
      name: "Upstream Salmon", title: "Swimmer Against Arrows", motion: "flap", throws: "waves",
      says: ["Everything flows my way now! Try turning it.", "Slap! You lost the rest of the river.", "All arrows back... I'm swimming downstream. How dull."],
      ask: "Which stone do you work on next?",
      curse: swap("prev = node;\n    node = after;", "node = after;\n    prev = node;", "prev, node = node, after", "node = after\n        prev = node", "The salmon swapped two steps. What does prev hold when the next arrow is turned?"),
      dare: { ask: "Lay at least five stones so that the turned path counts down: 4, 3, 2, 1, 0.", done: (a, _t, _s, r) => a.length >= 5 && r === chainText({ path: a.map((_, i) => a.length - 1 - i) }), answer: [[1, 2, 3, 4, -1]], why: "Every link is turned once, and no stone moves. The whole turn needs one pass and three variables: O(n) time, O(1) space." },
    },
  }),
  lab("whirlpool", {
    fields: [arrows()],
    tries: [[[1, 2, 3, 4, 2]], [[2, 4, 3, 1, 5, 3]], [[1, 2, 3, -1]]],
    rule: real,
    plan: ["Two travellers start on stone 0", "The fast one takes two steps", "The fast one runs out of stones: no loop", "The slow one takes one step", "They meet: there is a loop"],
    run(f, next) {
      let slow = 0, fast = 0;
      const board = (m: Marks = {}) => [pond(next, { ...m, tags: tag([slow, "slow"], [fast, "fast"]) })];
      f.at(0, "One is twice as fast as the other.", board(), { slow, fast });
      while (true) {
        for (const which of ["first", "second"]) {
          fast = next[fast];
          if (fast === -1) { f.at(2, "The fast one has reached the end. Paths with an end have no loop.", [pond(next, { tags: tag([slow, "slow"]) })], { slow }); return 0; }
          f.at(1, `Fast, ${which} step: stone ${fast}.`, board({ now: [fast], hold: [slow] }), { slow, fast });
        }
        slow = next[slow];
        f.at(3, `Slow, one step: stone ${slow}.`, board({ now: [slow], hold: [fast] }), { slow, fast });
        if (slow === fast) { f.at(4, `Both stand on stone ${slow}. That only happens in a loop.`, board({ good: [slow] }), { slow, fast }); return 1; }
      }
    },
    tell: (r) => (r ? "The path runs into a loop. The answer is 1." : "The path ends, so there is no loop. The answer is 0."),
    hunts: [hunt("Follow the arrows from stone 0. Tap the first stone you would reach a second time.", "0:2", "Stone 4 leads back to it. From there you go round for ever."), hunt("Tap the stone whose arrow closes the loop.", "0:4", "It points back to stone 2 instead of onward."), hunt("Tap a stone that you pass only once.", ["0:0", "0:1"], "They lead to the loop, but don't belong to it.")],
    edges: ["A stone that points to itself.", "The loop holds every stone.", "One stone that points nowhere."],
    slips: ["Comparing the two before they have moved. They start on the same stone.", "Letting fast jump two steps without checking the first one for the end."],
    gaps: [
      gap("slow = «slow.next»;", "slow = «slow.next»", "How far does the slow one go?", "One arrow per round, while the fast one follows two."),
      gap("if («slow === fast») return 1;", "if «slow is fast»:", "What proves the loop?", "In a loop the fast one gains one stone each round, so it must catch up."),
      gap("while (fast !== null && «fast.next !== null»)", "while fast is not None and «fast.next is not None»:", "Fast is about to take two steps. What else has to be there?", "If there is an end, the fast one gets there first. Without this check it would step off the path."),
    ],
    guard: {
      name: "Dizzy Drake", title: "Chaser of Its Own Tail", motion: "spin", throws: "waves",
      says: ["Round and round and... have we met before?", "Dizzy yet? You stepped into the pool.", "Caught by a slow walker. How embarrassing."],
      ask: "One of the two moves next. On which stone does it land?",
      curse: swap("slow = slow.next;", "slow = slow.next.next;", "slow = slow.next", "slow = slow.next.next", "The drake made both equally fast. What happens now, loop or not?"),
      dare: { ask: "Build a whirlpool of at least five stones where the two meet on stone 0.", done: (a, _, shots, r) => a.length >= 5 && r === 1 && shots.at(-1)!.vars.slow === 0, answer: [[1, 2, 3, 4, 0]], why: "When stone 0 is part of the loop, they meet right there after one full round. O(n) steps, and only two positions to remember." },
    },
  }),
  lab("loop-mouth", {
    fields: [arrows()],
    tries: [[[1, 2, 3, 4, 2]], [[1, 2, 3, 4, 5, 3]], [[1, 2, -1]]],
    rule: real,
    plan: ["Let fast and slow run until they meet", "Fast runs out of stones: there is no loop", "Put slow back on stone 0", "Now both take one step at a time", "Where they meet, the loop begins"],
    run(f, next) {
      let slow = 0, fast = 0;
      const board = (m: Marks = {}) => [pond(next, { ...m, tags: tag([slow, "slow"], [fast, "fast"]) })];
      f.at(0, "First find the loop, just as in the whirlpool.", board(), { slow, fast });
      do {
        for (let k = 0; k < 2; k++) { fast = next[fast]; if (fast === -1) { f.at(1, "The path ends. No loop, so no mouth.", [pond(next, { tags: tag([slow, "slow"]) })], { slow }); return -1; } }
        slow = next[slow];
        f.at(0, `Fast is on ${fast}, slow on ${slow}. ${slow === fast ? "They meet." : ""}`, board({ hold: [slow, fast] }), { slow, fast });
      } while (slow !== fast);
      slow = 0;
      f.at(2, `Slow goes back to stone 0. Fast stays on ${fast}. Both are now equally far from the mouth.`, board({ now: [0], hold: [fast] }), { slow, fast });
      while (slow !== fast) { slow = next[slow]; fast = next[fast]; f.at(3, `One step each: slow on ${slow}, fast on ${fast}.`, board({ now: [slow, fast] }), { slow, fast }); }
      f.at(4, `Both stand on stone ${slow}. The loop begins here.`, board({ good: [slow] }), { slow, fast });
      return slow;
    },
    tell: (r) => (r < 0 ? "The path ends, so there is no loop and no such stone." : `The loop begins at stone ${r}.`),
    hunts: [hunt("Two arrows lead to the same stone. Tap it.", "0:2", "Stones 1 and 4 both point to stone 2: the way in, and the way round."), hunt("How many steps from stone 0 to the mouth? Tap the stone you pass on the way.", "0:1", "Two steps: 0, 1, 2."), hunt("Turning one arrow would close the whirlpool. Tap its stone.", "0:4", "If stone 4 pointed nowhere, the path would end.")],
    edges: ["The loop starts at stone 0, so they meet there at once.", "A stone that points to itself.", "No loop at all."],
    slips: ["Returning the stone where fast and slow first meet. It lies in the loop, but not always at its mouth.", "Letting fast go on with two steps in the second part."],
    gaps: [
      gap("while (slow !== fast);\n  slow = «head»;", "break\n    slow = «head»", "Where does slow start again?", "From the head, the mouth is exactly as far as from the meeting point, going round."),
      gap("while («slow !== fast») {", "while «slow is not fast»:", "How long do they walk?", "Until they stand on the same stone."),
      gap("fast = «fast.next»;\n  }", "slow, fast = slow.next, «fast.next»", "Fast isn't fast any more.", "Now both take one step per round, so they arrive at the mouth together."),
    ],
    guard: {
      name: "Maelstrom Pike", title: "Jaw of the Whirl", motion: "coil", throws: "waves",
      says: ["You know that I spin. But do you know where I bite?", "That's my belly, not my mouth!", "Shut... my own... mouth."],
      ask: "Tap the stone where slow or fast lands next.",
      curse: swap("slow = head;\n  while", "slow = head.next;\n  while", "slow = head\n    while slow", "slow = head.next\n    while slow", "The pike lets slow start one stone too late."),
      dare: { ask: "Build at least six stones where the loop has only one stone: it points to itself.", done: (a, _, _s, r) => a.length >= 6 && r >= 0 && a[r] === r, answer: [[1, 2, 3, 4, 5, 5]], why: "The smallest loop there is. The two still meet in O(n) steps, however long the way in and however small the loop." },
    },
  }),
];
