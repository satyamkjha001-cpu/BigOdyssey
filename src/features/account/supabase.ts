// The only file that talks to Supabase, where accounts are stored.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Cleared, Remote } from "./saves";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
/** Where Supabase keeps the sign-in on this device. */
export const SESSION_KEY = "big-odyssey-session";

/** Accounts are optional. A secret key is refused, because this value reaches every browser. */
export const accountsReady = !!URL && !!KEY && !KEY.startsWith("sb_secret_");

let client: Promise<SupabaseClient> | null = null;
/** Loaded only when accounts are set up, so guests on a copy without them download nothing extra. */
export const supabase = () => (client ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(URL!, KEY!, { auth: { storageKey: SESSION_KEY } })));

const TABLE = "cleared_stages";
async function as(user: string) {
  const db = await supabase();
  const { data } = await db.auth.getSession();
  // Without this, an expired sign-in would look like an account with no progress.
  if (data.session?.user.id !== user) throw new Error("Not signed in");
  return db.from(TABLE);
}

/** Reads and writes the account's cleared stages. The database lets players touch only their own rows. */
export const remote: Remote = {
  async load(user) {
    const { data, error } = await (await as(user)).select("mission, stage").eq("user_id", user);
    if (error) throw error;
    return data.map((r): Cleared => `${r.mission}/${r.stage}`);
  },
  async add(user, stages) {
    const rows = stages.map((s) => { const [mission, stage] = s.split("/"); return { user_id: user, mission, stage }; });
    const { error } = await (await as(user)).upsert(rows, { onConflict: "user_id,mission,stage", ignoreDuplicates: true });
    if (error) throw error;
  },
  async erase(user) {
    const { error } = await (await as(user)).delete().eq("user_id", user);
    if (error) throw error;
  },
};
