// Draws the pictures of a worked example: rows, piles, tables, trees and maps.
"use client";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import type { Cell, Panel, Tone } from "@/game/lessons/frames";

const FILL: Record<Tone | "plain", string> = { now: "bg-ember text-white", hold: "bg-[#ecc24e] text-ink", good: "bg-[#3f8a3a] text-white", off: "bg-nile text-white opacity-35", plain: "bg-nile text-white" };
const PAINT: Record<Tone | "plain", string> = { now: "#a62c1a", hold: "#ecc24e", good: "#3f8a3a", off: "#8d93a3", plain: "#26344f" };
const SAID: Record<Tone, string> = { now: "looking at it", hold: "kept", good: "done", off: "ruled out" };

/** Makes every place on the board a button. `mark` colours one after it was tapped. */
export type Tap = { onTap: (id: string) => void; mark?: Record<string, "yes" | "no" | "on"> };
const Tapping = createContext<Tap | null>(null);
const MARK = { yes: "outline-4 outline-[#3f8a3a]", no: "outline-4 outline-ember", on: "outline-4 outline-[#e3b04b]" };

function Box({ c, wide, id }: { c: Cell; wide?: boolean; id: string }) {
  const tap = useContext(Tapping), mark = tap?.mark?.[id];
  if (!tap) return <Look c={c} wide={wide} />;
  return <button data-place={id} className={`block cursor-pointer outline-offset-2 hover:brightness-125 ${mark ? MARK[mark] : ""}`} onClick={() => tap.onTap(id)}><Look c={c} wide={wide} /></button>;
}
const Look = ({ c, wide }: { c: Cell; wide?: boolean }) => (
  <span data-tone={c.tone} className={`board-cell flex h-11 items-center justify-center px-1.5 font-title text-xl ${wide ? "w-28" : "min-w-11"} ${FILL[c.tone ?? "plain"]}`}>{c.v}{c.tone && <span className="sr-only"> ({SAID[c.tone]})</span>}</span>
);

function Net({ nodes, edges, k }: Extract<Panel, { kind: "net" }> & { k: number }) {
  const tap = useContext(Tapping);
  const at = Object.fromEntries(nodes.map((n) => [n.id, n]));
  /** Each price sits on its road, away from the towns and from the prices already placed. */
  const taken = nodes.map((n) => [n.x, n.y, 9]), prices = edges.map((e) => {
    if (!e.label) return [0, 0];
    const spots = [0.5, 0.4, 0.6, 0.32, 0.68].map((t) => [at[e.a].x + (at[e.b].x - at[e.a].x) * t, at[e.a].y + (at[e.b].y - at[e.a].y) * t]);
    const spot = spots.find(([x, y]) => taken.every(([u, v, r]) => Math.hypot(u - x, v - y) >= r)) ?? spots[0];
    taken.push([...spot, 6.6]);
    return spot;
  });
  return (
    <svg viewBox="-6 -3 112 66" className="mx-auto w-full max-w-[640px]" role={tap ? "group" : "img"} aria-label={`${nodes.map((n) => `${n.label}${n.tone ? ` ${SAID[n.tone]}` : ""}${n.tag ? ` ${n.tag}` : ""}`).join(", ")}`}>
      <defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#26344f" /></marker></defs>
      {edges.map((e) => {
        const a = at[e.a], b = at[e.b], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = 6 / d;
        const x2 = b.x - (b.x - a.x) * k, y2 = b.y - (b.y - a.y) * k;
        return (
          <g key={`${e.a}-${e.b}`}>
            <line x1={a.x} y1={a.y} x2={e.way ? x2 : b.x} y2={e.way ? y2 : b.y} stroke={e.tone ? PAINT[e.tone] : "#26344f"} strokeWidth={e.tone ? 1.8 : 0.8} markerEnd={e.way ? "url(#tip)" : undefined} />
          </g>
        );
      })}
      {edges.map((e, i) => e.label && <g key={`${e.a}-${e.b}`}><rect x={prices[i][0] - 3.2} y={prices[i][1] - 3} width="6.4" height="6" fill="#f5e6c0" /><text x={prices[i][0]} y={prices[i][1] + 1.7} textAnchor="middle" fontSize="4.6" fontWeight="700" fill="#241c2c">{e.label}</text></g>)}
      {/* Dimmed nodes are see-through, so they need a ground that hides the lines. */}
      {nodes.map((n) => n.tone === "off" && <rect key={n.id} x={n.x - 5.4} y={n.y - 5.4} width="10.8" height="10.8" fill="#fff3d2" />)}
      {nodes.map((n) => (
        <g key={n.id} opacity={n.tone === "off" ? 0.5 : 1} {...(tap ? { role: "button", tabIndex: 0, "aria-label": n.label, "data-place": `${k}:${n.id}`, className: "net-tap", onClick: () => tap.onTap(`${k}:${n.id}`), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap.onTap(`${k}:${n.id}`); } } } : {})}>
          <rect className="board-node" x={n.x - 5} y={n.y - 5} width="10" height="10" fill={PAINT[n.tone ?? "plain"]} stroke={{ yes: "#3f8a3a", no: "#a62c1a", on: "#e3b04b", none: "#0b1220" }[tap?.mark?.[`${k}:${n.id}`] ?? "none"]} strokeWidth={tap?.mark?.[`${k}:${n.id}`] ? 2 : 0.8} />
          <text x={n.x} y={n.y + 1.9} textAnchor="middle" fontSize={n.label.length > 4 ? 3.3 : n.label.length > 3 ? 3.9 : n.label.length > 2 ? 4.8 : 5.2} fontWeight="700" fill={n.tone === "hold" ? "#241c2c" : "#fff"}>{n.label}</text>
          {n.tag && <text {...(n.x + 6 + String(n.tag).length * 2.5 > 105 ? { x: n.x - 6, textAnchor: "end" as const } : { x: n.x + 6 })} y={n.y - 2.6} fontSize="4.4" fontWeight="700" fill="#a62c1a">{n.tag}</text>}
        </g>
      ))}
    </svg>
  );
}

