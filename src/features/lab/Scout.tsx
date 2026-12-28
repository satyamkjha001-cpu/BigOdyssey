// The Explore stage: look around in the level's own structure before any theory. Tap a place to learn about it, and find three things.
"use client";
import { useEffect, useMemo, useState } from "react";
import PipArt from "@/features/guide/PipArt";
import Board from "@/features/mission/parts/Board";
import { describe, sceneOf } from "@/game/labs/film";
import type { Panel } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";

/** The structure as it lies there, with nothing marked. */
export const calm = (panels: Panel[]): Panel[] => panels.map((p) => p.kind === "net" ? { ...p, nodes: p.nodes.map((n) => ({ ...n, tone: undefined, tag: undefined })), edges: p.edges.map((e) => ({ ...e, tone: undefined })) } : p.kind === "grid" ? { ...p, rows: p.rows.map((r) => r.map((c) => ({ v: c.v }))) } : { ...p, cells: p.cells.map((c) => ({ v: c.v })) });

/** The structure stands in the land, and Pip asks below it. */
export default function Scout({ lab, scene, onDone }: { lab: Lab; scene: string; onDone: () => void }) {
  const panels = useMemo(() => calm(sceneOf(lab)), [lab]);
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
    <div className="scout overflow-y-auto">
      <div className="scout-find">
        <details className="scout-about"><summary className="font-title text-2xl">Look around</summary><p className="mt-1 max-w-[70ch]">{scene}</p></details>
        <div id="board" className="flex min-h-[170px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={panels} tap={{ onTap: tap, mark }} /></div>
        <p id="inspect" className="scout-said" aria-live="polite">{at ? describe(panels, at) : "Tap anything to look at it."}</p>
      </div>
      <div className="scout-talk">
        <PipArt className="h-[clamp(44px,9dvh,84px)] shrink-0" />
        <div className="min-w-0 flex-1">
          {!done ? <><p className="font-bold text-[#ffd76a]">Find {k + 1} of {lab.hunts.length}</p><p id="hunt" className="text-xl font-bold">{hunt.ask}</p>
            <p className="mt-1 min-h-[1.6em]" aria-live="polite">{said === "yes" ? `Found. ${hunt.why}` : said === "no" ? (misses > 1 ? "Not that one. I've marked the right place for you." : "Not that one. Read what it says above, then look again.") : ""}</p>
            {said === "yes" && <button id="next-hunt" className="btn btn-go mt-2" onClick={() => { setK(k + 1); setSaid(null); setMisses(0); setAt(null); }}>{k === lab.hunts.length - 1 ? "I've seen enough" : "What's next?"}</button>}</>
          : <p id="scouted" className="text-xl font-bold">You know your way around here. Tap on if you like, or go and learn the idea behind it.</p>}
        </div>
      </div>
    </div>
  );
}
