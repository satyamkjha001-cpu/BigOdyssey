// The interface controller of one coding scene: it hears what happens in the game and says what the screen shows.
"use client";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { playSound } from "@/scenes/sound";
import { after, fitSize, placesFor, present, roomFor, type EditorPosition, type GameEvent, type Phase, type Room, type Scene } from "@/game/presentation/presentation";
import { useSound } from "@/features/shared/useSound";

const PLACE = "big-odyssey-editor-place", SIZE = "big-odyssey-editor-size";
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* Lasts until the page closes. */ } };

const watchRoom = (tell: () => void) => { addEventListener("resize", tell); return () => removeEventListener("resize", tell); };
export const useRoom = (): Room => useSyncExternalStore(watchRoom, () => roomFor(innerWidth, innerHeight), () => "desktop" as Room);

export type Play = ReturnType<typeof usePresentation>;
export function usePresentation(scene: Scene, { boss, begun, only }: { boss?: boolean; /** The arrangements that make sense here. */ only?: EditorPosition[]; /** The player has already written something here. */ begun?: boolean } = {}) {
  const room = useRoom(), sound = useSound();
  const [phase, setPhase] = useState<Phase>(begun ? "working" : "world");
  const [wish, setWish] = useState(() => read(PLACE) as EditorPosition | null);
  const [size, setSize] = useState(() => { const s = Number(read(SIZE)); return s ? fitSize(s) : null; });
  const send = useCallback((event: GameEvent) => {
    if (sound && (event === "open" || event === "close")) playSound(event);
    setPhase((p) => after(p, event));
  }, [sound]);
  const view = useMemo(() => present({ scene, phase, room, wish, size, boss, only }), [scene, phase, room, wish, size, boss, only]);
  const move = useCallback((to: EditorPosition) => { setWish(to); write(PLACE, to); }, []);
  const resize = useCallback((to: number) => { const s = fitSize(to); setSize(s); write(SIZE, String(s)); }, []);
  return { scene, phase, places: placesFor(room, only), view, send, move, resize, reset: useCallback(() => setPhase("world"), []) };
}
