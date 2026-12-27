import { sizeOf, type Task } from "@/game/judge/types";

/**
 * Turns a student's function into a full program. The program reports to a results file, not to
 * stdout, so printing is harmless. Each line is: D, test, steps, slow, kind, value, path.
 * The row counts every read and stops the test once the limit is used.
 */
export type Program = { files: Record<string, string>; compile?: string[]; run: string[]; userFile: RegExp };
export type NativeLanguage = "python" | "java" | "cpp";

const spec = (task: Task) =>
  task.tests.map((t) => ({
    list: Array.isArray(t.list) ? t.list : [], n: sizeOf(t.list), start: Array.isArray(t.list) ? 0 : t.list.start, step: Array.isArray(t.list) ? 0 : t.list.step, turn: Array.isArray(t.list) ? 0 : t.list.turn ?? 0,
    formula: !Array.isArray(t.list), target: t.target ?? null, expected: t.expected, limit: task.limit(sizeOf(t.list)),
  }));

function python(task: Task, code: string): Program {
  const main = `import json, sys, traceback
class Stop(BaseException): pass
class Row:
    def __init__(self, t):
        self._t = t; self.steps = 0; self.path = []; self.slow = False
    def __len__(self): return self._t["n"]
    def __getitem__(self, i):
        t = self._t
        if isinstance(i, slice): return [self[k] for k in range(*i.indices(t["n"]))]
        if not isinstance(i, int): raise TypeError("An index must be a whole number, not " + type(i).__name__)
        k = i + t["n"] if i < 0 else i
        if not 0 <= k < t["n"]: raise IndexError(f"Index {i} is outside this row of {t['n']}")
        if self.steps >= t["limit"]:
            self.slow = True
            raise Stop()
        self.steps += 1; self.path.append(k)
        return t["start"] + t["step"] * ((k + t["turn"]) % t["n"]) if t["formula"] else t["list"][k]
    def __iter__(self):
        for i in range(self._t["n"]): yield self[i]
    def __contains__(self, x): return any(v == x for v in self)
    def index(self, x):
        for i in range(self._t["n"]):
            if self[i] == x: return i
        raise ValueError(f"{x} is not in this row")
    def __setitem__(self, i, v): raise TypeError("This row can't be changed. Only read from it.")
out = open("results.txt", "w")
def say(*parts):
    out.write("\\t".join(str(p).replace("\\t", " ").replace("\\n", " ") for p in parts) + "\\n"); out.flush()
def where(e):
    lines = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "your code"]
    return f"{type(e).__name__}: {e}" + (f" (line {lines[-1]})" if lines else "")
space = {"__name__": "solution"}
try:
    exec(compile(open("solution.py", encoding="utf-8").read(), "your code", "exec"), space)
except SyntaxError as e:
    say("X", f"Line {e.lineno}: {e.msg}"); sys.exit()
except Exception as e:
    say("X", where(e)); sys.exit()
fn = space.get("${task.fn}")
if not callable(fn):
    say("X", "There is no function called ${task.fn}."); sys.exit()
for i, t in enumerate(json.load(open("tests.json"))):
    say("S", i)
    row = Row(t); kind = "ok"; got = None
    try:
        got = fn(row) if t["target"] is None else fn(row, t["target"])
        if got is None: kind = "none"
    except Stop: pass
    except Exception as e: kind = "error"; got = where(e)
    right = kind == "ok" and type(got) is int and got == t["expected"] and not row.slow
    say("D", i, row.steps, int(row.slow), kind, got if type(got) is int or kind == "error" else repr(got)[:80], ",".join(map(str, row.path)))
    if not right: break
`;
  return { files: { "main.py": main, "solution.py": code, "tests.json": JSON.stringify(spec(task)) }, run: ["python3", "-I", "-B", "main.py"], userFile: /your code/ };
}

function cpp(task: Task, code: string): Program {
  const main = `#include <algorithm>
#include <climits>
#include <cmath>
#include <fstream>
#include <functional>
#include <map>
#include <set>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>
struct Stop {};
class Row {
  std::vector<int> list_; int n_, start_, step_, turn_, limit_; bool formula_;
public:
  int steps = 0; bool slow = false; std::vector<int> path;
  Row(std::vector<int> list, int n, int start, int step, int turn, bool formula, int limit) : list_(list), n_(n), start_(start), step_(step), turn_(turn), limit_(limit), formula_(formula) {}
  Row(const Row&) = delete;
  int size() const { return n_; }
  int length() const { return n_; }
  bool empty() const { return n_ == 0; }
  int operator[](long long i) {
    if (i < 0 || i >= n_) throw std::out_of_range("Index " + std::to_string(i) + " is outside this row of " + std::to_string(n_));
    if (steps >= limit_) { slow = true; throw Stop{}; }
    steps++; path.push_back((int)i);
    return formula_ ? start_ + step_ * (((int)i + turn_) % n_) : list_[i];
  }
};
using namespace std;
#line 1 "solution.cpp"
${code}
#line 1 "main.cpp"
int main() {
  std::ofstream out("results.txt");
  struct Test { std::vector<int> list; int n, start, step, turn; bool formula; int target; long long expected; int limit; };
  std::vector<Test> tests = {${spec(task).map((t) => `{{${t.list.join(",")}},${t.n},${t.start},${t.step},${t.turn},${t.formula},${t.target ?? 0},${t.expected},${t.limit}}`).join(",\n")}};
  for (int i = 0; i < (int)tests.size(); i++) {
    Test& t = tests[i];
    out << "S\\t" << i << std::endl;
    Row row(t.list, t.n, t.start, t.step, t.turn, t.formula, t.limit);
    std::string kind = "ok", message; long long got = 0;
    try { got = ${task.fn}(row${task.params.length > 1 ? ", t.target" : ""}); }
    catch (Stop&) {}
    catch (std::exception& e) { kind = "error"; message = e.what(); }
    out << "D\\t" << i << "\\t" << row.steps << "\\t" << row.slow << "\\t" << kind << "\\t";
    if (kind == "ok") out << got; else out << message;
    out << "\\t";
    for (size_t k = 0; k < row.path.size(); k++) out << (k ? "," : "") << row.path[k];
    out << std::endl;
    if (kind != "ok" || row.slow || got != t.expected) break;
  }
}
`;
  // A missing return is a mistake here, not a warning. No optimising: it deletes endless loops.
  return { files: { "main.cpp": main }, compile: ["clang++", "-std=c++20", "-O0", "-w", "-Werror=return-type", "-fno-color-diagnostics", "main.cpp", "-o", "program"], run: ["./program"], userFile: /solution\.cpp/ };
}

