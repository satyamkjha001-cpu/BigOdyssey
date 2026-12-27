"use client";
import { useSyncExternalStore } from "react";

const KEY = "big-odyssey-stories";
const listeners = new Set<() => void>();
let seen: readonly string[] | null = null;

function read(): readonly string[] {
  if (!seen) {
    try { const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); seen = Array.isArray(saved) ? saved.filter((s) => typeof s === "string") : []; } catch { seen = []; }
  }
  return seen;
}
export function storyHeard(slug: string) {
  if (read().includes(slug)) return;
  seen = [...read(), slug];
  try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch { /* Told again next time. */ }
  listeners.forEach((f) => f());
}
/** The lands whose opening story was told in this browser. Null until known. */
export const useStoriesHeard = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, read, () => null);
