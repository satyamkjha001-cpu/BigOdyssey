// The Explore stage: look around in the level's own structure before any theory. Tap a place to learn about it, and find three things.
"use client";
import { useEffect, useMemo, useState } from "react";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import Board from "@/features/mission/parts/Board";
import { describe, filmOf } from "@/game/labs/film";
import type { Panel } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";

/** The structure as it lies there, with nothing marked. */
export const calm = (panels: Panel[]): Panel[] => panels.map((p) => p.kind === "net" ? { ...p, nodes: p.nodes.map((n) => ({ ...n, tone: undefined, tag: undefined })), edges: p.edges.map((e) => ({ ...e, tone: undefined })) } : p.kind === "grid" ? { ...p, rows: p.rows.map((r) => r.map((c) => ({ v: c.v }))) } : { ...p, cells: p.cells.map((c) => ({ v: c.v })) });

export default function Scout({ lab, land, scene, onDone }: { lab: Lab; land: string; scene: string; onDone: () => void }) {
  const hero = useHero();
  const panels = useMemo(() => calm(filmOf(lab, lab.tries[0]).shots[0].panels.slice(0, 1)), [lab]);
  const [at, setAt] = useState<string | null>(null);
  const [k, setK] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [said, setSaid] = useState<"yes" | "no" | null>(null);
  const [misses, setMisses] = useState(0);
  const done = k === lab.hunts.length, hunt = lab.hunts[k];
  useEffect(() => { if (done) onDone(); }, [done, onDone]);
  const tap = (id: string) => {
    setAt(id);
    if (done || said === "yes") return;
    if (hunt.want.includes(id)) { setSaid("yes"); setFound([...found, id]); } else { setSaid("no"); setMisses(misses + 1); }
  };
  const mark = { ...Object.fromEntries(found.map((f) => [f, "yes" as const])), ...(misses > 1 && !done && said !== "yes" ? { [hunt.want[0]]: "on" as const } : {}), ...(at && !found.includes(at) ? { [at]: said === "no" ? ("no" as const) : ("on" as const) } : {}) };
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="pixels relative h-[clamp(84px,18dvh,170px)] border-b-4 border-[#e3b04b] bg-cover bg-[center_78%]" style={{ backgroundImage: `url(/art/lands/${land}.webp)` }}>
        <div className="mx-auto flex h-full max-w-[1000px] items-end px-4 transition-transform duration-500 sm:px-6" style={{ transform: `translateX(${Math.min(k, 3) * 14}%)` }}><HeroArt id={hero} alive className="h-[78%]" /></div>
      </div>
      <div className="mx-auto max-w-[1000px] px-4 py-5 sm:px-6">
        <h2 className="font-title text-4xl leading-tight">Look around</h2>
        <p className="mt-1 max-w-[70ch]">{scene}</p>
        <div id="board" className="mt-3 flex min-h-[170px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={panels} tap={{ onTap: tap, mark }} /></div>
        <p id="inspect" className="mt-2 min-h-[2em] font-bold" aria-live="polite">{at ? describe(panels, at) : "Tap anything to look at it."}</p>
        <div className="mt-2 bg-nile p-4 text-white">
          {!done ? <><p className="font-bold text-[#ffd76a]">Find {k + 1} of {lab.hunts.length}</p><p id="hunt" className="text-xl font-bold">{hunt.ask}</p>
            <p className="mt-1 min-h-[1.6em]" aria-live="polite">{said === "yes" ? `Found. ${hunt.why}` : said === "no" ? (misses > 1 ? "Not that one. I've marked the right place for you." : "Not that one. Read what it says above, then look again.") : ""}</p>
            {said === "yes" && <button id="next-hunt" className="btn btn-go mt-2" onClick={() => { setK(k + 1); setSaid(null); setMisses(0); setAt(null); }}>{k === lab.hunts.length - 1 ? "I've seen enough" : "What's next?"}</button>}</>
          : <p id="scouted" className="text-xl font-bold">You know your way around here. Tap on if you like, or go and learn the idea behind it.</p>}
        </div>
      </div>
    </div>
  );
}
