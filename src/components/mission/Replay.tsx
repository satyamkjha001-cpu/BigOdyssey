"use client";
import { useEffect, useRef, useState } from "react";
import type { TestResult } from "@/game/judge/types";

const n = (x: number) => x.toLocaleString("en-US");

/** Acts out one test: the hero visits what the code opened, while the clock drains and the sand rises. */
export default function Replay({ result: r, over, onDone }: { result: TestResult; over: boolean; onDone: () => void }) {
  const [clock, setT] = useState(0);
  // Skipping jumps straight to the final picture.
  const t = over ? 1 : clock;
  const finished = useRef(onDone);
  useEffect(() => { finished.current = onDone; });
  useEffect(() => {
    if (over) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const steps = r.verdict === "endless" ? 60 : r.steps;
    const length = still ? 1 : Math.min(3600, 500 + steps * 45);
    const start = performance.now();
    const timer = setInterval(() => {
      const k = Math.min(1, (performance.now() - start) / length);
      setT(k);
      if (k === 1) { clearInterval(timer); finished.current(); }
    }, 33);
    return () => clearInterval(timer);
  }, [r, over]);

  const endless = r.verdict === "endless";
  const used = endless ? r.limit * t : r.steps * t;
  const out = (r.verdict === "slow" || endless) && t === 1;
  const left = Math.max(0, Math.ceil(r.limit - used));
  const now = r.path.length ? r.path[Math.min(r.path.length - 1, Math.floor(t * r.path.length))] : 0;
  const pct = (i: number) => (r.size > 1 ? (i / (r.size - 1)) * 100 : 0);
  const at = endless ? 50 + Math.sin(t * 40) * 6 : pct(now);
  // A few hundred ticks are plenty to show the pattern.
  const every = Math.ceil(r.path.length / 200) || 1;
  const ticks = r.path.slice(0, Math.ceil(t * r.path.length)).filter((_, i) => i % every === 0);
  return (
    <div className="relative h-56 overflow-hidden rounded-xl bg-linear-to-b from-[#138f9b] to-[#d9f2c9]" role="img" aria-label={`${r.name}: ${n(left)} of ${n(r.limit)} steps left`}>
      <div className="absolute inset-x-3 top-2 z-10 flex items-start justify-between gap-2">
        <p className="rounded-lg bg-nile px-3 py-1 text-[15px] font-bold text-white">{r.name}</p>
        <p className={`rounded-lg px-3 py-1 font-title text-xl ${left < r.limit * 0.3 ? "bg-ember text-white" : "bg-pale text-ink"}`}><span id="clock">{n(left)}</span> <span className="font-body text-[14px] font-bold">steps left</span></p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-10 bg-sand" />
      <div className="absolute inset-x-8 bottom-10 h-28">
        <div className="absolute inset-x-0 bottom-0 h-1.5 rounded bg-nile" />
        {ticks.map((i, k) => <span key={k} className="absolute bottom-0 h-5 w-0.5 bg-ember" style={{ left: `${pct(i)}%` }} />)}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/explorer.svg" alt="" className="absolute bottom-1 h-24 max-w-none -translate-x-1/2" style={{ left: `${at}%` }} />
      </div>
      <div className="absolute inset-x-8 bottom-2 flex justify-between text-[14px] font-bold"><span>index 0</span><span>{r.size ? `index ${n(r.size - 1)}` : "empty"}</span></div>
      <div className="absolute inset-x-0 bottom-0 bg-[#e3a23c] transition-[height] duration-75" style={{ height: `${(r.verdict === "error" ? 0 : used / r.limit) * 72}%` }} />
      {out && (
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-5 text-center text-ink">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/hat.svg" alt="" className="w-20 -rotate-6" />
          <p className="font-title text-2xl">Time limit exceeded</p>
        </div>
      )}
    </div>
  );
}
