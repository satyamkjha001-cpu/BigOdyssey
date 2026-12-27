// Remembers the programming language, and offers the menu to change it.
"use client";
import { useSyncExternalStore } from "react";
import { LANGUAGES, LANGUAGE_NAMES, type Language } from "@/game/judge/languages";

const KEY = "big-odyssey-language";
const listeners = new Set<() => void>();
let current: Language | null = null;

function read(): Language {
  if (!current) {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* Use the default. */ }
    current = LANGUAGES.find((l) => l === saved) ?? "python";
  }
  return current;
}
function choose(next: Language) {
  current = next;
  try { localStorage.setItem(KEY, next); } catch { /* Kept for this visit only. */ }
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

/** One language for the whole game, remembered between visits. */
export const useLanguage = () => useSyncExternalStore(subscribe, read, () => "python" as Language);

/** The language menu. Disabled while code is running. */
export function LanguagePicker({ disabled = false }: { disabled?: boolean }) {
  const language = useLanguage();
  return (
    <label className="inline-flex items-center gap-2 font-bold">Language
      <select id="language" disabled={disabled} value={language} onChange={(e) => choose(e.target.value as Language)} className="menu text-base text-ink">
        {LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
      </select>
    </label>
  );
}
