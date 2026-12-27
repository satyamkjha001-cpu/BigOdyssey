// Remembers which hero the player chose.
"use client";
import { useSyncExternalStore } from "react";
import { DEFAULT_HERO, isHeroId, type HeroId } from "@/content/heroes";

/** The chosen hero is remembered in this browser only. */
const KEY = "big-odyssey-hero";
const listeners = new Set<() => void>();
/** undefined: storage not read yet. null: the player hasn't chosen. */
let chosen: HeroId | null | undefined;

function read(): HeroId | null {
  if (chosen === undefined) {
    try { const saved = localStorage.getItem(KEY); chosen = isHeroId(saved) ? saved : null; } catch { chosen = null; }
  }
  return chosen;
}

/** Saves the choice and redraws everything that shows the hero. */
export function chooseHero(id: HeroId) {
  chosen = id;
  try { localStorage.setItem(KEY, id); } catch { /* Storage is blocked: the choice lasts until the page closes. */ }
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };

/** The hero, null if none is chosen yet, or undefined while the page is still loading. */
export const useChosenHero = () => useSyncExternalStore<HeroId | null | undefined>(subscribe, read, () => undefined);
/** The hero to draw: the default one until the player has chosen. */
export const useHero = (): HeroId => useChosenHero() ?? DEFAULT_HERO;
