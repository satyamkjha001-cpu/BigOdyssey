// The Shield Tower can always be won, and its rules are those of a real stack.
import { describe, expect, it } from "vitest";
import { HEARTS, ROOM, WAVES, buries, deal, give, newGame, nextWave, shieldsIn, takeFromCart, tick, touchTower, towersIn, type Game } from "./shieldTower";

/** The same numbers every time, so that a failure can be repeated. */
const dice = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const act = (g: Game, ...moves: ("cart" | "give" | number)[]) => moves.reduce((s, m) => (m === "cart" ? takeFromCart(s) : m === "give" ? give(s) : touchTower(s, m)), g);

/** Can this wave be cleared without moving a shield between towers? */
function tidy(cart: number[], orders: number[], towers: number[][], seen = new Set<string>()): boolean {
  if (!orders.length) return true;
  const k = JSON.stringify([cart.length, orders.length, towers]);
  if (seen.has(k)) return false;
  seen.add(k);
  if (cart[0] === orders[0] && tidy(cart.slice(1), orders.slice(1), towers, seen)) return true;
  const top = towers.findIndex((t) => t.at(-1) === orders[0]);
  if (top >= 0 && tidy(cart, orders.slice(1), towers.map((t, i) => (i === top ? t.slice(0, -1) : t)), seen)) return true;
  return !!cart.length && towers.some((t, i) => t.length < ROOM && tidy(cart.slice(1), orders, towers.map((u, j) => (i === j ? [...u, cart[0]] : u)), seen));
}
/** Piles shields up badly, then digs for every order. */
function clumsy(g: Game, random: () => number): Game {
  while (g.phase === "playing" && g.cart.length) { g = takeFromCart(g); const free = g.towers.flatMap((t, i) => (t.length < ROOM ? [i] : [])); g = touchTower(g, free[Math.floor(random() * free.length)]); }
  for (let n = 0; g.phase === "playing" && n < 500; n++) {
    const at = g.towers.findIndex((t) => t.includes(g.orders[0]));
    g = touchTower(g, at);
    g = g.held!.shield === g.orders[0] ? give(g) : touchTower(g, g.towers.findIndex((t, i) => i !== at && t.length < ROOM));
  }
  return g;
}

describe("The Shield Tower", () => {
  it("deals waves that a tidy player can clear without digging", () => {
    for (let wave = 1; wave <= WAVES; wave++) for (let seed = 1; seed <= 40; seed++) {
      const { cart, orders } = deal(wave, dice(seed * 97 + wave));
      expect(cart).toHaveLength(shieldsIn(wave));
      expect([...orders].sort()).toEqual([...cart].sort());
      expect(tidy(cart, orders, Array.from({ length: towersIn(wave) }, () => [])), `wave ${wave}, seed ${seed}`).toBe(true);
    }
  });
  it("makes a careless player dig more and more", () => {
    const digs = (wave: number) => { let sum = 0; for (let seed = 1; seed <= 60; seed++) { const random = dice(seed * 31), g = newGame(true, random); sum += clumsy({ ...g, ...deal(wave, random), wave, towers: Array.from({ length: towersIn(wave) }, () => []) }, random).digs; } return sum / 60; };
    expect(digs(WAVES)).toBeGreaterThan(4);
    expect(digs(WAVES)).toBeGreaterThan(digs(1) * 3);
  });
  it("never traps a clumsy player", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const random = dice(seed);
      let g = newGame(true, random);
      while (g.phase !== "won") { const was = g.wave; g = clumsy(g, random); expect(g.phase, `wave ${was}, seed ${seed}`).toBe(was === WAVES ? "won" : "between"); g = nextWave(g, random); }
    }
  });
  it("only ever touches the top", () => {
    const g = { ...newGame(true), cart: [1, 2, 3], orders: [3, 1, 2], towers: [[], []] };
    const full = act(g, "cart", 0, "cart", 0, "cart", 0);
    expect(full.towers).toEqual([[1, 2, 3], []]);
    expect(full.log).toEqual(["A.push(1)", "A.push(2)", "A.push(3)"]);
    const one = act(full, 0, "give");
    expect(one.orders).toEqual([1, 2]);
    expect(act(one, 0).held).toEqual({ shield: 2, from: 0 });
    // The 2 is in the way of the 1, so it has to be moved.
    const dug = act(one, 0, 1, 0, "give", 1, "give");
    expect([dug.phase, dug.digs]).toEqual(["between", 1]);
  });
  it("counts putting a shield back as no dig, and refuses what can't be done", () => {
    const g = { ...newGame(true), cart: [1], orders: [2, 1], towers: [[6, 3, 4, 5, 2], []] };
    expect(act(g, 0, 0).digs).toBe(0);
    expect(act(g, "cart", 0)).toMatchObject({ held: { shield: 1 }, last: { event: "full" } });
    expect(act(g, 1).last.event).toBe("empty");
    expect(act(g, "give").last.event).toBe("empty");
    expect(act(g, "cart", "give")).toMatchObject({ held: { shield: 1 }, orders: [2, 1], last: { event: "wrong" } });
    expect(buries(g, 0, 1)).toBe(true);
    expect(buries(g, 1, 1)).toBe(false);
  });
  it("takes a heart when patience runs out, and none without a clock", () => {
    let g = newGame(false);
    for (let i = 1; i < HEARTS; i++) { g = tick(g, 1e6); expect([g.phase, g.hearts]).toEqual(["playing", HEARTS - i]); }
    expect(tick(g, 1e6).phase).toBe("lost");
    expect(tick(newGame(true), 1e6).hearts).toBe(HEARTS);
  });
  it("pays more for speed and for a tidy pile", () => {
    const end = { cart: [], orders: [1], towers: [[1], []] };
    const tidyEnd = act({ ...newGame(false), ...end, left: 17000 }, 0, "give"), late = act({ ...newGame(false), ...end, left: 1000, digs: 2 }, 0, "give");
    expect(tidyEnd.score).toBe(100 + 50 + 150);
    expect(late.score).toBeLessThan(110);
  });
});
