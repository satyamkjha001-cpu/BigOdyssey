// Remembers what Pip has already told this player, so nothing is repeated without being asked for.
"use client";
import { useSyncExternalStore } from "react";

/** The name is older than Pip. Keeping it means players don't hear old stories again. */
const KEY = "big-odyssey-stories";
const listeners = new Set<() => void>();
let heard: readonly string[] | null = null;

function read(): readonly string[] {
  if (!heard) {
    try { const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); heard = Array.isArray(saved) ? saved.filter((s) => typeof s === "string") : []; } catch { heard = []; }
  }
  return heard;
}
/** Marks one talk as heard: "welcome", a land such as "array-kingdom", or a stage such as "lost-treasure:explore". */
export function markHeard(talk: string) {
  if (read().includes(talk)) return;
  heard = [...read(), talk];
  try { localStorage.setItem(KEY, JSON.stringify(heard)); } catch { /* Told again next time. */ }
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
/** Every talk heard in this browser. Null until known. */
export const useHeard = () => useSyncExternalStore(subscribe, read, () => null);
