// The labs of Queue City.
import { bag, row, tree } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, number, numbers, span, swap } from "./make";

export const QUEUE_LABS: Lab[] = [
  lab("market-line", {
    fields: [numbers("Log", { help: "A number above 0 joins the back. 0 means the front person is served." })],
    tries: [[[3, 8, 5, 0, 9]], [[7, 2, 0, 6, 4, 0, 1]], [[0, 4, 0]]],
    plan: ["The line is empty", "Read the next line of the log", "A person: they join at the back", "A zero: the person in front is served and leaves", "A zero, but nobody waits: do nothing", "Look at the front"],
    run(f, log) {
      const line: number[] = [];
      f.at(0, "People join at the back, and leave at the front.", [row("Log", log), bag("Line, front first", line)], { waiting: 0 });
      log.forEach((v, i) => {
        f.at(1, `The log says ${v}.`, [row("Log", log, { now: [i], off: span(0, i) }), bag("Line, front first", line)], { waiting: line.length });
        const rest = row("Log", log, { off: span(0, i + 1) });
        if (v > 0) { line.push(v); f.at(2, `Person ${v} stands at the back.`, [rest, bag("Line, front first", line, { hold: [line.length - 1] })], { waiting: line.length }); }
        else if (line.length) { f.at(3, `Person ${line[0]} is served.`, [rest, bag("Line, front first", line, { now: [0] })], { waiting: line.length }); line.shift(); }
        else f.at(4, "Nobody is waiting.", [rest, bag("Line, front first", line)], { waiting: 0 });
      });
      f.at(5, line.length ? `Person ${line[0]} is at the front.` : "The line is empty.", [row("Log", log), bag("Line, front first", line, { good: [0] })], { waiting: line.length });
      return line[0] ?? -1;
    },
    tell: (r) => (r < 0 ? "Nobody is left in the line. The answer is -1." : `Person ${r} is at the front.`),
    hunts: [hunt("Tap the person who is served by the 0.", "0:0", "3 came first, so 3 is served first. First in, first out."), hunt("Tap the person who is then at the front.", "0:1", "8 was second."), hunt("In a stack, somebody else would have left at the 0. Tap them.", "0:2", "5 came last. A stack would take 5, a queue takes 3.")],
    edges: ["Serving when nobody waits.", "The line is empty at the end.", "An empty log."],
    slips: ["Serving the newest person. That's a stack.", "Really moving everyone forward in an array each time, which costs O(n) per person."],
    gaps: [
      gap("line.«push(person)»;", "line.«append(person)»", "Where do new people stand?", "At the back, which is the end of the list."),
      gap("else if (front < line.length) «front++»;", "line.«popleft()»", "How does the front person leave?", "The next one is now in front, and nobody had to move."),
      gap("return front < line.length ? «line[front]» : -1;", "return «line[0]» if line", "Who is next?", "The front of the line, not its end."),
    ],
    guard: {
      name: "Queue-Jumping Goose", title: "Pusher-In", motion: "bounce", throws: "leaves",
      says: ["Honk! I was here first. I am always here first.", "Honk! You served the wrong one.", "Back of the line... honk."],
      ask: "What is touched next: a line of the log, or a person in the queue?",
      curse: swap("line.push(person)", "line.unshift(person)", "line.append(person)", "line.appendleft(person)", "The goose lets everybody join at the wrong end."),
      dare: { ask: "Write a log of at least five lines after which person 9 is in front, although 9 joined last.", done: (a, _, _s, r) => a.length >= 5 && r === 9 && a.filter((x) => x > 0).at(-1) === 9, answer: [[1, 2, 9, 0, 0]], why: "Everyone before 9 had to be served first. Joining and serving are both O(1)." },
    },
  }),
  lab("ring-road", {
    fields: [numbers("Wagons", { max: 10 }), number("Turns", 0, 1000000)],
    tries: [[[7, 4, 9], 2], [[5, 8, 2, 6, 1, 3], 1204]],
    plan: ["Wagon 0 is at the gate", "Full rounds change nothing: keep only the rest of turns / wagons", "One turn brings the next wagon", "This wagon is at the gate"],
    run(f, ring, t) {
      const n = ring.length, rest = t % n;
      f.at(0, `${n} wagons in a ring, and ${t} turns.`, [row("Ring", ring)], { turns: t });
      f.at(1, `${t} / ${n} leaves ${rest}. After every ${n} turns, all is as before.`, [row("Ring", ring, { hold: [0], tags: { 0: "gate" } })], { turns: t, rest });
      for (let i = 1; i <= rest; i++) f.at(2, `Turn ${i} of ${rest}: wagon ${i} comes to the gate.`, [row("Ring", ring, { now: [i], off: span(0, i), tags: { [i]: "gate" } })], { rest, at: i });
      f.at(3, `Index ${rest} holds ${ring[rest]}. The code jumps there directly, with a single read.`, [row("Ring", ring, { good: [rest] })], { rest });
      return ring[rest];
    },
    tell: (r, a, t) => `After ${t} turns, wagon ${r} is at the gate: ${t} % ${a.length} = ${t % a.length}.`,
    hunts: [hunt("Tap the wagon at the gate after one turn.", "0:1", "Index 1. Each turn brings the next one."), hunt("Tap the wagon at the gate after three turns.", "0:0", "The first one again! After index 2 comes index 0."), hunt("And after a hundred turns? Tap it.", "0:1", "100 = 33 × 3 + 1. Only the 1 matters.")],
    edges: ["0 turns: the first wagon.", "Exactly one full round.", "One wagon: always the same one."],
    slips: ["Going round turn by turn. A billion turns would take a billion steps.", "Reading index turns without the remainder, far outside the ring."],
    gaps: [
      gap("ring[target «%» ring.length]", "ring[target «%» len(ring)]", "Which sign gives the rest of a division?", "The remainder throws away all full rounds."),
      gap("target % «ring.length»", "target % «len(ring)»", "After how many turns does everything repeat?", "One round is as long as the ring."),
      gap("return «ring[target % ring.length]»;", "return «ring[target % len(ring)]»", "The whole answer in one line: which place do you read?", "One division and one read, no matter how many turns."),
    ],
    guard: {
      name: "Roundabout Ram", title: "Runner in Rings", motion: "spin", throws: "gears",
      says: ["Seven hundred rounds and I'm not tired. Count along!", "Butted! You lost count.", "You just... divided?"],
      ask: "After the full rounds are dropped: which wagon comes to the gate next?",
      curse: swap("target % ring.length", "(target + 1) % ring.length", "target % len(ring)", "(target + 1) % len(ring)", "The ram runs one wagon too far."),
      dare: { ask: "Use at least four wagons and more than a thousand turns, so that the first wagon is at the gate again.", done: (a, t) => a.length >= 4 && t > 1000 && t % a.length === 0, answer: [[1, 2, 3, 4], 2000], why: "Any multiple of the ring's length brings you back to the start. O(1), for ten turns or ten billion." },
    },
  }),
  lab("urgent-first", {
    fields: [numbers("Patients", { max: 10, low: 1, help: "Their urgency. 1 is the most urgent." }), number("Turn", 1, 10)],
    tries: [[[4, 1, 9, 2, 5], 2], [[7, 3, 8, 6, 2, 5], 3]],
    rule: (a, t) => (t > a.length ? `There are only ${a.length} patients.` : null),
    plan: ["Put the next patient at the end of the heap", "Compare with the parent: whoever is more urgent goes up", "The patient at the top is treated and leaves", "The last one takes the top place, and sinks below more urgent children", "At the turn you asked for, read the top"],
    run(f, src, t) {
      const h: number[] = []; const swap2 = (a: number, b: number) => { [h[a], h[b]] = [h[b], h[a]]; };
      const show = (m: object = {}) => [tree(h, m)];
      for (const v of src) {
        h.push(v); let i = h.length - 1;
        f.at(0, `Patient ${v} arrives.`, show({ hold: [i] }), { patients: h.length });
        while (i > 0) {
          const p = (i - 1) >> 1, up = h[p] > h[i];
          f.at(1, `The parent is ${h[p]}. ${up ? `${h[i]} is more urgent, so they swap.` : "That's fine."}`, show({ hold: [i], now: [p] }), { patients: h.length });
          if (!up) break;
          swap2(i, p); i = p;
        }
      }
      for (let turn = 1; turn < t; turn++) {
        f.at(2, `Turn ${turn}: patient ${h[0]} is treated.`, show({ now: [0] }), { turn });
        const last = h.pop()!; if (h.length) h[0] = last;
        let i = 0;
        while (true) {
          const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < h.length), small = kids.reduce((b, c) => (h[c] < h[b] ? c : b), i);
          if (!kids.length) { f.at(3, `${last} has nobody below.`, show({ hold: [i] }), { turn }); break; }
          f.at(3, small === i ? `${last} is more urgent than those below. It stays.` : `${h[small]} below is more urgent, so it goes up.`, show({ hold: [i], now: small === i ? [] : [small] }), { turn });
          if (small === i) break;
          swap2(i, small); i = small;
        }
      }
      f.at(4, `Turn ${t}: patient ${h[0]} is at the top.`, show({ good: [0] }), { turn: t });
      return h[0];
    },
    tell: (r, _, t) => `At turn ${t}, the patient with urgency ${r} is treated.`,
    scene: [tree([1, 2, 9, 4, 5])],
    hunts: [hunt("Five patients wait, and 1 is the most urgent. Tap the one who is treated next.", "0:0", "Always the root: one look, O(1). The rest needn't be in full order."), hunt("Once the top is free, the last patient of the heap jumps there. Tap them.", "0:4", "Taking the last one leaves no hole in the tree."), hunt("5 is at the top now and sinks again. Tap the patient who rises to the top instead.", "0:1", "2 is the more urgent of the two below. 9 stays where it is.")],
    edges: ["Two patients with the same urgency.", "Turn 1: just the top.", "The last turn: everybody else was treated."],
    slips: ["Sorting everybody again whenever someone arrives.", "Swapping with the less urgent of the two children, which breaks the heap."],
    gaps: [
      gap("if (heap.length > «target») pop();", "range(«target - 1»)", "JavaScript keeps only as many patients as the turn you ask for. Python treats all who come before that turn.", "After that, the patient you want is at the top."),
      gap("return «heap[0]»;", "return «heap[0]»", "Where does the next patient stand?", "The top of a heap is at index 0."),
      gap("push(«patients[i]»);", "«heapq.heapify(heap)»", "First, everybody has to be in the heap.", "Building the heap puts the right patient on top."),
    ],
    guard: {
      name: "Plague Heron", title: "Doctor of Last Turns", motion: "sway", throws: "bones",
      says: ["Take a number. I'll treat you when I feel like it.", "Not that one. They can wait.", "The most urgent... was me."],
      ask: "Whom does the heap look at next?",
      curse: swap("return heap[0];", "return heap[heap.length - 1];", "return heap[0]", "return heap[-1]", "The heron reads the wrong end of the heap."),
      dare: { ask: "Bring at least five patients so that nobody has to swap on arrival. Ask for turn 1.", done: (a, t, shots) => a.length >= 5 && t === 1 && !shots.some((s) => s.text.includes("they swap")), answer: [[1, 2, 3, 4, 5], 1], why: "Those who come in rising order already form a heap. Otherwise each arrival costs at most O(log n) swaps, the height of the tree." },
    },
  }),
  lab("recent-bells", {
    fields: [numbers("Alarms, by minute", { sorted: true }), number("Minutes in the window", 1, 60)],
    tries: [[[1, 3, 4, 9, 10], 5], [[2, 5, 6, 8, 14, 15], 6]],
    plan: ["Nothing is in the queue", "A new alarm joins at the back", "The oldest one is too long ago: it leaves at the front", "Count the queue, and keep the most", "Return the most"],
    run(f, a, t) {
      let front = 0, most = 0;
      const q = (i: number, m: object = {}) => bag("Recent, oldest first", a.slice(front, i + 1), m);
      f.at(0, `Which alarms rang within ${t} minutes?`, [row("Alarms", a), bag("Recent, oldest first", [])], { most });
      a.forEach((v, i) => {
        f.at(1, `Minute ${v}. Alarms up to minute ${v - t} are too old now.`, [row("Alarms", a, { now: [i], hold: span(front, i), off: span(0, front) }), q(i, { hold: [i - front] })], { minute: v, most });
        while (a[front] <= v - t) { f.at(2, `Minute ${a[front]} is ${v - a[front]} minutes ago. It leaves.`, [row("Alarms", a, { hold: span(front + 1, i + 1), off: span(0, front + 1) }), q(i, { now: [0] })], { minute: v, most }); front++; }
        most = Math.max(most, i - front + 1);
        f.at(3, `${i - front + 1} in the queue. The most so far is ${most}.`, [row("Alarms", a, { hold: span(front, i + 1), off: span(0, front) }), q(i)], { minute: v, most });
      });
      f.at(4, `At most ${most} alarms fell within ${t} minutes.`, [row("Alarms", a), bag("Recent, oldest first", a.slice(front))], { most });
      return most;
    },
    tell: (r, _, t) => `At most ${r} ${r === 1 ? "alarm" : "alarms"} fell within ${t} minutes.`,
    hunts: [hunt("The window is 5 minutes, and it's minute 4. Tap the oldest alarm that still counts.", "0:0", "Minute 1. From 1 to 4 are only four minutes."), hunt("Now the bell rings at minute 9. Tap the newest alarm that is too old.", "0:2", "Minute 4. The window now covers 5 to 9."), hunt("Tap the alarm that joins the queue last.", "0:4", "Minute 10. Old ones leave in front, new ones join behind: a queue.")],
    edges: ["Several alarms in the same minute.", "A window of one minute.", "All alarms fit into one window."],
    slips: ["Keeping an alarm that is exactly the window's length ago. With 5 minutes, 3 and 8 don't belong together.", "Counting again from the start for every alarm."],
    gaps: [
      gap("recent.push(«t»);", "recent.append(«t»)", "Who joins the queue?", "Every new alarm goes to the back."),
      gap("recent[front] <= «t - target»", "recent[0] <= «t - target»", "Up to which minute is an alarm too old?", "A window of target minutes that ends at t begins at t - target + 1."),
      gap("«recent.length - front»);", "max(most, «len(recent)»)", "How many are in the queue now?", "Those that left no longer count."),
    ],
    guard: {
      name: "Bell Bat", title: "Ringer at Midnight", motion: "flap", throws: "waves",
      says: ["Ding! Dong! Ding! How many was that in the last minute?", "Dong! You counted an old one.", "Silence. At last I can sleep."],
      ask: "What is touched next: a new alarm, or the oldest in the queue?",
      curse: swap("recent[front] <= t - target", "recent[front] < t - target", "recent[0] <= t - target", "recent[0] < t - target", "The bat keeps alarms one minute too long."),
      dare: { ask: "Ring at least five alarms where every new one drives out the one before.", done: (a, _, shots, r) => a.length >= 5 && r === 1 && shots.filter((s) => s.line === 2).length === a.length - 1, answer: [[10, 20, 30, 40, 50], 5], why: "Every alarm joins once and leaves once. However they fall, the whole log takes O(n)." },
    },
  }),
  lab("window-watch", {
    fields: [numbers("Flames", { max: 10 }), number("Towers in view", 1, 10)],
    tries: [[[4, 2, 5, 1, 3], 3], [[3, 6, 2, 4, 1, 5], 3]],
    rule: (a, k) => (k > a.length ? `There are only ${a.length} flames.` : null),
    plan: ["No flame is a candidate yet", "Look at the next flame", "Lower candidates at the back can never win again: send them away", "The new flame joins at the back", "The candidate in front has left the view", "The front is the tallest in view: add it", "Return the sum"],
    run(f, a, k) {
      const q: number[] = []; let sum = 0;
      const board = (i: number, m: object = {}, cand: object = {}) => [row("Flames", a, { off: span(0, Math.max(0, i - k + 1)), ...m }), bag("Candidates", q.map((x) => a[x]), cand)];
      f.at(0, `The view is ${k} wide. You only keep flames that could still be the tallest.`, board(0), { sum });
      for (let i = 0; i < a.length; i++) {
        f.at(1, `Flame ${a[i]} comes into view.`, board(i, { now: [i], hold: q }), { sum });
        while (q.length && a[q.at(-1)!] <= a[i]) { f.at(2, `${a[q.at(-1)!]} isn't taller than ${a[i]}, and leaves the view sooner. Away with it.`, board(i, { hold: [i] }, { now: [q.length - 1] }), { sum }); q.pop(); }
        q.push(i);
        f.at(3, `${a[i]} joins at the back.`, board(i, { hold: q }, { hold: [q.length - 1] }), { sum });
        if (q[0] <= i - k) { f.at(4, `${a[q[0]]} is out of view.`, board(i, { hold: q.slice(1) }, { now: [0] }), { sum }); q.shift(); }
        if (i >= k - 1) { sum += a[q[0]]; f.at(5, `The tallest in view is ${a[q[0]]}. The sum is ${sum}.`, board(i, { good: [q[0]] }, { good: [0] }), { sum }); }
      }
      f.at(6, `All views together give ${sum}.`, [row("Flames", a), bag("Candidates", q.map((x) => a[x]))], { sum });
      return sum;
    },
    tell: (r) => `The tallest flames of all views add up to ${r}.`,
    hunts: [hunt("The first view covers three flames. Tap the tallest in it.", "0:2", "5. It will also be the tallest in the next two views."), hunt("2 stands right before 5. Tap the flame that can never be the tallest while 5 is in view.", ["0:0", "0:1", "0:3", "0:4"], "Anything lower than 5. If it also stands to the left, it will never win at all."), hunt("Tap the flame that leaves when the view moves on by one.", "0:0", "4, at the left end.")],
    edges: ["A view of 1: the sum of all flames.", "A view as wide as the row: a single flame.", "Equal flames: the newer one stays."],
    slips: ["Looking for the tallest in every view from scratch: O(n × k).", "Keeping heights instead of positions. Then you can't tell who left the view."],
    gaps: [
      gap("queue.push(«i»);", "queue.append(«i»)", "What do you have to know later: how tall it is, or where it stands?", "From the position you get both."),
      gap("if (queue[front] <= «i - target»)", "if queue[0] <= «i - target»:", "Which position has just left the view?", "The view covers i - target + 1 up to i."),
      gap("sum += «a[queue[front]]»;", "total += «a[queue[0]]»", "Where is the tallest candidate?", "Lower ones were sent away, so the queue falls from front to back."),
    ],
    guard: {
      name: "Night Watch Mantis", title: "Eyes on Every Flame", motion: "sway", throws: "sparks",
      says: ["I see three towers at a time. And I see you.", "Snap! That flame was no longer in view.", "Lights... out."],
      ask: "What is looked at next: a flame, or one of the candidates?",
      curse: swap("<= i - target", "< i - target", "<= i - target", "< i - target", "The mantis keeps looking at a flame that is out of view."),
      dare: { ask: "Light at least five flames, with a view of at least two, where no candidate is ever sent away at the back.", done: (a, k, shots) => a.length >= 5 && k >= 2 && !shots.some((s) => s.line === 2), answer: [[5, 4, 3, 2, 1], 2], why: "In a falling row every flame might still win. Each one joins and leaves at most once, so it stays O(n) for any width." },
    },
  }),
];
