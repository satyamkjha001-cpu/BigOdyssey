// For the tests only: slow answers to the tasks with changed rules. They try everything, straight from the words of the task.
type Slow = (a: number[], t: number) => number | string;
/** A slow answer, and a maker of random input for it. */
type Check = [slow: Slow, make: (r: (n: number) => number) => [list: number[], target?: number]];
type Dice = (n: number) => number;
const runs = (a: number[]) => a.flatMap((_, i) => a.slice(i).map((_, k) => a.slice(i, i + k + 1)));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const up = (a: number[]) => [...a].sort((x, y) => x - y);
/** Fewer than `most` numbers, each below `below`. */
const some = (r: Dice, most: number, below: number) => Array.from({ length: r(most) }, () => r(below));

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
};
