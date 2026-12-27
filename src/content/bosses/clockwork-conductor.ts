// Queue City: the Clockwork Conductor and its endless line.
import { bug, order, pick } from "@/game/lessons/asks";
import { across, click, film, row, seen, type Input, type Item, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

function run({ list, target = 1 }: Input) {
  const f = film(), n = list.length, line = list.map((_, i) => i), out: number[] = [];
  let turn = 0;
  const show = (tone: (i: number) => Item["tone"]): Picture => ({
    items: list.map((v, i): Item => {
      const place = line.indexOf(i);
      return place < 0 ? { id: `i${i}`, x: 8 + out.indexOf(i) * 7, y: 43, art: "person", label: String(v), tone: "off", size: 0.65 }
        : { id: `i${i}`, x: across(place, n, 8, 92), y: 23, art: "person", label: String(v), tone: tone(i), tag: place === 0 && place === line.length - 1 ? "front, back" : place === 0 ? "front" : place === line.length - 1 ? "back" : undefined, size: Math.min(1, 9 / n) };
    }),
    zones: [{ id: "q", x: 3, y: 9, w: 94, h: 24, label: "the queue" }],
    words: [{ id: "c", x: 50, y: 5, text: `Turn ${turn} of ${target}`, tone: "hold" }, ...(out.length ? [{ id: "o", x: 8 + out.length * 7 + 8, y: 44, text: "served" }] : [])],
  });
  const facts = (): [string, string | number][] => [["turn", turn], ["in line", line.length]];
  const ask = () => line.length > 1 ? click(turn + 1 === target ? `The next turn is number ${target}. Who gets the ticket and leaves?` : "Who is moved in the next turn?", [`i${line[0]}`], `Always the front of the queue, so number ${list[line[0]]}. Nobody else can be reached.`) : undefined;
  if (!n) { f.shot("Nobody is waiting, so the answer is -1.", { items: [], words: [{ id: "c", x: 50, y: 24, text: "An empty queue" }] }, 0, { result: -1 }); return f.steps; }
  f.shot(`${n} passengers wait in line. Every turn, the front one goes to the back. On turn ${target}, the front one leaves with a ticket.`, show(() => undefined), 0, { facts: facts(), ask: ask() });
  while (line.length > 1) {
    turn++;
    f.tick();
    const front = line.shift()!;
    if (turn === target) { out.push(front); f.shot(`Turn ${target}: number ${list[front]} takes the ticket and leaves. The count starts again.`, show(() => undefined), 3, { facts: facts() }); turn = 0; f.steps.at(-1)!.ask = ask(); }
    else { line.push(front); f.shot(`Turn ${turn}: number ${list[front]} goes from the front to the back.`, show((i) => (i === front ? "hold" : undefined)), 2, { facts: facts(), ask: ask() }); }
  }
  f.shot(`Number ${list[line[0]]} is the last one in line. The Conductor has to open the gate.`, show(() => "good"), 4, { facts: facts(), result: list[line[0]] });
  return f.steps;
}

export const clockworkConductor: Battle = {
  slug: "clockwork-conductor", land: "queue-city", name: "The Clockwork Conductor", title: "Master of the endless line", art: "clockwork-conductor",
  defence: { name: "Turning Gate", shape: "ring", colour: 0xffd06a },
  story: ["At the Grand Terminus, the Clockwork Conductor sells one ticket at a time. Everyone else goes to the back of the line, again and again.", "The last person in line gets the Market Seal. But nobody has ever worked out who that will be."],
  taunt: "Next! Back of the line. Next! Back of the line. You'll be here till your boots rust!",
  goal: "Work out who will be the last one left in line.",
  understand: {
    problem: "Each turn, the person at the front goes to the back. Every target-th turn, the person at the front leaves instead. Find who is left at the end.",
    input: "line: the passengers' numbers, front first. target: how many turns make one round", output: "The number of the last passenger", limits: ["The count starts again after someone leaves.", "With target 1, the front person leaves every time.", "If nobody waits, return -1."],
    example: "Line 5, 6, 7 with target 2: 5 goes back, 6 leaves, 7 goes back, 5 leaves. 7 is last.",
    asks: [pick("predict", "Line 1, 2, 3 with target 1. Who is last?", ["3", "1", "2"], "With target 1 the front leaves every turn: first 1, then 2. The one at the back is left.")],
  },
  sample: { list: [11, 12, 13, 14, 15], target: 3 }, drill: { list: [21, 22, 23, 24], target: 2 },
  plan: ["Everyone joins the queue", "While more than one waits:", "Move the front to the back", "On every target-th turn, the front leaves", "Return the last one"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "person", y: 26, tone: seen(path) }) }),
  why: "Every turn takes from the front and adds at the back. That is exactly what a queue does, and it does both in one step however long the line is.",
  choose: pick("world", "Why a queue, and not a stack?", ["The one who has waited longest is always next", "The newest one is always next", "Because the numbers are sorted"], "With a stack, the person you just moved would be next again, and the line would never go round."),
  practice: [
    bug("With this code, the wrong person leaves. Which line is wrong?", "while len(queue) > 1:\n    for _ in range(target):\n        queue.append(queue.popleft())\n    queue.popleft()\nreturn queue[0]", 2, "Only target - 1 people go to the back. The next one, on turn target, leaves."),
    order("Arrange one round with target 3.", ["Move the front to the back", "Move the new front to the back", "The third one at the front leaves", "Start counting from one again"], "Two people are moved, and the third one leaves."),
  ],
  task: code({
    fn: "lastInLine", params: ["line", "target"], gives: "value", title: "Predict the last passenger", brief: "Each turn, the front of the line goes to the back. Every target-th turn, the front leaves instead, and the count starts again. Return the number of the last passenger, or -1 if the line is empty.",
    hints: ["Copy everyone into a queue first. In Python use deque, in JavaScript an array with an index for the front.", "In each round, move target - 1 people to the back. Then remove one.", "Stop when one person is left."],
    tests: [["The Grand Terminus", [11, 12, 13, 14, 15], 14, 3], ["Every second", [21, 22, 23, 24], 21, 2], ["Always the front", [1, 2, 3], 3, 1], ["More turns than people", [5, 9], 9, 5], ["Alone", [42], 42, 7], ["Nobody", [], -1, 2], ["200 passengers", { n: 200, start: 1, step: 1 }, 145, 2]],
    js: "function lastInLine(line, target) {\n  const queue = Array.from(line);\n  let front = 0;\n  while (queue.length - front > 1) {\n    for (let k = 1; k < target; k++) queue.push(queue[front++]);\n    front++;\n  }\n  return queue.length ? queue[front] : -1;\n}",
    py: "from collections import deque\n\ndef lastInLine(line, target):\n    queue = deque(line)\n    while len(queue) > 1:\n        for _ in range(target - 1):\n            queue.append(queue.popleft())\n        queue.popleft()\n    return queue[0] if queue else -1",
  }),
  ways: [
    { name: "List, shifting everyone", how: "Removing the front moves all the others up.", steps: (n) => n * n, time: "O(n² · target)", space: "O(n)" },
    { name: "Real queue", how: "The front leaves in one step.", steps: (n) => 2 * n, time: "O(n · target)", space: "O(n)" },
  ],
  edge: pick("choice", "Two people wait and target is 5. What happens?", ["The two swap places four times, then the front one leaves", "It's an error, because 5 is more than 2", "Both leave"], "The line simply goes round more than once. The queue needs no special case for it."),
  costs: [pick("cost", "What does taking the front from a real queue cost?", ["O(1)", "O(n)", "O(log n)"], "Only the front marker moves. In a plain list, everybody would have to step forward."), pick("faster", "In Python, which one is the queue?", ["collections.deque with popleft()", "a list with pop(0)", "a set with remove()"], "list.pop(0) moves every other element one place. deque.popleft() doesn't.")],
  lines: { hit: ["Tick. Correct. Tick.", "The front goes first. You know the rule.", "My gears... they slow down."], miss: ["No pushing in! Who has waited longest?", "Count the turns again, from the last ticket."], fail: "Your prediction missed the train. See who your spell looked at.", beaten: "Last. Passenger. Boarding. The. Line. Is. Empty.", restored: "The turning gate stops, and the whole city walks through." },
  concepts: ["First in, first out", "Enqueue and dequeue", "Going round in a circle", "Why pop(0) is slow"],
  revise: { concept: "market-line", choice: "market-line", steps: "ring-road", code: "market-line", edge: "ring-road", cost: "recent-bells" },
};
