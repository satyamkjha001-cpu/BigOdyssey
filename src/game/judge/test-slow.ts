// For the tests only: slow answers to the tasks with changed rules. They try everything, straight from the words of the task.
import { codeOf, lowOf, walkOf, wordOf } from "./nodes";

/** Gives nothing if the input is too big for it. */
type Slow = (a: number[], t: number) => number | string | undefined;
/** A slow answer, and a maker of random input for it. */
type Check = [slow: Slow, make: (r: (n: number) => number) => [list: number[], target?: number]];
type Dice = (n: number) => number;
const runs = (a: number[]) => a.flatMap((_, i) => a.slice(i).map((_, k) => a.slice(i, i + k + 1)));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const up = (a: number[]) => [...a].sort((x, y) => x - y);
/** Fewer than `most` numbers, each below `below`. */
const some = (r: Dice, most: number, below: number) => Array.from({ length: r(most) }, () => r(below));
/** Every selection of the positions 0 to n - 1, in rising order. */
const picks = (n: number) => Array.from({ length: 2 ** n }, (_, mask) => Array.from({ length: n }, (_, i) => i).filter((i) => (mask >> i) & 1));
const orders = (a: number[]): number[][] => (a.length < 2 ? [a] : a.flatMap((x, i) => orders(a.filter((_, k) => k !== i)).map((o) => [x, ...o])));
const bin = (n: number) => [...n.toString(2).padStart(20, "0")];
const shuffled = (r: Dice, a: number[]) => { const left = [...a]; return a.map(() => left.splice(r(left.length), 1)[0]); };
const mirrored = (a: number[]) => a.every((x, i) => x === a[a.length - 1 - i]);
/** The stones of a path, each once. */
const path = (next: number[]) => walkOf(next).path;
/** A path through some of the stones, in any order. It ends, or runs back to one of its own. */
function river(r: Dice, loop: boolean) {
  const n = r(9), way = shuffled(r, Array.from({ length: n }, (_, i) => i)).filter((x) => x && r(5)), all = n ? [0, ...way] : [], next = Array.from({ length: n }, () => -1);
  all.forEach((x, i) => { next[x] = all[i + 1] ?? (loop ? all[r(all.length)] : -1); });
  return next;
}
/** A tree with gaps, but no node without a parent. */
function bush(r: Dice, value = (n: number) => n) {
  const out: number[] = [];
  for (let i = 0; i < 15; i++) out[i] = (i ? out[(i - 1) >> 1] >= 0 && r(10) < 7 : r(12)) ? value(r(30)) : -1;
  return out;
}
const nodesOf = (a: number[]) => a.flatMap((x, i) => (x === -1 ? [] : [i]));
const kids = (a: number[], i: number) => [2 * i + 1, 2 * i + 2].filter((k) => (a[k] ?? -1) !== -1);
/** The places from a node up to the root. */
const line = (i: number): number[] => (i ? [i, ...line((i - 1) >> 1)] : [0]);
/** How far to the right a place stands, whatever its floor: the middle of the part of the ground that belongs to it. */
const across = (i: number) => { const floor = line(i).length - 1; return (i + 1 - 2 ** floor + 0.5) / 2 ** floor; };
const tall = (a: number[], i: number) => Math.max(0, ...nodesOf(a).filter((k) => line(k).includes(i)).map((k) => line(k).length - line(i).length + 1));
/** Made-up names of three letters, in the order of the alphabet. */
const nameAt = (n: number) => codeOf([n / 676, (n / 26) % 26, n % 26].map((x) => String.fromCharCode(97 + Math.floor(x))).join(""));
const name = (r: Dice) => codeOf(Array.from({ length: 1 + r(4) }, () => "abc"[r(3)]).join(""));
const names = (r: Dice, most: number) => Array.from({ length: r(most) }, () => name(r));
/** Every beginning of every word, with the empty one. */
const starts = (all: string[]) => [...new Set(["", ...all.flatMap((w) => [...w].map((_, k) => w.slice(0, k + 1)))])];
const pairs = (a: number[]) => Array.from({ length: a.length / 2 }, (_, i) => [a[2 * i], a[2 * i + 1]]);

