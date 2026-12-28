// The window that holds the code editor. It can stand beside the world, below it, float over it, lie open like a book, or fill the screen.
"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { POSITION_NAMES, type EditorPosition } from "@/game/presentation/presentation";
import type { Play } from "./usePresentation";

/** Small drawings of each arrangement: x, y, width and height of the editor in a box of 20 by 14. */
const SHAPE: Record<EditorPosition, [number, number, number, number]> = { side: [1, 1, 10, 12], bottom: [1, 7, 18, 6], floating: [6, 3, 10, 8], overlay: [3, 2, 14, 10], fullscreen: [1, 1, 18, 12] };

export default function Dock({ play, children }: { play: Play; children: ReactNode }) {
  const { view, scene, places, move, resize, send } = play, place = view.editorPosition;
  const box = useRef<HTMLElement>(null), title = useRef<HTMLHeadingElement>(null);
  /** Where the floating window was dragged to. */
  const [at, setAt] = useState({ x: 24, y: 16 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const open = view.editorVisible, was = useRef(open);
  // Whoever opens the editor by keyboard should land in it.
  useEffect(() => { if (open && !was.current) title.current?.focus({ preventScroll: true }); was.current = open; }, [open]);
  const put = (x: number, y: number) => { const b = box.current!, p = b.parentElement!; setAt({ x: Math.max(0, Math.min(p.clientWidth - 160, x)), y: Math.max(0, Math.min(p.clientHeight - 60, y)) }); };
  const sized = place === "side" || place === "bottom";
  const toSize = (e: React.PointerEvent) => { const p = box.current!.parentElement!.getBoundingClientRect(); return place === "side" ? ((e.clientX - p.left) / p.width) * 100 : ((p.bottom - e.clientY) / p.height) * 100; };
  const keys = (e: React.KeyboardEvent) => {
    const step = place === "side" ? { ArrowLeft: -5, ArrowRight: 5 }[e.key] : { ArrowUp: 5, ArrowDown: -5 }[e.key];
    if (step) { e.preventDefault(); resize(view.size + step); }
  };
  const nudge = (e: React.KeyboardEvent) => {
    const step = ({ ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] } as Record<string, number[]>)[e.key];
    if (step) { e.preventDefault(); put(at.x + step[0], at.y + step[1]); }
  };
  const float = place === "floating";
  return (
    <section ref={box} id="dock" hidden={!open} aria-labelledby="dock-name" className="dock" style={float ? { left: at.x, top: at.y } : undefined}>
      <div className="dock-bar">
        {float && <button id="dock-grip" className="dock-grip" aria-label="Move this window. Use the arrow keys, or drag." onKeyDown={nudge}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX - at.x, y: e.clientY - at.y }; }} onPointerMove={(e) => { if (drag.current) put(e.clientX - drag.current.x, e.clientY - drag.current.y); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>⠿</button>}
        <h2 ref={title} id="dock-name" tabIndex={-1} className="min-w-0 flex-1 truncate font-title text-2xl leading-none">{scene.device.name}</h2>
        {places.length > 1 && <div role="group" aria-label="Where the editor stands" className="flex gap-1">{places.map((p) => { const [x, y, w, h] = SHAPE[p]; return <button key={p} id={`place-${p}`} className="dock-btn" aria-pressed={p === place} aria-label={POSITION_NAMES[p]} title={POSITION_NAMES[p]} onClick={() => move(p)}><svg viewBox="0 0 20 14" className="h-4 w-6" aria-hidden="true"><rect x=".5" y=".5" width="19" height="13" fill="none" stroke="currentColor" /><rect x={x} y={y} width={w} height={h} fill="currentColor" /></svg></button>; })}</div>}
        <button id="close-editor" className="dock-btn px-3 font-bold" onClick={() => send("close")}>Look up</button>
      </div>
      <div className="dock-page">{children}</div>
      {sized && <div id="dock-edge" role="separator" tabIndex={0} aria-label="Size of the editor" aria-orientation={place === "side" ? "vertical" : "horizontal"} aria-valuenow={view.size} aria-valuemin={35} aria-valuemax={75} className="dock-edge" onKeyDown={keys}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) resize(toSize(e)); }} />}
    </section>
  );
}
