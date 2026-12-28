// The labs of Stack Fortress.
import { pile, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { GATES, LOG, SUMS } from "@/content/signs";
import { spelled } from "@/game/judge/nodes";
import { gap, hunt, lab, numbers, span, swap } from "./make";

export const STACK_LABS: Lab[] = [
  lab("plate-tower", {
    fields: [numbers("Log", { signs: LOG, help: "A number from 1 to 99 is laid on top. The word take removes the top shield." })],
    tries: [[[4, 7, 2, 0, 9]], [[5, 3, 0, 8, 6, 0, 0]], [[0, 3, 0]]],
    plan: ["The tower is empty", "Read the next line of the log", "A number: lay it on top", "It says take: remove the top shield", "It says take, but the tower is empty: do nothing", "Look at the top"],
    run(f, log) {
      const t: number[] = [], shown = log.map((v) => spelled(v, LOG));
      f.at(0, "Shields go on top, and leave from the top.", [row("Log", shown), pile("Tower", t)], { height: 0 });
      log.forEach((v, i) => {
        f.at(1, `The log says ${shown[i]}.`, [row("Log", shown, { now: [i], off: span(0, i) }), pile("Tower", t)], { height: t.length });
        if (v > 0) { t.push(v); f.at(2, `Shield ${v} is on top now.`, [row("Log", shown, { off: span(0, i + 1) }), pile("Tower", t, { hold: [t.length - 1] })], { height: t.length }); }
        else if (t.length) { f.at(3, `Shield ${t.at(-1)} is taken.`, [row("Log", shown, { off: span(0, i + 1) }), pile("Tower", t, { now: [t.length - 1] })], { height: t.length }); t.pop(); }
        else f.at(4, "There is nothing to take.", [row("Log", shown, { off: span(0, i + 1) }), pile("Tower", t)], { height: 0 });
      });
      f.at(5, t.length ? `Shield ${t.at(-1)} is on top.` : "The tower is empty.", [row("Log", shown), pile("Tower", t, { good: [t.length - 1] })], { height: t.length });
      return t.at(-1) ?? -1;
    },
    tell: (r) => (r < 0 ? "The tower is empty. The answer is -1." : `Shield ${r} is on top.`),
    hunts: [hunt("Tap the shield that is laid down first.", "0:0", "4 lies at the bottom, so it can only leave last."), hunt("The log says take. Tap the shield that is taken.", "0:2", "2 was laid last, so it goes first. Last in, first out."), hunt("Tap the shield that is on top at the very end.", "0:4", "9 came after the take. Nobody takes it.")],
    edges: ["Taking from an empty tower.", "The tower is empty at the end.", "An empty log."],
    slips: ["Taking the shield at the bottom. That would be a queue.", "Reading the top without asking whether the tower is empty."],
    gaps: [
      gap("tower.«push(Number(line))»;", "tower.«append(int(line))»", "The line is text. Lay it on top as a number.", "The end of the array is the top of the tower."),
      gap("else tower.«pop()»;", "tower.«pop()»", "Which method removes the last one?", "It takes from the same end where shields are added."),
      gap("? «tower[tower.length - 1]» : -1", "return «tower[-1]» if tower", "Look at the last one without removing it.", "The top is the last element."),
    ],
    guard: {
      name: "Clattering Mimic", title: "The Tower That Bites", motion: "bounce", throws: "gears",
      says: ["Take a shield. Any shield! As long as it's the top one.", "Clang! Hands off the bottom.", "Stacked... unstacked... restacked. I give up."],
      ask: "What is touched next: a line of the log, or a shield in the tower?",
      curse: swap("else tower.pop();", "else tower.shift();", "tower.pop()", "tower.pop(0)", "The mimic takes shields from the wrong end."),
      dare: { ask: "Write a log of at least six lines after which the tower is empty, though at some point it held three shields.", done: (a, _, shots, r) => a.length >= 6 && r === -1 && shots.some((s) => Number(s.vars.height) >= 3), answer: [[1, 2, 3, 0, 0, 0]], why: "They leave in the opposite order: 3, 2, 1. Each push and each pop is O(1), however tall the tower is." },
    },
  }),
  lab("matching-gates", {
    fields: [numbers("Plan", { low: -3, high: 3, signs: GATES, tight: true, help: "1 to 12 signs, such as ([]). Use ( [ { to open and ) ] } to close." })],
    tries: [[[1, 2, -2, -1]], [[3, 1, -1, 2, -2, -3]], [[1, 2, -1, -2]], [[1, 2]]],
    plan: ["No gate is open", "Read the next gate", "It opens: put it on the pile", "It closes: it must match the gate on top of the pile", "It doesn't match, or nothing is open: the plan is wrong", "At the end, no gate may still be open"],
    run(f, plan) {
      const open: number[] = [], names = plan.map((g) => GATES[g]);
      f.at(0, "The gate opened last has to be closed first.", [row("Plan", names), pile("Open", [])], {});
      for (const [i, g] of plan.entries()) {
        const p = () => pile("Open", open.map((x) => GATES[x])), rest = row("Plan", names, { hold: [i], off: span(0, i) });
        f.at(1, `Gate ${names[i]} ${g > 0 ? "opens" : "closes"}.`, [row("Plan", names, { now: [i], off: span(0, i) }), p()], { open: open.length });
        if (g > 0) { open.push(g); f.at(2, `${names[i]} goes on the pile.`, [rest, pile("Open", open.map((x) => GATES[x]), { hold: [open.length - 1] })], { open: open.length }); continue; }
        if (open.length) f.at(3, `On top lies ${GATES[open.at(-1)!]}. ${open.at(-1) === -g ? "It matches." : "It doesn't match."}`, [rest, pile("Open", open.map((x) => GATES[x]), { now: [open.length - 1] })], { open: open.length });
        if (open.pop() !== -g) { f.at(4, "The plan is wrong.", [rest, p()], {}); return 0; }
      }
      f.at(5, open.length ? `${open.length} ${open.length === 1 ? "gate is" : "gates are"} still open. The plan is wrong.` : "Everything is closed. The plan is right.", [row("Plan", names, open.length ? {} : { good: span(0, plan.length) }), pile("Open", open.map((x) => GATES[x]))], { open: open.length });
      return open.length ? 0 : 1;
    },
    tell: (r) => (r ? "Every gate is closed by its own kind, in the right order. The answer is 1." : "The plan doesn't work out. The answer is 0."),
    hunts: [hunt("Tap the gate that is opened last.", "0:1", "The [ at index 1. It must be closed first."), hunt("Tap the gate that closes the one at index 0.", "0:3", "The last one. The gate opened first is closed last."), hunt("Only one closing gate may come right after the [. Tap it.", "0:2", "A ] and nothing else, because [ is on top of the pile.")],
    edges: ["Closing a gate when none is open.", "Gates left open at the end.", "The right counts in the wrong order, such as ( [ ) ]."],
    slips: ["Only counting: as many opened as closed. ( [ ) ] would pass.", "Forgetting to look at the pile after the last gate."],
    gaps: [
      gap("open.«push(sign)»;", "opened.«append(sign)»", "An open gate waits for its partner.", "It goes on top, because it has to be closed before all others."),
      gap("open.pop() !== «partner[sign]»", "opened.pop() != «partner[sign]»", "Closing ] needs an open [.", "partner knows which opening sign belongs to each closing one, and that one must be on top."),
      gap("return «open.length === 0» ? 1 : 0;", "return 0 if «opened» else 1", "What must be true of the pile at the end?", "A gate that nobody closed makes the plan wrong."),
    ],
    guard: {
      name: "Portcullis Imp", title: "Jammer of Gates", motion: "flap", throws: "gears",
      says: ["Open one, open two, close the wrong one. Whoops!", "Crunch! That gate wasn't on top.", "Locked in. By my own gates!"],
      ask: "What is looked at next: a gate of the plan, or the pile?",
      curse: swap("return open.length === 0 ? 1 : 0;", "return 1;", "return 0 if opened else 1", "return 1", "The imp never checks what is left at the end."),
      dare: { ask: "Write a plan of at least four gates with as many closed as opened, which is wrong all the same.", done: (a, _, _s, r) => a.length >= 4 && r === 0 && a.filter((x) => x > 0).length * 2 === a.length, answer: [[1, 2, -1, -2]], why: "Counting isn't enough: the order matters too. The pile remembers it in O(n) time and space." },
    },
  }),
  lab("war-room-sums", {
    fields: [numbers("Note", { low: -2, high: 20, signs: SUMS, help: "Numbers from 0 to 20, and the signs + and *. Such as 3, 4, +." })],
    tries: [[[2, 3, 4, -1, -2]], [[5, 1, -1, 2, 3, -2, -1]]],
    rule: (a) => { let n = 0; for (const x of a) { if (x >= 0) n++; else if (n < 2) return "A sign needs two values before it."; else n--; } return n === 1 ? null : "Values are left over. Add signs until only one result remains."; },
    plan: ["The pile is empty", "Read the next part of the note", "A value: put it on the pile", "A sign: take the two values on top", "Put the result back on the pile", "One value is left: the answer"],
    run(f, note) {
      const w: number[] = [], shown = note.map((x) => spelled(x, SUMS));
      f.at(0, "Values wait on a pile until a sign needs them.", [row("Note", shown), pile("Waiting", w)], {});
      note.forEach((x, i) => {
        f.at(1, `Next comes ${shown[i]}.`, [row("Note", shown, { now: [i], off: span(0, i) }), pile("Waiting", w)], {});
        const rest = row("Note", shown, { hold: [i], off: span(0, i) });
        if (x >= 0) { w.push(x); f.at(2, `${x} waits on top.`, [rest, pile("Waiting", w, { hold: [w.length - 1] })], {}); return; }
        f.at(3, `${shown[i]} takes ${w.at(-2)} and ${w.at(-1)}.`, [rest, pile("Waiting", w, { now: [w.length - 2, w.length - 1] })], {});
        const b = w.pop()!, a = w.pop()!, r = x === -1 ? a + b : a * b; w.push(r);
        f.at(4, `${a} ${shown[i]} ${b} = ${r}.`, [rest, pile("Waiting", w, { hold: [w.length - 1] })], { result: r });
      });
      f.at(5, `The note is worth ${w[0]}.`, [row("Note", shown), pile("Waiting", w, { good: [0] })], { result: w[0] });
      return w[0];
    },
    tell: (r) => `The note is worth ${r}.`,
    hunts: [hunt("Tap the first sign in the note.", "0:3", "The +. Everything before it is just waiting."), hunt("Tap a value that this + uses.", ["0:1", "0:2"], "The two right before it: 3 and 4. They lie on top of the pile."), hunt("3 + 4 = 7. Tap the value that * then multiplies by 7.", "0:0", "2 waited at the bottom. 2 * 7 = 14, and no brackets were needed.")],
    edges: ["A single value and no sign.", "All values first, all signs last: the pile gets tall.", "Zeros."],
    slips: ["Mixing up the order of the two values. For minus and divided by, that changes the result.", "Taking only one value for a sign."],
    gaps: [
      gap("waiting.«push(Number(part))»;", "waiting.«append(int(part))»", "Values have to wait, as real numbers.", "The next sign will want the newest ones."),
      gap("const b = waiting.pop(), a = «waiting.pop()»;", "b, a = waiting.pop(), «waiting.pop()»", "A sign needs two values.", "The one on top was written second, so it is b. The next is a."),
      gap("part === \"+\" ? «a + b» : a * b", "waiting.append(«a + b» if part == \"+\"", "What does the sign + ask for?", "+ adds and * multiplies. The result waits like any other value."),
    ],
    guard: {
      name: "Ink-Stained Clerk", title: "Enemy of Brackets", motion: "hover", throws: "ink",
      says: ["3 4 +. Seven, obviously. Now do my next forty pages.", "Blot! You added the wrong two.", "No brackets... and no mistakes. I resign."],
      ask: "What is touched next: a part of the note, or the values on the pile?",
      curse: swap("? a + b : a * b", "? a + b : a + b", "else a * b)", "else a + b)", "The clerk treats two different signs the same way."),
      dare: { ask: "Write a note with at least four values where all of them wait on the pile at the same time.", done: (a, _, shots) => a.filter((x) => x >= 0).length >= 4 && shots.some((s) => { const p = s.panels[1]; return p.kind === "pile" && p.cells.length === a.filter((x) => x >= 0).length; }), answer: [[1, 2, 3, 4, -1, -1, -1]], why: "All values first, then all signs. That's the worst case for memory: O(n) values on the pile. Time is O(n) either way." },
    },
  }),
  lab("next-watchtower", {
    fields: [numbers("Towers", { max: 10 })],
    tries: [[[5, 3, 4, 8]], [[6, 4, 2, 5, 7, 3]]],
    plan: ["No tower is waiting", "Look at the next tower", "It is taller than the one on top of the pile: that signal arrives here", "The tower now waits for a taller one itself", "Those still waiting are never seen"],
    run(f, h) {
      const wait: number[] = []; let steps = 0;
      const p = (m: object = {}) => pile("Waiting", wait.map((i) => h[i]), m);
      f.at(0, "Each tower waits until a taller one comes.", [row("Towers", h), p()], { steps });
      for (let i = 0; i < h.length; i++) {
        f.at(1, `Tower ${i} is ${h[i]} high.`, [row("Towers", h, { now: [i], hold: wait }), p()], { steps });
        while (wait.length && h[wait.at(-1)!] < h[i]) {
          const j = wait.at(-1)!;
          f.at(2, `${h[j]} is lower than ${h[i]}. Its signal travels ${i - j} ${i - j === 1 ? "place" : "places"}.`, [row("Towers", h, { good: [j], hold: [i] }), p({ now: [wait.length - 1] })], { steps: steps + i - j });
          steps += i - j; wait.pop();
        }
        wait.push(i);
        f.at(3, `${h[i]} goes on the pile.`, [row("Towers", h, { hold: wait }), p({ hold: [wait.length - 1] })], { steps });
      }
      f.at(4, `${wait.length} ${wait.length === 1 ? "tower is" : "towers are"} still waiting. Altogether the signals travelled ${steps} places.`, [row("Towers", h, { off: wait }), p()], { steps });
      return steps;
    },
    tell: (r) => `All signals together travel ${r} ${r === 1 ? "place" : "places"}.`,
    hunts: [hunt("Tap the tower that sees the signal of the 3 at index 1.", "0:2", "4 is the next taller one, one place further."), hunt("Tap the tower that sees the 5 at index 0.", "0:3", "3 and 4 are too low. The 8 is three places away."), hunt("Tap the tower whose signal nobody sees.", "0:3", "Nothing taller comes after the 8.")],
    edges: ["Falling heights: nobody is ever seen.", "Rising heights: every signal travels one place.", "Equal heights don't see each other."],
    slips: ["Looking to the right again from every tower, which costs O(n²).", "Putting heights on the pile and then not knowing how far the signal went. Keep the positions."],
    gaps: [
      gap("steps += «i - waiting.pop()»;", "steps += «i - waiting.pop()»", "How far is it from the waiting tower to this one?", "Both are positions, so the difference is the distance."),
      gap("waiting.push(«i»);", "waiting.append(«i»)", "What do you need to know about a waiting tower later?", "With its position you can find both its height and the distance."),
      gap("h[waiting[waiting.length - 1]] «< h[i]»)", "h[waiting[-1]] «< h[i]»:", "When does the wait end?", "As soon as a taller tower comes. Then it leaves the pile for good."),
    ],
    guard: {
      name: "Signal Gargoyle", title: "Blinder of Beacons", motion: "hover", throws: "sparks",
      says: ["Light your fires! Nobody can see over me.", "Too low. That signal is lost.", "Someone taller... at last..."],
      ask: "What is looked at next: a tower, or the top of the pile?",
      curse: swap("while (waiting.length", "if (waiting.length", "while waiting and", "if waiting and", "The gargoyle lets only one signal arrive at each tower. How many could it be?"),
      dare: { ask: "Build at least five towers where all but one signal arrive at the very last tower.", done: (a, _, shots) => a.length >= 5 && shots.filter((s) => s.line === 2).length === a.length - 1 && shots.findIndex((s) => s.line === 2) > shots.findLastIndex((s) => s.line === 1), answer: [[4, 3, 2, 1, 9]], why: "One tower cleared the whole pile. It looks like much work, but each tower goes on and off the pile only once: O(n) in total." },
    },
  }),
  lab("widest-banner", {
    fields: [numbers("Towers", { max: 8, high: 20 })],
    tries: [[[2, 4, 5, 1]], [[2, 1, 5, 6, 2, 3]]],
    plan: ["Put a tower of height 0 at the end, so that everything gets settled", "Look at the next tower", "It is lower than the one on top: that banner can't go on", "Measure it: its height times the towers between its two lower neighbours", "The tower goes on the pile, which always rises", "Return the largest area"],
    run(f, src) {
      const h = [...src, 0], up: number[] = []; let best = 0;
      const p = (m: object = {}) => pile("Rising", up.map((i) => h[i]), m);
      f.at(0, "The last 0 is lower than everything, so it ends every banner.", [row("Towers", h), p()], { best });
      for (let i = 0; i < h.length; i++) {
        f.at(1, `Tower ${i} is ${h[i]} high.`, [row("Towers", h, { now: [i], hold: up }), p()], { best });
        while (up.length && h[up.at(-1)!] > h[i]) {
          f.at(2, `${h[up.at(-1)!]} is higher than ${h[i]}. A banner of that height ends here.`, [row("Towers", h, { hold: [i] }), p({ now: [up.length - 1] })], { best });
          const height = h[up.pop()!], left = up.at(-1) ?? -1, area = height * (i - left - 1);
          best = Math.max(best, area);
          f.at(3, `Height ${height}, width ${i - left - 1}: area ${area}. The best is ${best}.`, [row("Towers", h, { good: span(left + 1, i), hold: [i] }), p()], { height, width: i - left - 1, area, best });
        }
        up.push(i);
        if (i < h.length - 1) f.at(4, `${h[i]} goes on the pile.`, [row("Towers", h, { hold: up }), p({ hold: [up.length - 1] })], { best });
      }
      f.at(5, `The largest banner has area ${best}.`, [row("Towers", h), p()], { best });
      return best;
    },
    tell: (r) => `The largest banner has an area of ${r}.`,
    hunts: [hunt("Tap the lowest tower that stood there before the 0 was added.", "0:3", "1. A banner across all four towers can only be 1 high: area 4."), hunt("Tap the tower that sets the height of the best banner.", "0:1", "4. It spans the towers of 4 and 5: 4 × 2 = 8."), hunt("Tap the tower on its left where that banner has to stop.", "0:0", "2 is lower than 4. Every banner ends at the nearest lower tower on each side.")],
    edges: ["All towers equally high: one banner over everything.", "Rising towers: nothing is settled until the 0 at the end.", "One tower."],
    slips: ["Leaving out the 0 at the end, so some banners are never measured.", "Measuring the width only from the tower itself, not from the last lower one."],
    gaps: [
      gap("[...towers, «0»]", "list(towers) + [«0»]", "What ends every banner that is still open?", "A tower of height 0 is lower than all, so the pile is emptied."),
      gap("const height = h[«rising.pop()»];", "height = h[«rising.pop()»]", "Which tower's banner ends now?", "The one on top of the pile is the highest that is still open."),
      gap("height * («i - left - 1»)", "height * («i - left - 1»)", "How many towers lie strictly between left and i?", "Both neighbours are lower, so neither counts."),
    ],
    guard: {
      name: "Banner Wyrm", title: "Ribbon Without End", motion: "coil", throws: "webs",
      says: ["I hang from tower to tower. How much of me fits?", "Rip! Too wide for that height.", "Measured, cut and folded..."],
      ask: "What is looked at next: a tower, or the top of the pile?",
      curse: swap("i - left - 1", "i - left", "i - left - 1", "i - left", "The wyrm makes each banner one tower too wide."),
      dare: { ask: "Build at least five towers of different heights where the best banner is only one tower wide.", done: (a, _, _s, r) => a.length >= 5 && new Set(a).size > 2 && r === Math.max(...a) && a.filter((x) => x === r).length === 1, answer: [[1, 2, 20, 3, 1]], why: "One very tall tower beats every wide banner. The pile checked them all in O(n), though there are O(n²) possible banners." },
    },
  }),
];
