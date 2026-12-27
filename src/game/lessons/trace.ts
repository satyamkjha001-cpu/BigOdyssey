/** Each algorithm as a list of steps. The Interact stage asks for them; the Visualise stage plays them. */
export type Choice = { ask: string; options: [string, string]; right: 0 | 1; why: string };
export type Step = {
  /** Position being looked at, or null when nothing is opened. */
  i: number | null;
  line: number;
  text: string;
  vars: Record<string, string | number>;
  best?: number;
  found?: number;
  lo?: number;
  hi?: number;
  choice?: Choice;
};
export type Algorithm = { name: string; code: string[]; steps: Step[] };

/** Visits each value in turn until the target is found. */
export function findTrace(values: number[], target: number, thing = "stone"): Algorithm {
  const steps: Step[] = [];
  for (let i = 0; i < values.length; i++) {
    const hit = values[i] === target;
    steps.push({
      i, line: 1, vars: { i, "stones[i]": values[i], target },
      text: `Index ${i} holds ${values[i]}. ${hit ? "That's the number we want." : `Not ${target}, so move on.`}`,
      choice: {
        ask: `Index ${i} holds ${values[i]}. You need ${target}. What now?`,
        options: ["The treasure is here", "Go to the next index"], right: hit ? 0 : 1,
        why: hit ? `${values[i]} is exactly the number you need. Stop here.` : `${values[i]} isn't ${target}, so the treasure isn't under this ${thing}.`,
      },
    });
    if (hit) {
      steps.push({ i, line: 2, vars: { i, target }, found: i, text: `Return the index, ${i}, not the number on the ${thing}.` });
      break;
    }
  }
  if (!values.includes(target)) steps.push({ i: null, line: 5, vars: { target }, text: "Every index was visited. Return -1." });
  return { name: "Traversal", steps, code: ["for (let i = 0; i < stones.length; i++) {", "  if (stones[i] === target) {", "    return i;", "  }", "}", "return -1;"] };
}

/** Remembers the largest value seen so far. */
export function maxTrace(values: number[]): Algorithm {
  let best = 0;
  const steps: Step[] = [{ i: 0, line: 0, best: 0, vars: { best: values[0] }, text: `Start with the first tower: the best so far is ${values[0]}.` }];
  for (let i = 1; i < values.length; i++) {
    const old = values[best];
    const taller = values[i] > old;
    if (taller) best = i;
    steps.push({
      i, line: taller ? 3 : 2, best, vars: { i, "towers[i]": values[i], best: values[best] },
      text: taller ? `${values[i]} is taller than ${old}, so it becomes the best so far.` : `${values[i]} is not taller than ${old}. Keep ${old}.`,
      choice: {
        ask: `This tower is ${values[i]}. Your best so far is ${old}. What now?`,
        options: [`Make ${values[i]} the best`, `Keep ${old}`], right: taller ? 0 : 1,
        why: taller ? `${values[i]} is more than ${old}, so the old best is beaten.` : `${values[i]} doesn't beat ${old}.`,
      },
    });
  }
  steps.push({ i: best, line: 6, best, found: best, vars: { best: values[best] }, text: `Every tower was checked once. Return ${values[best]}.` });
  return { name: "Best so far", steps, code: ["let best = towers[0];", "for (let i = 1; i < towers.length; i++) {", "  if (towers[i] > best) {", "    best = towers[i];", "  }", "}", "return best;"] };
}

/** Binary search: looks in the middle and drops half each time. */
export function halvingTrace(values: number[], target: number): Algorithm {
  const steps: Step[] = [];
  let lo = 0;
  let hi = values.length - 1;
  let found = false;
  while (lo <= hi && !found) {
    const mid = (lo + hi) >> 1;
    const value = values[mid];
    steps.push({ i: mid, line: 2, lo, hi, vars: { lo, hi, mid }, text: `${hi - lo + 1} tombs are possible. The middle one is index ${mid}.` });
    if (value === target) {
      steps.push({ i: mid, line: 3, lo, hi, found: mid, vars: { lo, hi, mid, "tombs[mid]": value }, text: `It holds ${value}. Return ${mid}.` });
      found = true;
    } else if (value < target) {
      steps.push({ i: mid, line: 4, lo: mid + 1, hi, vars: { lo: mid + 1, hi, mid, "tombs[mid]": value }, text: `${value} is too small, so index ${mid} and everything left of it is out.` });
      lo = mid + 1;
    } else {
      steps.push({ i: mid, line: 5, lo, hi: mid - 1, vars: { lo, hi: mid - 1, mid, "tombs[mid]": value }, text: `${value} is too big, so index ${mid} and everything right of it is out.` });
      hi = mid - 1;
    }
  }
  if (!found) steps.push({ i: null, line: 7, vars: { lo, hi }, text: "No tombs are left. Return -1." });
  return {
    name: "Binary search", steps,
    code: ["let lo = 0, hi = tombs.length - 1;", "while (lo <= hi) {", "  const mid = Math.floor((lo + hi) / 2);", "  if (tombs[mid] === target) return mid;", "  if (tombs[mid] < target) lo = mid + 1;", "  else hi = mid - 1;", "}", "return -1;"],
  };
}

/** The steps a player makes by hand: the first visit, then every step with a decision. Closing steps only report the answer. */
export const movesOf = (a: Algorithm) => a.steps.filter((s, k) => k === 0 || s.choice);