/** Something that can be wider than a phone. It scrolls by itself to the box being looked at, or to the newest finished one. */
function Slide({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!, now = el.querySelector("[data-tone=now]") ?? [...el.querySelectorAll("[data-tone=good]")].at(-1);
    if (!now || el.scrollWidth <= el.clientWidth) return;
    const a = el.getBoundingClientRect(), b = now.getBoundingClientRect();
    if (b.left < a.left || b.right > a.right) el.scrollBy({ left: (b.left + b.right - a.left - a.right) / 2, behavior: "smooth" });
  }, [children]);
  return <div ref={box} className="relative overflow-x-auto pb-1">{children}</div>;
}

function One({ p, k }: { p: Panel; k: number }) {
  if (p.kind === "net") return <Net {...p} k={k} />;
  if (p.kind === "pile") return (
    <ol className="flex min-h-11 w-max flex-col-reverse gap-1 border-x-4 border-b-4 border-[#0b1220] p-1.5">
      {p.cells.map((c, i) => <li key={i}><Box c={c} wide id={`${k}:${i}`} /></li>)}
      {!p.cells.length && <li className="w-28 py-2 text-center">Empty</li>}
    </ol>
  );
  if (p.kind === "grid") return (
    <Slide><table className="border-separate border-spacing-1">
      {p.top && <thead><tr>{p.side && <td />}{p.top.map((h, i) => <th key={i} className="text-[14px]">{h}</th>)}</tr></thead>}
      <tbody>{p.rows.map((r, y) => <tr key={y}>{p.side && <th className="pr-1 text-right text-[14px]">{p.side[y]}</th>}{r.map((c, x) => <td key={x} className="p-0"><Box c={c} id={`${k}:${y},${x}`} /></td>)}</tr>)}</tbody>
    </table></Slide>
  );
  const tagged = p.cells.some((c) => c.tag);
  return (
    <Slide>
      <ol className="flex w-max items-end">
        {p.cells.map((c, i) => (
          <li key={i} className="flex items-end">
            <div className={p.link ? "" : "mr-1"}>
              {tagged && <span className="block h-5 whitespace-nowrap text-center text-[14px] font-bold leading-5 text-ember">{c.tag}</span>}
              <Box c={c} id={`${k}:${i}`} />
              {p.index && <span className="block text-center text-[14px] leading-5">{i}</span>}
            </div>
            {p.link && <span className="flex h-11 items-center px-1 text-xl font-bold" aria-hidden="true">{i < p.cells.length - 1 ? "→" : ""}</span>}
          </li>
        ))}
        {!p.cells.length && <li className="flex h-11 items-center">Empty</li>}
      </ol>
    </Slide>
  );
}

/** All the pictures of one frame, each with its name. */
export default function Board({ panels, tap = null }: { panels: Panel[]; tap?: Tap | null }) {
  return (
    <Tapping.Provider value={tap}>
    <div className="flex min-w-0 max-w-full flex-wrap items-end gap-x-10 gap-y-4">
      {panels.map((p, i) => <figure key={i} className={`min-w-0 max-w-full ${p.kind === "net" ? "w-full" : ""}`}>{p.label && <figcaption className="mb-1 font-bold">{p.label}</figcaption>}<One p={p} k={i} /></figure>)}
    </div>
    </Tapping.Provider>
  );
}
