// A stage made of several parts, such as "watch it" and then "try your own input". It is cleared when every part is done.
"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { note, readJournal } from "@/game/progress/journal";

export type Part = { id: string; name: string; body: (done: () => void, onward?: () => void) => ReactNode };

export default function Parts({ slug, stage, parts, cleared, onClear }: { slug: string; stage: string; parts: Part[]; cleared: boolean; onClear: () => void }) {
  const [done, setDone] = useState<string[]>(() => (cleared ? parts.map((p) => p.id) : readJournal(slug).parts.filter((x) => x.startsWith(`${stage}/`)).map((x) => x.slice(stage.length + 1))));
  const [at, setAt] = useState(() => { const i = parts.findIndex((p) => !done.includes(p.id)); return i < 0 ? 0 : i; });
  const part = parts[at], all = parts.every((p) => done.includes(p.id));
  useEffect(() => { if (all) onClear(); }, [all, onClear]);
  /** The last part may lead straight to the next stage, so the stage is cleared at once and not only after a render. */
  const settle = useRef(() => {});
  useEffect(() => { settle.current = () => { if (parts.every((p) => p.id === part.id || done.includes(p.id))) onClear(); }; });
  const finish = useCallback(() => {
    settle.current();
    setDone((d) => (d.includes(part.id) ? d : [...d, part.id]));
    note(slug, (j) => ({ parts: [...new Set([...j.parts, `${stage}/${part.id}`])] }));
  }, [slug, stage, part.id]);
  const next = parts[at + 1];
  return (
    <div className="flex h-full flex-col">
      <nav aria-label="Parts of this stage" className="flex shrink-0 flex-wrap items-center gap-2 border-b-2 border-[#0b1220]/20 bg-[#eadbb4] px-4 py-1.5 sm:px-6">
        {parts.map((p, i) => <button key={p.id} id={`part-${p.id}`} aria-current={i === at ? "step" : undefined} onClick={() => setAt(i)} className={`min-h-11 cursor-pointer px-2 font-bold ${i === at ? "border-b-4 border-ember" : "underline decoration-2 underline-offset-4"}`}>{done.includes(p.id) ? "✓" : `${i + 1}.`} {p.name}</button>)}
        {done.includes(part.id) && next && <button id="next-part" className="btn btn-go ml-auto" onClick={() => setAt(at + 1)}>Go on: {next.name}</button>}
      </nav>
      <div key={part.id} className="min-h-0 flex-1">{part.body(finish, next && (() => setAt(at + 1)))}</div>
    </div>
  );
}
