// Changing the level's structure by hand. The real algorithm runs again after every change, so cause and effect stand side by side.
"use client";
import { useEffect, useMemo, useState } from "react";
import Board from "@/features/mission/parts/Board";
import { alter, fromInput, goalsOf, handsOn, nudge, opsFor, tilesOf, toggleRoad, wayTo, type Op, type Shaped } from "@/game/labs/shape";
import type { Lab } from "@/game/labs/types";

export default function Workshop({ lab, onDone }: { lab: Lab; onDone: () => void }) {
  const start = useMemo(() => fromInput(lab, lab.tries[0]), [lab]), goals = useMemo(() => goalsOf(lab, start), [lab, start]);
  /** Every input so far, the present one last. */
  const [past, setPast] = useState<Shaped[]>([start]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [town, setTown] = useState<string>();
  const [said, setSaid] = useState("");
  const [met, setMet] = useState(0);
  const [moves, setMoves] = useState(0);
  const now = past[past.length - 1], before = past[past.length - 2], [f, extra] = lab.fields, roads = f.kind === "roads", tiles = tilesOf(f, now.texts[0]);
  const tell = (s: Shaped) => lab.tell(s.run.answer, s.input[0], s.input[1] ?? 0);
  const done = met === goals.length;
  useEffect(() => { if (done) onDone(); }, [done, onDone]);

  const take = (next: Shaped | null, why = "That change isn't possible here. The structure has to keep to its rules.") => {
    if (!next) { setSaid(why); return false; }
    setPast([...past, next]); setMoves(moves + 1);
    const goal = goals[met];
    if (goal?.met(next)) { setMet(met + 1); setMoves(0); setSaid(`Done! ${goal.done}`); } else setSaid("");
    return true;
  };
  const act = (op: Op) => {
    if (chosen === null && tiles.length) return;
    const next = alter(lab, now, op, chosen ?? 0);
    if (take(next)) {
      // Follow the tile that moved, and let go of one that is gone.
      if (op === "left" || op === "right") setChosen(chosen! + (op === "left" ? -1 : 1));
      else if (op === "remove") setChosen(null);
    }
  };
  const tap = (id: string) => {
    const [panel, at] = id.split(":");
    setSaid("");
    if (!roads || panel === "1") { setChosen(chosen === Number(at) ? null : Number(at)); setTown(undefined); return; }
    setChosen(null);
    if (town === undefined) return setTown(at);
    setTown(undefined);
    if (town !== at) take(toggleRoad(lab, now, town, at), "That road can't be built. It would break a rule, or there are too many.");
  };
  const show = () => { const way = wayTo(lab, now, goals[met].met) ?? wayTo(lab, start, goals[met].met)!; setChosen(null); setTown(undefined); take(way[0]); };
  const ops = useMemo(() => (chosen === null && tilesOf(f, now.texts[0]).length ? [] : opsFor(f).map(([op, name]) => ({ op, name, can: !!alter(lab, now, op, chosen ?? 0) }))), [lab, f, now, chosen]);
  return (
    <div className="sheet h-full overflow-y-auto">
      <div className="mx-auto max-w-[1100px] px-4 py-5 sm:px-6">
        <p className="font-bold text-ember">{done ? "All goals reached" : `Goal ${met + 1} of ${goals.length}`}</p>
        <h2 id="goal" className="max-w-[62ch] text-2xl font-bold leading-snug">{done ? "You changed it, and saw what it does. Keep playing, or go on." : goals[met].ask}</h2>
        <div id="board" className="mt-3 grid min-h-[150px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={handsOn(lab, now, chosen, town)} tap={{ onTap: tap }} /></div>
        <p className="mt-2 min-h-[1.6em]">{roads ? (town === undefined ? `Tap two places to build ${f.way ? "an arrow from the first to the second" : "a road between them"}, or to take it away.` : `From ${town} to which place?`) : chosen === null ? "Tap a piece to change it." : "What do you want to do with it?"}</p>
        <div id="ops" className="flex min-h-11 flex-wrap gap-2">
          {ops.map(({ op, name, can }) => <button key={op} id={`op-${op}`} className="btn" disabled={!can} onClick={() => act(op)}>{name}</button>)}
        </div>
        {extra && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="font-bold">{extra.label}:</span>
          <button id="extra-less" className="btn" aria-label={`${extra.label}: one back`} onClick={() => take(nudge(lab, now, -1))}>−</button><output id="extra" className="min-w-14 bg-sand px-3 py-2 text-center font-bold">{now.texts[1] || "empty"}</output><button id="extra-more" className="btn" aria-label={`${extra.label}: one on`} onClick={() => take(nudge(lab, now, 1))}>+</button></div>}
        <div className="mt-4 grid gap-3 md:grid-cols-2" aria-live="polite">
          <div id="result-now" key={past.length} className="pop bg-[#c3d48a] p-3"><p className="font-bold">Now, in {now.run.shots.length} steps</p><p className="text-lg">{tell(now)}</p></div>
          {before && <div id="result-before" className="bg-white/60 p-3"><p className="font-bold">Before, in {before.run.shots.length} steps</p><p className="text-lg">{tell(before)}</p></div>}
        </div>
        <p id="shop-says" className="mt-3 min-h-[1.6em] font-bold" aria-live="polite">{said}</p>
        <div className="flex flex-wrap gap-2">
          <button id="undo-change" className="btn" disabled={!before} onClick={() => { setPast(past.slice(0, -1)); setChosen(null); setSaid(""); }}>Undo</button>
          <button id="first-input" className="btn" disabled={!before} onClick={() => { setPast([start]); setChosen(null); setTown(undefined); setSaid(""); }}>Start over</button>
          {!done && moves >= 4 && <button id="show-change" className="btn" onClick={show}>Show me a change that helps</button>}
        </div>
      </div>
    </div>
  );
}
