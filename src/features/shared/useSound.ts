// Remembers whether the player wants sound. Every screen shares the same choice.
"use client";
import { useSyncExternalStore } from "react";

const KEY = "big-odyssey-sound";
const listeners = new Set<() => void>();
let on: boolean | undefined;

function read() {
  if (on === undefined) { try { on = localStorage.getItem(KEY) !== "off"; } catch { on = true; } }
  return on;
}

/** Turns sound on or off, and remembers it. */
export function setSound(next: boolean) {
  on = next;
  try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* Lasts until the page closes. */ }
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };
/** True while sound is on. */
export const useSound = () => useSyncExternalStore(subscribe, read, () => true);
