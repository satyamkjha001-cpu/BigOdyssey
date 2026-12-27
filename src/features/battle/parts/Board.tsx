// Draws a picture of data. A thing that keeps its id glides to its new place, so every move of the algorithm can be followed.
"use client";
import { useEffect, useRef } from "react";
import type { Art, Item, Picture } from "@/game/battle/picture";
import type { Tone } from "@/game/lessons/frames";

const TONE: Record<Tone, string> = { now: "#ffb84a", hold: "#5fb8ea", good: "#7fd46a", off: "#5c6880" };
const INK = "#0b1220";
const edge = { stroke: INK, strokeWidth: 0.35, strokeLinejoin: "round" as const };

/** One thing, drawn around 0,0 and about 8 wide. */
function Shape({ art, tone, tall = 0, shut, label = "" }: { art: Art; label?: string; tone?: Tone; tall?: number; shut?: boolean }) {
  const lit = tone && tone !== "off" ? TONE[tone] : undefined, f = (plain: string) => lit ?? plain;
  switch (art) {
    case "tower": { const h = 3.5 + 17 * tall; return <><rect x={-3.2} y={3 - h} width={6.4} height={h} fill={f("#a892d4")} {...edge} /><path d={`M-3.8 ${3 - h}h1.6v-1.6h1.5v1.6h1.4v-1.6h1.5v1.6h1.6v1.4h-7.6z`} fill={f("#d6c8f0")} {...edge} /></>; }
    case "day": { const h = Math.max(0.8, Math.abs(tall) * 15); return <><rect x={-3} y={tall < 0 ? 0 : -h} width={6} height={h} fill={f(tall < 0 ? "#e06a6a" : "#ffd76a")} {...edge} /><path d="M-4.4 0h8.8" stroke="#fff" strokeWidth={0.35} /></>; }
    case "chest": return shut ? <><rect x={-3.8} y={-2.6} width={7.6} height={6} fill={f("#a06a34")} {...edge} /><path d="M-3.8 -2.6h7.6v-1.6h-1v-1h-5.6v1h-1z" fill={f("#c98a48")} {...edge} /><rect x={-0.8} y={-0.8} width={1.6} height={2} fill="#ffd76a" {...edge} /></> : <><path d="M-3.8 -3h7.6v-1.4h-1v-1h-5.6v1h-1z" fill="#7a4c22" {...edge} /><rect x={-3.8} y={-2.8} width={7.6} height={6.2} fill={f("#c98a48")} {...edge} /></>;
    case "ember": return <><path d="M0 -4.8 2.6 -1.6 4 .8 2.8 3.4-2.8 3.4-4 .8-2.6 -1.8-1 -2.4z" fill={f("#ff6a24")} {...edge} /><path d="M0 -1.8 2.2 1 1.4 3h-2.8L-2.2 1z" fill="#ffe27a" opacity={0.45} /></>;
    case "leaf": return <><path d="M-4 0C-3 -4.4 3 -4.4 4 0 3 4.4-3 4.4-4 0z" fill={f("#8fbf4a")} {...edge} /><path d="M-5 0H-3" stroke={INK} strokeWidth={0.6} /></>;
    case "lily": return <><path d="M0 -3.6 1.4 -3.4 1.2 -2.1 3.4 -1.6A4 3.6 0 1 1 0 -3.6z" fill={f("#45bfae")} {...edge} /></>;
    case "shield": return <path d="M-3.8 -3.8h7.6v4C3.8 2.6 1.8 3.8 0 4.6-1.8 3.8-3.8 2.6-3.8 .2z" fill={f("#a3afbd")} {...edge} />;
    case "person": return <><circle cy={-4.4} r={1.9} fill="#e9b98c" {...edge} /><path d="M-2 -5.2a2 2 0 0 1 4 0z" fill={INK} /><path d="M-3.2 3.6V-.8A3.2 2 0 0 1 3.2 -.8V3.6z" fill={f("#5a78b8")} {...edge} /></>;
    case "crate": return <><rect x={-3.8} y={-3.8} width={7.6} height={7.4} fill={f("#b98a50")} {...edge} /><path d="M-3.8 -2.4h7.6M-3.8 2.2h7.6" stroke={INK} strokeWidth={0.3} opacity={0.5} /></>;
    case "echo": return <><circle r={4.1} fill={f("#78b4dc")} {...edge} /><circle r={4.9} fill="none" stroke={f("#b4e4f6")} strokeWidth={0.3} opacity={0.6} /></>;
    case "fruit": return <><circle r={3.9} fill={f("#9cc440")} {...edge} /><path d="M0 -3.8q.4 -1.8 2 -1.9" fill="none" stroke="#6e5a3a" strokeWidth={0.6} /></>;
    case "bud": return <><path d="M0 -4.6C3.6 -3 4.4 1 0 4.2-4.4 1-3.6 -3 0 -4.6z" fill={f("#4fb8b0")} {...edge} /></>;
    case "town": return <><rect x={-3.4} y={-1.8} width={6.8} height={5.4} fill={f("#f0dca0")} {...edge} /><path d="M-4.4 -1.6 0 -5.2 4.4 -1.6z" fill={f("#b05a94")} {...edge} /></>;
    case "stone": return <path d="M-4 1.6-2.6 -2.6 2.4 -3 4 .6 2.8 3.4-2.8 3.4z" fill={f("#bba888")} {...edge} />;
    case "lamp": return <><path d="M-1.4 -5h2.8v1.4h-2.8zM-3.6 3.6h7.2v-1.4h-7.2z" fill="#c07c28" {...edge} /><path d="M-2.8 -3.6h5.6L3.4 2.2h-6.8z" fill={f("#ffe9a8")} {...edge} /></>;
    case "card": { const w = Math.max(7.6, label.length * 1.15 + 1.6); return <rect x={-w / 2} y={-3.4} width={w} height={6.8} fill={f("#fff3d2")} {...edge} />; }
    default: return <rect x={-4.2} y={-3.6} width={8.4} height={7.2} fill={f("#f0dca0")} {...edge} />;
  }
}
/** Where the label sits, and whether it stands on something dark. */
const labelY = (i: Item) => (i.art === "tower" ? 1.9 : i.art === "day" ? ((i.tall ?? 0) < 0 ? -1.4 : 2.9) : i.art === "person" ? 2.4 : i.art === "town" ? 2.2 : i.art === "chest" ? 1.6 : i.art === "ember" ? 2.2 : 1);
const topOf = (i: Item) => (i.art === "tower" ? -(2.4 + 17 * (i.tall ?? 0)) - 1 : i.art === "day" ? -Math.max(0, i.tall ?? 0) * 15 - 1.4 : -6.6);

