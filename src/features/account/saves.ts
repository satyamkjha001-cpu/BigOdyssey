import type { Mark } from "@/content/curriculum";
import { NO_PROGRESS, clearStage, hasStage, parseProgress, type Progress } from "@/game/progress/progress";

/** One cleared stage, written "mission/stage". */
export type Cleared = `${string}/${string}`;
export type Remote = {
  load(user: string): Promise<Cleared[]>;
  /** Adding a stage that is already there changes nothing. */
  add(user: string, stages: Cleared[]): Promise<void>;
  erase(user: string): Promise<void>;
};
export type SaveStatus = "saving" | "saved" | "failed";
type Box = Pick<Storage, "getItem" | "setItem" | "removeItem">;
/** An account's copy on this device, and the stages the server hasn't confirmed yet. */
type Copy = { progress: Progress; pending: Cleared[] };

/** Where guest progress is stored. Accounts add their id to it. */
export const GUEST_KEY = "big-odyssey-progress";
/** The storage name for one player, or for the guest. */
export const keyOf = (user: string | null) => (user ? `${GUEST_KEY}:${user}` : GUEST_KEY);

const listOf = (p: Progress) => Object.entries(p.cleared).flatMap(([mission, stages]) => stages.map((s): Cleared => `${mission}/${s}`));
function progressOf(stages: Cleared[]): Progress {
  const cleared: Record<string, string[]> = {};
  for (const s of stages) { const [mission, stage] = s.split("/"); (cleared[mission] ??= []).push(stage); }
  return parseProgress(JSON.stringify({ cleared }));
}

/**
 * Keeps progress on this device, and in the account when somebody is signed in.
 * Guest progress and each account's progress are stored apart, so players sharing a computer never mix.
 */
export class Saves {
  user: string | null = null;
  status: SaveStatus = "saved";
  private seen: Progress | null = null;
  private memory: Record<string, string> = {};
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private box: Box, private remote: Remote | null, private changed: () => void) {}

  progress(): Progress { return (this.seen ??= this.read(this.user).progress); }
  /** Another tab wrote something. */
  refresh() { this.seen = null; this.changed(); }

  use(user: string | null) {
    if (user === this.user) return;
    this.user = user;
    this.status = "saved";
    this.refresh();
  }

  clear(mission: string, stage: Mark) {
    const copy = this.read(this.user);
    if (hasStage(copy.progress, mission, stage)) return;
    this.write(this.user, { progress: clearStage(copy.progress, mission, stage), pending: this.user ? [...copy.pending, `${mission}/${stage}`] : [] });
    void this.sync();
  }

  hasGuestProgress() { return listOf(this.read(null).progress).length > 0; }

  /** Moves what the guest did on this device into the signed-in account. */
  bringGuestProgress() {
    const guest = listOf(this.read(null).progress);
    if (!this.user || !guest.length) return;
    const copy = this.read(this.user);
    const have = listOf(copy.progress);
    const fresh = guest.filter((s) => !have.includes(s));
    this.write(this.user, { progress: progressOf([...have, ...fresh]), pending: [...copy.pending, ...fresh] });
    this.write(null, { progress: NO_PROGRESS, pending: [] });
  }

  /** Sends what is waiting, then takes the account's progress. True when everything is saved. */
  sync(): Promise<boolean> {
    const user = this.user;
    if (!user || !this.remote) return Promise.resolve(true);
    const remote = this.remote;
    // A routine check for news from other devices stays quiet.
    if (this.read(user).pending.length || !this.known(user)) this.say(user, "saving");
    return this.next(async () => {
      try {
        const sent = this.read(user).pending;
        if (sent.length) {
          await remote.add(user, sent);
          const now = this.read(user);
          this.write(user, { ...now, pending: now.pending.filter((s) => !sent.includes(s)) });
        }
        const saved = await remote.load(user);
        // Anything cleared while that was loading is still waiting, so keep it.
        const { pending } = this.read(user);
        this.write(user, { progress: progressOf([...saved, ...pending]), pending });
        this.say(user, pending.length ? "saving" : "saved");
        return !pending.length;
      } catch {
        this.say(user, "failed");
        return false;
      }
    });
  }

  /** Erases the account's progress everywhere, or the guest's on this device. Throws if the server didn't do it. */
  erase(): Promise<void> {
    const user = this.user;
    return this.next(async () => {
      if (user) await this.remote?.erase(user);
      this.write(user, { progress: NO_PROGRESS, pending: [] });
    });
  }

  /** After signing out, leaves nothing of the account on this device unless it is still unsaved. */
  forget(user: string) {
    if (!this.read(user).pending.length) { delete this.memory[keyOf(user)]; try { this.box.removeItem(keyOf(user)); } catch { /* Nothing was stored. */ } }
  }

  /** One job at a time, in order. */
  private next<T>(job: () => Promise<T>): Promise<T> {
    const result = this.queue.then(job);
    this.queue = result.catch(() => {});
    return result;
  }
  private say(user: string, status: SaveStatus) { if (user === this.user && status !== this.status) { this.status = status; this.changed(); } }

  /** Whether this device already holds a copy of the account. */
  private known(user: string) { try { return keyOf(user) in this.memory || this.box.getItem(keyOf(user)) !== null; } catch { return false; } }

  private read(user: string | null): Copy {
    const key = keyOf(user);
    let text: string | null = this.memory[key] ?? null;
    if (text === null) try { text = this.box.getItem(key); } catch { /* Private windows may refuse. */ }
    const progress = parseProgress(text);
    let pending: Cleared[] = [];
    try {
      const list: unknown = JSON.parse(text ?? "{}")?.pending;
      if (Array.isArray(list)) pending = list.filter((s): s is Cleared => { const [m, stage] = String(s).split("/"); return typeof s === "string" && hasStage(progress, m, stage as Mark); });
    } catch { /* Damaged: treated as empty. */ }
    return { progress, pending };
  }
  private write(user: string | null, copy: Copy) {
    const text = JSON.stringify({ cleared: copy.progress.cleared, ...(copy.pending.length ? { pending: copy.pending } : {}) });
    try { this.box.setItem(keyOf(user), text); delete this.memory[keyOf(user)]; } catch { this.memory[keyOf(user)] = text; }
    if (user === this.user) this.refresh();
  }
}
