// The quests of Tree Kingdom. The code gets real nodes. Tests write a tree floor by floor, with -1 or a dash for an empty place.
import { codeOf, wordOf, wordTree } from "@/game/judge/nodes";
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

const NODES = "You get the root of the tree. Each node has a value, a left child and a right child, and any child can be missing. An empty tree has no root.";
/** Made-up names in alphabetical order, for trees too big to write. */
const crowd = (n: number) => Array.from({ length: n }, (_, i) => codeOf([i / 676, (i / 26) % 26, i % 26].map((x) => String.fromCharCode(97 + Math.floor(x))).join("")));
/** Hangs sorted words into a full search tree. */
function grove(sorted: number[]): number[] {
  const out: number[] = [];
  const hang = (i: number, low: number, high: number) => { if (low > high) return; const mid = (low + high) >> 1; out[i] = sorted[mid]; hang(2 * i + 1, low, mid - 1); hang(2 * i + 2, mid + 1, high); };
  hang(0, 0, sorted.length - 1);
  return out;
}
const family = ["Ada", "Bo", "Cy", "Di", "Ed", null, "Flo"];
const small = [5, 3, 8, 1, 4, null, 9];
const villages = ["Oak", "Elm", "Yew", "Ash", "Fir", null, "Pine"];
const fruits = ["Lime", "Fig", "Pear", "Apple", "Kiwi", null, "Plum"];

