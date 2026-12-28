// The rules of The Shield Tower: a game about stacks. No drawing here.
// Shields come off a cart and wait on towers, and only the top of a tower can be touched.

export const WAVES = 8;
export const ROOM = 5;
export const HEARTS = 3;

export type Event = "lift" | "put" | "full" | "empty" | "served" | "wrong" | "late" | "wave" | "won" | "lost";
export type Game = {
  phase: "playing" | "between" | "won" | "lost";
  wave: number;
  hearts: number;
  score: number;
  /** Without a clock, nobody loses patience. */
  relaxed: boolean;
  /** The next shield is first. */
  cart: number[];
  /** The top is last. */
  towers: number[][];
  held: { shield: number; from: number | "cart" } | null;
  /** What the captain wants, in order. */
  orders: number[];
  /** Milliseconds of patience left, out of `patience`. */
  left: number;
  patience: number;
  /** Shields moved from one tower to another in this wave: work that a better pile would have saved. */
  digs: number;
  /** The last few moves, written the way code would say them. */
  log: string[];
  last: { event: Event; count: number };
};
type Random = () => number;

export const towerName = (i: number) => "ABC"[i];
export const towersIn = (wave: number) => (wave <= 4 ? 2 : 3);
export const shieldsIn = (wave: number) => Math.min(9, wave + 2);
export const patienceIn = (wave: number) => Math.max(8000, 17000 - 1300 * (wave - 1));

function shuffled(list: number[], random: Random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

type Deal = { cart: number[]; orders: number[] };
/** The orders come from really piling the shields up, so a tidy player never has to dig. */
function draw(wave: number, random: Random): Deal {
  const n = shieldsIn(wave), towers: number[][] = Array.from({ length: towersIn(wave) }, () => []), orders: number[] = [];
  const cart = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9], random).slice(0, n);
  for (let next = 0; orders.length < n; ) {
    const free = towers.filter((t) => t.length < ROOM), full = towers.filter((t) => t.length);
    if (next < n && free.length && (!full.length || random() < 0.85)) free[Math.floor(random() * free.length)].push(cart[next++]);
    else orders.push(full[Math.floor(random() * full.length)].pop()!);
  }
  return { cart, orders };
}
/** How many shields lie on top of one that is wanted sooner, when they are put down without thinking. */
function mess({ cart, orders }: Deal, count: number, random: Random): number {
  let bad = 0;
  for (let go = 0; go < 12; go++) {
    const towers: number[][] = Array.from({ length: count }, () => []);
    let wanted = 0;
    for (const shield of cart) {
      const rank = orders.indexOf(shield), free = towers.filter((t) => t.length < ROOM);
      if (rank === wanted) wanted++;
      else { const t = free[Math.floor(random() * free.length)]; if (t.some((x) => x < rank)) bad++; t.push(rank); }
      for (let t; (t = towers.find((x) => x.at(-1) === wanted)); wanted++) t.pop();
    }
  }
  return bad;
}
/** A cart and its orders. Later waves pick from more hands, and keep the one that punishes careless piles the most. */
export function deal(wave: number, random: Random = Math.random): Deal {
  const hands = Array.from({ length: 2 + wave * 6 }, () => { const hand = draw(wave, random); return { hand, bad: mess(hand, towersIn(wave), random) }; });
  return hands.reduce((a, b) => (b.bad > a.bad ? b : a)).hand;
}

function begin(g: Game, wave: number, random: Random): Game {
  const { cart, orders } = deal(wave, random), patience = patienceIn(wave);
  // The first order gets extra time, because the cart has to be unloaded.
  return { ...g, phase: "playing", wave, cart, orders, towers: Array.from({ length: towersIn(wave) }, () => []), held: null, patience, left: patience + cart.length * 1800, digs: 0, log: [] };
}
export const newGame = (relaxed = false, random: Random = Math.random): Game =>
  begin({ phase: "playing", wave: 1, hearts: HEARTS, score: 0, relaxed, cart: [], towers: [], held: null, orders: [], left: 0, patience: 1, digs: 0, log: [], last: { event: "wave", count: 0 } }, 1, random);
export const nextWave = (g: Game, random: Random = Math.random): Game => (g.phase === "between" ? say(begin(g, g.wave + 1, random), "wave") : g);

const say = (g: Game, event: Event): Game => ({ ...g, last: { event, count: g.last.count + 1 } });
const write = (g: Game, line: string) => [...g.log, line].slice(-4);

/** Lifts the next shield off the cart. */
export function takeFromCart(g: Game): Game {
  if (g.phase !== "playing") return g;
  if (g.held) return say(g, "full");
  if (!g.cart.length) return say(g, "empty");
  return say({ ...g, cart: g.cart.slice(1), held: { shield: g.cart[0], from: "cart" } }, "lift");
}

/** With a full hand this is a push, with an empty hand a pop. */
export function touchTower(g: Game, i: number): Game {
  const tower = g.towers[i];
  if (g.phase !== "playing" || !tower) return g;
  if (!g.held) {
    if (!tower.length) return say(g, "empty");
    const shield = tower[tower.length - 1];
    return say({ ...g, held: { shield, from: i }, towers: g.towers.map((t, k) => (k === i ? t.slice(0, -1) : t)), log: write(g, `${towerName(i)}.pop()   // ${shield}`) }, "lift");
  }
  if (tower.length >= ROOM) return say(g, "full");
  const { shield, from } = g.held;
  return say({ ...g, held: null, towers: g.towers.map((t, k) => (k === i ? [...t, shield] : t)), digs: g.digs + (from !== "cart" && from !== i ? 1 : 0), log: write(g, `${towerName(i)}.push(${shield})`) }, "put");
}

export const tidyBonus = (g: Game) => (g.digs ? 0 : shieldsIn(g.wave) * 50);

/** Hands the lifted shield to the captain. */
export function give(g: Game): Game {
  if (g.phase !== "playing") return g;
  if (!g.held) return say(g, "empty");
  if (g.held.shield !== g.orders[0]) return say({ ...g, left: g.relaxed ? g.left : Math.max(1, g.left - g.patience * 0.2) }, "wrong");
  const speed = g.relaxed ? 0 : Math.min(1, g.left / g.patience);
  const next: Game = { ...g, held: null, orders: g.orders.slice(1), left: g.patience, score: g.score + 100 + Math.round(speed * 50) };
  if (next.orders.length) return say(next, "served");
  const done = { ...next, score: next.score + tidyBonus(next) };
  return g.wave === WAVES ? say({ ...done, phase: "won" }, "won") : say({ ...done, phase: "between" }, "served");
}

/** Time passes. An empty patience bar costs a heart, and the captain calms down again. */
export function tick(g: Game, ms: number): Game {
  if (g.phase !== "playing" || g.relaxed) return g;
  if (g.left > ms) return { ...g, left: g.left - ms };
  const hearts = g.hearts - 1;
  return hearts ? say({ ...g, hearts, left: g.patience }, "late") : say({ ...g, hearts: 0, left: 0, phase: "lost" }, "lost");
}

/** True when a push here would cover a shield that is wanted sooner. */
export const buries = (g: Game, i: number, shield: number) => g.towers[i].some((x) => g.orders.indexOf(x) < g.orders.indexOf(shield));
