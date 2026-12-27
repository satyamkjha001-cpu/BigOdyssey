// Sign in, sign up, reset a password, and see what is saved.
"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { hasGuestProgress, saveNow, sendReset, setPassword, signIn, signOut, signUp, useAccount, useProgress, type Account } from "./store";
import { accountsReady } from "./supabase";
import Achievements from "@/features/shared/Achievements";
import { levelOf, totalXp } from "@/game/progress/progress";

type Mode = "in" | "up" | "reset";
const TEXT: Record<Mode, { title: string; go: string; busy: string }> = {
  in: { title: "Welcome back", go: "Sign in", busy: "Signing in" },
  up: { title: "Create your account", go: "Create account", busy: "Creating your account" },
  reset: { title: "Reset your password", go: "Email me a link", busy: "Sending the link" },
};
const FIELD = "mt-1 block min-h-12 w-full rounded-lg border-2 border-nile bg-white px-3 text-base text-ink";
const TURN = "min-h-11 cursor-pointer font-bold text-nile underline";

export default function AccountPage() {
  const account = useAccount();
  const progress = useProgress();
  return (
    <main className="min-h-dvh bg-sea px-4 pb-14 pt-4 sm:px-6">
      <div className="mx-auto max-w-[480px]">
        <Link href="/" className="inline-flex min-h-11 items-center font-bold text-white underline">Treasure map</Link>
        <section className="mt-3 rounded-2xl bg-pale p-5 sm:p-7" aria-busy={!account}>
          {!accountsReady ? <NoAccounts /> : !account ? <p>Looking for your save</p> : account.recovering ? <NewPassword /> : account.player ? <SignedIn account={account} /> : <Forms linkError={account.linkError} />}
        </section>
        {progress && <div className="mt-4 bg-pale p-5 sm:p-7"><Achievements progress={progress} /></div>}
      </div>
    </main>
  );
}

const Problem = ({ text }: { text: string | null }) => <div aria-live="polite">{text && <p id="problem" className="mt-4 rounded-lg bg-ember px-4 py-3 font-bold text-white">{text}</p>}</div>;

function NoAccounts() {
  return (
    <>
      <h1 className="font-title text-4xl">Accounts aren&apos;t set up yet</h1>
      <p className="mt-3">You can play everything as a guest. Your progress is saved in this browser.</p>
      <Link href="/" className="btn btn-go mt-5 inline-flex items-center">Play as a guest</Link>
    </>
  );
}

function Forms({ linkError }: { linkError: string | null }) {
  const [mode, setMode] = useState<Mode>("in");
  const [email, setEmail] = useState("");
  const [password, setPass] = useState("");
  const [bring, setBring] = useState(true);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const guest = hasGuestProgress();
  const xp = totalXp(useProgress() ?? { cleared: {} });
  const turn = (next: Mode) => { setMode(next); setProblem(null); setSent(false); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setProblem(null);
    const address = email.trim();
    const result = await (mode === "in" ? signIn(address, password, guest && bring) : mode === "up" ? signUp(address, password, guest && bring) : sendReset(address));
    setBusy(false);
    if (result.error) setProblem(result.error);
    else if (result.mail) { setSent(true); setPass(""); }
  };

  if (sent) {
    return (
      <div id="sent">
        <h1 className="font-title text-4xl">Check your email</h1>
        <p className="mt-3">{mode === "up" ? `If ${email.trim()} is new here, a link to finish your account is on its way. Open it in this browser.` : `If ${email.trim()} has an account, a link to choose a new password is on its way.`}</p>
        <p className="mt-3">{mode === "up" ? "Already have an account with that email? Sign in instead." : "Nothing after a few minutes? Look in your spam folder."}</p>
        <button className="btn mt-5" onClick={() => turn("in")}>Back to sign in</button>
      </div>
    );
  }
  return (
    <>
      <h1 className="font-title text-4xl">{TEXT[mode].title}</h1>
      <p className="mt-2">{mode === "reset" ? "We'll email you a link to choose a new one." : "Keep your XP and missions on every device. You can also keep playing as a guest."}</p>
      <Problem text={problem ?? linkError} />
      <form id="account-form" onSubmit={submit} className="mt-4 grid gap-4">
        <label className="font-bold">Email<input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={FIELD} /></label>
        {mode !== "reset" && <Password label={mode === "up" ? "Password, at least 8 characters" : "Password"} fresh={mode === "up"} value={password} onChange={setPass} />}
        {guest && mode !== "reset" && (
          <label className="flex min-h-11 items-center gap-3"><input id="bring" type="checkbox" checked={bring} onChange={(e) => setBring(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#26344f]" />Move this browser&apos;s {xp} XP into my account</label>
        )}
        <button id="submit" className="btn btn-go" disabled={busy}>{busy ? TEXT[mode].busy : TEXT[mode].go}</button>
      </form>
      <div className="mt-4 flex flex-wrap justify-between gap-x-6">
        {mode === "in" ? <><button id="to-up" className={TURN} onClick={() => turn("up")}>Create an account</button><button id="to-reset" className={TURN} onClick={() => turn("reset")}>Forgot your password?</button></>
          : <button id="to-in" className={TURN} onClick={() => turn("in")}>I already have an account</button>}
      </div>
    </>
  );
}

function Password({ label, fresh, value, onChange }: { label: string; fresh: boolean; value: string; onChange: (v: string) => void }) {
  return <label className="font-bold">{label}<input id="password" type="password" required minLength={fresh ? 8 : undefined} autoComplete={fresh ? "new-password" : "current-password"} value={value} onChange={(e) => onChange(e.target.value)} className={FIELD} /></label>;
}

function NewPassword() {
  const [password, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await setPassword(password);
    setBusy(false);
    setProblem(error ?? null);
  };
  return (
    <>
      <h1 className="font-title text-4xl">Choose a new password</h1>
      <Problem text={problem} />
      <form id="new-password" onSubmit={submit} className="mt-4 grid gap-4">
        <Password label="New password, at least 8 characters" fresh value={password} onChange={setPass} />
        <button id="submit" className="btn btn-go" disabled={busy}>Save password</button>
      </form>
    </>
  );
}

const SAVE_TEXT = { saved: "All progress is saved to your account.", saving: "Updating your progress.", failed: "Some progress isn't saved yet. It's safe in this browser, and we'll keep trying." };

function SignedIn({ account }: { account: Account }) {
  const progress = useProgress();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const xp = progress ? totalXp(progress) : 0;
  const leave = async () => {
    setBusy(true);
    const { error } = await signOut();
    setBusy(false);
    setProblem(error ?? null);
  };
  return (
    <>
      <h1 className="font-title text-4xl">Level {levelOf(xp)} explorer</h1>
      <p id="player" className="mt-2 break-words">Signed in as <strong>{account.player!.email}</strong>, with <strong id="xp">{xp} XP</strong>.</p>
      <p id="save-status" aria-live="polite" className={`mt-4 rounded-lg px-4 py-3 font-bold ${account.status === "failed" ? "bg-ember text-white" : "bg-[#c3d48a]"}`}>{SAVE_TEXT[account.status]}</p>
      <Problem text={problem} />
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-go inline-flex items-center">Keep playing</Link>
        {account.status === "failed" && <button id="save-now" className="btn" onClick={() => void saveNow()}>Try saving now</button>}
        <button id="sign-out" className="btn" disabled={busy} onClick={leave}>{busy ? "Signing out" : "Sign out"}</button>
      </div>
    </>
  );
}
