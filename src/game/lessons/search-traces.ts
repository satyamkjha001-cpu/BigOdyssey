// The three harder searches of Search Desert, as steps. Each round opens the middle, then drops one side.
import type { Algorithm, Choice, Step } from "./trace";

const middle = (lo: number, hi: number) => (lo + hi) >> 1;
/** Opening the middle: the one move of each round that the player makes by hand. */
const open = (lo: number, hi: number, choice: Choice): Step => {
  const mid = middle(lo, hi);
  const left = hi - lo + 1;
  return { i: mid, line: 2, lo, hi, vars: { lo, hi, mid }, choice, text: left === 1 ? `Only index ${mid} is left.` : `Indexes ${lo} to ${hi} are possible. The middle one is index ${mid}.` };
};

/** Finds the first of several equal numbers. A match is remembered, and the search carries on to its left. */
export function firstTrace(values: number[], target: number): Algorithm {
  const steps: Step[] = [];
  let lo = 0, hi = values.length - 1, first = -1;
  while (lo <= hi) {
    const mid = middle(lo, hi), value = values[mid];
    steps.push(open(lo, hi, value === target
      ? { ask: `Index ${mid} holds ${value}, the number you want. What now?`, options: ["Stop, it's found", "Remember it and look further left"], right: 1, why: "It is a match, but maybe not the first one. Remember it, then check the left side." }
      : { ask: `Index ${mid} holds ${value}. You need ${target}. What now?`, options: ["Look further left", "Look further right"], right: value < target ? 1 : 0, why: value < target ? `${value} is too small, so the first ${target} is further right.` : `${value} is too big, so the first ${target} is further left.` }));
    if (value === target) { first = mid; hi = mid - 1; } else if (value < target) lo = mid + 1; else hi = mid - 1;
    steps.push({
      i: mid, line: value === target ? 3 : value < target ? 4 : 5, lo, hi, best: first < 0 ? undefined : first, vars: { "wells[mid]": value, first, lo, hi },
      text: value === target ? `It holds ${value}. Remember index ${mid}, then keep looking to its left.` : `${value} is too ${value < target ? "small" : "big"}, so index ${mid} and everything ${value < target ? "left" : "right"} of it is out.`,
    });
  }
  steps.push(first < 0 ? { i: null, line: 7, vars: { first }, text: "Nothing matched, so first is still -1." } : { i: first, line: 7, found: first, vars: { first }, text: `Nothing is left to check. The first ${target} is at index ${first}.` });
  return {
    name: "First match", steps,
    code: ["let lo = 0, hi = wells.length - 1, first = -1;", "while (lo <= hi) {", "  const mid = Math.floor((lo + hi) / 2);", "  if (wells[mid] === target) first = mid;", "  if (wells[mid] < target) lo = mid + 1;", "  else hi = mid - 1;", "}", "return first;"],
  };
}

/** Searches sorted numbers that were cut once and swapped round. One half is always in order, and that half can be judged. */
export function turnedTrace(values: number[], target: number): Algorithm {
  const steps: Step[] = [];
  let lo = 0, hi = values.length - 1, found = false;
  while (lo <= hi && !found) {
    const mid = middle(lo, hi), value = values[mid];
    const leftSorted = values[lo] <= value;
    const inside = leftSorted ? values[lo] <= target && target < value : value < target && target <= values[hi];
    const [a, b] = leftSorted ? [lo, mid] : [mid, hi];
    const half = a === b ? `Index ${a} alone is in order` : `Indexes ${a} to ${b} rise in order, from ${values[a]} to ${values[b]}`;
    steps.push(open(lo, hi, value === target
      ? { ask: `Index ${mid} holds ${value}. What now?`, options: ["This is the one", "Keep looking"], right: 0, why: `${value} is exactly the number you need.` }
      : { ask: `Index ${mid} holds ${value}. ${half}. Could ${target} be in there?`, options: ["Yes, search that half", "No, search the other half"], right: inside ? 0 : 1, why: inside ? `${target} lies between ${values[a]} and ${values[b]}, so it can only be in that half.` : `${target} isn't between ${values[a]} and ${values[b]}, so that whole half is out.` }));
    if (value === target) {
      steps.push({ i: mid, line: 3, lo, hi, found: mid, vars: { "dunes[mid]": value, mid }, text: `It holds ${value}. Return ${mid}.` });
      found = true;
      break;
    }
    const line = leftSorted ? (inside ? 5 : 6) : inside ? 8 : 9;
    if (leftSorted === inside) hi = mid - 1; else lo = mid + 1;
    steps.push({ i: mid, line, lo, hi, vars: { "dunes[mid]": value, lo, hi }, text: `${half}. ${target} ${inside ? "belongs there, so drop the other half." : "doesn't belong there, so drop that half."}` });
  }
  if (!found) steps.push({ i: null, line: 12, vars: { lo, hi }, text: "Nothing is left. Return -1." });
  return {
    name: "Turned search", steps,
    code: ["let lo = 0, hi = dunes.length - 1;", "while (lo <= hi) {", "  const mid = Math.floor((lo + hi) / 2);", "  if (dunes[mid] === target) return mid;", "  if (dunes[lo] <= dunes[mid]) {", "    if (dunes[lo] <= target && target < dunes[mid]) hi = mid - 1;", "    else lo = mid + 1;", "  } else {", "    if (dunes[mid] < target && target <= dunes[hi]) lo = mid + 1;", "    else hi = mid - 1;", "  }", "}", "return -1;"],
  };
}

/** Finds the largest choice that still works, when every smaller choice works too. */
export function largestTrace(values: number[], target: number): Algorithm {
  const steps: Step[] = [];
  let lo = 0, hi = values.length - 1, best = 0;
  while (lo <= hi) {
    const mid = middle(lo, hi), value = values[mid], works = value >= target;
    steps.push(open(lo, hi, {
      ask: `With ${mid} ${mid === 1 ? "jug" : "jugs"} a day, the water lasts ${value} days. You need ${target}. What now?`, options: ["It works: try a bigger ration", "It runs out: try a smaller one"], right: works ? 0 : 1,
      why: works ? `${value} days is enough, so remember ${mid}. A bigger ration might work too.` : `${value} days is too few, and any bigger ration would run out even sooner.`,
    }));
    if (works) { best = mid; lo = mid + 1; } else hi = mid - 1;
    steps.push({ i: mid, line: works ? 4 : 6, lo, hi, best, vars: { "days[mid]": value, best, lo, hi }, text: works ? `${value} days is enough. Remember ${mid}, then try bigger rations.` : `${value} days is too few, so index ${mid} and every bigger ration is out.` });
  }
  steps.push({ i: best, line: 8, best, found: best, vars: { best }, text: `Nothing is left to try. The biggest safe ration is ${best}.` });
  return {
    name: "Largest that works", steps,
    code: ["let lo = 0, hi = days.length - 1, best = 0;", "while (lo <= hi) {", "  const mid = Math.floor((lo + hi) / 2);", "  if (days[mid] >= target) {", "    best = mid;", "    lo = mid + 1;", "  } else hi = mid - 1;", "}", "return best;"],
  };
}
