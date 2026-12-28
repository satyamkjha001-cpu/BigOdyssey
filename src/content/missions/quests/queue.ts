// The quests of Queue City.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

export const QUEUE_QUESTS: Mission[] = [
  quest("market-line", "meadow", {
    tale: ["The Market Seal is sold to whoever stands at the front of the line when the bell rings.", "People keep joining at the back while others are served, and the gatekeeper has lost track.", "Work out who is at the front when the bell rings.", "If the wrong person is called, the whole line riots, and the market shuts for a month."],
    idea: ["Queue", "First in, first out. Join at the back, leave from the front.", "Use it when things must be handled in the order they came: print jobs, messages, customers.", "O(1) to join and to leave", "O(n) for those waiting", "A stack serves the newest first, which would be unfair here. Removing from the front of an ordinary array shifts everyone, so use a real queue or a moving front index."],
    example: [
      frame("Ana (3), Ben (8) and Cy (5) join in that order.", [bag("Line, front first", [3, 8, 5], { now: [0], tags: { 0: "front", 2: "back" } })]),
      frame("One person is served.", [bag("Line, front first", [3, 8, 5], { now: [0], tags: { 0: "front" } })], ["Who leaves?", ["3, who came first", "5, who came last"], "First in, first out."]),
      frame("8 is at the front. Now 9 joins, at the back.", [bag("Line, front first", [8, 5, 9], { now: [2], hold: [0], tags: { 0: "front", 2: "back" } })]),
      frame("After two more are served, only 9 is left.", [bag("Line, front first", [9], { good: [0], tags: { 0: "front" } })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["2", "1", "3"], "1 left first, so 2 is now at the front.", "from collections import deque\nq = deque([1, 2])\nq.append(3)\nq.popleft()\nprint(q[0])"),
      pick("world", "Which one should be a queue?", ["Documents waiting for a printer", "Browser pages for the back button", "Plates in a cupboard"], "Whoever printed first expects their pages first. The others take the newest first."),
      pick("faster", "list.pop(0) is slow on a long line in Python. Why, and what helps?", ["It shifts everyone, so use a deque", "It sorts the list, so sort first", "It copies the front, so use a stack"], "Taking the front of a list costs O(n). A deque does it in O(1)."),
    ],
    twist: {
      story: "The market now asks for a ticket. Whoever reaches the front without one has to fetch it, and starts again at the back of the line.",
      why: "Leaving the front no longer means leaving the line. The same person is taken from the front and added at the back, so two ends of the queue change in one step.",
      task: code({
        fn: "frontAfterTickets", params: ["log"], gives: "amount", title: "Send them back for a ticket", brief: "A number above 0 joins the back of the line. 0 means the front person is served and leaves. -1 means the front person has no ticket and goes to the back. 0 and -1 do nothing if nobody waits. Return who is at the front at the end, or -1 if the line is empty.",
        hints: ["There are three kinds of entries now. Which end of the line does each one touch?", "For -1, take the person at the front and add the same person at the back.", "Check that somebody waits before you take anyone."],
        tests: [["The bell", [3, 8, 5, -1, 0], 5], ["Alone in line", [4, -1, -1], 4], ["All served", [4, 7, 0, -1, 0], -1], ["Nobody to send back", [-1, 0, 6], 6], ["Once around", [1, 2, 3, -1, -1, -1], 1], ["Nobody came", [], -1], ["400 without a ticket", Array.from({ length: 800 }, (_, i) => (i < 400 ? i + 1 : i < 799 ? -1 : 0)), 1]],
        js: `function frontAfterTickets(log) {
  const line = [];
  let front = 0;
  for (let i = 0; i < log.length; i++) {
    const entry = log[i];
    if (entry > 0) line.push(entry);
    else if (front < line.length) {
      if (entry === -1) line.push(line[front]);
      front++;
    }
  }
  return front < line.length ? line[front] : -1;
}`,
        py: `from collections import deque

def frontAfterTickets(log):
    line = deque()
    for entry in log:
        if entry > 0:
            line.append(entry)
        elif line:
            person = line.popleft()
            if entry == -1:
                line.append(person)
    return line[0] if line else -1`,
      }),
    },
    task: code({
      fn: "whoIsFirst", params: ["log"], gives: "amount", title: "Ring the bell", brief: "A number above 0 joins the back of the line. 0 means the front person is served, and does nothing if nobody waits. Return who is at the front at the end, or -1 if the line is empty.",
      hints: ["Keep a list and the index of its front. Serving moves the index by one.", "Don't let the front pass the end of the list."],
      tests: [["The bell", [3, 8, 5, 0, 9], 8], ["All served", [4, 0], -1], ["Served too early", [0, 6], 6], ["Nobody came", [], -1], ["Long line", { n: 500, start: 1, step: 1 }, 1]],
      js: `function whoIsFirst(log) {
  const line = [];
  let front = 0;
  for (let i = 0; i < log.length; i++) {
    const person = log[i];
    if (person > 0) line.push(person);
    else if (front < line.length) front++;
  }
  return front < line.length ? line[front] : -1;
}`,
      py: `from collections import deque

def whoIsFirst(log):
    line = deque()
    for person in log:
        if person > 0:
            line.append(person)
        elif line:
            line.popleft()
    return line[0] if line else -1`,
    }),
  }),
  quest("ring-road", "meadow", {
    tale: ["Wagons circle the city on the Ring Road, and each morning the next one in turn passes the gate.", "The gatekeeper counts wagon by wagon to see who will be there on a given day, and festival day is far away.", "Say which wagon is at the gate after any number of turns.", "The gift for the king has to be on the right wagon. By the time anyone finishes counting, it will have left."],
    idea: ["Circular index", "After the last place comes the first again. The remainder does this for you: (start + steps) % size.", "Use it for rotas, buffers of a fixed size, and any queue that reuses its space.", "O(1) for any number of steps", "O(1) for the index, O(k) for a buffer with k places", "Walking step by step is O(steps). Moving everyone forward is O(n) per turn. With the remainder, nothing moves but a number."],
    example: [
      frame("Four wagons. Today wagon 0 is at the gate.", [row("Ring", ["A", "B", "C", "D"], { now: [0], tags: { 0: "gate" } })]),
      frame("After 3 turns it's index 3.", [row("Ring", ["A", "B", "C", "D"], { now: [3], tags: { 3: "gate" } })], ["And after 5 turns?", ["Index 1", "Index 5", "Index 0"], "5 % 4 = 1: one full round, and one more."]),
      frame("5 % 4 = 1, so it's B.", [row("Ring", ["A", "B", "C", "D"], { good: [1], tags: { 1: "gate" } })]),
      frame("A circular queue works the same way: when the back reaches the end, it continues at index 0 if that place is free.", [row("Buffer", ["E", "", "C", "D"], { now: [0], hold: [2], tags: { 0: "back", 2: "front" } })]),
    ],
    asks: [
      pick("choice", "A ring has 7 places and you stand at index 5. Where are you after 4 steps?", ["2", "9", "4"], "(5 + 4) % 7 = 2."),
      pick("fill", "Which line moves the back of a circular queue?", ["back = (back + 1) % size", "back = back + 1", "back = back % size + 1"], "It adds one, then wraps to 0 at the end."),
      pick("world", "Security cameras keep only the last 24 hours. Why does a circular buffer fit?", ["New video replaces the oldest, and nothing moves", "It sorts the video", "It never overwrites anything"], "The space is fixed, and the back simply comes round again."),
    ],
    twist: {
      story: "The road is being repaired, so the wagons roll backwards today. After one turn, the last wagon of the ring stands at the gate.",
      why: "Going back can take you below index 0. Count back from the end of the ring instead, and take the remainder once more, so that a full round lands on 0 and not beyond the ring.",
      task: code({
        fn: "wagonAfterReverse", params: ["ring", "target"], gives: "value", title: "Turn the ring backwards", brief: "Wagon ring[0] is at the gate now. Each turn brings the wagon before it, and before ring[0] comes the last one. Return the wagon at the gate after target turns. You may read only one wagon.", limit: () => 1,
        hints: ["Full rounds change nothing. How many turns are left without them?", "One step back from index 0 is index length - 1.", "What does your formula give after exactly one round? It has to be 0."],
        tests: [["One turn", [7, 4, 9], 9, 1], ["Exactly one round", [7, 4, 9], 7, 3], ["Many rounds", [7, 4, 9], 9, 100], ["No turn at all", [7, 4, 9], 7, 0], ["One wagon", [5], 5, 77], ["1,000 wagons, a million turns", { n: 1000, start: 10, step: 1 }, 1009, 1000001]],
        js: `function wagonAfterReverse(ring, target) {
  const n = ring.length;
  return ring[(n - (target % n)) % n];
}`,
        py: `def wagonAfterReverse(ring, target):
    n = len(ring)
    return ring[(n - target % n) % n]`,
      }),
    },
    task: code({
      fn: "wagonAtGate", params: ["ring", "target"], gives: "value", title: "Predict the wagon", brief: "Wagon ring[0] is at the gate now, and each turn brings the next one. Return the wagon at the gate after target turns. You may read only one wagon.", limit: () => 1,
      hints: ["Which index is it if target is smaller than the size? And if it's exactly the size?", "Use the remainder of target divided by the number of wagons."],
      tests: [["Less than a round", [7, 4, 9], 9, 2], ["Exactly one round", [7, 4, 9], 7, 3], ["Many rounds", [7, 4, 9], 4, 100], ["One wagon", [5], 5, 77], ["1,000 wagons, a million turns", { n: 1000, start: 10, step: 1 }, 11, 1000001]],
      js: `function wagonAtGate(ring, target) {
  return ring[target % ring.length];
}`,
      py: `def wagonAtGate(ring, target):
    return ring[target % len(ring)]`,
    }),
  }),
  quest("urgent-first", "meadow", {
    tale: ["At the Royal Hospital the line has another rule: whoever is in most danger goes first.", "New patients keep arriving, and looking through the whole room before each treatment takes too long.", "Always know who is next, and who will be treated at a given turn.", "Each minute spent searching the room is a minute somebody doesn't have."],
    idea: ["Heap (priority queue)", "A tree in which every parent is at least as urgent as its children. The most urgent is always at the root.", "Use it when you repeatedly need the smallest or largest while items keep arriving.", "O(log n) to add or remove, O(1) to look", "O(n)", "A sorted list finds the next one at once, but adding costs O(n). An unsorted list is the reverse. A heap keeps both cheap."],
    example: [
      frame("1 is the most urgent. Each parent is smaller than its children, but the row isn't fully sorted.", [tree([1, 4, 2, 9, 5]), row("As an array", [1, 4, 2, 9, 5])]),
      frame("The root is treated. The last item, 5, moves to the top.", [tree([5, 4, 2, 9], { now: [0] })], ["5 is bigger than both children. With which one does it swap?", ["2, the smaller child", "4, the left child"], "If 4 went up, it would sit above 2, which is more urgent."]),
      frame("After the swap, 2 is at the root and the rule holds again.", [tree([2, 4, 5, 9], { good: [0] })]),
      frame("A new patient with urgency 1 starts at the bottom and climbs while it beats its parent.", [tree([2, 4, 5, 9, 1], { now: [4] })]),
      frame("1 passes 4, then 2. Two swaps, however many patients share those floors.", [tree([1, 2, 5, 9, 4], { good: [0] })]),
    ],
    asks: [
      pick("choice", "Which array is a heap with the smallest on top?", ["[1, 3, 2, 7]", "[2, 1, 3, 7]", "[1, 7, 2, 3]"], "The children of index i are 2i + 1 and 2i + 2. In the third, 7 sits above 3."),
      pick("predict", "What does this print?", ["1 3", "5 1", "1 5"], "Each pop gives the smallest that is left.", "import heapq\nh = [5, 3, 8, 1]\nheapq.heapify(h)\nprint(heapq.heappop(h), heapq.heappop(h))"),
      pick("faster", "You need the 10 highest scores out of a billion. What uses the least memory?", ["A heap that never holds more than 10", "Sorting all the scores", "A set of all the scores"], "Push each score, and drop the smallest whenever there are 11."),
    ],
    twist: {
      story: "Treated patients now come back for a check. They are less urgent the second time, and even less the third.",
      why: "The small heap from before threw patients away, but now even the calmest may be needed. A treated patient goes back in with a new number, so the heap keeps everybody and changes at every turn.",
      time: "O((n + target) × log n)", space: "O(n): everybody stays in the heap",
      task: code({
        fn: "treatedAgain", params: ["patients", "target"], gives: "amount", title: "They come back for a check", brief: "Each number is a patient's urgency, and 1 is the most urgent. Each turn, the most urgent patient is treated and comes back with twice the number. Return the number of the patient treated at turn target, counting from 1. There is always at least one patient.",
        hints: ["Nobody leaves for good. How many patients are waiting after each turn?", "Take the smallest number, double it and put it back.", "A sorted row is already a heap: every parent is at most as big as its children, 2i + 1 and 2i + 2."],
        tests: [["The waiting room", [4, 1, 9], 2, 2], ["First of all", [6, 3], 3, 1], ["The same patient again", [1, 50], 8, 4], ["Two take turns", [3, 4], 8, 4], ["One patient", [5], 40, 4], ["900 patients", { n: 900, start: 900, step: -1 }, 27, 50]],
        js: `function treatedAgain(patients, target) {
  // A sorted row is a heap already, with the smallest on top.
  const heap = [...patients].sort((a, b) => a - b);
  for (let turn = 1; turn < target; turn++) {
    heap[0] *= 2;
    let i = 0;
    while (true) {
      let small = i;
      for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c] < heap[small]) small = c;
      if (small === i) break;
      [heap[i], heap[small]] = [heap[small], heap[i]];
      i = small;
    }
  }
  return heap[0];
}`,
        py: `import heapq

def treatedAgain(patients, target):
    heap = list(patients)
    heapq.heapify(heap)
    for _ in range(target - 1):
        heapq.heapreplace(heap, heap[0] * 2)
    return heap[0]`,
      }),
    },
    task: code({
      fn: "treatedAt", params: ["patients", "target"], gives: "value", title: "Call the next patient", brief: "Each number is a patient's urgency, and 1 is the most urgent. Return the urgency of the patient treated at turn target, counting from 1.",
      hints: ["Python has heapq, Java has PriorityQueue, and C++ has priority_queue or a set.", "Without a heap, keep the target smallest values seen so far."],
      tests: [["The waiting room", [4, 1, 9, 2, 5], 2, 2], ["First of all", [6, 3], 3, 1], ["Last of all", [6, 3, 8], 8, 3], ["Equal urgency", [2, 2, 1], 2, 3], ["900 patients", { n: 900, start: 900, step: -1 }, 10, 10]],
      js: `function treatedAt(patients, target) {
  // A heap that keeps the target smallest values, with the largest of them on top.
  const heap = [];
  const swap = (a, b) => { [heap[a], heap[b]] = [heap[b], heap[a]]; };
  const push = (v) => {
    let i = heap.push(v) - 1;
    while (i > 0 && heap[(i - 1) >> 1] < heap[i]) {
      swap(i, (i - 1) >> 1);
      i = (i - 1) >> 1;
    }
  };
  const pop = () => {
    swap(0, heap.length - 1);
    heap.pop();
    let i = 0;
    while (true) {
      let big = i;
      for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c] > heap[big]) big = c;
      if (big === i) return;
      swap(i, big);
      i = big;
    }
  };
  for (let i = 0; i < patients.length; i++) {
    push(patients[i]);
    if (heap.length > target) pop();
  }
  return heap[0];
}`,
      py: `import heapq

def treatedAt(patients, target):
    heap = list(patients)
    heapq.heapify(heap)
    for _ in range(target - 1):
        heapq.heappop(heap)
    return heap[0]`,
    }),
  }),
  quest("recent-bells", "meadow", {
    tale: ["The bell tower's log lists the minute of every alarm, in order.", "One alarm means little, but many within a short time mean an attack, and old ones only confuse the watch.", "Find the most alarms that fell within one stretch of time.", "If the watch sleeps through a real attack, the gates fall. If it wakes the city every night, nobody will come."],
    idea: ["Queue as a time window", "Add each new event at the back. Drop events from the front once they're too old. The queue holds what is recent.", "Use it to limit logins, count visits in the last minute, or watch any recent stretch.", "O(n): each event joins and leaves once", "O(k) for the events in the window", "Counting backwards from every event is O(n²) when many are close together."],
    example: [
      frame("Alarms at minutes 1, 3, 4, 9 and 10. How many fall within 5 minutes? A window at minute t holds t - 4 to t.", [bag("Alarms", [1, 3, 4, 9, 10])]),
      frame("Take 1, 3 and 4. All are recent.", [bag("Alarms", [1, 3, 4, 9, 10], { now: [0, 1, 2] }), bag("Window", [1, 3, 4])]),
      frame("Now 9 arrives. The window begins at minute 5.", [bag("Alarms", [1, 3, 4, 9, 10], { now: [3] }), bag("Window", [1, 3, 4, 9], { hold: [0, 1, 2] })], ["Which alarms leave?", ["1, 3 and 4", "Only 1", "None"], "All three are before minute 5, and they leave from the front."]),
      frame("Only 9 is left, then 10 joins. The most at once was 3.", [bag("Window", [9, 10]), bag("Most", [3], { good: [0] })]),
    ],
    asks: [
      pick("choice", "Why can you drop from the front without looking further?", ["The events are in time order, so the front is the oldest", "The front is the most important", "The window has a fixed number of events"], "If the front is recent enough, so is everything behind it."),
      bug("This should keep the last 60 seconds. Which line is wrong?", "q = deque()\nfor t in times:\n    q.append(t)\n    if q[0] <= t - 60: q.popleft()\n    best = max(best, len(q))", 4, "Several events can become too old at once, so it has to be while, not if."),
      pick("world", "A site allows 5 login attempts per minute. What does it store for each user?", ["The times of recent attempts, oldest first", "Only the last attempt", "Every attempt ever made"], "Old times leave the queue, and its length is the count."),
    ],
    twist: {
      story: "The captain doesn't want a report in the morning. He wants to be woken at the very moment when three alarms have come close together.",
      why: "You no longer need the largest number, only the first moment with three. So the queue never has to hold more than three alarms, and you can stop at once.",
      space: "O(1): never more than three alarms",
      task: code({
        fn: "wakeCaptain", params: ["alarms", "target"], gives: "amount", title: "Wake the captain", brief: "alarms lists minutes in rising order. Return the minute of the first alarm that is the third within target minutes, or -1 if that never happens. With target 5, minutes 3 to 7 belong together, but 3 and 8 don't. The last test allows few steps, so stop as soon as you know.", limit: (size) => (size > 100 ? 100 : 30),
        hints: ["Which earlier alarm decides whether this one is the third?", "Drop alarms from the front of the queue when they are too old.", "Return at once when three are left in the queue."],
        tests: [["Last night", [1, 3, 4, 9, 10], 4, 5], ["Just too late", [3, 5, 8], -1, 5], ["The second group", [1, 6, 11, 12, 13], 13, 5], ["All at once", [7, 7, 7], 7, 1], ["Two alarms", [1, 2], -1, 10], ["Quiet night", [], -1, 10], ["1,000 alarms", Array.from({ length: 1000 }, (_, i) => (i < 20 ? i * 10 : 200 + i)), 222, 5]],
        js: `function wakeCaptain(alarms, target) {
  const recent = [];
  let front = 0;
  for (let i = 0; i < alarms.length; i++) {
    const t = alarms[i];
    recent.push(t);
    while (recent[front] <= t - target) front++;
    if (recent.length - front === 3) return t;
  }
  return -1;
}`,
        py: `from collections import deque

def wakeCaptain(alarms, target):
    recent = deque()
    for t in alarms:
        recent.append(t)
        while recent[0] <= t - target:
            recent.popleft()
        if len(recent) == 3:
            return t
    return -1`,
      }),
    },
    task: code({
      fn: "mostAlarms", params: ["alarms", "target"], gives: "count", title: "Spot the attack", brief: "alarms lists minutes in rising order. Return the most alarms within any target minutes. With target 5, minutes 3 to 7 belong together, but 3 and 8 don't.",
      hints: ["Keep a queue, or just the index of the oldest alarm in the window.", "At time t, drop alarms at or before t - target."],
      tests: [["Last night", [1, 3, 4, 9, 10], 3, 5], ["On the edge", [3, 8], 1, 5], ["All at once", [7, 7, 7], 3, 1], ["Quiet night", [], 0, 10], ["600 alarms", { n: 600, start: 0, step: 2 }, 50, 100]],
      js: `function mostAlarms(alarms, target) {
  const recent = [];
  let front = 0, most = 0;
  for (let i = 0; i < alarms.length; i++) {
    const t = alarms[i];
    recent.push(t);
    while (recent[front] <= t - target) front++;
    most = Math.max(most, recent.length - front);
  }
  return most;
}`,
      py: `from collections import deque

def mostAlarms(alarms, target):
    recent = deque()
    most = 0
    for t in alarms:
        recent.append(t)
        while recent[0] <= t - target:
            recent.popleft()
        most = max(most, len(recent))
    return most`,
    }),
  }),
  quest("window-watch", "meadow", {
    tale: ["Guards on the wall see a few neighbouring towers at a time, and report the tallest flame in view.", "The view moves one tower at a time along a wall of thousands. Checking every tower in view takes all night.", "Report the tallest flame for every position of the view.", "The flames spell the last clue to the seal. Miss one report and the message can't be read."],
    idea: ["Monotonic queue", "Keep only flames that could still be the tallest, from tallest to shortest. The front is always the answer.", "Use it for the largest or smallest of every window as it slides.", "O(n)", "O(k) for a window of k", "Checking every window is O(n × k). A heap does O(n log n), but keeps old values that have to be cleaned out."],
    example: (() => {
      const a = [4, 2, 5, 1, 3], out: Frame[] = [], q: number[] = [];
      a.forEach((v, i) => {
        while (q.length && a[q[q.length - 1]] <= v) q.pop();
        q.push(i);
        if (q[0] <= i - 3) q.shift();
        out.push(frame(i < 2 ? `Flame ${v} joins.` : `The view is indexes ${i - 2} to ${i}. The tallest is ${a[q[0]]}, at the front.`, [row("Flames", a, { now: [i], hold: [i - 2, i - 1] }), bag("Queue", q.map((k) => a[k]), { good: i < 2 ? [] : [0] })],
          i === 2 ? ["5 has arrived. Why were 4 and 2 thrown out?", ["5 is taller and stays in view longer", "They were too old", "The queue was full"], "As long as they'd be in view, 5 would be too. They can never win again."] : undefined));
      });
      return out;
    })(),
    asks: [
      pick("choice", "The queue holds 9, 6, 4 and a 7 arrives. What does it hold now?", ["9, 7", "9, 6, 4, 7", "7"], "6 and 4 are shorter and older than 7. 9 is still taller, so it stays."),
      order("Put the work for one new flame in order.", ["Drop shorter flames from the back", "Add the new flame at the back", "Drop the front if it left the view", "Report the front"], "Clean up the back, join, clean up the front, and only then report."),
      pick("cost", "Each flame joins once and leaves once. What is the total time for n flames?", ["O(n)", "O(n × k)", "O(n log k)"], "Even if one flame pushes out many, there are at most 2n moves in all."),
    ],
    twist: {
      story: "Tall flames are normal on a windy night. What worries the watch is a view in which the flames differ a lot.",
      why: "One queue only knows the tallest. The smallest needs a second queue that works the other way round, and both have to let go of flames that have left the view.",
      task: code({
        fn: "widestFlicker", params: ["flames", "target"], gives: "amount", title: "Find the wildest view", brief: "A view covers target neighbouring flames and slides along one at a time. For each view, take the tallest flame minus the smallest. Return the largest of these differences. There are always at least target flames, and target is at least 1.",
        hints: ["You already know how to keep the tallest flame of a view at the front of a queue.", "Which comparison has to turn round to keep the smallest instead?", "Both queues hold indexes, so both can tell when their front has left the view."],
        tests: [["The night watch", [4, 2, 5, 1, 3], 4, 3], ["A view of one", [2, 9, 4], 0, 1], ["Everything in view", [2, 9, 4], 7, 3], ["Never in the same view", [1, 5, 5, 9], 4, 2], ["Equal flames", [6, 6, 6], 0, 2], ["500 falling flames", { n: 500, start: 500, step: -1 }, 9, 10]],
        js: `function widestFlicker(flames, target) {
  const a = [...flames], tall = [], small = [];
  let t = 0, s = 0, widest = 0;
  for (let i = 0; i < a.length; i++) {
    while (tall.length > t && a[tall[tall.length - 1]] <= a[i]) tall.pop();
    while (small.length > s && a[small[small.length - 1]] >= a[i]) small.pop();
    tall.push(i);
    small.push(i);
    if (tall[t] <= i - target) t++;
    if (small[s] <= i - target) s++;
    if (i >= target - 1) widest = Math.max(widest, a[tall[t]] - a[small[s]]);
  }
  return widest;
}`,
        py: `from collections import deque

def widestFlicker(flames, target):
    a = list(flames)
    tall, small, widest = deque(), deque(), 0
    for i, flame in enumerate(a):
        while tall and a[tall[-1]] <= flame:
            tall.pop()
        while small and a[small[-1]] >= flame:
            small.pop()
        tall.append(i)
        small.append(i)
        if tall[0] <= i - target:
            tall.popleft()
        if small[0] <= i - target:
            small.popleft()
        if i >= target - 1:
            widest = max(widest, a[tall[0]] - a[small[0]])
    return widest`,
      }),
    },
    task: code({
      fn: "sumOfTallest", params: ["flames", "target"], gives: "amount", title: "Read the message", brief: "A view covers target neighbouring flames and slides along one at a time. Return the sum of the tallest flame in every view. There are always at least target flames.",
      hints: ["Keep a queue of indexes with falling heights.", "Pop from the back while the new flame is at least as tall. Drop the front when its index is i - target or less."],
      tests: [["The night watch", [4, 2, 5, 1, 3], 15, 3], ["A view of one", [2, 9, 4], 15, 1], ["Everything in view", [2, 9, 4], 9, 3], ["Always falling", [5, 4, 3, 2], 12, 2], ["500 falling flames", { n: 500, start: 500, step: -1 }, 125205, 10]],
      js: `function sumOfTallest(flames, target) {
  const a = [...flames], queue = [];
  let front = 0, sum = 0;
  for (let i = 0; i < a.length; i++) {
    while (queue.length > front && a[queue[queue.length - 1]] <= a[i]) queue.pop();
    queue.push(i);
    if (queue[front] <= i - target) front++;
    if (i >= target - 1) sum += a[queue[front]];
  }
  return sum;
}`,
      py: `from collections import deque

def sumOfTallest(flames, target):
    a = list(flames)
    queue = deque()
    total = 0
    for i in range(len(a)):
        while queue and a[queue[-1]] <= a[i]:
            queue.pop()
        queue.append(i)
        if queue[0] <= i - target:
            queue.popleft()
        if i >= target - 1:
            total += a[queue[0]]
    return total`,
    }),
  }),
];
