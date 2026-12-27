// Lets Pip read aloud with the voice built into the player's own device.
"use client";
import { useEffect, useSyncExternalStore } from "react";

const KEY = "big-odyssey-voice";
const listeners = new Set<() => void>();
const subscribe = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };
let on: boolean | undefined;

function read() {
  if (on === undefined) { try { on = localStorage.getItem(KEY) === "on"; } catch { on = false; } }
  return on;
}
/** Turns the voice on or off, and remembers it. */
export function setVoice(next: boolean) {
  on = next;
  try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* Lasts until the page closes. */ }
  listeners.forEach((tell) => tell());
}
/** Off until the player asks for it. */
export const useVoice = () => useSyncExternalStore(subscribe, read, () => false);
/** False in browsers that cannot speak. */
export const useCanSpeak = () => useSyncExternalStore(subscribe, () => "speechSynthesis" in window, () => false);

/** Speaks the line while the voice is on, and falls silent when the line changes. */
export function useSpoken(text: string) {
  const voice = useVoice();
  useEffect(() => {
    if (!voice || !("speechSynthesis" in window)) return;
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "en";
    line.pitch = 1.25; // Pip is small.
    // Prefer a voice on this device, so the text isn't sent anywhere.
    const own = speechSynthesis.getVoices().find((v) => v.lang.startsWith("en") && v.localService);
    if (own) line.voice = own;
    speechSynthesis.speak(line);
    return () => speechSynthesis.cancel();
  }, [voice, text]);
}
