// The rules of The Last Train: a game about queues. No drawing here.
// Travellers join the back of a line, gates serve whoever is at the front, and nobody overtakes.

export const WAVES = 8;
export const HEARTS = 5;
export const ROOM = 6;
/** How long a gate needs for one bag. */
export const BAG = 2000;
const NAMES = ["Ana", "Bo", "Cy", "Dee", "Eli", "Fay", "Gus", "Hal", "Ida", "Jo", "Kit", "Leo", "Mo", "Nan"];
/** Quick hands need about this long to send a new traveller to a gate. */
const REACT = 1100;

export type Traveller = { id: number; name: string; bags: number; /** Milliseconds of work left at the gate. */ work: number; /** When they walk in, and when their train leaves, on the clock of the wave. */ at: number; due: number; missed: boolean };
export type Event = "came" | "join" | "full" | "empty" | "served" | "late" | "wave" | "clear" | "won" | "lost";
export type Game = {
  phase: "playing" | "between" | "won" | "lost";
  wave: number;
  hearts: number;
  score: number;
  /** The clock stands still while somebody waits to be sent to a gate. */
  relaxed: boolean;
  time: number;
  /** Not here yet, then at the entrance, then in a line. The front is always first. */
  coming: Traveller[];
  waiting: Traveller[];
  lines: Traveller[][];
  /** Trains missed in this wave. */
  missed: number;
  log: string[];
  last: { event: Event; count: number };
};
type Random = () => number;

export const gateName = (i: number) => "ABC"[i];
export const gatesIn = (wave: number) => (wave <= 3 ? 2 : 3);
export const travellersIn = (wave: number) => Math.min(NAMES.length, wave + 5);
const gapIn = (wave: number) => (wave <= 3 ? 2900 - wave * 200 : 2000 - (wave - 4) * 70);
const slackIn = (wave: number) => 5200 - wave * 300;

/** Sends everybody to a gate in turn, and says when each one is through. `choose` sees when each gate will be free, and how many people stand there. */
export function rehearse(people: Traveller[], gates: number, choose: (free: number[], heads: number[], now: number, who: Traveller) => number): { gate: number; end: number }[] {
  const free = Array<number>(gates).fill(0), ends: number[][] = free.map(() => []);
  let now = 0;
  return people.map((who) => {
    now = Math.max(who.at + REACT, now + 500);
    const gate = choose(free.map((f) => Math.max(0, f - now)), ends.map((e) => e.filter((x) => x > now).length), now, who);
    const end = (free[gate] = Math.max(now, free[gate]) + who.bags * BAG);
    ends[gate].push(end);
    return { gate, end };
  });
}
const least = (list: number[]) => list.indexOf(Math.min(...list));
export const fewestHeads = (_: number[], heads: number[]) => least(heads);
export const leastWork = (free: number[]) => least(free);

/** One group of travellers. Each train leaves shortly after a good player would have the traveller through, so every wave can be won. */
function draw(wave: number, random: Random): Traveller[] {
  let at = 400;
  const people = NAMES.slice(0, travellersIn(wave)).map((name, id): Traveller => {
    const bags = [1, 1, 1, 2, 2, 3, 4, 5][Math.floor(random() * 8)];
    const one = { id, name, bags, work: bags * BAG, at, due: 0, missed: false };
    at += gapIn(wave) * (0.7 + random() * 0.6);
    return one;
  });
  const ends = rehearse(people, gatesIn(wave), leastWork);
  return people.map((p, i) => ({ ...p, due: Math.round(ends[i].end + slackIn(wave) + (random() < 0.4 ? random() * 9000 : 0)) }));
}
const misses = (people: Traveller[], gates: number, choose: Parameters<typeof rehearse>[2]) => rehearse(people, gates, choose).filter((x, i) => x.end > people[i].due).length;

/** Later waves pick from more groups, and keep the one that is hardest for a player who only counts heads. */
export function deal(wave: number, random: Random = Math.random): Traveller[] {
  const groups = Array.from({ length: 1 + wave * 4 }, () => { const people = draw(wave, random); return { people, bad: misses(people, gatesIn(wave), fewestHeads) }; });
  return groups.reduce((a, b) => (b.bad > a.bad ? b : a)).people;
}

