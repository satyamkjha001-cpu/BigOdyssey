// What a player has shown to understand in each level, one skill at a time. It chooses the next exercise. No drawing here.
export const MASTERY = {
  next: "Follow the algorithm", line: "Know the next step", answer: "Predict the result", edge: "Handle edge cases", cost: "Judge the work", bug: "Find the mistake",
} as const;
export type Mastery = keyof typeof MASTERY;
/** The last answers for each skill, oldest first: 1 for right at the first try, 0 for wrong. `at` is when the level was last practised. */
export type Marks = Partial<Record<Mastery, string>> & { at?: number };
const KEEP = 6;
const key = (slug: string) => `big-odyssey-mastery:${slug}`;

export function readMarks(slug: string): Marks {
  try {
    const saved = JSON.parse(localStorage.getItem(key(slug)) ?? "{}"), out: Marks = {};
    for (const s of Object.keys(MASTERY) as Mastery[]) if (typeof saved?.[s] === "string" && /^[01]+$/.test(saved[s])) out[s] = saved[s].slice(-KEEP);
    if (Number.isFinite(saved?.at)) out.at = saved.at;
    return out;
  } catch { return {}; }
}
export const marked = (m: Marks, skill: Mastery, right: boolean, at: number): Marks => ({ ...m, [skill]: `${m[skill] ?? ""}${right ? 1 : 0}`.slice(-KEEP), at });
export function mark(slug: string, skill: Mastery, right: boolean): Marks {
  const next = marked(readMarks(slug), skill, right, Date.now());
  try { localStorage.setItem(key(slug), JSON.stringify(next)); } catch { /* Not saved in private windows. */ }
  return next;
}

/** One right answer is enough, unless there was a slip lately. Then it takes two in a row. */
export const proven = (marks: string | undefined) => !!marks && (marks.slice(-3).includes("0") ? marks.endsWith("11") : marks.endsWith("1"));
/** Right answers since the last slip. */
export const streak = (marks = "") => marks.length - marks.lastIndexOf("0") - 1;
export const slipsIn = (marks = "") => [...marks].filter((x) => x === "0").length;

/** The skill to practise next: one that isn't proven, the shakiest first, and not the one just asked if there is another. Null when all are proven. */
export function nextSkill(m: Marks, all: Mastery[], just?: Mastery): Mastery | null {
  const open = all.filter((s) => !proven(m[s])).sort((a, b) => slipsIn(m[b]) - slipsIn(m[a]));
  return open.find((s) => s !== just) ?? open[0] ?? null;
}
/** How much a level needs practice: slips weigh most, then the days since the last time. */
export const need = (m: Marks, now: number) => (Object.keys(MASTERY) as Mastery[]).reduce((n, s) => n + slipsIn(m[s]) * 2 + (proven(m[s]) ? 0 : 1), 0) + Math.min(14, (now - (m.at ?? 0)) / 86_400_000);

/** The marks of every level played in this browser. */
export function readAllMarks(): Record<string, Marks> {
  const out: Record<string, Marks> = {};
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(key(""))) { const slug = k.slice(key("").length), m = readMarks(slug); if (Object.keys(m).some((x) => x !== "at")) out[slug] = m; } } catch { /* Nothing to read. */ }
  return out;
}
export type Turn = { slug: string; skill: Mastery };
/** Chooses a round: the levels that need it most, each with the skill that slipped most. Only skills the player has already met. */
export function planRound(all: Record<string, Marks>, now: number, size: number): Turn[] {
  const turns = Object.entries(all).filter(([slug]) => /^[a-z-]+$/.test(slug)).sort((a, b) => need(b[1], now) - need(a[1], now)).map(([slug, m]) => {
    const met = (Object.keys(MASTERY) as Mastery[]).filter((s) => m[s]).sort((a, b) => Number(proven(m[a])) - Number(proven(m[b])) || slipsIn(m[b]) - slipsIn(m[a]) || streak(m[a]) - streak(m[b]));
    return met.map((skill) => ({ slug, skill }));
  });
  // One from each level first, so that the topics are mixed. Then a second from each, and so on.
  const out: Turn[] = [];
  for (let i = 0; out.length < size && turns.some((t) => t[i]); i++) for (const t of turns) if (t[i] && out.length < size) out.push(t[i]);
  return out;
}
/** Goes with erasing all progress. */
export function forgetLevels() {
  try { for (const k of Object.keys(localStorage)) if (/^big-odyssey-(mastery|journal):/.test(k)) localStorage.removeItem(k); } catch { /* Nothing was saved. */ }
}
