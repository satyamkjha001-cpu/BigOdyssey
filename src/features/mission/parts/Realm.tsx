// Places the walkable Phaser world inside a React page.
"use client";
import { useEffect, useRef, useState } from "react";
import type { RealmState } from "@/scenes/RealmScene";
import type { RealmView } from "@/scenes/mount";
import type { Theme } from "@/content/missions";
import { useHero } from "@/features/hero/useHero";

type Props = { theme: Theme; state: RealmState; onReach?: (i: number) => void; onPick?: (i: number) => void };

/** The walkable world. Shows on-screen buttons whenever the player is steering. */
export default function Realm({ theme, state, onReach, onPick }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const view = useRef<RealmView | null>(null);
  const latest = useRef({ state, onReach, onPick });
  const hero = useHero();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    latest.current = { state, onReach, onPick };
    view.current?.show(state);
  }, [state, onReach, onPick]);

  useEffect(() => {
    let live = true;
    const font = `${getComputedStyle(document.documentElement).getPropertyValue("--font-title-face")}, Rockwell, serif`;
    Promise.all([import("@/scenes/mount"), document.fonts.load(`400 20px ${font}`)])
      .then(([{ mountRealm }]) => {
        if (!live) return;
        view.current = mountRealm(box.current!, {
          font, theme, hero, reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReach: (i) => latest.current.onReach?.(i), onPick: (i) => latest.current.onPick?.(i),
        }, latest.current.state);
        setReady(true);
      })
      .catch(() => live && setFailed(true));
    return () => { live = false; view.current?.destroy(); view.current = null; };
  }, [theme, hero]);

  const hold = (key: "left" | "right" | "jump") => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); view.current?.press(key, true); },
    onPointerUp: () => view.current?.press(key, false),
    onPointerCancel: () => view.current?.press(key, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const pad = "h-12 min-w-14 touch-none select-none rounded-xl bg-nile/85 px-4 font-bold text-white active:bg-nile";
  return (
    <div className={`flex h-full min-h-[240px] flex-col short:min-h-0 overflow-hidden ${theme === "desert" ? "bg-[#e3bb68]" : "bg-[#69a83c]"}`}>
      <div className="relative min-h-0 flex-1"><div ref={box} className="absolute inset-0" aria-hidden="true" />{!ready && !failed && <p className="absolute inset-0 flex items-center justify-center bg-sea font-bold text-white">Loading the world</p>}</div>
      {failed && <p className="m-4 rounded-xl bg-pale p-3">The world couldn&apos;t be drawn in this browser.</p>}
      {state.free && (
        <div className="flex justify-between px-3 pb-3 pt-1">
          <div className="flex gap-2"><button id="walk-left" className={pad} aria-label="Walk left" {...hold("left")}>←</button><button id="walk-right" className={pad} aria-label="Walk right" {...hold("right")}>→</button></div>
          <button id="jump" className={pad} {...hold("jump")}>Jump</button>
        </div>
      )}
    </div>
  );
}
