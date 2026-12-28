// Runs a lab's algorithm on any input and keeps every step. No drawing here.
import type { Panel } from "@/game/lessons/frames";
import type { Film, Input, Lab, Shot } from "./types";

/** More steps than this can't be followed, and would slow the page down. */
export const MOST_SHOTS = 400;
export class TooLong extends Error {}

class Reel implements Film {
  readonly shots: Shot[] = [];
  at(line: number, text: string, panels: Panel[], vars: Record<string, string | number> = {}) {
    if (this.shots.length >= MOST_SHOTS) throw new TooLong();
    this.shots.push({ line, text, panels, vars });
  }
}
export type Run = { shots: Shot[]; answer: number };

/** What the Explore stage shows. */
export const sceneOf = (lab: Lab): Panel[] => lab.scene ?? filmOf(lab, lab.tries[0]).shots[0].panels.slice(0, 1);

/** Films the algorithm. The input must have passed `checkInput`. */
export function filmOf(lab: Lab, [list, target]: Input): Run {
  const reel = new Reel();
  const answer = lab.run(reel, [...list], target ?? 0);
  return { shots: reel.shots, answer };
}

/** Every place on the board that can be tapped: panel, then where in it. */
export function placesOf(panels: Panel[]): { id: string; tone?: string }[] {
  return panels.flatMap((p, k) =>
    p.kind === "net" ? p.nodes.map((n) => ({ id: `${k}:${n.id}`, tone: n.tone }))
    : p.kind === "grid" ? p.rows.flatMap((r, y) => r.map((c, x) => ({ id: `${k}:${y},${x}`, tone: c.tone })))
    : p.cells.map((c, i) => ({ id: `${k}:${i}`, tone: c.tone })));
}

/** One question of a duel: at this shot, where does the algorithm look next? */
export type Move = { shot: number; right: string[] };
/** Finds the moments where the algorithm turns to a new place that is already on the board. */
export function movesIn(shots: Shot[], most = 6): Move[] {
  const out: Move[] = [];
  for (let k = 0; k + 1 < shots.length && out.length < most; k++) {
    const here = placesOf(shots[k].panels), next = placesOf(shots[k + 1].panels);
    const lit = new Set(here.filter((p) => p.tone === "now").map((p) => p.id)), there = new Set(here.map((p) => p.id));
    const right = next.filter((p) => p.tone === "now" && !lit.has(p.id) && there.has(p.id)).map((p) => p.id);
    if (right.length && here.length > 1) out.push({ shot: k, right });
  }
  return out;
}

/** What a place on the board is, in words, for the explorer. */
export function describe(panels: Panel[], id: string): string {
  const [k, at] = [Number(id.slice(0, id.indexOf(":"))), id.slice(id.indexOf(":") + 1)], p = panels[k];
  if (!p) return "";
  const and = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
  if (p.kind === "net") {
    const node = p.nodes.find((n) => n.id === at)!, name = (x: string) => p.nodes.find((n) => n.id === x)!.label;
    const out = p.edges.filter((e) => e.a === at), into = p.edges.filter((e) => e.b === at);
    const price = (e: (typeof out)[number]) => (e.label ? ` (${e.label})` : "");
    if (p.shape === "tree") return `Node ${node.label}. ${into.length ? `Its parent is ${name(into[0].a)}.` : "It has no parent, so it is the root."} ${out.length ? `Its ${out.length === 1 ? "child is" : "children are"} ${and(out.map((e) => name(e.b)))}.` : "It has no children, so it is a leaf."}`;
    if (p.edges.some((e) => e.way)) return `${node.label}. ${out.length ? `It points to ${and(out.map((e) => name(e.b) + price(e)))}.` : "It points nowhere."} ${into.length ? `${and(into.map((e) => name(e.a)))} ${into.length === 1 ? "points" : "point"} to it.` : "Nothing points to it."}`;
    const near = [...out.map((e) => name(e.b) + price(e)), ...into.map((e) => name(e.a) + price(e))];
    return near.length ? `${node.label} has ${near.length} ${near.length === 1 ? "road" : "roads"}: to ${and(near)}.` : `${node.label} has no roads.`;
  }
  if (p.kind === "grid") {
    const [y, x] = at.split(",").map(Number), c = p.rows[y][x];
    return `${p.side?.[y] ? `Row ${p.side[y]}` : `Row ${y}`}, ${p.top?.[x] ? `column ${p.top[x]}` : `column ${x}`}: ${c.v || "empty"}.`;
  }
  const i = Number(at), c = p.cells[i], last = p.cells.length - 1;
  if (p.kind === "pile") return `${c.v}. ${i === last ? "It is on top, so it leaves first." : `${last - i} on top of it have to leave before it can.`}`;
  if (p.link) return `This node holds ${c.v}. ${i === last ? "It is the last one, and points nowhere." : `Its arrow leads to ${p.cells[i + 1].v}.`}`;
  if (p.index) return `Index ${i} holds ${c.v}. ${i === 0 ? "It is the first." : i === last ? `It is the last: the length is ${last + 1}, and the last index is ${last}.` : `Before it comes ${p.cells[i - 1].v}, after it ${p.cells[i + 1].v}.`}`;
  return `${c.v}.${p.label ? ` It belongs to: ${p.label.toLowerCase()}.` : ""}`;
}
