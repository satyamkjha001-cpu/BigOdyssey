// Turns a failed test into advice.
import { answerText } from "./nodes";
import type { TestResult } from "./types";

const n = (x: number) => x.toLocaleString("en-US");

/** Says what went wrong in terms of what the code actually did. */
export function explain(r: TestResult): string {
  if (r.verdict === "pass") return `Cleared in ${n(r.steps)} of ${n(r.limit)} steps.`;
  const tree = r.tree, nodes = tree || r.chain || r.trie || r.graph;
  if (r.verdict === "error") return `The code stopped with an error: ${r.message}`;
  if (r.verdict === "endless") return "Your loop never ends, and it isn't opening anything new. Check what changes on every pass.";
  if (r.verdict === "wrong") {
    if (r.got === "nothing") return `Your function returned nothing. It should return ${answerText(r.expected, r.gives)}. Did you forget a return?`;
    const unseen = r.size > 0 && r.path.length === 0 && !r.text ? ` You never ${r.graph ? "opened a list of neighbours" : tree ? "looked at the tree" : r.chain || r.trie ? "looked at a node" : "opened the list"}.` : "";
    return `You returned ${typeof r.expected === "string" || r.gives === "node" ? answerText(r.got ?? "", r.gives) : r.got}, but the answer is ${answerText(r.expected, r.gives)}.${unseen}`;
  }
  if (r.chain && new Set(r.path.slice(-20)).size <= 2) return "You kept looking at the same nodes until time ran out. Either the walk doesn't move on, or a link points backwards in a circle.";
  if (r.graph) return `You used all ${n(r.limit)} steps on only ${n(r.size)} lists, so some were opened again and again. Does your code remember where it has been?`;
  if (r.trie) return `You used all ${n(r.limit)} steps on only ${n(r.size)} nodes, so some were visited again and again. Follow only the branches that can still fit.`;
  if (nodes) return r.size > r.limit ? `You looked at ${n(new Set(r.path).size)} of ${n(r.size)} nodes before time ran out. This tree is ordered: what if each look ruled out a whole side?` : `You used all ${n(r.limit)} steps on only ${n(r.size)} nodes, so some were visited again and again. Can one walk be enough?`;
  const seen = new Set(r.path).size;
  const recent = new Set(r.path.slice(-20)).size;
  if (recent <= 2) return `You kept opening the same place until time ran out. Something in your loop isn't moving forward.`;
  if (r.size > r.limit) {
    const inOrder = r.path.slice(0, 40).every((x, i, all) => i === 0 || x - all[i - 1] <= 1);
    return `You opened ${n(seen)} of ${n(r.size)} before time ran out.${inOrder ? " Going one by one can't finish. The list is sorted: what if each look removed half?" : " You need to rule out more with each look."}`;
  }
  return `You used all ${n(r.limit)} steps on only ${n(r.size)} ${r.text ? "letters, so some were read" : "items, so some were opened"} again and again. Can one pass be enough?`;
}
