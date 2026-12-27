// Saving, syncing and erasing, including lost connections and shared computers.
import { beforeEach, describe, expect, it } from "vitest";
import { hasStage, totalXp } from "@/game/progress/progress";
import { Saves, keyOf, type Cleared, type Remote } from "./saves";

/** Two devices, one server. */
let rows: Record<string, Set<Cleared>>;
let online: boolean;
let during: (() => void) | null;
const remote: Remote = {
  async load(u) { if (!online) throw new Error("offline"); const list = [...(rows[u] ?? [])]; during?.(); during = null; return list; },
  async add(u, s) { if (!online) throw new Error("offline"); rows[u] = new Set([...(rows[u] ?? []), ...s]); },
  async erase(u) { if (!online) throw new Error("offline"); delete rows[u]; },
};
function device() {
  const map = new Map<string, string>();
  const box = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) };
  return { map, box, open: () => new Saves(box, remote, () => {}) };
}
beforeEach(() => { rows = {}; online = true; during = null; });
const M = "lost-treasure";
/** XP after exploring, and after learning too. Exploring counts as having heard the story. */
const EXPLORED = 15, LEARNT = 30;

describe("saved progress", () => {
  it("keeps a guest's progress on the device and off the server", async () => {
    const d = device();
    const s = d.open();
    s.clear(M, "explore");
    await s.sync();
    expect(totalXp(d.open().progress())).toBe(EXPLORED);
    expect(rows).toEqual({});
  });
  it("reads progress saved before accounts existed", () => {
    const d = device();
    d.map.set("big-odyssey-progress", JSON.stringify({ cleared: { [M]: ["explore", "learn"] } }));
    expect(totalXp(d.open().progress())).toBe(LEARNT);
  });
  it("moves guest progress into the account once, joined with what is there", async () => {
    rows.ann = new Set<Cleared>([`${M}/learn`]);
    const d = device();
    const s = d.open();
    s.clear(M, "explore");
    s.use("ann");
    s.bringGuestProgress();
    expect(await s.sync()).toBe(true);
    expect([...rows.ann].sort()).toEqual([`${M}/explore`, `${M}/learn`, `${M}/story`]);
    expect(totalXp(s.progress())).toBe(LEARNT);
    s.use(null);
    expect(totalXp(s.progress())).toBe(0);
  });
  it("never mixes players who share a computer", async () => {
    const d = device();
    const s = d.open();
    s.use("ann");
    s.clear(M, "explore");
    await s.sync();
    s.use("bob");
    s.bringGuestProgress();
    await s.sync();
    expect(totalXp(s.progress())).toBe(0);
    expect(rows.bob).toBeUndefined();
    s.forget("ann");
    expect(d.map.has(keyOf("ann"))).toBe(false);
  });
  it("keeps offline progress, even after a restart, and sends it later", async () => {
    const d = device();
    online = false;
    const s = d.open();
    s.use("ann");
    s.clear(M, "explore");
    expect(await s.sync()).toBe(false);
    expect(s.status).toBe("failed");
    s.forget("ann");
    const later = d.open();
    later.use("ann");
    expect(hasStage(later.progress(), M, "explore")).toBe(true);
    online = true;
    expect(await later.sync()).toBe(true);
    expect([...rows.ann]).toEqual([`${M}/explore`]);
  });
  it("joins progress from two devices", async () => {
    const [a, b] = [device().open(), device().open()];
    a.use("ann"); b.use("ann");
    a.clear(M, "explore"); b.clear(M, "learn");
    await a.sync(); await b.sync(); await a.sync();
    expect(totalXp(a.progress())).toBe(LEARNT);
    expect(totalXp(b.progress())).toBe(LEARNT);
  });
  it("keeps a stage cleared while the account is loading", async () => {
    const s = device().open();
    s.use("ann");
    during = () => s.clear(M, "explore");
    await s.sync();
    expect(hasStage(s.progress(), M, "explore")).toBe(true);
    await s.sync();
    expect(s.status).toBe("saved");
    expect([...rows.ann]).toEqual([`${M}/explore`]);
  });
  it("erases everywhere, and another device doesn't bring it back", async () => {
    const [a, b] = [device().open(), device().open()];
    a.use("ann"); b.use("ann");
    a.clear(M, "explore");
    await a.sync(); await b.sync();
    await a.erase();
    await b.sync();
    expect(totalXp(b.progress())).toBe(0);
    expect(rows.ann).toBeUndefined();
  });
  it("keeps progress when erasing fails", async () => {
    const s = device().open();
    s.use("ann");
    s.clear(M, "explore");
    await s.sync();
    online = false;
    await expect(s.erase()).rejects.toThrow();
    expect(totalXp(s.progress())).toBe(EXPLORED);
  });
  it("still works when the browser refuses to store anything", () => {
    const no = () => { throw new Error("refused"); };
    const s = new Saves({ getItem: no, setItem: no, removeItem: no }, remote, () => {});
    s.clear(M, "explore");
    expect(totalXp(s.progress())).toBe(EXPLORED);
  });
});
