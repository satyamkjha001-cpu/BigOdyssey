// The quests of Linked List Riverlands. The code gets the first node of a real linked list. Tests write it as next[i]: the stone after stone i, or -1 at the end.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

const NODES = "You get head, the first stone of the path. Each stone is a node with a value, the number painted on it, and next, the stone after it.";

export const LIST_QUESTS: Mission[] = [
  quest("stepping-stones", "meadow", {
    tale: ["The only way over the river is a path of stones. Each stone has an arrow to the next one and nothing else.", "The stones aren't in a row, and from the bank you can't tell how long the path is.", "Follow the arrows from the first stone and count the stones on the path.", "The ferryman must pack enough rope for the whole crossing. If it runs out midstream, the river takes him."],
    idea: ["Walking a linked list", "Start at the head and follow each link until there is none.", "Use a list when you often add or remove at places you already hold, and rarely jump to a position.", "O(n) to reach or count, O(1) to follow one link", "O(1) to walk", "An array jumps to any index in O(1), but inserting in its middle moves everything after it. A list is the other way round."],
    example: [
      frame("Each node knows only its value and the next node. Start at the head.", [chain("Path", ["A", "B", "C", "D"], { now: [0], tags: { 0: "here" } })]),
      frame("Follow the arrow from A. Count 2.", [chain("Path", ["A", "B", "C", "D"], { now: [1], good: [0], tags: { 1: "here" } })], ["Can you jump straight to D?", ["No, only C knows where D is", "Yes, D has index 3"], "A list has no index. You reach a node only through the one before it."]),
      frame("Follow it again. Count 3.", [chain("Path", ["A", "B", "C", "D"], { now: [2], good: [0, 1], tags: { 2: "here" } })]),
      frame("D has no next, so the walk ends with 4.", [chain("Path", ["A", "B", "C", "D"], { good: [0, 1, 2, 3], tags: { 3: "here" } })]),
    ],
    asks: [
      pick("choice", "What do you need in order to reach every node of a list?", ["The head", "The tail", "The length"], "From the head, the links lead to all the others. A tail has no way back."),
      bug("This should count the nodes. Which line is wrong?", "count = 0\nnode = head\nwhile node.next is not None:\n    count += 1\n    node = node.next\nreturn count", 3, "It stops on the last node without counting it, and crashes on an empty list. Loop while node is not None."),
      pick("cost", "How long does it take to read the 500th node?", ["O(n): follow 499 links", "O(1): jump there", "O(log n): halve the list"], "There are no shortcuts, which is also why binary search doesn't suit lists."),
    ],
    twist: {
      story: "Some steps lead down to a stone with a smaller number, and there the river runs wild. The guide wants to know how often that happens on the way.",
      why: "One stone alone can't tell you if the path falls. So you look at two stones at once, this one and the next, and the walk has to end one link earlier.",
      task: code({
        fn: "countFalls", chain: true, params: ["head"], gives: "count", title: "Count the falls", brief: `${NODES} Return how often the next stone has a smaller value than the stone before it. If there is no path, head is empty and the answer is 0.`,
        hints: ["Which two values do you compare at each stone?", "The last stone has no next one, so stop there.", "An empty path has no stone at all. Check that before you ask for head.next."],
        tests: [["Four stones", [2, 3, 1, -1], 1], ["Never down", [1, 2, 3, -1], 0], ["Up and down", [4, 3, 1, 2, -1], 0], ["Two falls", [3, -1, 1, 2], 2], ["One stone", [-1], 0], ["No stones", [], 0], ["300 stones", Array.from({ length: 300 }, (_, i) => (i === 0 ? 299 : i === 1 ? -1 : i - 1)), 298]],
        js: `function countFalls(head) {
  let falls = 0;
  if (head === null) return falls;
  for (let stone = head; stone.next !== null; stone = stone.next) {
    if (stone.next.value < stone.value) falls++;
  }
  return falls;
}`,
        py: `def countFalls(head):
    falls = 0
    stone = head
    while stone and stone.next:
        if stone.next.value < stone.value:
            falls += 1
        stone = stone.next
    return falls`,
      }),
    },
    task: code({
      fn: "countStones", chain: true, params: ["head"], gives: "count", title: "Measure the crossing", brief: `${NODES} Return how many stones are on the path. If there is no path, head is empty and the answer is 0.`,
      hints: ["Start with stone = head and count = 0.", "While there is a stone, add 1 and move to stone.next."],
      tests: [["Four stones", [2, 3, 1, -1], 4], ["Two stones", [3, -1, 1, -1], 2], ["One stone", [-1], 1], ["No stones", [], 0], ["In order", [1, 2, 3, 4, 5, -1], 6]],
      js: `function countStones(head) {
  let stone = head, count = 0;
  while (stone !== null) {
    count++;
    stone = stone.next;
  }
  return count;
}`,
      py: `def countStones(head):
    stone, count = head, 0
    while stone is not None:
        count += 1
        stone = stone.next
    return count`,
    }),
  }),
  quest("new-bridge", "meadow", {
    tale: ["Spring floods have opened a gap in the path, and the villagers have carved a new stone for it.", "Turn the wrong arrow first and everything beyond the gap drifts away, because nobody else knows where it is.", "Add and remove stones without ever losing the rest of the path.", "Last year the ferryman made this mistake, and three villages were cut off until autumn."],
    idea: ["Inserting and deleting by links", "To insert, point the new node at what follows, then point the previous node at the new one. To delete, point past it.", "Use it when you already hold the node before the place you want to change.", "O(1) for the change, O(n) to find the place", "O(1)", "An array has to shift every later element, which is O(n). But it finds the place at once by index."],
    example: [
      frame("Put X between B and C.", [chain("Path", ["A", "B", "C", "D"], { now: [1] }), bag("New", ["X"], { hold: [0] })]),
      frame("Two arrows have to be set.", [chain("Path", ["A", "B", "C", "D"], { now: [1, 2] }), bag("New", ["X"], { hold: [0] })], ["Which one goes first?", ["X points to C", "B points to X"], "B holds the only arrow to C. If B lets go first, C and D are lost."]),
      frame("X now points to C. Nothing is lost, and B still points to C too.", [chain("From X", ["X", "C", "D"], { hold: [0] }), chain("From A", ["A", "B", "C", "D"])]),
      frame("Then B points to X.", [chain("Path", ["A", "B", "X", "C", "D"], { good: [2] })]),
      frame("To delete X, B simply points to C again.", [chain("Path", ["A", "B", "C", "D"], { good: [1, 2] })]),
    ],
    asks: [
      order("Insert a node after prev, in the right order.", ["Create the new node", "Set new.next to prev.next", "Set prev.next to new"], "Save the way forward before you let go of it."),
      pick("fill", "Which line deletes the node right after prev?", ["prev.next = prev.next.next", "prev = prev.next", "prev.next = None"], "It points past the deleted node. The other two move the pointer, or cut off the rest."),
      pick("predict", "What does this print?", ["A C", "A B C", "A B"], "a's link now skips b.", "class Node:\n    def __init__(self, v, next=None):\n        self.v, self.next = v, next\nc = Node('C')\nb = Node('B', c)\na = Node('A', b)\na.next = a.next.next\nprint(a.v, a.next.v)"),
      pick("world", "Which job suits a linked list?", ["A playlist where songs are often dropped in after the current one", "A table that you read by row number", "A sorted list for binary search"], "You already hold the current song, so adding after it is O(1). The other two need to jump by index."),
    ],
    twist: {
      story: "A flood is coming, and it isn't one stone that has to go. Every stone with a high number will be washed away, so take them all out first.",
      why: "You can't stop after one stone, and several at the start may go. The most important change: after taking a stone out, the one before it stays where it is, because the next stone may have to go as well.",
      task: code({
        fn: "beforeTheFlood", chain: true, params: ["head", "target"], gives: "list", title: "Clear the path before the flood", brief: `${NODES} Take out every stone whose value is target or more by turning links, and return the head of the path that is left. If no stone is left, return nothing (the empty node of your language).`, limit: (size) => Math.max(20, size * 6),
        hints: ["The head itself may have to go. A helper stone in front of it makes that an ordinary case.", "Look at the stone after the one you stand on. If it goes, link past it and look again from the same place.", "Move on only when the next stone may stay."],
        tests: [["The practice path", [2, 3, 1, -1], "0 -> 1", 2], ["Nothing to do", [1, 2, -1], "0 -> 1 -> 2", 9], ["Everything goes", [1, 2, -1], "", 0], ["Two in a row", [3, -1, 1, 4, 2], "0 -> 1", 2], ["The path ends early", [1, 3, -1, 2], "0 -> 1 -> 2", 3], ["No stones", [], "", 1], ["300 stones", Array.from({ length: 300 }, (_, i) => (i < 299 ? i + 1 : -1)), "0 -> 1 -> 2 -> 3", 4]],
        js: `function beforeTheFlood(head, target) {
  const front = new ListNode(-1, head);
  let stone = front;
  while (stone.next !== null) {
    if (stone.next.value >= target) stone.next = stone.next.next;
    else stone = stone.next;
  }
  return front.next;
}`,
        py: `def beforeTheFlood(head, target):
    front = ListNode(-1, head)
    stone = front
    while stone.next:
        if stone.next.value >= target:
            stone.next = stone.next.next
        else:
            stone = stone.next
    return front.next`,
      }),
    },
    task: code({
      fn: "takeOut", chain: true, params: ["head", "target"], gives: "list", title: "Take out a stone", brief: `${NODES} Take out the stone whose value is target by turning one link, and return the head of the path. If target is the first stone, the path starts at the next one. If it isn't on the path, change nothing.`,
      hints: ["Walk along the path, and always remember the stone you came from.", "When you stand on target, point the stone before it at target's next.", "Is there no stone before it? Then the new head is target's next."],
      tests: [["The practice path", [2, 3, 1, -1], "0 -> 1 -> 3", 2], ["The last stone", [2, 3, 1, -1], "0 -> 2 -> 1", 3], ["The first stone", [2, 3, 1, -1], "2 -> 1 -> 3", 0], ["Not on the path", [3, -1, 1, -1], "0 -> 3", 2], ["The only stone", [-1], "", 0], ["No stones", [], "", 0], ["600 stones in a row", [...Array.from({ length: 599 }, (_, i) => i + 1), -1], Array.from({ length: 599 }, (_, i) => i).join(" -> "), 599]],
      js: `function takeOut(head, target) {
  let before = null, stone = head;
  while (stone !== null) {
    if (stone.value === target) {
      if (before === null) return stone.next;
      before.next = stone.next;
      return head;
    }
    before = stone;
    stone = stone.next;
  }
  return head;
}`,
      py: `def takeOut(head, target):
    before, stone = None, head
    while stone is not None:
        if stone.value == target:
            if before is None:
                return stone.next
            before.next = stone.next
            return head
        before = stone
        stone = stone.next
    return head`,
    }),
  }),
  quest("river-reversed", "meadow", {
    tale: ["A dam has burst upstream and the river now flows the other way. Every arrow points against the current.", "Stones can't be moved, and once you turn an arrow you can't see the old way any more.", "Turn every arrow of the path, and name the stone where it begins now.", "Boats follow the arrows blindly. Until all of them are turned, each boat drifts towards the falls."],
    idea: ["Reversing with three pointers", "Walk along the list. For each node, save its next, turn its link backwards, and step forward.", "Use it to read a list backwards without extra memory, or as part of bigger list problems.", "O(n): one pass", "O(1): three pointers", "Copying the values to an array and back is easier, but takes O(n) memory. Recursion is short, but also uses O(n) on the call stack."],
    example: [
      frame("prev starts at nothing, and node at the head.", [chain("Still to turn", ["A", "B", "C"], { now: [0], tags: { 0: "node" } }), chain("Turned", [])]),
      frame("Save A's next, which is B, and point A at prev.", [chain("Still to turn", ["B", "C"], { hold: [0], tags: { 0: "saved" } }), chain("Turned", ["A"], { good: [0], tags: { 0: "prev" } })], ["Why was B saved first?", ["A's arrow was the only way to B", "B is the new head"], "Once A points backwards, nothing else leads to B."]),
      frame("Do the same with B. It points to A.", [chain("Still to turn", ["C"], { now: [0], tags: { 0: "node" } }), chain("Turned", ["B", "A"], { good: [0, 1], tags: { 0: "prev" } })]),
      frame("And with C. Nothing is left, so prev is the new head.", [chain("Still to turn", []), chain("Turned", ["C", "B", "A"], { good: [0, 1, 2], tags: { 0: "head" } })]),
    ],
    asks: [
      order("Put one round of the reversal in order.", ["Save node.next", "Point node.next at prev", "Move prev to node", "Move node to the saved one"], "Save, turn, then move both pointers along."),
      pick("choice", "The loop has ended. What do you return as the new head?", ["prev", "node", "The old head"], "node has run off the end. prev is the last node that was turned."),
      bug("After this, the list has a single node. Which line is wrong?", "prev, node = None, head\nwhile node:\n    node.next = prev\n    after = node.next\n    prev = node\n    node = after\nreturn prev", 3, "The link is turned before the old one is saved, so after becomes prev. Lines 3 and 4 have to change places."),
    ],
    twist: {
      story: "Only the first part of the river has changed its direction. Turn the arrows up to there, and tie the rest to the end, or it will drift away.",
      why: "The turning is the same, but it stops halfway, and then two loose ends are left. The old head is now the end of the turned part, and it has to be linked to the first stone that wasn't turned.",
      task: code({
        fn: "turnTheFirst", chain: true, params: ["head", "target"], gives: "list", title: "Turn only the first part", brief: `${NODES} Reverse the first target stones, leave the rest in its order behind them, and return the new head. If the path has fewer stones than target, reverse all of it. target is at least 1.`,
        hints: ["Stop turning after target stones. What do your three pointers hold at that moment?", "Which stone is the last of the turned part? You knew it before you began.", "Link that stone to the first one that wasn't turned."],
        tests: [["Two of four", [2, 3, 1, -1], "2 -> 0 -> 1 -> 3", 2], ["Only the first", [1, 2, -1], "0 -> 1 -> 2", 1], ["All of them", [1, 2, -1], "2 -> 1 -> 0", 3], ["More than there are", [1, -1], "1 -> 0", 5], ["One stone", [-1], "0", 1], ["No stones", [], "", 2], ["In order", [1, 2, 3, 4, 5, -1], "3 -> 2 -> 1 -> 0 -> 4 -> 5", 4]],
        js: `function turnTheFirst(head, target) {
  let prev = null, node = head;
  for (let i = 0; i < target && node !== null; i++) {
    const after = node.next;
    node.next = prev;
    prev = node;
    node = after;
  }
  if (head !== null) head.next = node;
  return prev;
}`,
        py: `def turnTheFirst(head, target):
    prev, node = None, head
    for _ in range(target):
        if node is None:
            break
        after = node.next
        node.next = prev
        prev = node
        node = after
    if head:
        head.next = node
    return prev`,
      }),
    },
    task: code({
      fn: "reverseRiver", chain: true, params: ["head"], gives: "list", title: "Turn the arrows", brief: `${NODES} Turn every link round, so that the path runs the other way, and return its new head.`,
      hints: ["Keep three things: prev, node and after. Start with prev empty and node = head.", "In each round: save node.next in after, point node.next at prev, then move prev and node on.", "At the end node is empty, and prev is the new head."],
      tests: [["Four stones", [2, 3, 1, -1], "3 -> 1 -> 2 -> 0"], ["Two stones", [1, -1], "1 -> 0"], ["One stone", [-1], "0"], ["No stones", [], ""], ["In order", [1, 2, 3, 4, 5, -1], "5 -> 4 -> 3 -> 2 -> 1 -> 0"]],
      js: `function reverseRiver(head) {
  let prev = null, node = head;
  while (node !== null) {
    const after = node.next;
    node.next = prev;
    prev = node;
    node = after;
  }
  return prev;
}`,
      py: `def reverseRiver(head):
    prev, node = None, head
    while node is not None:
        after = node.next
        node.next = prev
        prev, node = node, after
    return prev`,
    }),
  }),
  quest("whirlpool", "meadow", {
    tale: ["Travellers set out over the stones last week and were seen passing the same rock again and again.", "Somewhere an arrow points back to an earlier stone. Walking on would never end.", "Find out whether a path contains a loop, without marking any stones.", "Nobody leaves the whirlpool alone. A warning sign has to go up before the pilgrims arrive tomorrow."],
    idea: ["Slow and fast pointers", "Send two walkers: one takes one step at a time, the other two. If there is a loop, the fast one catches the slow one.", "Use it to detect a loop, or to find the middle of a list in one pass.", "O(n)", "O(1)", "Remembering every visited node in a set is O(n) time too and easier to see, but needs O(n) memory."],
    example: (() => {
      const next = [1, 2, 3, 4, 2], places: Record<string, [number, number]> = { "0": [8, 28], "1": [30, 28], "2": [52, 28], "3": [80, 10], "4": [80, 46] };
      const roads = next.map((b, a): [string, string] => [String(a), String(b)]);
      const draw = (s: number, f: number, met = false) => net(places, roads, { way: true, [met ? "good" : "now"]: [String(f)], hold: [String(s)], tags: s === f ? { [s]: "both" } : { [s]: "slow", [f]: "fast" } });
      return [
        frame("Stone 4 points back to 2. Both walkers start at 0.", [draw(0, 0)]),
        frame("Slow takes one step, fast takes two.", [draw(1, 2)]),
        frame("Again: slow is at 2, fast at 4.", [draw(2, 4)], ["What happens if there is a loop?", ["Fast must catch slow", "Fast falls off the end"], "Inside a loop, fast gets one stone closer with every round, so it can't jump past forever."]),
        frame("Slow moves to 3. Fast goes 4, 2, 3. They meet, so there is a loop.", [draw(3, 3, true)]),
      ];
    })(),
    asks: [
      pick("choice", "The path has no loop. How does the search end?", ["Fast reaches the end", "Slow meets fast", "Slow returns to the head"], "The fast walker runs out of stones first."),
      pick("fill", "Which condition keeps fast from stepping off the path?", ["while fast and fast.next:", "while slow:", "while fast:"], "Fast takes two steps, so both the node and its next must exist.", "slow = fast = head\n________\n    slow = slow.next\n    fast = fast.next.next\n    if slow is fast:\n        return True\nreturn False"),
      pick("world", "How do you find the middle of a list in one pass?", ["When fast reaches the end, slow is in the middle", "Count the nodes twice", "Follow fast only"], "Slow has gone half as far."),
    ],
    twist: {
      story: "The ferrymen want to put a rope around the whirlpool. For that they need to know how many stones it has.",
      why: "The meeting of the two walkers used to be the answer. Now it is only the start: they always meet inside the loop, so one more lap from there counts its stones.",
      task: code({
        fn: "loopLength", chain: true, params: ["head"], gives: "count", title: "Measure the whirlpool", brief: `${NODES} Return how many stones are in the loop, or 0 if the path ends. Stones on the way into the loop don't count.`, limit: (size) => Math.max(30, size * 9),
        hints: ["Where are slow and fast when they meet: before the loop or inside it?", "From the meeting point, walk on until you are back.", "A stone that points at itself is a loop with 1 stone."],
        tests: [["Back to stone 2", [1, 2, 3, 4, 2], 3], ["The whole path is a loop", [1, 2, 0], 3], ["It ends", [1, 2, 3, -1], 0], ["One stone, pointing at itself", [0], 1], ["A long way in", [1, 2, 3, 4, 5, 4], 2], ["No stones", [], 0], ["200 stones", Array.from({ length: 200 }, (_, i) => (i < 199 ? i + 1 : 50)), 150]],
        js: `function loopLength(head) {
  let slow = head, fast = head;
  while (fast !== null && fast.next !== null) {
    fast = fast.next.next;
    slow = slow.next;
    if (slow !== fast) continue;
    let length = 1;
    for (let stone = slow.next; stone !== slow; stone = stone.next) length++;
    return length;
  }
  return 0;
}`,
        py: `def loopLength(head):
    slow = fast = head
    while fast and fast.next:
        fast = fast.next.next
        slow = slow.next
        if slow is fast:
            length = 1
            stone = slow.next
            while stone is not slow:
                stone = stone.next
                length += 1
            return length
    return 0`,
      }),
    },
    task: code({
      fn: "hasLoop", chain: true, params: ["head"], gives: "count", title: "Warn the pilgrims", brief: `${NODES} Return 1 if the path runs into a loop, or 0 if it ends.`,
      hints: ["Move slow by one link and fast by two.", "Before the two steps, check that fast and fast.next are both there.", "Compare the nodes themselves, not their values."], limit: (size) => Math.max(20, size * 6),
      tests: [["Back to stone 2", [1, 2, 3, 4, 2], 1], ["It ends", [1, 2, 3, -1], 0], ["One stone, pointing at itself", [0], 1], ["One stone", [-1], 0], ["No stones", [], 0], ["300 stones and a loop", Array.from({ length: 300 }, (_, i) => (i === 299 ? 120 : i + 1)), 1]],
      js: `function hasLoop(head) {
  let slow = head, fast = head;
  while (fast !== null && fast.next !== null) {
    fast = fast.next.next;
    slow = slow.next;
    if (slow === fast) return 1;
  }
  return 0;
}`,
      py: `def hasLoop(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        fast = fast.next.next
        slow = slow.next
        if slow is fast:
            return 1
    return 0`,
    }),
  }),
  quest("loop-mouth", "meadow", {
    tale: ["The whirlpool is real. Now the villagers want to close it by turning a single arrow.", "They need the exact stone where the loop begins, and your two walkers may meet anywhere inside it.", "Find the first stone of the loop.", "Cut the wrong arrow and the river breaks in two, with half the villages on the far side."],
    idea: ["Floyd's second walk", "After the walkers meet, start a new one at the head. Move both one step at a time: they meet at the mouth of the loop.", "Use it when you need the entrance to a loop, or a repeated value in a chain of jumps.", "O(n)", "O(1)", "A set of visited nodes finds the mouth directly: it's the first node seen twice. That is simpler, but costs O(n) memory."],
    example: (() => {
      const next = [1, 2, 3, 4, 2], places: Record<string, [number, number]> = { "0": [8, 28], "1": [30, 28], "2": [52, 28], "3": [80, 10], "4": [80, 46] };
      const roads = next.map((b, a): [string, string] => [String(a), String(b)]);
      return [
        frame("Slow and fast have met at stone 3, inside the loop.", [net(places, roads, { way: true, now: ["3"], tags: { "3": "met" } })]),
        frame("Put one walker back at the head. Leave the other where they met.", [net(places, roads, { way: true, now: ["3"], hold: ["0"], tags: { "3": "one", "0": "two" } })]),
        frame("Both take one step at a time.", [net(places, roads, { way: true, now: ["4"], hold: ["1"], tags: { "4": "one", "1": "two" } })], ["Where will they meet?", ["At stone 2, the mouth", "At stone 3 again", "Never"], "The way from the head to the mouth is as long as from the meeting point to the mouth, going round the loop."]),
        frame("They meet at 2. That's where the loop begins.", [net(places, roads, { way: true, good: ["2"] })]),
      ];
    })(),
    asks: [
      order("Put the whole search in order.", ["Move slow by one and fast by two until they meet", "Send one walker back to the head", "Move both by one step at a time", "Return the stone where they meet again"], "First prove there's a loop, then use the meeting point to find its mouth."),
      pick("choice", "Slow has taken 6 steps when they first meet. How many has fast taken?", ["12", "6", "18"], "Fast always takes twice as many. The extra 6 are full rounds of the loop, which is why the second walk works."),
      pick("faster", "A version with a set runs out of memory on a billion nodes. What do you change?", ["Use the two walkers, which need O(1) memory", "Use a bigger set", "Sort the nodes"], "Both take O(n) time, but the walkers remember only two positions."),
    ],
    twist: {
      story: "You have found the mouth of the whirlpool. Now close it: one arrow leads back, and it has to be cut so that the path comes to an end again.",
      why: "The first stone of the loop isn't the one to change. The wrong arrow belongs to the last stone of the loop, so you walk on once around until the next stone is the mouth.",
      task: code({
        fn: "closeTheMouth", chain: true, params: ["head"], gives: "list", title: "Cut the arrow that leads back", brief: `${NODES} If the path runs into a loop, cut the link that leads back to the first stone of the loop, so that the path ends there. Return the head. If there is no loop, change nothing.`, limit: (size) => Math.max(30, size * 11),
        hints: ["Find the first stone of the loop, as you did before.", "Which stone inside the loop points at it?", "Walk from the mouth until stone.next is the mouth again. That link becomes empty."],
        tests: [["Back to stone 2", [1, 2, 3, 4, 2], "0 -> 1 -> 2 -> 3 -> 4"], ["The whole path is a loop", [1, 2, 0], "0 -> 1 -> 2"], ["It ends", [1, 2, -1], "0 -> 1 -> 2"], ["The last stone points at itself", [1, 2, 2], "0 -> 1 -> 2"], ["Mixed order", [3, 4, 1, 2, 2], "0 -> 3 -> 2 -> 1 -> 4"], ["No stones", [], ""]],
        js: `function closeTheMouth(head) {
  let slow = head, fast = head;
  do {
    if (fast === null || fast.next === null) return head;
    fast = fast.next.next;
    slow = slow.next;
  } while (slow !== fast);
  slow = head;
  while (slow !== fast) {
    slow = slow.next;
    fast = fast.next;
  }
  let last = slow;
  while (last.next !== slow) last = last.next;
  last.next = null;
  return head;
}`,
        py: `def closeTheMouth(head):
    slow = fast = head
    while True:
        if not fast or not fast.next:
            return head
        fast = fast.next.next
        slow = slow.next
        if slow is fast:
            break
    slow = head
    while slow is not fast:
        slow = slow.next
        fast = fast.next
    last = slow
    while last.next is not slow:
        last = last.next
    last.next = None
    return head`,
      }),
    },
    task: code({
      fn: "loopStart", chain: true, params: ["head"], gives: "node", title: "Find the mouth", brief: `${NODES} Return the first stone of the loop: the node itself, not its value. If the path ends, return nothing (the empty node of your language).`,
      hints: ["First let slow and fast meet, as in the last level. If fast reaches the end, there is no loop.", "Then set slow to head and move both by one link until they are the same node."], limit: (size) => Math.max(30, size * 8),
      tests: [["Back to stone 2", [1, 2, 3, 4, 2], 2], ["The whole path is a loop", [1, 2, 0], 0], ["It ends", [1, 2, -1], -1], ["The last stone points at itself", [1, 2, 2], 2], ["Mixed order", [3, 4, 1, 2, 2], 2], ["No stones", [], -1]],
      js: `function loopStart(head) {
  let slow = head, fast = head;
  do {
    if (fast === null || fast.next === null) return null;
    fast = fast.next.next;
    slow = slow.next;
  } while (slow !== fast);
  slow = head;
  while (slow !== fast) {
    slow = slow.next;
    fast = fast.next;
  }
  return slow;
}`,
      py: `def loopStart(head):
    slow = fast = head
    while True:
        if fast is None or fast.next is None:
            return None
        fast = fast.next.next
        slow = slow.next
        if slow is fast:
            break
    slow = head
    while slow is not fast:
        slow, fast = slow.next, fast.next
    return slow`,
    }),
  }),
];
