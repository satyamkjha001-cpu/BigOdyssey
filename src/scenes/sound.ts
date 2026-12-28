// Every sound effect, made in the browser.
import type { MissionEvent } from "@/game/search-desert/search";

let context: AudioContext | null = null;

function tone(at: number, from: number, to: number, length: number, type: OscillatorType, volume: number) {
  const c = context!;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, c.currentTime + at);
  osc.frequency.exponentialRampToValueAtTime(to, c.currentTime + at + length);
  gain.gain.setValueAtTime(volume, c.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + length);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + at);
  osc.stop(c.currentTime + at + length);
}

function sand(length: number, volume: number) {
  const c = context!;
  const buffer = c.createBuffer(1, c.sampleRate * length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / data.length);
  const source = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const gain = c.createGain();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = 900;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(c.destination);
  source.start();
}

/** Synthesised effects, so there are no audio files to load. Call from a click. */
export function playSound(event: MissionEvent | "step" | "pass" | "open" | "close", pitch = 0) {
  try {
    context ??= new AudioContext();
    void context.resume();
    if (event === "too-small" || event === "too-big") tone(0, 110, 55, 0.4, "triangle", 0.3);
    if (event === "step") tone(0, 300 + pitch * 34, 420 + pitch * 34, 0.07, "square", 0.05);
    if (event === "pass") [523, 784].forEach((f, i) => tone(i * 0.09, f, f, 0.22, "triangle", 0.18));
    if (event === "open") [330, 440, 660].forEach((f, i) => tone(i * 0.06, f, f * 1.02, 0.25, "triangle", 0.1));
    if (event === "close") tone(0, 440, 260, 0.18, "triangle", 0.1);
    if (event === "buried") sand(0.6, 0.35);
    if (event === "wrong-side") tone(0, 190, 80, 0.35, "sawtooth", 0.1);
    if (event === "won") [392, 494, 587, 784].forEach((f, i) => tone(0.4 + i * 0.12, f, f, 0.5, "triangle", 0.2));
    if (event === "lost") { sand(2.6, 0.5); tone(0.3, 220, 50, 2, "triangle", 0.2); }
  } catch {
    // Sound is a bonus: the game plays without it.
  }
}
