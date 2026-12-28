// The land behind everything: a camera over the drawn map that flies to the place where the story happens.
"use client";
import { useEffect, useState } from "react";
import { loadMap } from "@/content/adventure";
import { useCalm } from "@/features/shared/useEffects";
import type { Shot } from "@/game/presentation/presentation";

const ZOOM: Record<Shot, number> = { wide: 1.05, near: 1.9, close: 2.5 };
type Props = { land: string; level: string; shot: Shot; /** Where on the screen the place should be, from 0 to 1. */ at?: [number, number]; /** Darkens the land when something evil speaks, or behind text. */ dim?: boolean; blur?: boolean };

export default function Scenery({ land, level, shot, at = [0.5, 0.42], dim, blur }: Props) {
  const calm = useCalm();
  const [spot, setSpot] = useState<[number, number] | null>(null);
  useEffect(() => {
    let live = true;
    loadMap(land).then((map) => { const p = map.levels.find((x) => x.slug === level); if (live && p) setSpot([p.x / map.w, p.y / map.h]); }).catch(() => { /* The camera stays over the middle. */ });
    return () => { live = false; };
  }, [land, level]);
  // A slightly raised point: the building stands above the spot where the hero would stand.
  const [x, y] = spot ?? [0.5, 0.5], zoom = spot || shot === "wide" ? ZOOM[shot] : 1.05;
  return (
    <div className={`scenery ${calm ? "scenery-still" : ""}`} data-shot={shot} aria-hidden="true" style={{ "--sx": x, "--sy": Math.max(0, y - 0.05), "--zoom": zoom, "--ax": at[0], "--ay": at[1] } as React.CSSProperties}>
      <div className="scenery-sky" style={{ backgroundImage: `url(/art/adventure/${land}/sky.webp)` }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={`scenery-land pixels ${blur ? "scenery-blur" : ""}`} src={`/art/adventure/${land}/land.webp`} alt="" />
      <div className={`scenery-shade ${dim ? "scenery-dim" : ""}`} />
    </div>
  );
}