const say = (g: Game, event: Event): Game => ({ ...g, last: { event, count: g.last.count + 1 } });
const write = (g: Game, line: string) => [...g.log, line].slice(-4);

const begin = (g: Game, wave: number, random: Random): Game => ({ ...g, phase: "playing", wave, time: 0, coming: deal(wave, random), waiting: [], lines: Array.from({ length: gatesIn(wave) }, () => []), missed: 0, log: [] });
export const newGame = (relaxed = false, random: Random = Math.random): Game =>
  begin({ phase: "playing", wave: 1, hearts: HEARTS, score: 0, relaxed, time: 0, coming: [], waiting: [], lines: [], missed: 0, log: [], last: { event: "wave", count: 0 } }, 1, random);
export const nextWave = (g: Game, random: Random = Math.random): Game => (g.phase === "between" ? say(begin(g, g.wave + 1, random), "wave") : g);

/** Sends whoever is first at the entrance to the back of a line. */
export function send(g: Game, i: number): Game {
  const line = g.lines[i], who = g.waiting[0];
  if (g.phase !== "playing" || !line) return g;
  if (!who) return say(g, "empty");
  if (line.length >= ROOM) return say(g, "full");
  return say({ ...g, waiting: g.waiting.slice(1), lines: g.lines.map((l, k) => (k === i ? [...l, who] : l)), log: write(g, `${gateName(i)}.enqueue("${who.name}")`) }, "join");
}

export const CLEAN = 200;
/** Seconds until a train leaves. */
export const secondsLeft = (g: Game, t: Traveller) => Math.max(0, Math.ceil((t.due - g.time) / 1000));
/** Seconds of work that stand in a line. */
export const waitIn = (line: Traveller[]) => Math.ceil(line.reduce((sum, t) => sum + t.work, 0) / 1000);

export function tick(g: Game, ms: number): Game {
  // Small steps, so that a slow computer plays by the same rules.
  for (let rest = ms; rest > 0 && g.phase === "playing" && !(g.relaxed && g.waiting.length); rest -= 100) g = step(g, Math.min(100, rest));
  return g;
}
function step(g: Game, ms: number): Game {
  const time = g.time + ms, came = g.coming.filter((t) => t.at <= time);
  let next: Game = { ...g, time };
  if (came.length) next = say({ ...next, coming: g.coming.slice(came.length), waiting: [...g.waiting, ...came] }, "came");
  // Every gate works on the person at its front, and on nobody else.
  next = { ...next, lines: next.lines.map((l) => (l.length ? [{ ...l[0], work: l[0].work - ms }, ...l.slice(1)] : l)) };
  next.lines.forEach((l, i) => {
    if (!l.length || l[0].work > 0) return;
    const [who, ...others] = l, early = Math.max(0, who.due - time) / 1000;
    next = say({ ...next, score: next.score + (who.missed ? 0 : 100 + Math.min(50, Math.round(early * 5))), lines: next.lines.map((x, k) => (k === i ? others : x)), log: write(next, `${gateName(i)}.dequeue()   // ${who.name}`) }, "served");
  });
  // Whoever misses a train still stands in line, but only wants a refund: that is as quick as one bag.
  const late = (t: Traveller): Traveller => (t.missed || t.due > time ? t : { ...t, missed: true, bags: 1, work: Math.min(t.work, BAG) });
  const before = [...next.waiting, ...next.lines.flat()], count = before.filter((t) => !t.missed && t.due <= time).length;
  if (count) {
    const hearts = Math.max(0, next.hearts - count);
    next = say({ ...next, hearts, missed: next.missed + count, waiting: next.waiting.map(late), lines: next.lines.map((l) => l.map(late)), phase: hearts ? "playing" : "lost" }, hearts ? "late" : "lost");
  }
  if (next.phase !== "playing" || next.coming.length || next.waiting.length || next.lines.some((l) => l.length)) return next;
  const done = { ...next, score: next.score + (next.missed ? 0 : CLEAN) };
  return next.wave === WAVES ? say({ ...done, phase: "won" }, "won") : say({ ...done, phase: "between" }, "clear");
}
