// Connects saved progress and sign-in to the pages. Components read it through useProgress and useAccount.
"use client";
import { useSyncExternalStore } from "react";
import type { Mark } from "@/content/curriculum";
import type { Progress } from "@/game/progress/progress";
import { Saves, keyOf, type SaveStatus } from "./saves";
import { SESSION_KEY, accountsReady, remote, supabase } from "./supabase";

export type Player = { id: string; email: string };
export type Account = { player: Player | null; status: SaveStatus; /** Arrived from a "reset password" email. */ recovering: boolean; /** What went wrong with an email link. */ linkError: string | null };

const PLAYER_KEY = "big-odyssey-player";
const BRING_KEY = "big-odyssey-bring-progress";
const NOBODY: Account = { player: null, status: "saved", recovering: false, linkError: null };

const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());
let account = NOBODY;
let saves: Saves | null = null;

const get = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const put = (key: string, value: string | null) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* Private windows may refuse. */ } };
function change(next: Partial<Account>) { account = { ...account, ...next }; tell(); }

/** Starts once, in the browser, the first time a page asks for progress. */
function start(): Saves {
  if (saves) return saves;
  const s = (saves = new Saves({ getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: (k) => localStorage.removeItem(k) }, accountsReady ? remote : null, () => {
    if (s.status !== account.status) account = { ...account, status: s.status };
    // Pages may be drawing right now, so tell them just after.
    queueMicrotask(tell);
  }));
  if (!accountsReady) return s;

  // Show the last player at once. Supabase then confirms who is signed in.
  try {
    const last = JSON.parse(get(PLAYER_KEY) ?? "null");
    if (typeof last?.id === "string" && typeof last.email === "string" && get(SESSION_KEY)) { account = { ...account, player: last }; s.use(last.id); }
  } catch { /* Start as a guest. */ }
  const link = new URLSearchParams(location.hash.slice(1));
  if (link.has("error_description")) {
    account = { ...account, linkError: link.get("error_code") === "otp_expired" ? "That email link has expired or was already used. Ask for a new one below." : "That email link didn't work. Ask for a new one below." };
    history.replaceState(null, "", location.pathname);
  }

  void supabase().then((db) => db.auth.onAuthStateChange((event, session) => {
    // Supabase must not be called again until this handler has returned.
    setTimeout(() => {
      if (session) enter({ id: session.user.id, email: session.user.email ?? "" }, event === "PASSWORD_RECOVERY");
      else if (event === "SIGNED_OUT" || !get(SESSION_KEY)) leave();
    });
  }), () => s.user && change({ status: "failed" }));
  const retry = () => { if (s.status === "failed") void s.sync(); };
  addEventListener("online", retry);
  setInterval(retry, 30_000);
  return s;
}

function enter(player: Player, recovering: boolean) {
  const s = start();
  put(PLAYER_KEY, JSON.stringify(player));
  s.use(player.id);
  if (get(BRING_KEY)) { put(BRING_KEY, null); s.bringGuestProgress(); }
  change({ player, status: s.status, recovering: recovering || account.recovering, linkError: null });
  void s.sync();
}
function leave() {
  const s = start();
  const old = s.user;
  put(PLAYER_KEY, null);
  s.use(null);
  if (old) s.forget(old);
  change({ ...NOBODY, linkError: account.linkError });
}

function subscribe(f: () => void) {
  const s = start();
  const other = (e: StorageEvent) => { if (e.key === keyOf(s.user)) s.refresh(); };
  listeners.add(f);
  addEventListener("storage", other);
  return () => { listeners.delete(f); removeEventListener("storage", other); };
}

/** Null until the browser's saved progress is known. */
export const useProgress = (): Progress | null => useSyncExternalStore(subscribe, () => start().progress(), () => null);
/** Null until the browser is known. */
export const useAccount = (): Account | null => useSyncExternalStore(subscribe, () => { start(); return account; }, () => null);
/** Marks one stage of a mission as cleared. */
export const recordClear = (slug: string, stage: Mark) => start().clear(slug, stage);
/** Erases all progress. Fails if the account's copy could not be erased. */
export const resetProgress = () => start().erase();
/** Whether this browser holds progress made before signing in. */
export const hasGuestProgress = () => start().hasGuestProgress();

/** Plain words for Supabase's error codes. */
function explain(error: { code?: string; message: string; status?: number; name?: string }): string {
  switch (error.code) {
    case "invalid_credentials": return "That email and password don't match.";
    case "email_not_confirmed": return "Open the link in your confirmation email first, then sign in.";
    case "user_already_exists": case "email_exists": return "That email already has an account. Sign in instead.";
    case "weak_password": return "That password is too easy to guess. Try a longer one.";
    case "same_password": return "That's already your password. Choose a new one.";
    case "email_address_invalid": return "That email address can't be used.";
    case "email_address_not_authorized": return "This site can't send email to that address yet.";
    case "over_email_send_rate_limit": return "Too many emails were sent. Try again in an hour.";
    case "over_request_rate_limit": return "Too many tries. Wait a few minutes.";
    case "signup_disabled": return "New accounts are closed right now.";
  }
  if (error.name === "AuthRetryableFetchError" || !error.status) return "The account service can't be reached. Check your connection and try again.";
  return "Something went wrong. Try again.";
}
type Outcome = { error?: string; /** A message has to be opened before going on. */ mail?: boolean };

async function attempt(work: () => Promise<{ error: Parameters<typeof explain>[0] | null; mail?: boolean }>): Promise<Outcome> {
  try {
    const { error, mail } = await work();
    return error ? { error: explain(error) } : { mail };
  } catch {
    return { error: explain({ message: "" }) };
  }
}
const here = () => `${location.origin}/account`;
const remember = (bring: boolean) => put(BRING_KEY, bring ? "yes" : null);

/** `bring` moves the guest's progress into the account. */
export const signIn = (email: string, password: string, bring: boolean) => attempt(async () => {
  remember(bring);
  return { error: (await (await supabase()).auth.signInWithPassword({ email, password })).error };
});
/** Creates an account. `mail` means a confirmation email must be opened first. */
export const signUp = (email: string, password: string, bring: boolean) => attempt(async () => {
  remember(bring);
  const { data, error } = await (await supabase()).auth.signUp({ email, password, options: { emailRedirectTo: here() } });
  return { error, mail: !data.session };
});
/** Emails a link for choosing a new password. */
export const sendReset = (email: string) => attempt(async () => ({ error: (await (await supabase()).auth.resetPasswordForEmail(email, { redirectTo: here() })).error, mail: true }));
/** Sets the new password after a reset link was opened. */
export const setPassword = (password: string) => attempt(async () => {
  const { error } = await (await supabase()).auth.updateUser({ password });
  if (!error) change({ recovering: false });
  return { error };
});
/** Saves what is waiting first, so signing out never loses progress. */
export const signOut = () => attempt(async () => {
  await start().sync();
  return { error: (await (await supabase()).auth.signOut({ scope: "local" })).error };
});
/** Tries again to save what is waiting. */
export const saveNow = () => start().sync();
