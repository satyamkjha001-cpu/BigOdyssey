// The map of a land: the drawn world, a card for the place under the pointer, and the briefing of the chosen one.
"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadMap, type AdventureMap as MapData } from "@/content/adventure";
import { ATMOSPHERES } from "@/content/atmosphere";
import { findBattle } from "@/content/bosses";
import { missionsOf, type Kingdom } from "@/content/curriculum";
import { useHero } from "@/features/hero/useHero";
import { useCalm } from "@/features/shared/useEffects";
import type { Progress } from "@/game/progress/progress";
import type { WorldView } from "@/scenes/mount";
import type { WorldState } from "@/scenes/world/WorldScene";
import Briefing, { Hardness } from "./Briefing";
import { currentLevel, levelsOf } from "./levels";

/** Levels whose victory the player has already seen on the map. */
const seenKey = (land: string) => `big-odyssey-map-seen:${land}`;
const readSeen = (land: string): string[] | null => { try { const x = JSON.parse(localStorage.getItem(seenKey(land)) ?? "null"); return Array.isArray(x) ? x : null; } catch { return null; } };

export default function AdventureMap({ land, progress }: { land: Kingdom; progress: Progress }) {
  const box = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), view = useRef<WorldView | null>(null), where = useRef<Record<string, { x: number; y: number }>>({});
  const hero = useHero(), calm = useCalm();
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false);
  const [map, setMap] = useState<MapData | null>(null);
  const [focus, setFocus] = useState<string | null>(null), [chosen, setChosen] = useState<string | null>(null);
  const levels = useMemo(() => levelsOf(land, progress), [land, progress]);
  const current = currentLevel(levels);
  const state = useMemo<WorldState>(() => ({ current: current.info.slug, focus, levels: levels.map((l) => ({ slug: l.info.slug, number: l.number, open: l.open, cleared: l.cleared, boss: !!l.info.finale, hidden: l.hidden })) }), [levels, current, focus]);

  /** Keeps the card above its place while the camera moves, without redrawing the page. */
  const pin = useCallback((slug: string | null) => {
    const c = card.current, at = slug ? where.current[slug] : undefined, room = box.current;
    if (!c || !at || !room) return;
    const w = c.offsetWidth, h = c.offsetHeight, x = Math.min(room.clientWidth - w - 8, Math.max(8, at.x - w / 2)), above = at.y - h - 10;
    c.style.transform = `translate(${x}px, ${Math.min(room.clientHeight - h - 90, Math.max(70, above))}px)`;
  }, []);
  /** Goes to a place, then opens its briefing. */
  const pick = useCallback((slug: string) => { setFocus(null); if (view.current) view.current.visit(slug, () => setChosen(slug)); else setChosen(slug); }, []);
  const latest = useRef({ state, focus, pick });
  useEffect(() => { latest.current = { state, focus, pick }; view.current?.show(state); pin(focus); }, [state, focus, pick, pin]);

  useEffect(() => {
    let live = true;
    const font = `${getComputedStyle(document.documentElement).getPropertyValue("--font-title-face")}, Rockwell, serif`;
    Promise.all([import("@/scenes/mount"), loadMap(land.slug), document.fonts.load(`400 26px ${font}`).catch(() => [])]).then(([{ mountWorld }, data]) => {
      if (!live) return;
      const done = latest.current.state.levels.filter((l) => l.cleared).map((l) => l.slug), seen = readSeen(land.slug);
      // The first visit has nothing to celebrate.
      const fresh = seen ? done.filter((s) => !seen.includes(s)) : [];
      try { localStorage.setItem(seenKey(land.slug), JSON.stringify(done)); } catch { /* Private windows may refuse. */ }
      setMap(data);
      view.current = mountWorld(box.current!, {
        land: land.slug, boss: findBattle(missionsOf(land).at(-1)!.slug)?.art, map: data, atmosphere: ATMOSPHERES[land.slug], hero, font, calm, fresh,
        onPick: (s) => latest.current.pick(s), onHover: (s) => setFocus(s),
        onMove: (spots) => { where.current = spots; pin(latest.current.focus); },
      }, latest.current.state);
      setReady(true);
    }).catch(() => live && setFailed(true));
    return () => { live = false; view.current?.destroy(); view.current = null; setReady(false); };
  }, [land, hero, calm, pin]);

  const shown = levels.find((l) => l.info.slug === focus), open = levels.find((l) => l.info.slug === chosen);
  // The briefing's picture shows the very spot on the map.
  const spots = map && Object.fromEntries(map.levels.map((p) => [`--at-${p.slug}`, `${((p.x - 260) / (map.w - 520)) * 100}% ${((p.y - 110) / (map.h - 220)) * 100}%`]));
  return (
    <div className="adventure" style={(spots ?? undefined) as React.CSSProperties | undefined}>
      <div ref={box} className="absolute inset-0" aria-hidden="true" />
      {!ready && !failed && <p className="absolute inset-0 grid place-items-center bg-night font-title text-3xl text-white">Unrolling the map</p>}
      {failed && <p className="absolute left-1/2 top-1/2 max-w-[40ch] -translate-x-1/2 -translate-y-1/2 bg-pale p-4">This browser couldn&apos;t draw the map. Every level is still in the bar below.</p>}

      <div ref={card} id="level-card" className={`level-card ${shown ? "level-card-on" : ""}`} aria-hidden="true">
        {shown && <>
          <p className="font-title text-[26px] leading-none">{shown.hidden ? "Something hides here" : <>{shown.info.finale && "Boss: "}{shown.info.name}</>}</p>
          <p className="mt-1 font-bold text-[#ffd76a]">{shown.hidden ? "The final boss of this land" : shown.info.concept}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 text-[15px]"><Hardness level={shown.info.difficulty} /><strong>{shown.xp} XP</strong></p>
          <p className="mt-1 text-[15px]">{shown.cleared ? "Cleared" : shown.hidden ? `It shows itself when you win ${shown.needs}` : !shown.open ? `Locked. Needs ${shown.needs}` : shown.started ? `${shown.done} of ${shown.stages} stages done` : "Not started"}</p>
        </>}
      </div>

      <nav aria-label="Levels" className="level-bar">
        <ol>{levels.map((l) => {
          const slug = l.info.slug;
          return <li key={slug}><button id={`level-${slug}`} onClick={() => pick(slug)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) { setFocus(slug); view.current?.look(slug); } }} onBlur={() => setFocus(null)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setFocus(slug); }} onPointerLeave={() => setFocus(null)} aria-current={l === current ? "step" : undefined}
            className={`level-chip ${l.cleared ? "chip-done" : !l.open ? "chip-shut" : l === current ? "chip-now" : ""}`}><span className="chip-number">{l.cleared ? "★" : l.hidden ? "?" : l.number}</span><span className="chip-name">{l.hidden ? "Final boss" : l.info.name}</span><span className="sr-only">, {l.hidden ? "still hidden" : l.info.concept}, {l.cleared ? "cleared" : l.open ? "open" : `locked, needs ${l.needs}`}</span></button></li>;
        })}</ol>
      </nav>
      <div className="absolute bottom-[92px] right-3 z-10 grid gap-2 short:bottom-[70px]">
        <button id="zoom-in" className="hud-btn" aria-label="Zoom in" onClick={() => view.current?.zoom(1.35)}>+</button>
        <button id="zoom-out" className="hud-btn" aria-label="Zoom out" onClick={() => view.current?.zoom(1 / 1.35)}>−</button>
        <button id="find-me" className="hud-btn" aria-label="Go to the current level" title="Go to the current level" onClick={() => view.current?.look(current.info.slug)}><svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true"><circle cx="10" cy="10" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M10 0v5M10 15v5M0 10h5M15 10h5" stroke="currentColor" strokeWidth="2" /></svg></button>
      </div>
      {open && <Briefing key={open.info.slug} land={land} progress={progress} level={open} onClose={() => setChosen(null)} />}
    </div>
  );
}