type Props = { picture: Picture; /** What this picture shows, for people who can't see it. */ label: string; /** Things that may be chosen. */ onPick?: (id: string) => void; /** Marks a thing after a wrong choice, or the right one as help. */ wrong?: string; help?: string[] };

export default function Board({ picture, label, onPick, wrong, help = [] }: Props) {
  const { items, links = [], zones = [], words = [] } = picture, at = new Map(items.map((i) => [i.id, i]));
  // On a phone the picture is wider than the screen, so it follows what is happening.
  const box = useRef<HTMLDivElement>(null), spot = (items.find((i) => i.tone === "now") ?? items.find((i) => i.tone === "good"))?.x;
  useEffect(() => { const el = box.current; if (el && spot !== undefined && el.scrollWidth > el.clientWidth) el.scrollTo({ left: (spot / 100) * el.scrollWidth - el.clientWidth / 2, behavior: "smooth" }); }, [spot]);
  const press = (id: string, name: string) => onPick ? { role: "button", tabIndex: 0, "aria-label": name, className: "bb-item bb-pick", onClick: () => onPick(id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(id); } } } : { className: "bb-item" };
  return (
    <div ref={box} className="bb-scroll">
      <svg viewBox="0 0 100 50" className="bb" role={onPick ? "group" : "img"} aria-label={label}>
        <defs><marker id="bb-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerUnits="userSpaceOnUse" markerWidth="2.6" markerHeight="2.6" orient="auto-start-reverse"><path d="M0 0 6 3 0 6z" fill="#cfd6e4" /></marker></defs>
        {zones.map((z) => (
          <g key={z.id} {...press(z.id, z.label ?? z.id)}>
            <rect className="bb-zone" style={{ x: z.x, y: z.y, width: z.w, height: z.h } as React.CSSProperties} fill={wrong === z.id ? "#c0392b55" : help.includes(z.id) ? "#7fd46a44" : `${TONE[z.tone ?? "off"]}22`} stroke={help.includes(z.id) ? TONE.good : TONE[z.tone ?? "off"]} strokeWidth={0.35} strokeDasharray="1.4 1" />
            {z.label && <text className="bb-move" style={{ transform: `translate(${z.x + z.w / 2}px, ${z.y > 4 ? z.y - 1 : z.y + 2.8}px)` }} fontSize={2.2} fill="#fff" textAnchor="middle">{z.label}</text>}
          </g>
        ))}
        {links.map((l) => {
          const a = at.get(l.a)!, b = at.get(l.b)!, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ra = 4.4 * (a.size ?? 1), rb = (l.way ? 5.2 : 4.4) * (b.size ?? 1);
          const [x1, y1, x2, y2] = d > ra + rb ? [a.x + ((b.x - a.x) * ra) / d, a.y + ((b.y - a.y) * ra) / d, b.x - ((b.x - a.x) * rb) / d, b.y - ((b.y - a.y) * rb) / d] : [a.x, a.y, b.x, b.y];
          const bow = l.bend ?? 0, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - bow;
          // A leap goes over the things, from the edge of one to the edge of the other, beside a name.
          const way = Math.sign(b.x - a.x), lean = (i: Item) => (i.tag ? 3.8 : 2.6) * way;
          return <g key={l.id} className="bb-link"><path d={bow ? `M${a.x + lean(a)} ${a.y - 4}Q${mx} ${my - bow} ${b.x - lean(b)} ${b.y - 4}` : `M${x1} ${y1}L${x2} ${y2}`} fill="none" stroke={l.tone ? TONE[l.tone] : "#cfd6e4"} strokeWidth={l.tone && l.tone !== "off" ? 0.9 : 0.5} opacity={l.tone === "off" ? 0.4 : 1} markerEnd={l.way ? "url(#bb-arrow)" : undefined} />{l.label && <text x={mx} y={my - 1} fontSize={2.3} fill="#fff" textAnchor="middle" className="bb-halo">{l.label}</text>}</g>;
        })}
        {items.map((i) => (
          <g key={i.id} {...press(i.id, `${i.shut ? "Closed" : i.label ?? ""}${i.note ? `, ${i.note}` : ""}${i.tag ? `, ${i.tag}` : ""}`)} style={{ transform: `translate(${i.x}px, ${i.y}px)` }}>
            <g style={{ transform: `scale(${i.size ?? 1})` }} className="bb-move">
              {(wrong === i.id || help.includes(i.id)) && <rect x={-5.2} y={topOf(i) + 0.4} width={10.4} height={5.6 - topOf(i)} fill={wrong === i.id ? "#c0392b66" : "#7fd46a44"} stroke={wrong === i.id ? "#ff8a78" : TONE.good} strokeWidth={0.5} strokeDasharray={wrong === i.id ? "1 1" : undefined} />}
              <g className="bb-shape" opacity={i.tone === "off" ? 0.38 : 1}><Shape {...i} /></g>
              {!i.shut && i.label && <text y={labelY(i)} fontSize={i.label.length > 5 ? 2.1 : i.label.length > 3 ? 2.7 : 3.4} fontWeight={700} fill={i.art === "day" || i.tone === "off" ? "#fff" : INK} textAnchor="middle" className={i.art === "day" || i.tone === "off" ? "bb-halo" : undefined}>{i.label}</text>}
              {i.tag && <text y={topOf(i) - 0.5} fontSize={2.5} fontWeight={700} fill={i.tone && i.tone !== "off" ? TONE[i.tone] : "#fff"} textAnchor="middle" className="bb-halo">{i.tag}</text>}
            </g>
            {i.note && <text x={i.side ? (i.side === "left" ? -4.6 : 4.6) * (i.size ?? 1) : 0} y={i.side ? 0.7 : i.art === "day" ? 19.5 : (i.art === "tower" ? 6.2 : 4 + 3.4 * (i.size ?? 1))} fontSize={2} fill="#cfd6e4" textAnchor={i.side ? (i.side === "left" ? "end" : "start") : "middle"} className="bb-halo">{i.note}</text>}
          </g>
        ))}
        {words.map((w) => <text key={w.id} x={w.x} y={w.y} fontSize={w.big ? 3.6 : 2.6} fontWeight={700} fill={w.tone && w.tone !== "off" ? TONE[w.tone] : "#fff"} textAnchor="middle" className="bb-halo">{w.text}</text>)}
      </svg>
    </div>
  );
}