export const SLOW: Record<string, Check> = {
  countTreasures: [(a, t) => a.filter((x) => x === t).length, (r) => [Array.from({ length: r(8) }, () => r(4)), r(4)]],
  secondTallest: [(a) => [...new Set(a)].sort((x, y) => y - x)[1], (r) => [[r(5) - 9, ...Array.from({ length: 1 + r(7) }, () => r(6))]]],
  deepestPair: [(a, t) => Math.max(-1, ...a.flatMap((x, i) => a.slice(i + 1).map((y) => x + y)).filter((x) => x <= t)), (r) => [Array.from({ length: r(8) }, () => 1 + r(20)).sort((x, y) => x - y), r(40)]],
  fewestCarts: [(a, t) => { const fits = runs(a).filter((x) => sum(x) >= t).map((x) => x.length); return fits.length ? Math.min(...fits) : 0; }, (r) => [Array.from({ length: 1 + r(8) }, () => 1 + r(9)), 1 + r(30)]],
  longestStretch: [(a, t) => Math.max(0, ...runs(a).filter((x) => sum(x) === t).map((x) => x.length)), (r) => [Array.from({ length: r(9) }, () => r(7) - 3), r(7) - 2]],
  paintedOver: [(a) => a.findIndex((_, i) => !a.includes(i)), (r) => { const n = 2 + r(8), gone = r(n), a = Array.from({ length: n }, (_, i) => i).filter((x) => x !== gone); a.splice(r(n), 0, a[r(n - 1)]); return [r(2) ? a : a.reverse()]; }],
  closestPackage: [(a, t) => a.map((x, i) => [Math.abs(x - t), i]).sort(([p, i], [q, j]) => p - q || i - j)[0][1], (r) => [Array.from({ length: 1 + r(8) }, () => r(20)), r(24)]],
  firstDouble: [(a, t) => a.findIndex((x, i) => x === t && a[i + 1] === t), (r) => [Array.from({ length: r(9) }, () => r(3)), r(3)]],
  trailLength: [(a, t) => (a.includes(t) ? a.lastIndexOf(t) - a.indexOf(t) + 1 : 0), (r) => [Array.from({ length: r(9) }, () => r(4)), r(4)]],
  differentUpTo: [(a, t) => new Set(a.filter((x) => x <= t)).size, (r) => [Array.from({ length: r(9) }, () => r(9)).sort((x, y) => x - y), r(10)]],
  skippedTomb: [(a) => Array.from({ length: a.length + 1 }, (_, i) => i).find((x) => !a.includes(x))!, (r) => { const n = 1 + r(12), gone = r(n + 1); return [Array.from({ length: n }, (_, i) => (i < gone ? i : i + 1))]; }],
  lastWell: [(a, t) => a.lastIndexOf(t), (r) => [Array.from({ length: r(10) }, () => r(6)).sort((x, y) => x - y), r(7)]],
  highestDune: [(a) => a.indexOf(Math.max(...a)), (r) => { const up = 1 + r(6), a = Array.from({ length: up }, (_, i) => i * 4); for (let k = r(6); k > 0; k--) a.push(a.at(-1)! - 1 - r(5)); return [a]; }],
  biggestCup: [(a, t) => Math.max(0, ...Array.from({ length: Math.max(...a) }, (_, i) => i + 1).filter((s) => sum(a.map((x) => Math.floor(x / s))) >= t)), (r) => [Array.from({ length: 1 + r(6) }, () => 1 + r(25)), 1 + r(12)]],
  // Sorting Volcano
  longestCalm: [(a) => Math.max(0, ...runs(a).filter((x) => x.every((v, i) => !i || x[i - 1] <= v)).map((x) => x.length)), (r) => [some(r, 9, 6)]],
  // Each pass carries every small stone one place to the left, so the one with the most bigger stones before it decides.
  countPasses: [(a) => Math.max(0, ...a.map((v, i) => a.slice(0, i).filter((x) => x > v).length)), (r) => [some(r, 9, 7)]],
  heatOfCoolest: [(a, t) => sum(up(a).slice(0, t)), (r) => { const a = some(r, 9, 12); return [a, r(a.length + 1)]; }],
  sumOfMiddles: [(a) => sum(a.map((_, i) => up(a.slice(0, i + 1))[(i + 1) >> 1])), (r) => [some(r, 9, 9)]],
  sharedStones: [(a, t) => a.slice(0, t).filter((x) => a.slice(t).includes(x)).length, (r) => { const one = () => up([...new Set(some(r, 9, 12))]), left = one(); return [[...left, ...one()], left.length]; }],
  sizeOfRank: [(a, t) => up([...new Set(a)]).reverse()[t - 1] ?? -1, (r) => [some(r, 9, 7).map((x) => x + 1), 1 + r(5)]],
  middleChill: [(a) => up(a)[a.length >> 1], (r) => [[r(41) - 20, ...some(r, 9, 41).map((x) => x - 20)]]],
  hoursLit: [(a) => new Set(a.flatMap((s, i) => (i % 2 ? [] : Array.from({ length: a[i + 1] - s }, (_, k) => s + k)))).size, (r) => [some(r, 6, 15).flatMap((s) => [s, s + 1 + r(6)])]],
  // Queue City
  frontAfterTickets: [(a) => { let line: number[] = []; for (const x of a) line = x > 0 ? [...line, x] : x === 0 ? line.slice(1) : [...line.slice(1), ...line.slice(0, 1)]; return line[0] ?? -1; }, (r) => [some(r, 14, 9).map((x) => (x < 2 ? 0 : x < 5 ? -1 : 1 + r(20)))]],
  wagonAfterReverse: [(a, t) => { const ring = [...a]; for (let i = 0; i < t; i++) ring.unshift(ring.pop()!); return ring[0]; }, (r) => [[r(50), ...some(r, 8, 50)], r(40)]],
  treatedAgain: [(a, t) => { let all = up(a); for (let i = 1; i < t; i++) all = up([all[0] * 2, ...all.slice(1)]); return all[0]; }, (r) => [[1 + r(20), ...some(r, 7, 20).map((x) => x + 1)], 1 + r(20)]],
  wakeCaptain: [(a, t) => a.find((x, i) => a.slice(0, i + 1).filter((y) => y > x - t).length === 3) ?? -1, (r) => [up(some(r, 9, 40)), 1 + r(12)]],
  widestFlicker: [(a, t) => Math.max(...runs(a).filter((x) => x.length === t).map((x) => Math.max(...x) - Math.min(...x))), (r) => { const a = [r(20), ...some(r, 9, 20)]; return [a, 1 + r(a.length)]; }],
  // Hash Harbour
  placesOpened: [(a) => sum(a.map((c, i) => { if (c < 0) return 0; let at = c % a.length, n = 1; while (at !== i) { at = (at + 1) % a.length; n++; } return n; })), (r) => [some(r, 9, 40).map((x) => (x < 8 ? -1 : x))]],
  firstToFill: [(a, t) => a.find((x, i) => a.slice(0, i + 1).filter((y) => y === x).length === t) ?? -1, (r) => [some(r, 12, 5).map((x) => x + 1), 1 + r(4)]],
  warehousesNeeded: [(a, t) => Array.from({ length: 200 }, (_, i) => i + t).find((n) => new Set(a.map((x) => x % n)).size === a.length)!, (r) => [[...new Set(some(r, 9, 40))], 1 + r(12)]],
  pairsOfWeight: [(a, t) => sum(a.map((x, i) => a.slice(i + 1).filter((y) => x + y === t).length)), (r) => [some(r, 10, 6), r(12)]],
  countFleets: [(a) => up([...new Set(a)]).filter((x) => a.includes(x + 1) && !a.includes(x - 1)).length, (r) => [some(r, 12, 20).map((x) => x - 5)]],
  // Recursion Mountains
  echoTurned: [(a) => sum(a.map((x, i) => (i % 2 ? -x : x))) + 0, (r) => [some(r, 9, 20).map((x) => x - 8)]],
  callsTwice: [(a) => Number([...a, ...[...a].reverse()].join("") || "0"), (r) => [some(r, 5, 10)]],
  waysWithRope: [(a) => (a.length > 15 ? undefined : picks(a.length).filter((p) => p.includes(0) && p.includes(a.length - 1) && p.every((x, i) => !i || x - p[i - 1] <= 2) && p.filter((x) => a[x] === 0).length <= 1).length), (r) => [[1, ...some(r, 8, 3).map((x) => Math.min(1, x))]]],
  fewestPieces: [(a, t) => { if (a.length > 15) return undefined; const fits = picks(a.length).filter((p) => sum(p.map((i) => a[i])) === t).map((p) => p.length); return fits.length ? Math.min(...fits) : -1; }, (r) => [some(r, 8, 9).map((x) => x + 1), r(25)]],
  safeCircles: [(a, t) => orders(a).filter((o) => o.every((x, i) => Math.abs(x - o[(i + 1) % o.length]) <= t)).length, (r) => [[...new Set([r(12), ...some(r, 5, 12)])], r(9)]],
  longestRoute: [(a, w) => { let best = 0; const go = (path: number[]) => { const at = path.at(-1)!; if (at === a.length - 1) { best = Math.max(best, path.length); return; } for (const next of [at + w, at - w, ...((at + 1) % w ? [at + 1] : []), ...(at % w ? [at - 1] : [])]) if (a[next] === 1 && !path.includes(next)) go([...path, next]); }; if (a[0] === 1) go([0]); return best; }, (r) => { const w = 1 + r(3); return [Array.from({ length: w * (1 + r(3)) }, () => Math.min(1, r(4))), w]; }],
  // Dynamic Programming Kingdom
  fewestJumps: [(a, t) => { let now = new Set([0]); for (let n = 0; n <= t; n++) { if (now.has(t)) return n; now = new Set([...now].flatMap((x) => a.map((j) => x + j)).filter((x) => x <= t)); } return -1; }, (r) => [[...new Set([1 + r(9), ...some(r, 4, 9).map((x) => x + 1)])], r(30)]],
  goldInRing: [(a) => Math.max(...picks(a.length).filter((p) => p.length < 2 || p.every((x) => !p.includes((x + 1) % a.length))).map((p) => sum(p.map((i) => a[i])))), (r) => [some(r, 9, 12)]],
  fullestEndless: [(a, t) => { const got = new Set([0]); for (const x of got) for (const b of a) if (x + b <= t) got.add(x + b); return Math.max(...got); }, (r) => [some(r, 5, 12).map((x) => x + 3), r(40)]],
  richestClimb: [(a) => (a.length > 15 ? undefined : Math.max(...picks(a.length).map((p) => p.map((i) => a[i])).filter((c) => c.every((x, i) => !i || c[i - 1] < x)).map(sum))), (r) => [some(r, 9, 12).map((x) => x + 1)]],
  fairWays: [(a) => (a.length > 15 ? undefined : picks(a.length).filter((p) => 2 * sum(p.map((i) => a[i])) === sum(a)).length), (r) => [[1 + r(6), ...some(r, 8, 6).map((x) => x + 1)]]],
  // Greedy Kingdom
  foreignCoins: [(a, t) => { let now = new Set([0]); for (let n = 0; ; n++) { if (now.has(t)) return n; now = new Set([...now].flatMap((x) => a.map((c) => x + c)).filter((x) => x <= t)); } }, (r) => [up([...new Set([1, ...some(r, 5, 15).map((x) => x + 1)])]), r(40)]],
  goodStones: [(a) => { const can = (i: number): boolean => i >= a.length - 1 || Array.from({ length: a[i] }, (_, k) => i + k + 1).some(can); return a.filter((_, i) => can(i)).length; }, (r) => [[r(4), ...some(r, 8, 4)]]],
  picturesNeeded: [(a) => { const shows = a.flatMap((s, i) => (i % 2 ? [] : [[s, a[i + 1]]])), ends = [...new Set(shows.map((s) => s[1]))]; if (ends.length > 12) return undefined; return Math.min(...picks(ends.length).filter((p) => shows.every(([s, e]) => p.some((i) => s <= ends[i] && ends[i] <= e))).map((p) => p.length)); }, (r) => [some(r, 7, 12).flatMap((s) => [s, s + 1 + r(5)])]],
  boatsThatRow: [(a, t) => { const best = (left: number[]): number => (left.length < 2 ? 0 : Math.max(best(left.slice(1)), ...left.slice(1).map((x, i) => (left[0] + x >= t ? 1 + best(left.slice(1).filter((_, k) => k !== i)) : 0)))); return best(a); }, (r) => [some(r, 7, 12).map((x) => x + 1), 1 + r(20)]],
  waterToBring: [(a) => { for (let w = 0; ; w++) { let water = w; if (a.every((x) => (water += x) >= 0)) return w; } }, (r) => [some(r, 9, 12).map((x) => x - 6)]],
  // Bit Lighthouse
  lampsSwitched: [(a) => sum(a.slice(1).map((x, i) => bin(x).filter((b, k) => b !== bin(a[i])[k]).length)), (r) => [some(r, 9, 300)]],
  lonelyAmongThree: [(a) => a.find((x) => a.filter((y) => y === x).length === 1)!, (r) => { const all = [...new Set([r(1000001), ...some(r, 4, 60)])]; return [shuffled(r, [all[0], ...all.slice(1).flatMap((x) => [x, x, x])])]; }],
  unbrokenSignals: [(a) => a.filter((x) => /^1+$/.test(x.toString(2))).length, (r) => [some(r, 12, 40)]],
  completePairs: [(a, t) => sum(a.map((x, i) => a.slice(i + 1).filter((y) => bin(x).slice(-t).every((b, k) => b === "1" || bin(y).slice(-t)[k] === "1")).length)), (r) => { const t = 1 + r(4); return [some(r, 9, 2 ** t), t]; }],
  smallerSilent: [(a) => Array.from({ length: a.length + 2 }, (_, i) => i).find((x) => !a.includes(x))!, (r) => { const all = shuffled(r, Array.from({ length: 2 + r(12) }, (_, i) => i)); return [all.slice(2)]; }],
  // Complexity Citadel
  aheadForGood: [(a) => { const ns = Array.from({ length: 50 }, (_, i) => i + 1); return ns.filter((n) => a.some((b) => 2 ** n <= b * n * n)).at(-1)! + 1; }, (r) => [[1 + r(5000), ...some(r, 5, 5000).map((x) => x + 1)]]],
  closeTwins: [(a, t) => sum(a.map((x, i) => a.filter((y, j) => j > i && x === y && j - i <= t).length)), (r) => [some(r, 12, 4), r(6)]],
  // In binary, every digit after the first costs a halving, and every 1 among them a step down first.
  movesDown: [(a) => sum(a.map((x) => { const rest = x.toString(2).slice(1); return rest.length + [...rest].filter((b) => b === "1").length; })), (r) => [some(r, 7, 5000).map((x) => x + 1)]],
  listsWithoutCopy: [(a) => a.filter((x) => a.indexOf(x) === a.lastIndexOf(x)).length, (r) => [up(some(r, 12, 9))]],
  // String Woods. The letters are still numbers here.
  lettersToRepaint: [(a) => a.filter((x, i) => x !== a[a.length - 1 - i]).length / 2, (r) => [some(r, 10, 4).map((x) => x + 1)]],
  lettersToDrop: [(a) => { if (a.length > 8) return undefined; const good = picks(a.length).filter((p) => orders(p.map((i) => a[i])).some(mirrored)); return a.length - Math.max(...good.map((p) => p.length)); }, (r) => [some(r, 6, 4).map((x) => x + 1)]],
  copiesToCut: [(a, t) => { const from = (i: number): number => (i + t > a.length ? 0 : Math.max(from(i + 1), a.slice(0, t).every((x, k) => x === a[i + k]) ? 1 + from(i + t) : 0)); return a.length > 20 ? undefined : from(0); }, (r) => { const a = [1, ...some(r, 10, 2).map((x) => x + 1)]; return [a, 1 + r(Math.min(3, a.length))]; }],
  longestDuet: [(a) => Math.max(0, ...runs(a).filter((x) => new Set(x).size < 3).map((x) => x.length)), (r) => [some(r, 11, 4).map((x) => x + 1)]],
  countEchoes: [(a) => runs(a).filter(mirrored).length, (r) => [some(r, 10, 3).map((x) => x + 1)]],
  // Linked List Riverlands. The numbers say which stone comes next.
  countFalls: [(a) => { const p = path(a); return p.filter((x, i) => i && x < p[i - 1]).length; }, (r) => [river(r, false)]],
  beforeTheFlood: [(a, t) => path(a).filter((x) => x < t).join(" -> "), (r) => [river(r, false), r(9)]],
  turnTheFirst: [(a, t) => { const p = path(a); return [...p.slice(0, t).reverse(), ...p.slice(t)].join(" -> "); }, (r) => [river(r, false), 1 + r(8)]],
  loopLength: [(a) => { const p = path(a), back = a[p.at(-1)!] ?? -1; return back < 0 ? 0 : p.length - p.indexOf(back); }, (r) => [river(r, r(4) > 0)]],
  closeTheMouth: [(a) => path(a).join(" -> "), (r) => [river(r, r(4) > 0)]],
  // Stack Fortress
  highestTower: [(a) => { let tower: number[] = [], most = 0; for (const x of a) { tower = x ? [...tower, x] : tower.slice(0, -1); most = Math.max(most, tower.length); } return most; }, (r) => [some(r, 14, 6)]],
  wrongGate: [(a) => {
    // Takes matching neighbours away until nothing changes. What is left shows the mistake.
    let left = a.map((x, i) => [x, i]);
    for (let k = 0; k + 1 < left.length; k++) if (left[k][0] > 0 && left[k][0] === -left[k + 1][0]) { left = [...left.slice(0, k), ...left.slice(k + 2)]; k = -1; }
    return (left.find(([x]) => x < 0) ?? left[0] ?? [0, -1])[1];
  }, (r) => [some(r, 9, 4).flatMap((x) => (x < 3 ? [x + 1, -(r(6) ? x + 1 : 1 + r(3))] : [1, 2, -2, -1]))]],
  readLosses: [(a) => { const read = (end: number): [number, number] => { if (a[end] >= 0) return [a[end], end - 1]; const [b, i] = read(end - 1), [c, k] = read(i); return [a[end] === -1 ? c + b : c - b, k]; }; return read(a.length - 1)[0]; }, (r) => { const note = (deep: number): number[] => (deep && r(3) ? [...note(deep - 1), ...note(deep - 1), -1 - r(2)] : [r(20)]); return [note(3)]; }],
  signalsAround: [(a) => sum(a.map((x, i) => { for (let k = 1; k < a.length; k++) if (a[(i + k) % a.length] > x) return k; return 0; })), (r) => [some(r, 10, 9)]],
  squareBanner: [(a) => Math.max(0, ...runs(a).map((x) => Math.min(x.length, ...x))), (r) => [some(r, 10, 7)]],
  // Tree Kingdom. A tree is written floor by floor, with -1 for an empty place.
  shortestLine: [(a) => { const ends = nodesOf(a).filter((i) => !kids(a, i).length); return ends.length ? Math.min(...ends.map((i) => line(i).length)) : 0; }, (r) => [bush(r, nameAt)]],
  westToEast: [(a) => nodesOf(a).sort((i, k) => across(i) - across(k)).map((i) => wordOf(a[i])).join(" "), (r) => [bush(r, nameAt)]],
  eastView: [(a) => { const last = new Map<number, number>(); for (const i of nodesOf(a)) last.set(line(i).length, a[i]); return sum([...last.values()]); }, (r) => [bush(r)]],
  nextFruit: [(a, t) => { const later = up(a.filter((x) => x > t)); return later.length ? wordOf(later[0]) : ""; }, (r) => { const n = 2 ** r(4) - 1, all = up([...new Set(Array.from({ length: 40 }, () => nameAt(r(300) * 7)))]).slice(0, n), out: number[] = []; const hang = (i: number, low: number, high: number) => { if (low > high) return; const mid = (low + high) >> 1; out[i] = all[mid]; hang(2 * i + 1, low, mid - 1); hang(2 * i + 2, mid + 1, high); }; hang(0, 0, n - 1); return [out, r(2) && n ? all[r(n)] : nameAt(r(300) * 7)]; }],
  supportsNeeded: [(a) => nodesOf(a).filter((i) => Math.abs(tall(a, 2 * i + 1) - tall(a, 2 * i + 2)) > 1).length, (r) => [bush(r)]],
  mostHoney: [(a) => { const all = nodesOf(a); return all.length > 14 ? undefined : Math.max(...picks(all.length).map((p) => p.map((k) => all[k])).filter((p) => p.every((i) => !i || !p.includes((i - 1) >> 1))).map((p) => sum(p.map((i) => a[i])))); }, (r) => [bush(r).slice(0, 11)]],
  // Trie Grove
  lanternsNeeded: [(a) => { const all = a.map(lowOf); return starts(all).filter((s) => new Set(all.filter((w) => w.startsWith(s) && w.length > s.length).map((w) => w[s.length])).size > 1).length; }, (r) => [names(r, 7)]],
  lettersThatFit: [(a, t) => { const typed = lowOf(t); return starts([typed]).filter((s) => !s || a.some((w) => lowOf(w).startsWith(s))).length - 1; }, (r) => [names(r, 6), name(r)]],
  closestNames: [(a) => Math.max(0, ...a.flatMap((x, i) => a.slice(i + 1).map((y) => starts([lowOf(x)]).filter((s) => lowOf(y).startsWith(s)).length - 1))), (r) => [names(r, 7)]],
  countNearly: [(a, t) => a.filter((x) => lowOf(x).length === lowOf(t).length && [...lowOf(x)].filter((c, i) => c !== lowOf(t)[i]).length < 2).length, (r) => [names(r, 9), name(r)]],
  mostAlike: [(a) => (a.length < 2 ? 0 : Math.min(...a.flatMap((x, i) => a.slice(i + 1).map((y) => x ^ y)))), (r) => [some(r, 8, 1024)]],
  // Graph Empire
  busiestTown: [(a) => { const n = pairs(a), towns = up([...new Set(a)]), size = (t: number) => towns.filter((x) => n.some(([p, q]) => (p === t && q === x) || (q === t && p === x))).length, most = Math.max(0, ...towns.map(size)); return towns.find((t) => size(t) === most) ?? -1; }, (r) => [some(r, 9, 6).flatMap((x) => [x, (x + 1 + r(5)) % 6])]],
  shortestWays: [(a, t) => { const n = pairs(a), ways: number[] = []; if (a.length > 40) return undefined; const go = (p: number[]) => { const at = p.at(-1)!; if (at === t) { ways.push(p.length); return; } for (const [x, y] of n) for (const [from, to] of [[x, y], [y, x]]) if (from === at && !p.includes(to)) go([...p, to]); }; go([0]); return ways.filter((x) => x === Math.min(...ways)).length; }, (r) => [picks(6).filter((p) => p.length === 2).filter(() => r(2)).flat(), r(6)]],
  largestGroup: [(a, t) => { const group = Array.from({ length: t }, (_, i) => i); for (let k = 0; k < t; k++) for (const [x, y] of pairs(a)) group[x] = group[y] = Math.min(group[x], group[y]); return Math.max(0, ...group.map((g) => group.filter((x) => x === g).length)); }, (r) => { const n = r(9); return [n ? Array.from({ length: 2 * r(7) }, () => r(n)) : [], n]; }],
  // The lowest price whose roads alone are enough to get there.
  lowestPass: [(a, t) => { const all = Array.from({ length: a.length / 3 }, (_, i) => a.slice(3 * i, 3 * i + 3)); return [0, ...up(all.map((x) => x[2]))].find((most) => { const got = new Set([0]); for (let k = 0; k < 9; k++) for (const [x, y, p] of all) if (p <= most && (got.has(x) || got.has(y))) { got.add(x); got.add(y); } return got.has(t); }) ?? -1; }, (r) => [some(r, 9, 6).flatMap((x) => [x, (x + 1 + r(5)) % 6, 1 + r(12)]), r(6)]],
  // The longest chain of permits that wait for each other. In a circle it never ends.
  daysToSign: [(a, t) => { const n = pairs(a), days = Array.from({ length: t }, () => 1); for (let k = 0; k <= t; k++) for (const [x, y] of n) if (days[y] <= days[x]) { if (k === t) return -1; days[y] = days[x] + 1; } return Math.max(0, ...days); }, (r) => { const n = r(8); return [n < 2 ? [] : some(r, 7, n).flatMap((x) => { const y = (x + 1 + r(n - 1)) % n; return r(5) ? [Math.min(x, y), Math.max(x, y)] : [x, y]; }), n]; }],
};
