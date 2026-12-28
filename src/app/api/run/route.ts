// POST /api/run: runs Python, Java or C++ from the code editor.
import { findContent } from "@/content/missions";
import { runNative } from "@/server/run-native";
import type { NativeLanguage } from "@/server/programs";

/** Starting programs needs full Node.js, not the lighter edge runtime. */
export const runtime = "nodejs";
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
let running = 0;

/**
 * Compiles and runs a student's code on this computer, so it is for local development only.
 * A public site must send code to an isolated judge server instead.
 */
export async function POST(request: Request) {
  const no = (status: number, unavailable: string) => Response.json({ tests: [], unavailable }, { status });
  if (process.env.NODE_ENV !== "development") return no(403, "Only JavaScript can run on this site for now.");
  // Another website open in the same browser must not be able to run programs here.
  const host = request.headers.get("host") ?? "";
  if (!LOCAL.test(host) || request.headers.get("origin") !== `http://${host}` || !request.headers.get("content-type")?.startsWith("application/json")) return no(403, "Code can only be run from the game itself.");

  const body = await request.json().catch(() => null);
  const content = typeof body?.mission === "string" ? findContent(body.mission) : undefined;
  const task = body?.stage === "boss" ? (content?.boss ?? content?.quest)?.task : body?.stage === "code" ? (content?.lesson ?? content?.quest)?.task : body?.stage === "twist" ? content?.twist?.task : undefined;
  if (!task || !["python", "java", "cpp"].includes(body.language) || typeof body.code !== "string" || body.code.length > 20_000) return no(400, "That code couldn't be sent.");
  if (running >= 3) return no(429, "Another run is still going. Try again in a moment.");
  running++;
  try {
    return Response.json(await runNative(body.language as NativeLanguage, task, body.code));
  } catch {
    return no(500, "The code runner stopped unexpectedly. Try again.");
  } finally {
    running--;
  }
}
