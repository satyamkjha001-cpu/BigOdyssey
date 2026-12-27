// Compares two ways of solving the problem: a race for one size, and how the work grows. The numbers come from the data.
"use client";
import { useState } from "react";
import type { Way } from "@/content/bosses";

const SIZES = [4, 8, 16, 32, 64, 128, 256, 512, 1000];
// Checked for colour blindness and contrast on the dark board.
const COLOURS = ["#d9702e", "#3987e5"];
/** Large numbers in words, so nobody has to count zeros. */
export function words(x: number): string {
  if (x < 10_000) return Math.round(x).toLocaleString("en-US");
  for (const [size, name] of [[1e15, ""], [1e12, "trillion"], [1e9, "billion"], [1e6, "million"], [1e3, "thousand"]] as const) if (x >= size) return name ? `${(x / size).toLocaleString("en-US", { maximumSignificantDigits: 3 })} ${name}` : "more than anyone can wait for";
  return String(x);
}

const steps = (x: number) => (x >= 1e15 ? "more steps than anyone can wait for" : `${words(x)} steps`);

export default function Growth({ ways }: { ways: [Way, Way] }) {
  const [at, setAt] = useState(3);
  const n = SIZES[at], work = ways.map((w) => w.steps(n)), top = Math.max(...work, 1), same = ways[0].time === ways[1].time;
  // Up to the chosen size, on one shared scale.
  const X = 46, W = 440, H = 170, xs = [...new Set(Array.from({ length: 41 }, (_, i) => Math.max(1, Math.round((n * i) / 40))))], px = (x: number) => X + (x / n) * W, py = (v: number) => 12 + H - (Math.min(v, top) / top) * H;
  const [hover, setHover] = useState<number | null>(null);
  // Names stand above their line, where a rising curve leaves room.
  const spot = Math.max(1, Math.round(n * 0.8)), names = ways.map((w) => py(w.steps(spot)) - 9), close = Math.abs(names[0] - names[1]) < 16;
  return (
    <div className="text-white">
      <label className="flex flex-wrap items-center gap-x-3 font-bold">Size of the input: {n.toLocaleString("en-US")}
        <input id="growth-size" type="range" min={0} max={SIZES.length - 1} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-valuetext={`${n} things`} className="h-11 min-w-40 flex-1 accent-[#ffd76a]" /></label>
      <div className="grid gap-3">
        {ways.map((w, i) => (
          <div key={w.name}>
            <p className="flex flex-wrap items-baseline justify-between gap-x-3"><strong className="flex items-center gap-2"><i className="inline-block h-3 w-3" style={{ background: COLOURS[i] }} />{w.name}</strong><span id={`work-${i}`}>{steps(work[i])}</span></p>
            <div className="mt-1 h-4 bg-white/10"><div className="h-full rounded-r-[4px] transition-[width] duration-500" style={{ width: `max(3px, ${(work[i] / top) * 100}%)`, background: COLOURS[i] }} /></div>
            <p className="mt-0.5 text-[15px] text-[#cfd6e4]">{w.how} Time {w.time}, space {w.space}.</p>
          </div>
        ))}
      </div>
      {same ? <p className="mt-3 font-bold">Both do the same amount of work. The difference is the space they need: {ways[0].space} against {ways[1].space}.</p> : (
        <svg viewBox="0 0 520 214" className="mt-3 w-full max-w-[560px]" role="img" aria-label={`Work for inputs up to ${n}: ${ways.map((w, i) => `${w.name} reaches ${steps(work[i])}`).join(", ")}.`}
          onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.min(n, Math.max(1, Math.round(((((e.clientX - r.left) / r.width) * 520 - X) / W) * n)))); }} onPointerLeave={() => setHover(null)}>
          {[0, 0.5, 1].map((k) => <path key={k} d={`M${X} ${12 + H - k * H}h${W}`} stroke="#fff" opacity={k ? 0.12 : 0.4} />)}
          <text x={X} y={204} fontSize="13" fill="#cfd6e4">1</text><text x={X + W} y={204} fontSize="13" fill="#cfd6e4" textAnchor="end">{n} things</text><text x={X - 6} y={16} fontSize="13" fill="#cfd6e4" textAnchor="end">steps</text>
          {ways.map((w, i) => <path key={w.name} d={xs.map((x, k) => `${k ? "L" : "M"}${px(x).toFixed(1)} ${py(w.steps(x)).toFixed(1)}`).join("")} fill="none" stroke={COLOURS[i]} strokeWidth={2.5} strokeLinejoin="round" />)}
          {!close && ways.map((w, i) => <text key={w.name} x={px(spot)} y={Math.max(14, names[i])} fontSize="14" fontWeight="700" fill="#fff" textAnchor="end" className="bb-halo">{w.name}</text>)}
          {hover !== null && <g><path d={`M${px(hover)} 12v${H}`} stroke="#fff" opacity={0.5} />{ways.map((w, i) => <circle key={w.name} cx={px(hover)} cy={py(w.steps(hover))} r={5} fill={COLOURS[i]} stroke="#172033" strokeWidth={2} />)}
            <text x={X + 8} y={30} fontSize="14" fill="#fff" className="bb-halo">{hover} things: {ways.map((w) => words(w.steps(hover))).join(" against ")} steps</text></g>}
        </svg>
      )}
      <details className="mt-1"><summary className="min-h-11 cursor-pointer py-2 font-bold">Show the numbers as a table</summary>
        <table className="w-full text-left text-[15px]"><thead><tr><th className="py-1">Size</th>{ways.map((w) => <th key={w.name}>{w.name}</th>)}</tr></thead><tbody>{SIZES.map((s) => <tr key={s} className="border-t border-white/20"><td className="py-1">{s.toLocaleString("en-US")}</td>{ways.map((w) => <td key={w.name}>{words(w.steps(s))}</td>)}</tr>)}</tbody></table>
      </details>
    </div>
  );
}