export const TREE_QUESTS: Mission[] = [
  quest("family-tree", "meadow", {
    tale: ["The queen's archive has burnt, and only a drawing of the royal family tree was saved.", "Nobody at court agrees who counts as an heir, or how many generations there have been.", "Learn to read the tree: its root, its leaves, and its height.", "The crown goes to a leaf of the tree. Name the wrong person, and two armies will march."],
    idea: ["Binary tree", "Each node has at most two children. The top one is the root, and nodes without children are leaves.", "Use trees for data with levels: families, folders, web pages, or fast ordered search.", "O(n) to visit all, O(height) to go down one path", "O(n)", "A linked list has one next, a tree has two. That small change lets a balanced tree reach any of a million nodes in about 20 steps."],
    example: [
      frame("Ada is at the top. She is the root, and has no parent.", [tree(family, { now: [0] })]),
      frame("Bo and Cy are her children. Everyone except the root has exactly one parent.", [tree(family, { now: [1, 2], hold: [0] })]),
      frame("Look at the bottom of each branch.", [tree(family)], ["Who are the leaves?", ["Di, Ed and Flo", "Bo and Cy", "Only Ada"], "They have no children."]),
      frame("The longest way down passes 3 people, so the height is 3 generations.", [tree(family, { good: [0, 1, 3] })]),
    ],
    asks: [
      pick("choice", "A tree has 10 nodes. How many links from parent to child does it have?", ["9", "10", "20"], "Every node except the root hangs from exactly one parent."),
      pick("choice", "How many nodes fit in a binary tree with 4 full floors?", ["15", "8", "16"], "1 + 2 + 4 + 8 = 15."),
      pick("world", "Which of these is naturally a tree?", ["Folders inside folders", "Friends on a social network", "People in a queue"], "Every folder sits in exactly one other. Friendships can form circles, so they make a graph."),
      pick("cost", "A tree with 1,000 nodes has only one child per node. How long can a path be?", ["1,000 nodes", "10 nodes", "500 nodes"], "Without branching, a tree is just a list. Height is what counts, not the number of nodes."),
    ],
    twist: {
      story: "A messenger must reach any relative who has no children, as fast as possible. The court asks for the shortest line now, not the longest.",
      why: "Swapping the larger for the smaller isn't enough. A missing child would count as a line of length 0, but nobody stands there, so with one child you have to follow that child.",
      task: code({
        fn: "shortestLine", tree: true, words: true, params: ["root"], gives: "count", title: "Find the shortest line", brief: `${NODES} The values are names. Return the number of people on the shortest way down from the root to someone without children, counting both. An empty tree has 0.`,
        hints: ["Try the smaller of both sides on a root with only one child. What goes wrong?", "If one child is missing, only the other side leads to somebody.", "Someone without children is a line of 1."],
        tests: [["Three generations", wordTree("ada bo cy di ed - flo"), 3], ["One side is short", wordTree("ada bo cy di"), 2], ["Only the root", wordTree("ada"), 1], ["A single line", wordTree("ada bo - di"), 3], ["No family", [], 0], ["511 people", crowd(511), 9]],
        js: `function shortestLine(root) {
  if (root === null) return 0;
  const left = shortestLine(root.left), right = shortestLine(root.right);
  if (left === 0 || right === 0) return 1 + left + right;
  return 1 + Math.min(left, right);
}`,
        py: `def shortestLine(root):
    if root is None:
        return 0
    left, right = shortestLine(root.left), shortestLine(root.right)
    if left == 0 or right == 0:
        return 1 + left + right
    return 1 + min(left, right)`,
      }),
    },
    task: code({
      fn: "generations", tree: true, words: true, params: ["root"], title: "Count the generations", brief: `${NODES} The values are names. Return the number of generations, which is the count of people on the longest way down from the root. An empty tree has 0.`,
      hints: ["Ask each child how many generations hang below it.", "A person adds one generation to the taller of the two sides.", "A missing child has 0 generations. That is where the questions stop."],
      tests: [["Three generations", wordTree("ada bo cy di ed - flo"), 3], ["Only the root", wordTree("ada"), 1], ["A single line", wordTree("ada bo - di"), 3], ["One side is taller", wordTree("ada bo cy - - di"), 3], ["No family", [], 0], ["511 people", crowd(511), 9]],
      js: `function generations(root) {
  if (root === null) return 0;
  const left = generations(root.left);
  const right = generations(root.right);
  return 1 + Math.max(left, right);
}`,
      py: `def generations(root):
    if root is None:
        return 0
    left = generations(root.left)
    right = generations(root.right)
    return 1 + max(left, right)`,
    }),
  }),
  quest("branch-walk", "meadow", {
    tale: ["The queen wants the names of all villages at the ends of the branches.", "Her messengers visit some villages twice and miss others, because they have no plan at the forks.", "Visit every branch exactly once and write down the leaves.", "Each leaf village gets a sack of seed for spring. Miss one, and its people go hungry."],
    idea: ["Depth-first traversal", "Go down one branch to the end, then come back and take the next. Recursion does this almost by itself.", "Use it when an answer depends on whole branches: counting, sizes, sums, copies.", "O(n)", "O(height)", "Level order visits floor by floor instead. It needs a queue as wide as the tree, and suits questions about distance from the root."],
    example: [
      frame("Visit the node first, then its left branch, then its right. Start at Oak.", [tree(villages, { now: [0] }), bag("Visited", ["Oak"])]),
      frame("Go left to Elm, then left again to Ash.", [tree(villages, { now: [3], hold: [0, 1] }), bag("Visited", ["Oak", "Elm", "Ash"])], ["Ash is a leaf. Where next?", ["Fir, the other child of Elm", "Yew, the other child of Oak"], "Finish the branch below Elm before you go back up to Oak."]),
      frame("Then Fir, back up to Oak, and into the right branch: Yew, then Pine.", [tree(villages, { now: [6], good: [0, 1, 3, 4, 2] }), bag("Visited", ["Oak", "Elm", "Ash", "Fir", "Yew", "Pine"])]),
      frame("Every node once. The leaves were Ash, Fir and Pine.", [tree(villages, { good: [3, 4, 6] })]),
    ],
    asks: [
      pick("choice", "A visit in the order left branch, node, right branch is called what?", ["In-order", "Pre-order", "Post-order"], "The node comes in between. Pre-order takes it first, post-order last."),
      pick("fill", "Which line completes the count of all nodes?", ["return 1 + count(node.left) + count(node.right)", "return count(node.left) + count(node.right)", "return 1 + count(node.left)"], "The node itself, plus both branches.", "def count(node):\n    if node is None:\n        return 0\n    ________"),
      pick("world", "To delete a folder, everything in it must be deleted first. Which order fits?", ["Children first, then the folder", "The folder first, then the children", "Floor by floor from the top"], "That's post-order: a node is handled after its branches."),
    ],
    twist: {
      story: "The queen wants the names of all villages, not only of the last ones on each branch. And she wants them in the order in which they stand in the land, from west to east.",
      why: "Every village is written down now, so no test is needed. What counts is the moment: after everything on its left and before everything on its right, so the line stands between the two calls.",
      task: code({
        fn: "westToEast", tree: true, words: true, params: ["root"], gives: "count", title: "Name them from west to east", brief: `${NODES} The values are names. Return one string with the names of all nodes, with one space between them. For every node, all names on its left side come before it, and all names on its right side come after it. An empty tree gives an empty string.`,
        hints: ["Your walk makes two calls at every node. Where can you write the name down?", "Before both calls, the root would come first. Where does it belong here?", "Go left, write the name, go right."],
        tests: [["The practice tree", wordTree("oak elm yew ash fir - pine"), "Ash Elm Fir Oak Yew Pine"], ["Only a root", wordTree("oak"), "Oak"], ["Leaning left", wordTree("oak elm - ash"), "Ash Elm Oak"], ["Leaning right", wordTree("oak - elm - - - ash"), "Oak Elm Ash"], ["Empty tree", [], ""], ["63 villages", grove(crowd(63)), crowd(63).map(wordOf).join(" ")]],
        js: `function westToEast(root) {
  const names = [];
  const visit = (node) => {
    if (node === null) return;
    visit(node.left);
    names.push(node.value);
    visit(node.right);
  };
  visit(root);
  return names.join(" ");
}`,
        py: `def westToEast(root):
    names = []

    def visit(node):
        if node is None:
            return
        visit(node.left)
        names.append(node.value)
        visit(node.right)

    visit(root)
    return " ".join(names)`,
      }),
    },
    task: code({
      fn: "leafNames", tree: true, words: true, params: ["root"], gives: "count", title: "Name the leaf villages", brief: `${NODES} The values are names. Return one string with the names of all nodes that have no children, from left to right, with one space between them. An empty tree gives an empty string.`,
      hints: ["Write visit(node). If the node is missing, there is nothing to do.", "If both children are missing, the node is a leaf: add its name to a list.", "Visit the left side before the right side, and join the list with spaces at the end."],
      tests: [["The practice tree", wordTree("oak elm yew ash fir - pine"), "Ash Fir Pine"], ["Only a root", wordTree("oak"), "Oak"], ["Leaning left", wordTree("oak elm - ash"), "Ash"], ["Leaves on different floors", wordTree("oak elm yew ash fir - - - - bay"), "Ash Bay Yew"], ["Empty tree", [], ""], ["255 nodes", crowd(255), crowd(255).slice(127).map(wordOf).join(" ")]],
      js: `function leafNames(root) {
  const names = [];
  const visit = (node) => {
    if (node === null) return;
    if (node.left === null && node.right === null) names.push(node.value);
    visit(node.left);
    visit(node.right);
  };
  visit(root);
  return names.join(" ");
}`,
      py: `def leafNames(root):
    names = []

    def visit(node):
        if node is None:
            return
        if node.left is None and node.right is None:
            names.append(node.value)
        visit(node.left)
        visit(node.right)

    visit(root)
    return " ".join(names)`,
    }),
  }),
  quest("floor-by-floor", "meadow", {
    tale: ["News from the palace travels down the tree of villages, one floor each day.", "The printers must know how many villages will hear the news on the busiest day.", "Walk the tree floor by floor and find the widest floor.", "Print too few papers, and rumours will fill the gap. The last rumour started a war."],
    idea: ["Level order with a queue", "Put the root in a queue. Take a node from the front and add its children at the back.", "Use it for anything about floors or distance from the root, or the nearest node of some kind.", "O(n)", "O(width): a whole floor waits in the queue", "Depth-first search needs less memory on wide trees, but reaches near nodes late. Level order always finds the closest first."],
    example: [
      frame("The root waits in the queue.", [tree(small, { hold: [0] }), bag("Queue", [5])]),
      frame("Take 5 and add its children.", [tree(small, { good: [0], hold: [1, 2] }), bag("Queue", [3, 8])], ["Which is taken next?", ["3", "8", "1"], "A queue serves whoever came first."]),
      frame("Take the whole floor: 3 and 8. Their children 1, 4 and 9 line up.", [tree(small, { good: [0, 1, 2], hold: [3, 4, 6] }), bag("Queue", [1, 4, 9])]),
      frame("The queue held 1, then 2, then 3 nodes. The last floor is the widest.", [tree(small, { good: [3, 4, 6] }), bag("Widths", [1, 2, 3], { good: [2] })]),
    ],
    asks: [
      pick("choice", "What is the level order of a root 1 with children 2 and 3, where 2 has a child 4?", ["1, 2, 3, 4", "1, 2, 4, 3", "4, 2, 3, 1"], "Finish each floor before the next one."),
      pick("fill", "How do you handle exactly one floor at a time?", ["for _ in range(len(queue)):", "for _ in range(2):", "while queue:"], "Before the loop starts, the queue holds exactly one floor.", "while queue:\n    ________\n        node = queue.popleft()\n        queue.extend(node.children)\n    floors += 1"),
      pick("world", "You look for the closest hospital in a tree of roads from your home. What do you use?", ["Level order", "Depth-first", "In-order"], "It checks everything at distance 1, then 2, and so on. The first hit is the closest."),
    ],
    twist: {
      story: "At dawn the sun shines on the tree from the east. On every floor it reaches only the village that stands furthest to the right.",
      why: "The walk from floor to floor stays the same, but the size of a floor doesn't matter. You take the last one of each floor, and that one may well hang on the left side of the tree.",
      task: code({
        fn: "eastView", tree: true, params: ["root"], gives: "amount", title: "Seen from the east", brief: `${NODES} On each floor, only the node furthest to the right can be seen. Return the sum of the values of all nodes that can be seen. An empty tree gives 0.`,
        hints: ["Always going to the right child isn't enough. What if the left side is deeper?", "Collect a whole floor from left to right, as you did before.", "Which place in that list is the one that the sun reaches?"],
        tests: [["The practice tree", [5, 3, 8, 1, 4, -1, 9], 22], ["The left side is deeper", [5, 3, 8, 1], 14], ["Only a root", [7], 7], ["Leaning left", [1, 2, -1, 3], 6], ["Empty tree", [], 0], ["255 villages", { n: 255, start: 1, step: 1 }, 502]],
        js: `function eastView(root) {
  let floor = root === null ? [] : [root], sum = 0;
  while (floor.length) {
    sum += floor[floor.length - 1].value;
    floor = floor.flatMap((node) => [node.left, node.right]).filter((node) => node !== null);
  }
  return sum;
}`,
        py: `def eastView(root):
    floor = [root] if root else []
    total = 0
    while floor:
        total += floor[-1].value
        floor = [child for node in floor for child in (node.left, node.right) if child]
    return total`,
      }),
    },
    task: code({
      fn: "widestFloor", tree: true, params: ["root"], gives: "count", title: "Print enough papers", brief: `${NODES} Return the number of nodes on the floor with the most nodes. An empty tree has 0.`,
      hints: ["Put the root in a queue if the tree isn't empty.", "In each round, handle as many nodes as the queue holds at its start, and remember the biggest number.", "Only children that exist join the queue."],
      tests: [["The practice tree", [5, 3, 8, 1, 4, -1, 9], 3], ["Only a root", [7], 1], ["Leaning left", [1, 2, -1, 3], 1], ["Wide in the middle", [1, 2, 3, 4], 2], ["Empty tree", [], 0], ["400 nodes", { n: 400, start: 1, step: 1 }, 145]],
      js: `function widestFloor(root) {
  let floor = root === null ? [] : [root], widest = 0;
  while (floor.length) {
    widest = Math.max(widest, floor.length);
    floor = floor.flatMap((node) => [node.left, node.right]).filter((node) => node !== null);
  }
  return widest;
}`,
      py: `from collections import deque

def widestFloor(root):
    queue = deque([root] if root else [])
    widest = 0
    while queue:
        widest = max(widest, len(queue))
        for _ in range(len(queue)):
            node = queue.popleft()
            queue.extend(child for child in (node.left, node.right) if child)
    return widest`,
    }),
  }),
  quest("ordered-grove", "meadow", {
    tale: ["In the Ordered Grove, fruits hang in alphabetical order: earlier names to the left of a branch, later ones to the right.", "Pickers still climb the whole tree to look for a single fruit, and many break their legs.", "Find a fruit by going down one path only, and say how deep it hangs.", "One fruit heals the queen, and it's ripe for just one night."],
    idea: ["Binary search tree", "Everything left of a node is smaller, everything right of it is bigger. Each comparison drops a whole branch.", "Use it when you need fast search and also the sorted order, while items come and go.", "O(height): O(log n) if balanced, O(n) if it's one long branch", "O(1) to search", "A sorted array searches as fast, but adding is O(n). A hash map finds faster, but can't give you the next bigger item."],
    example: [
      frame("Find the kiwi. Start at the root: Lime.", [tree(fruits, { now: [0] })], ["K comes before L, so Kiwi is smaller than Lime. What can you ignore?", ["The whole right branch", "The whole left branch", "Nothing"], "Everything on the right comes after Lime."]),
      frame("Go left to Fig. Kiwi is bigger, so go right.", [tree(fruits, { now: [1], off: [2, 6] })]),
      frame("Here it is, after 3 looks at 6 nodes.", [tree(fruits, { good: [4], off: [2, 6, 3] })]),
      frame("Read left branch, node, right branch everywhere, and the names come out sorted.", [tree(fruits), bag("In-order", ["Apple", "Fig", "Kiwi", "Lime", "Pear", "Plum"], { good: [0, 1, 2, 3, 4, 5] })]),
    ],
    asks: [
      pick("choice", "The root is 10 and its left child is 6. Where does 8 go?", ["To the right of 6", "To the left of 6", "To the right of 10"], "It is smaller than 10 but bigger than 6."),
      pick("choice", "You add 1, 2, 3, 4, 5 in this order to an empty search tree. What do you get?", ["One long branch", "A balanced tree", "An error"], "Each number is bigger than all before it, so it always goes right. Searching becomes O(n)."),
      bug("This search is wrong. Which line?", "def find(node, x):\n    if node is None: return False\n    if node.value == x: return True\n    if x < node.value: return find(node.right, x)\n    return find(node.right, x)", 4, "Smaller values are on the left, so it should go to node.left."),
    ],
    twist: {
      story: "The pickers go through the grove by the alphabet. When they have picked a fruit, they shout its name, and you must tell them which one comes next.",
      why: "You can't stop when you find the name. Each time you go left, the node you leave comes later in the alphabet, so it is the best answer so far, and the last one you remember is the closest.",
      task: code({
        fn: "nextFruit", tree: true, words: true, params: ["root", "target"], gives: "count", title: "Name the next fruit", brief: `${NODES} The values are names of fruits, and the tree is a search tree: names that come earlier in the alphabet hang on the left, later ones on the right. Return the first name in the alphabet that comes after target, or an empty string if there is none. target itself may be missing. You may look at only a few nodes.`, limit: () => 24,
        hints: ["At a node that comes after target, the node could be the answer. Where could a closer one hang?", "At target itself, or at a name before it, only the right side is left.", "Remember the last node at which you went left."],
        tests: [["The practice tree", wordTree("lime fig pear apple kiwi - plum"), "Lime", codeOf("kiwi")], ["Further down", wordTree("lime fig pear apple kiwi - plum"), "Kiwi", codeOf("fig")], ["The last one", wordTree("lime fig pear apple kiwi - plum"), "", codeOf("plum")], ["Not on the tree", wordTree("lime fig pear apple kiwi - plum"), "Pear", codeOf("mango")], ["Empty tree", [], "", codeOf("fig")], ["1,023 names", grove(crowd(1023)), wordOf(crowd(1023)[701]), crowd(1023)[700]]],
        js: `function nextFruit(root, target) {
  let node = root, next = "";
  while (node !== null) {
    const name = node.value;
    if (target < name) {
      next = name;
      node = node.left;
    } else node = node.right;
  }
  return next;
}`,
        py: `def nextFruit(root, target):
    node, best = root, ""
    while node:
        name = node.value
        if target < name:
            best = name
            node = node.left
        else:
            node = node.right
    return best`,
      }),
    },
    task: code({
      fn: "fruitDepth", tree: true, words: true, params: ["root", "target"], gives: "count", title: "Pick the fruit", brief: `${NODES} The values are names of fruits, and the tree is a search tree: names that come earlier in the alphabet hang on the left, later ones on the right. Return how many nodes you look at until you find target, counting target itself, or -1 if it isn't there. You may look at only a few nodes.`, limit: () => 24,
      hints: ["Start at the root. Go left if target comes earlier in the alphabet, and right if it comes later.", "Strings can be compared: use < in JavaScript, Python and C++, and compareTo in Java. For equality in Java, use equals.", "When there is no node left to go to, return -1."],
      tests: [["The practice tree", wordTree("lime fig pear apple kiwi - plum"), 3, codeOf("kiwi")], ["The root", wordTree("lime fig pear"), 1, codeOf("lime")], ["Not there", wordTree("lime fig pear apple kiwi - plum"), -1, codeOf("mango")], ["Empty tree", [], -1, codeOf("fig")], ["Four full floors", grove(wordTree("apple cocoa date fig grape guava kiwi lemon lime mango olive peach pear plum yuzu")), 4, codeOf("pear")], ["1,023 fruits", grove(crowd(1023)), 10, crowd(1023)[1022]]],
      js: `function fruitDepth(root, target) {
  let node = root, looks = 0;
  while (node !== null) {
    looks++;
    if (node.value === target) return looks;
    node = target < node.value ? node.left : node.right;
  }
  return -1;
}`,
      py: `def fruitDepth(root, target):
    node, looks = root, 0
    while node is not None:
        looks += 1
        if node.value == target:
            return looks
        node = node.left if target < node.value else node.right
    return -1`,
    }),
  }),
  quest("balanced-boughs", "meadow", {
    tale: ["The kingdom's oldest tree is leaning. If one side grows much taller than the other, it will fall.", "The gardeners measure each branch again for every fork above it, and it takes them all year.", "Decide whether every fork is balanced, measuring each branch once.", "A thousand people live in its branches."],
    idea: ["Heights from the bottom up", "Each branch reports its height, or that it's out of balance. A fork compares the two reports from below.", "Use it when a node's answer needs answers from both branches.", "O(n)", "O(height)", "Measuring heights from the top for every node repeats work, up to O(n²). Reporting two things at once needs only one walk."],
    example: [
      frame("A fork is balanced if its two sides differ by 1 at most. Leaves report height 1.", [tree([1, 2, 3, 4, null, null, null], { now: [2, 3], tags: { 2: "1", 3: "1" } })]),
      frame("Node 2 has a left side of 1 and a right side of 0.", [tree([1, 2, 3, 4, null, null, null], { now: [1], tags: { 2: "1", 3: "1" } })], ["What does it report?", ["Height 2, balanced", "Out of balance"], "They differ by 1, which is allowed. Its height is the taller side plus 1."]),
      frame("The root sees 2 and 1. The tree is balanced, with height 3.", [tree([1, 2, 3, 4, null, null, null], { good: [0], tags: { 0: "3", 1: "2", 2: "1" } })]),
      frame("Without node 3, the root sees 2 and 0. That tree would fall.", [tree([1, 2, null, 4, null, null, null], { now: [0], tags: { 1: "2" } })]),
    ],
    asks: [
      pick("choice", "A node's branches have heights 4 and 2. What does it report?", ["Out of balance", "Height 5", "Height 6"], "They differ by 2."),
      pick("choice", "Is it enough to check the root?", ["No, a fork lower down can be out of balance", "Yes, the root sees everything", "Only in search trees"], "Both sides can be equally tall while each of them leans."),
      pick("cost", "What does a search tree gain from staying balanced?", ["Searches stay O(log n)", "It uses less memory", "It never has to be changed"], "The height is about log n, and each search follows one path down."),
    ],
    twist: {
      story: "The gardeners know by now that the tree leans. They want to put a support under every fork that is out of balance, and need to know how many to carve.",
      why: "You can't give up at the first bad fork, so a height of -1 would hide what lies above it. Each call returns the true height, and the bad forks are counted beside it.",
      task: code({
        fn: "supportsNeeded", tree: true, params: ["root"], gives: "count", title: "Carve the supports", brief: `${NODES} Return at how many nodes the heights of the two sides differ by more than 1. An empty tree needs 0.`,
        hints: ["What does the parent still need to know when a child is out of balance?", "Keep a counter outside the function that measures the height.", "Measure both sides first, compare them, then return the height as always."],
        tests: [["Leaning to the right", [1, -1, 2, -1, -1, -1, 3], 1], ["The old tree", [1, 2, 3, 4], 0], ["One long branch", [1, 2, -1, 3, -1, -1, -1, 4], 2], ["Only a root", [7], 0], ["Empty tree", [], 0], ["400 nodes", { n: 400, start: 1, step: 1 }, 0]],
        js: `function supportsNeeded(root) {
  let supports = 0;
  const height = (node) => {
    if (node === null) return 0;
    const left = height(node.left), right = height(node.right);
    if (Math.abs(left - right) > 1) supports++;
    return 1 + Math.max(left, right);
  };
  height(root);
  return supports;
}`,
        py: `def supportsNeeded(root):
    supports = 0

    def height(node):
        nonlocal supports
        if node is None:
            return 0
        left, right = height(node.left), height(node.right)
        if abs(left - right) > 1:
            supports += 1
        return 1 + max(left, right)

    height(root)
    return supports`,
      }),
    },
    task: code({
      fn: "isBalanced", tree: true, params: ["root"], gives: "count", title: "Will it stand?", brief: `${NODES} Return 1 if, at every node, the heights of the two sides differ by at most 1. Otherwise return 0. An empty tree is balanced.`,
      hints: ["Write height(node), which returns 0 for a missing node.", "Let it return -1 for out of balance, and pass that -1 upwards."],
      tests: [["Leaning to the right", [1, -1, 2, -1, -1, -1, 3], 0], ["The old tree", [1, 2, 3, 4], 1], ["Leaning left", [1, 2, -1, 4], 0], ["Only a root", [7], 1], ["Empty tree", [], 1], ["Leaning lower down", [1, 2, 3, 4, -1, -1, 5, 6, -1, -1, -1, -1, -1, -1, 7], 0], ["400 nodes", { n: 400, start: 1, step: 1 }, 1]],
      js: `function isBalanced(root) {
  const height = (node) => {
    if (node === null) return 0;
    const left = height(node.left), right = height(node.right);
    if (left < 0 || right < 0 || Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  };
  return height(root) < 0 ? 0 : 1;
}`,
      py: `def isBalanced(root):
    def height(node):
        if node is None:
            return 0
        left, right = height(node.left), height(node.right)
        if left < 0 or right < 0 or abs(left - right) > 1:
            return -1
        return 1 + max(left, right)

    return 0 if height(root) < 0 else 1`,
    }),
  }),
  quest("heaviest-path", "meadow", {
    tale: ["Isolde hid the Root Seal at the end of the richest path in the kingdom.", "The path may start and end in any village, climb up one branch and go down another.", "Find the largest total of honey along any path through the tree.", "The bees guard all the other paths. Only the richest one is safe to walk, for a single day."],
    idea: ["Best path through any node", "Each node works out two things: the best path that bends here, using both sides, and the best single side to pass upwards.", "Use it when the answer can bend at any node, as with a tree's longest path.", "O(n)", "O(height)", "Trying every pair of villages is O(n²). The trick is that what you record and what you return are different."],
    example: [
      frame("Villages with 2, 6, 3, 4 and 1 pots of honey. Leaves pass their own amount upwards.", [tree([2, 6, 3, 4, 1], { now: [3, 4], tags: { 3: "4", 4: "1" } })]),
      frame("At 6, a path can bend: 4 + 6 + 1 = 11. Remember it as the best.", [tree([2, 6, 3, 4, 1], { good: [1, 3, 4] }), bag("Best", [11])], ["What does 6 pass up to the root?", ["10, only its better side", "11, both sides"], "A path that continues upwards can use only one side: 6 + 4."]),
      frame("At the root: 10 + 2 + 3 = 15. That beats 11.", [tree([2, 6, 3, 4, 1], { good: [0, 1, 2, 3], tags: { 1: "10", 2: "3" } }), bag("Best", [15], { good: [0] })]),
    ],
    asks: [
      pick("choice", "A node has the value 5, and its sides pass up 7 and 3. What does the node pass up?", ["12", "15", "7"], "Its own value plus the better side: 5 + 7."),
      bug("Paths come out too heavy. Which line is wrong?", "def gain(node):\n    if node is None: return 0\n    l, r = gain(node.left), gain(node.right)\n    best[0] = max(best[0], node.value + l + r)\n    return node.value + l + r", 5, "Passing up both sides would make a path that forks. Return node.value + max(l, r)."),
      pick("choice", "Some villages could have negative values. What changes?", ["Ignore a side that would lower the total", "Nothing", "Start at the leaves"], "Use max(0, gain(child)): leaving a side out is allowed."),
    ],
    twist: {
      story: "The bees have become wary. If you take honey from a village, the villages directly above and below it close their doors. You are free to pick villages anywhere in the tree.",
      why: "One number per branch isn't enough, because the parent must know if this village was taken. So each call returns two answers: the best with this node, and the best without it.",
      task: code({
        fn: "mostHoney", tree: true, params: ["root"], gives: "amount", title: "Don't wake the neighbours", brief: `${NODES} All values are 0 or more. Pick nodes so that no picked node is the parent of another picked one. Return the largest total of their values. An empty tree gives 0.`,
        hints: ["What may you do with the children if you take this node? And if you don't?", "Let every call return two totals: one with the node, one without it.", "Without the node, each child is free: take the better of its two totals."],
        tests: [["The practice tree", [2, 6, 3, 4, 1], 9], ["The root is worth it", [10, 1, 2, 3, 1], 14], ["Skip two in a row", [1, 9, -1, 1, -1, -1, -1, 9], 18], ["Only a root", [5], 5], ["Empty tree", [], 0], ["255 villages", { n: 255, start: 1, step: 0 }, 170]],
        js: `function mostHoney(root) {
  const best = (node) => {
    if (node === null) return [0, 0];
    const [takeLeft, leaveLeft] = best(node.left), [takeRight, leaveRight] = best(node.right);
    return [node.value + leaveLeft + leaveRight, Math.max(takeLeft, leaveLeft) + Math.max(takeRight, leaveRight)];
  };
  return Math.max(...best(root));
}`,
        py: `def mostHoney(root):
    def best(node):
        if node is None:
            return 0, 0
        left, right = best(node.left), best(node.right)
        return node.value + left[1] + right[1], max(left) + max(right)

    return max(best(root))`,
      }),
    },
    task: code({
      fn: "heaviestPath", tree: true, params: ["root"], gives: "amount", title: "Walk the richest path", brief: `${NODES} All values are 0 or more. Return the largest sum along any path. A path moves between parents and children and never uses a node twice. An empty tree gives 0.`,
      hints: ["gain(node) returns the best path that starts at node and goes down one side.", "While computing it, update a shared best with the node plus both sides."],
      tests: [["The practice tree", [2, 6, 3, 4, 1], 15], ["The best path misses the root", [1, 9, -1, 8, 7], 24], ["Only a root", [5], 5], ["Empty tree", [], 0], ["One long branch", [1, 2, -1, 3], 6], ["255 villages", { n: 255, start: 1, step: 0 }, 15]],
      js: `function heaviestPath(root) {
  let best = 0;
  const gain = (node) => {
    if (node === null) return 0;
    const left = gain(node.left), right = gain(node.right);
    best = Math.max(best, node.value + left + right);
    return node.value + Math.max(left, right);
  };
  gain(root);
  return best;
}`,
      py: `def heaviestPath(root):
    best = 0

    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left, right = gain(node.left), gain(node.right)
        best = max(best, node.value + left + right)
        return node.value + max(left, right)

    gain(root)
    return best`,
    }),
  }),
];
