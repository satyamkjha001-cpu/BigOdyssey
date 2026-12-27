// Remembers whether the player wants full effects or still, light scenes. Every screen shares the same choice.
"use client";
import { useSyncExternalStore } from "react";

const KEY = "big-odyssey-effects";
const listeners = new Set<() => void>();
let calm: boolean | undefined;

/** Without a choice, follows the device's own "reduce motion" setting. */
function read() {
  if (calm === undefined) {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* Private windows may refuse. */ }
    calm = saved ? saved === "low" : matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return calm;
}
/** Turns moving water, particles and camera flights off or on, and remembers it. */
export function setCalm(next: boolean) {
  calm = next;
  try { localStorage.setItem(KEY, next ? "low" : "full"); } catch { /* Lasts until the page closes. */ }
  listeners.forEach((tell) => tell());
}
const subscribe = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };
/** True when effects are reduced. */
export const useCalm = () => useSyncExternalStore(subscribe, read, () => false);
