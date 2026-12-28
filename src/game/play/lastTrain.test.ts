// The Last Train can always be won, and its lines are real queues.
import { describe, expect, it } from "vitest";
import { BAG, HEARTS, ROOM, WAVES, deal, gatesIn, newGame, nextWave, send, tick, travellersIn, waitIn, type Game, type Traveller } from "./lastTrain";

const dice = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const who = (id: number, bags: number, due = 1e6): Traveller => ({ id, name: `P${id}`, bags, work: bags * BAG, at: 0, due, missed: false });
const lowest = (g: Game, of: (line: Traveller[]) => number) => g.lines.reduce((best, l, i) => (of(l) < of(g.lines[best]) ? i : best), 0);
/** Plays all waves with a second of thinking for each traveller, and counts the missed trains. */
function play(seed: number, pick: (g: Game) => number): number {
  const random = dice(seed);
  let missed = 0;
  for (let g = newGame(false, random); ; g = nextWave(g, random)) {
    let seen = -1, since = 0;
    while (g.phase === "playing") {
      const first = g.waiting[0];
      if (first && first.id !== seen) { seen = first.id; since = g.time; }
      if (first && g.time - since >= 1000) g = send(g, pick(g));
      g = tick({ ...g, hearts: 99 }, 100);
    }
    missed += g.missed;
    if (g.phase === "won") return missed;
  }
}

describe("The Last Train", () => {
  it("can be won without missing a train by counting bags", () => {
    for (let seed = 1; seed <= 25; seed++) expect(play(seed * 7, (g) => lowest(g, waitIn)), `seed ${seed}`).toBe(0);
  });
  it("beats a player who only counts heads", () => {
    let missed = 0;
    for (let seed = 1; seed <= 10; seed++) missed += play(seed * 7, (g) => lowest(g, (l) => l.length));
    expect(missed / 10).toBeGreaterThan(HEARTS);
  });
  it("sends the right number of travellers, in order", () => {
    for (let wave = 1; wave <= WAVES; wave++) { const people = deal(wave, dice(wave)); expect(people).toHaveLength(travellersIn(wave)); expect(people.every((p, i) => !i || p.at > people[i - 1].at)).toBe(true); }
    expect([gatesIn(1), gatesIn(WAVES)]).toEqual([2, 3]);
  });
  it("serves only the front, and nobody overtakes", () => {
    let g: Game = { ...newGame(), coming: [], waiting: [who(1, 2), who(2, 1), who(3, 1)] };
    g = send(send(send(g, 0), 0), 1);
    expect(g.lines.map((l) => l.map((t) => t.id))).toEqual([[1, 2], [3]]);
    g = tick(g, BAG);
    // The 3 is through. The 2 has just as little to carry, but stands behind the 1.
    expect(g.lines.map((l) => l.map((t) => t.id))).toEqual([[1, 2], []]);
    expect(g.lines[0][1].work).toBe(BAG);
    g = tick(g, BAG);
    expect(g.lines[0].map((t) => t.id)).toEqual([2]);
    expect(g.log.at(-1)).toBe('A.dequeue()   // P1');
  });
  it("takes a heart for a missed train, and leaves the traveller in line for a refund", () => {
    const g = tick({ ...newGame(), coming: [], lines: [[who(1, 5, 1000), who(2, 1)], []] }, 1100);
    expect([g.hearts, g.missed]).toEqual([HEARTS - 1, 1]);
    expect(g.lines[0].map((t) => t.id)).toEqual([1, 2]);
    expect(g.lines[0][0]).toMatchObject({ missed: true, bags: 1 });
    expect(tick(g, BAG).score).toBe(0);
    expect(tick({ ...newGame(), hearts: 1, coming: [], waiting: [who(1, 1, 50)] }, 100).phase).toBe("lost");
  });
  it("stops the clock without a rush, while somebody waits", () => {
    const g: Game = { ...newGame(true), coming: [who(2, 1)], waiting: [who(1, 1, 500)] };
    expect(tick(g, 1e5)).toBe(g);
    expect(tick(send(g, 0), 100).time).toBe(100);
  });
  it("refuses a full line and an empty entrance", () => {
    const full: Game = { ...newGame(), waiting: [who(9, 1)], lines: [Array.from({ length: ROOM }, (_, i) => who(i, 1)), []] };
    expect(send(full, 0)).toMatchObject({ waiting: [{ id: 9 }], last: { event: "full" } });
    expect(send({ ...full, waiting: [] }, 1).last.event).toBe("empty");
  });
});
