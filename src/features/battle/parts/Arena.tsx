// The living backdrop of a battle: the Phaser scene, and what the boss says.
"use client";
import { useEffect, useRef, useState } from "react";
import { ATMOSPHERES } from "@/content/atmosphere";
import type { Battle } from "@/content/bosses";
import rigs from "@/content/bosses/rigs.json";
import type { HeroId } from "@/content/heroes";
import { useCalm } from "@/features/shared/useEffects";
import type { BattleState, RigPart } from "@/scenes/battle/BattleScene";
import type { BattleView } from "@/scenes/mount";

/** Something that happens to the fighters. `n` grows, so the same thing can happen twice. */
export type Beat = { n: number; kind: "talk" | "strike" | "attack" };
type Props = { battle: Battle; hero: HeroId; /** Fills the screen while a story is told; otherwise the fighters make room for the lesson. */ wide: boolean; shield: number; beaten: boolean; beat: Beat };

/** Where the two stand for a stage of this size. */
export function placeFighters(w: number, h: number, wide: boolean): Pick<BattleState, "boss" | "hero"> {
  if (w < 1000) return { boss: { x: w * 0.72, y: h * 0.95, tall: Math.min(h * 0.86, w * 0.46) }, hero: { x: w * 0.22, y: h * 0.95, tall: h * 0.46 } };
  if (wide) { const tall = Math.min(h * 0.62, w * 0.36); return { boss: { x: w * 0.68, y: h * 0.72, tall }, hero: { x: w * 0.26, y: h * 0.72, tall: tall * 0.44 } }; }
  const side = Math.min(420, w * 0.31), tall = Math.min(side * 0.63, h * 0.46);
  return { boss: { x: w - side * 0.36, y: h - 26, tall }, hero: { x: w - side * 0.9, y: h - 22, tall: tall * 0.42 } };
}

export default function Arena({ battle, hero, wide, shield, beaten, beat }: Props) {
  const box = useRef<HTMLDivElement>(null), view = useRef<BattleView>(null);
  const calm = useCalm();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = box.current!, watch = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const state: BattleState | null = size.w ? { ...placeFighters(size.w, size.h, wide), shield, beaten } : null;
  const latest = useRef(state);
  useEffect(() => { latest.current = state; if (state) view.current?.show(state); });
  const measured = size.w > 0;
  useEffect(() => {
    if (!measured) return;
    let gone = false;
    import("@/scenes/mount").then(({ mountBattle }) => {
      if (gone) return;
      view.current = mountBattle(box.current!, { land: battle.land, art: battle.art, rig: (rigs as Record<string, RigPart[]>)[battle.art], defence: battle.defence, atmosphere: ATMOSPHERES[battle.land], hero, calm }, latest.current!);
    }).catch(() => { if (!gone) setFailed(true); });
    return () => { gone = true; view.current?.destroy(); view.current = null; };
  }, [battle, hero, calm, measured]);
  useEffect(() => { if (beat.n && beat.kind === "talk") view.current?.talk(1400); else if (beat.n) { view.current?.[beat.kind as "strike" | "attack"](); view.current?.talk(900); } }, [beat]);
  return <div className="arena" aria-hidden="true"><div ref={box} className="absolute inset-0" />{failed && <div className="absolute inset-0 bg-cover bg-bottom" style={{ backgroundImage: `url(/art/lands/${battle.land}.webp)` }} />}</div>;
}
