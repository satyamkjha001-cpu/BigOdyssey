// Turns a failed test into advice.
import type { TestResult } from "./types";

const n = (x: number) => x.toLocaleString("en-US");

/** Says what went wrong in terms of what the code actually did. */
export function explain(r: TestResult): string {
  if (r.verdict === "pass") return `Cleared in ${n(r.steps)} of ${n(r.limit)} steps.`;
  if (r.verdict === "error") return `The code stopped with an error: ${r.message}`;
  if (r.verdict === "endless") return "Your loop never ends, and it isn't opening anything new. Check what changes on every pass.";
  if (r.verdict === "wrong") {
    if (r.got === "nothing") return `Your function returned nothing. It should return ${r.expected}. Did you forget a return?`;
    const unseen = r.size > 0 && r.path.length === 0 ? " You never opened the list." : "";
    return `You returned ${r.got}, but the answer is ${r.expected}.${unseen}`;
  }
  const seen = new Set(r.path).size;
  const recent = new Set(r.path.slice(-20)).size;
  if (recent <= 2) return `You kept opening the same place until time ran out. Something in your loop isn't moving forward.`;
  if (r.size > r.limit) {
    const inOrder = r.path.slice(0, 40).every((x, i, all) => i === 0 || x - all[i - 1] <= 1);
    return `You opened ${n(seen)} of ${n(r.size)} before time ran out.${inOrder ? " Going one by one can't finish. The list is sorted: what if each look removed half?" : " You need to rule out more with each look."}`;
  }
  return `You used all ${n(r.limit)} steps on only ${n(r.size)} items, so some were opened again and again. Can one pass be enough?`;
}