function java(task: Task, code: string): Program {
  const row = `class Row {
  static class Stop extends Error { Stop() { super(null, null, false, false); } }
  private final int[] list; private final int n, start, step, turn, limit; private final boolean formula;
  int steps = 0; boolean slow = false; final StringBuilder path = new StringBuilder();
  Row(int[] list, int n, int start, int step, int turn, boolean formula, int limit) { this.list = list; this.n = n; this.start = start; this.step = step; this.turn = turn; this.formula = formula; this.limit = limit; }
  public int length() { return n; }
  public int size() { return n; }
  public int get(int i) {
    if (i < 0 || i >= n) throw new IndexOutOfBoundsException("Index " + i + " is outside this row of " + n);
    if (steps >= limit) { slow = true; throw new Stop(); }
    path.append(steps++ == 0 ? "" : ",").append(i);
    return formula ? start + step * ((i + turn) % n) : list[i];
  }
}
`;
  const main = `import java.io.*;
class Main {
  record Test(int[] list, int n, int start, int step, int turn, boolean formula, int target, long expected, int limit) {}
  public static void main(String[] a) throws Exception {
    PrintWriter out = new PrintWriter(new FileWriter("results.txt"), true);
    Test[] tests = {${spec(task).map((t) => `new Test(new int[]{${t.list.join(",")}},${t.n},${t.start},${t.step},${t.turn},${t.formula},${t.target ?? 0},${t.expected}L,${t.limit})`).join(",\n")}};
    for (int i = 0; i < tests.length; i++) {
      Test t = tests[i];
      out.println("S\\t" + i);
      Row row = new Row(t.list(), t.n(), t.start(), t.step(), t.turn(), t.formula(), t.limit());
      String kind = "ok", message = ""; long got = 0;
      try { got = Solution.${task.fn}(row${task.params.length > 1 ? ", t.target()" : ""}); }
      catch (Row.Stop e) {}
      catch (Throwable e) {
        kind = "error"; message = e.getClass().getSimpleName() + (e.getMessage() == null ? "" : ": " + e.getMessage());
        for (StackTraceElement s : e.getStackTrace()) if (s.getClassName().startsWith("Solution")) { message += " (line " + s.getLineNumber() + ")"; break; }
      }
      out.println("D\\t" + i + "\\t" + row.steps + "\\t" + (row.slow ? 1 : 0) + "\\t" + kind + "\\t" + (kind.equals("ok") ? "" + got : message.replaceAll("\\\\s", " ")) + "\\t" + row.path);
      if (!kind.equals("ok") || row.slow || got != t.expected()) break;
    }
  }
}
`;
  // The student's first line stays on line 1, so error line numbers match the editor.
  return {
    files: { "Row.java": row, "Main.java": main, "Solution.java": `import java.util.*; class Solution { ${code}\n}\n` },
    compile: ["javac", "-nowarn", "-encoding", "UTF-8", "Row.java", "Solution.java", "Main.java"],
    run: ["java", "-Xmx256m", "-Xss2m", "-XX:TieredStopAtLevel=1", "-cp", ".", "Main"], userFile: /Solution\.java/,
  };
}

/** Wraps the player's function in a full program that counts every read. */
export const buildProgram = (language: NativeLanguage, task: Task, code: string): Program => ({ python, java, cpp })[language](task, code);

/** The first useful compiler message, in the editor's line numbers. */
export function compileMessage(stderr: string, program: Program, task: Task): string {
  for (const line of stderr.split("\n")) {
    const m = line.match(/^(?:.*\/)?([\w. ]+):(\d+):(?:\d+:)? (?:fatal )?error: (.*)$/);
    if (m && program.userFile.test(m[1])) return `Line ${m[2]}: ${m[3]}`;
  }
  return `The function ${task.fn} is missing, or its inputs or return type were changed. Press Start over to see how it should begin.`;
}
