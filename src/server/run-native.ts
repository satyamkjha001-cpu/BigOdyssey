// Runs Python, Java and C++ inside a macOS sandbox, with time limits.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { amountOf } from "@/game/judge/nodes";
import type { RunResult, Task, TestResult } from "@/game/judge/types";
import { buildProgram, compileMessage, type NativeLanguage } from "./programs";

const COMPILE_MS = 20_000;
const RUN_MS = 5_000;

/** The student's program may write only in its own temporary folder. No network, no home folder, and none of this project's files. */
function sandbox(folder: string, running: boolean) {
  return `(version 1)(allow default)(deny network*)(deny file-write*)(allow file-write* (subpath "${folder}") (literal "/dev/null"))(deny file-read* (subpath "/Users") (subpath ${JSON.stringify(process.cwd())}))${running ? "(deny process-fork)" : ""}`;
}

type Ended = { code: number | null; late: boolean; stderr: string; missing: boolean };

function execute(command: string[], folder: string, ms: number, running: boolean): Promise<Ended> {
  return new Promise((resolve) => {
    const child = spawn("/usr/bin/sandbox-exec", ["-p", sandbox(folder, running), ...command], {
      cwd: folder, detached: true, stdio: ["ignore", "ignore", "pipe"],
      // Nothing from the server's own environment is passed on.
      env: { PATH: process.env.PATH ?? "/usr/bin:/bin", HOME: folder, TMPDIR: folder, LANG: "en_US.UTF-8", NODE_ENV: process.env.NODE_ENV },
    });
    let stderr = "";
    let late = false;
    const timer = setTimeout(() => {
      late = true;
      // The whole group, so nothing the program started is left behind.
      try { process.kill(-child.pid!, "SIGKILL"); } catch { /* Already gone. */ }
    }, ms);
    child.stderr.on("data", (d: Buffer) => { if (stderr.length < 20_000) stderr += d; });
    child.on("error", () => { clearTimeout(timer); resolve({ code: null, late, stderr, missing: true }); });
    child.on("close", (code) => { clearTimeout(timer); resolve({ code, late, stderr, missing: code === 71 || code === 127 }); });
  });
}

/** Reads the program's results file. S starts a test, D ends one, X is a syntax error. */
export function parseResults(text: string, task: Task, ended: { late: boolean }): RunResult {
  const tests: TestResult[] = [];
  let open = -1;
  for (const line of text.split("\n")) {
    const f = line.split("\t");
    if (f[0] === "X") return { tests, syntax: f[1] };
    if (f[0] === "S") open = Number(f[1]);
    if (f[0] !== "D") continue;
    const i = Number(f[1]);
    const t = task.tests[i];
    const size = amountOf(task, t.list);
    const [steps, slow, kind, value] = [Number(f[2]), f[3] === "1", f[4], f[5]];
    const verdict = slow ? "slow" : kind === "error" ? "error" : kind === "ok" && value === String(t.expected) ? "pass" : "wrong";
    tests.push({ name: t.name, size, limit: task.limit(size), verdict, tree: task.tree, steps, path: f[6] ? f[6].split(",").map(Number) : [], got: kind === "none" ? "nothing" : value, expected: t.expected, message: kind === "error" ? value : undefined });
    open = -1;
    if (verdict !== "pass") return { tests };
  }
  if (open >= 0) {
    const t = task.tests[open];
    const size = amountOf(task, t.list);
    tests.push({ name: t.name, size, limit: task.limit(size), verdict: ended.late ? "endless" : "error", tree: task.tree, steps: 0, path: [], expected: t.expected, message: ended.late ? undefined : "The program crashed. Endless recursion is a common cause." });
  }
  return { tests };
}

/** Compiles if needed, runs every test, and always deletes the temporary folder. */
export async function runNative(language: NativeLanguage, task: Task, code: string): Promise<RunResult> {
  if (process.platform !== "darwin") return { tests: [], unavailable: "This language can only run on a Mac for now. Try JavaScript." };
  const folder = await realpath(await mkdtemp(join(tmpdir(), "big-odyssey-")));
  try {
    const program = buildProgram(language, task, code);
    await Promise.all(Object.entries(program.files).map(([name, text]) => writeFile(join(folder, name), text)));
    if (program.compile) {
      const built = await execute(program.compile, folder, COMPILE_MS, false);
      if (built.missing) return { tests: [], unavailable: `${program.compile[0]} isn't installed on this computer.` };
      if (built.late) return { tests: [], syntax: "The code took too long to compile." };
      if (built.code !== 0) return { tests: [], syntax: compileMessage(built.stderr, program, task) };
    }
    const ended = await execute(program.run, folder, RUN_MS, true);
    if (ended.missing) return { tests: [], unavailable: `${program.run[0]} isn't installed on this computer.` };
    const text = await readFile(join(folder, "results.txt"), "utf8").catch(() => "");
    const result = parseResults(text, task, ended);
    if (!result.tests.length && !result.syntax) return { tests: [], syntax: ended.late ? "The code never finished starting." : "The program stopped before it could begin." };
    return result;
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
