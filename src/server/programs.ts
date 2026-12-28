import { amountOf, givesNode, givesWords, placesOf, realValue } from "@/game/judge/nodes";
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
    list: Array.isArray(t.list) && !task.tree ? t.list : [], n: sizeOf(t.list), start: Array.isArray(t.list) ? 0 : t.list.start, step: Array.isArray(t.list) ? 0 : t.list.step, turn: Array.isArray(t.list) ? 0 : t.list.turn ?? 0,
    formula: !Array.isArray(t.list), target: t.target === undefined ? null : realValue(task, t.target), expected: t.expected, limit: task.limit(amountOf(task, t.list)),
    places: task.tree ? placesOf(task, t.list) : [],
  }));
/** Words are plain letters and spaces, so the quotes of JSON are right in every language. */
const literal = (v: number | string) => JSON.stringify(v);
/** What Java and C++ call the values, the second input and the result. */
const kinds = (task: Task, text: string) => ({ value: task.words ? text : "int", none: task.words ? '""' : "0", gives: givesWords(task) ? text : "long", big: givesWords(task) ? text : "long long" });

/** A call whose returned node is turned into what the tests expect. */
const told = (task: Task, on: string, call: string) => (givesNode(task) ? `${on}${task.gives === "list" ? "whole" : "one"}(${call})` : call);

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
class Looks:
    """Counts looks at nodes. Reading several things of one node in a row is a single look."""
    def __init__(self, t): self.limit = t["limit"]; self.steps = 0; self.path = []; self.slow = False
    def at(self, i):
        if self.path and self.path[-1] == i: return
        if self.steps >= self.limit:
            self.slow = True
            raise Stop()
        self.steps += 1; self.path.append(i)
class TreeNode:
    __slots__ = ("_n",)
    def __init__(self, *n): object.__setattr__(self, "_n", n)
    def __setattr__(self, k, v): raise TypeError("This tree can't be changed. Only read from it.")
    @property
    def value(self): self._n[0].at(self._n[1]); return self._n[2]
    @property
    def left(self): self._n[0].at(self._n[1]); return self._n[3]
    @property
    def right(self): self._n[0].at(self._n[1]); return self._n[4]
class ListNode:
    """A node of a linked list. Its link may be turned. Nodes the player makes have no looks to count."""
    __slots__ = ("_value", "_next", "_at", "_looks")
    def __init__(self, value=0, next=None):
        hide = object.__setattr__
        hide(self, "_value", value); hide(self, "_at", -1); hide(self, "_looks", None); hide(self, "_next", None); self.next = next
    def _see(self):
        if self._looks: self._looks.at(self._at)
    def __setattr__(self, k, v):
        if k == "value": raise TypeError("The value of a node can't be changed. Change next instead.")
        if k != "next": raise AttributeError(f"A node has value and next, but no {k}")
        if v is not None and not isinstance(v, ListNode): raise TypeError("next must be a node or None")
        self._see(); object.__setattr__(self, "_next", v)
    @property
    def value(self): self._see(); return self._value
    @property
    def next(self): self._see(); return self._next
def chain(looks, next):
    all = [ListNode(i) for i in range(len(next))]
    for i, n in enumerate(all):
        if next[i] >= 0: n.next = all[next[i]]
        object.__setattr__(n, "_at", i)
    for n in all: object.__setattr__(n, "_looks", looks)
    return all[0] if all else None
def tell(node, whole):
    if node is not None and not isinstance(node, ListNode): raise TypeError(f"You returned {node!r:.40}, which isn't a node. Return the node itself")
    if not whole: return -1 if node is None else node._value
    out, seen = [], set()
    while node is not None and id(node) not in seen:
        seen.add(id(node)); out.append(str(node._value)); node = node._next
    if node is not None: out += [str(node._value), "..."]
    return " -> ".join(out)
def grow(looks, all, i=0):
    if i >= len(all) or all[i] is None: return None
    return TreeNode(looks, i, all[i], grow(looks, all, 2 * i + 1), grow(looks, all, 2 * i + 2))
out = open("results.txt", "w")
def say(*parts):
    out.write("\\t".join(str(p).replace("\\t", " ").replace("\\n", " ") for p in parts) + "\\n"); out.flush()
def where(e):
    lines = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "your code"]
    return f"{type(e).__name__}: {e}" + (f" (line {lines[-1]})" if lines else "")
space = {"__name__": "solution"${task.chain ? ', "ListNode": ListNode' : ""}}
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
    row = ${task.tree || task.chain ? "Looks(t)" : "Row(t)"}; kind = "ok"; got = None
    first = ${task.chain ? 'chain(row, t["list"])' : task.tree ? 'grow(row, t["places"])' : "row"}
    try:
        got = fn(first) if t["target"] is None else fn(first, t["target"])
        ${givesNode(task) ? `got = tell(got, ${task.gives === "list" ? "True" : "False"})` : "pass"}
        if got is None: kind = "none"
    except Stop: pass
    except Exception as e: kind = "error"; got = where(e)
    right = kind == "ok" and type(got) is ${givesWords(task) ? "str" : "int"} and got == t["expected"] and not row.slow
    say("D", i, row.steps, int(row.slow), kind, got if type(got) is ${givesWords(task) ? "str" : "int"} or kind == "error" else repr(got)[:80], ",".join(map(str, row.path)))
    if not right: break
`;
  return { files: { "main.py": main, "solution.py": code, "tests.json": JSON.stringify(spec(task)) }, run: ["python3", "-I", "-B", "main.py"], userFile: /your code/ };
}

const CPP_LOOKS = `struct Looks {
  int limit, steps = 0; bool slow = false; std::vector<int> path;
  Looks(int limit) : limit(limit) {}
  void at(int i) {
    if (!path.empty() && path.back() == i) return;
    if (steps >= limit) { slow = true; throw Stop{}; }
    steps++; path.push_back(i);
  }
};
`;
/** In C++ the fields are properties, so node->left looks like a field and is still counted. */
const cppTree = (value: string) => `${CPP_LOOKS}class TreeNode {
  Looks* looks_; int at_; ${value} value_; TreeNode *left_, *right_;
  static const TreeNode* see(const TreeNode* n) { if (!n) throw std::runtime_error("You read from a nullptr. Check that the node is there first."); n->looks_->at(n->at_); return n; }
public:
  TreeNode(Looks* looks, int at, ${value} value, TreeNode* left, TreeNode* right) : looks_(looks), at_(at), value_(value), left_(left), right_(right) {}
  ${value} readValue() const { return see(this)->value_; }
  TreeNode* readLeft() const { return see(this)->left_; }
  TreeNode* readRight() const { return see(this)->right_; }
  __declspec(property(get = readValue)) ${value} value;
  __declspec(property(get = readLeft)) TreeNode* left;
  __declspec(property(get = readRight)) TreeNode* right;
};
struct Place { bool there; ${value} value; };
TreeNode* grow(Looks* looks, const std::vector<Place>& all, size_t i = 0) {
  if (i >= all.size() || !all[i].there) return nullptr;
  return new TreeNode(looks, (int)i, all[i].value, grow(looks, all, 2 * i + 1), grow(looks, all, 2 * i + 2));
}
`;

const CPP_CHAIN = `${CPP_LOOKS}class ListNode {
  Looks* looks_ = nullptr; int at_ = -1, value_; ListNode* next_;
  static ListNode* see(ListNode* n) { if (!n) throw std::runtime_error("You read from a nullptr. Check that the node is there first."); if (n->looks_) n->looks_->at(n->at_); return n; }
public:
  ListNode(int value = 0, ListNode* next = nullptr) : value_(value), next_(next) {}
  int readValue() { return see(this)->value_; }
  ListNode* readNext() { return see(this)->next_; }
  void turnNext(ListNode* next) { see(this)->next_ = next; }
  __declspec(property(get = readValue)) int value;
  __declspec(property(get = readNext, put = turnNext)) ListNode* next;
  static ListNode* chain(Looks* looks, const std::vector<int>& next) {
    std::vector<ListNode*> all;
    for (size_t i = 0; i < next.size(); i++) { all.push_back(new ListNode((int)i)); all[i]->looks_ = looks; all[i]->at_ = (int)i; }
    for (size_t i = 0; i < next.size(); i++) if (next[i] >= 0) all[i]->next_ = all[next[i]];
    return all.empty() ? nullptr : all[0];
  }
  static long long one(ListNode* n) { return n ? n->value_ : -1; }
  static std::string whole(ListNode* n) {
    std::string out; std::set<ListNode*> seen;
    for (; n && seen.insert(n).second; n = n->next_) out += (out.empty() ? "" : " -> ") + std::to_string(n->value_);
    return n ? out + " -> " + std::to_string(n->value_) + " -> ..." : out;
  }
};
`;

function cpp(task: Task, code: string): Program {
  const k = kinds(task, "std::string"), places = (t: ReturnType<typeof spec>[number]) => (task.tree ? `,{${t.places.map((v) => (v === null ? `{false,${k.none}}` : `{true,${literal(v)}}`)).join(",")}}` : "");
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
${task.tree ? cppTree(k.value) : task.chain ? CPP_CHAIN : ""}using namespace std;
#line 1 "solution.cpp"
${code}
#line 1 "main.cpp"
int main() {
  std::ofstream out("results.txt");
  struct Test { std::vector<int> list; int n, start, step, turn; bool formula; ${k.value} target; ${k.big} expected; int limit;${task.tree ? " std::vector<Place> places;" : ""} };
  std::vector<Test> tests = {${spec(task).map((t) => `{{${t.list.join(",")}},${t.n},${t.start},${t.step},${t.turn},${t.formula},${t.target === null ? k.none : literal(t.target)},${literal(t.expected)},${t.limit}${places(t)}}`).join(",\n")}};
  for (int i = 0; i < (int)tests.size(); i++) {
    Test& t = tests[i];
    out << "S\\t" << i << std::endl;
    ${task.tree || task.chain ? "Looks row(t.limit);" : "Row row(t.list, t.n, t.start, t.step, t.turn, t.formula, t.limit);"}
    std::string kind = "ok", message; ${k.big} got = ${givesWords(task) ? '""' : "0"};
    try { got = ${told(task, "ListNode::", `${task.fn}(${task.tree ? "grow(&row, t.places)" : task.chain ? "ListNode::chain(&row, t.list)" : "row"}${task.params.length > 1 ? ", t.target" : ""})`)}; }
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
  return { files: { "main.cpp": main }, compile: ["clang++", "-std=c++20", "-O0", "-w", "-Werror=return-type", "-fdeclspec", "-fno-delete-null-pointer-checks", "-fno-color-diagnostics", "main.cpp", "-o", "program"], run: ["./program"], userFile: /solution\.cpp/ };
}

const JAVA_LOOKS = `class Looks {
  final int limit; int steps = 0, last = -1; boolean slow = false; final StringBuilder path = new StringBuilder();
  Looks(int limit) { this.limit = limit; }
  void at(int i) {
    if (i == last) return;
    if (steps >= limit) { slow = true; throw new Row.Stop(); }
    path.append(steps++ == 0 ? "" : ",").append(i); last = i;
  }
}
`;
const JAVA_CHAIN = `${JAVA_LOOKS}class ListNode {
  private Looks looks; private int at = -1; private final int value; private ListNode next;
  ListNode() { this(0, null); }
  ListNode(int value) { this(value, null); }
  ListNode(int value, ListNode next) { this.value = value; this.next = next; }
  private void see() { if (looks != null) looks.at(at); }
  public int value() { see(); return value; }
  public ListNode next() { see(); return next; }
  public void setNext(ListNode next) { see(); this.next = next; }
  static ListNode chain(Looks looks, int[] next) {
    ListNode[] all = new ListNode[next.length];
    for (int i = 0; i < next.length; i++) { all[i] = new ListNode(i); all[i].looks = looks; all[i].at = i; }
    for (int i = 0; i < next.length; i++) if (next[i] >= 0) all[i].next = all[next[i]];
    return next.length == 0 ? null : all[0];
  }
  static long one(ListNode n) { return n == null ? -1 : n.value; }
  static String whole(ListNode n) {
    StringBuilder out = new StringBuilder(); java.util.Set<ListNode> seen = new java.util.HashSet<>();
    for (; n != null && seen.add(n); n = n.next) out.append(out.length() == 0 ? "" : " -> ").append(n.value);
    return n == null ? out.toString() : out + " -> " + n.value + " -> ...";
  }
}
`;
const javaTree = (value: string) => `${JAVA_LOOKS}class TreeNode {
  private final Looks looks; private final int at; private final ${value} value; private final TreeNode left, right;
  private TreeNode(Looks looks, int at, ${value} value, TreeNode left, TreeNode right) { this.looks = looks; this.at = at; this.value = value; this.left = left; this.right = right; }
  static TreeNode grow(Looks looks, ${value === "int" ? "Integer" : value}[] all, int i) { return i >= all.length || all[i] == null ? null : new TreeNode(looks, i, all[i], grow(looks, all, 2 * i + 1), grow(looks, all, 2 * i + 2)); }
  public ${value} value() { looks.at(at); return value; }
  public TreeNode left() { looks.at(at); return left; }
  public TreeNode right() { looks.at(at); return right; }
}
`;

function java(task: Task, code: string): Program {
  const k = kinds(task, "String"), boxed = task.words ? "String" : "Integer";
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
  record Test(int[] list, int n, int start, int step, int turn, boolean formula, ${k.value} target, ${k.gives} expected, int limit${task.tree ? `, ${boxed}[] places` : ""}) {}
  public static void main(String[] a) throws Exception {
    PrintWriter out = new PrintWriter(new FileWriter("results.txt"), true);
    Test[] tests = {${spec(task).map((t) => `new Test(new int[]{${t.list.join(",")}},${t.n},${t.start},${t.step},${t.turn},${t.formula},${t.target === null ? k.none : literal(t.target)},${literal(t.expected)}${givesWords(task) ? "" : "L"},${t.limit}${task.tree ? `,new ${boxed}[]{${t.places.map((v) => (v === null ? "null" : literal(v))).join(",")}}` : ""})`).join(",\n")}};
    for (int i = 0; i < tests.length; i++) {
      Test t = tests[i];
      out.println("S\\t" + i);
      ${task.tree || task.chain ? "Looks row = new Looks(t.limit());" : "Row row = new Row(t.list(), t.n(), t.start(), t.step(), t.turn(), t.formula(), t.limit());"}
      String kind = "ok", message = ""; ${k.gives} got = ${givesWords(task) ? '""' : "0"};
      try { got = ${told(task, "ListNode.", `Solution.${task.fn}(${task.tree ? "TreeNode.grow(row, t.places(), 0)" : task.chain ? "ListNode.chain(row, t.list())" : "row"}${task.params.length > 1 ? ", t.target()" : ""})`)}; }
      catch (Row.Stop e) {}
      catch (Throwable e) {
        kind = "error"; message = e.getClass().getSimpleName() + (e.getMessage() == null ? "" : ": " + e.getMessage());
        for (StackTraceElement s : e.getStackTrace()) if (s.getClassName().startsWith("Solution")) { message += " (line " + s.getLineNumber() + ")"; break; }
      }
${givesWords(task) ? `      if (got == null) { got = ""; kind = "none"; }\n` : ""}      out.println("D\\t" + i + "\\t" + row.steps + "\\t" + (row.slow ? 1 : 0) + "\\t" + kind + "\\t" + (kind.equals("ok") ? "" + got : message.replaceAll("\\\\s", " ")) + "\\t" + row.path);
      if (!kind.equals("ok") || row.slow || ${givesWords(task) ? "!got.equals(t.expected())" : "got != t.expected()"}) break;
    }
  }
}
`;
  // The student's first line stays on line 1, so error line numbers match the editor.
  return {
    files: { "Row.java": row + (task.tree ? javaTree(k.value) : task.chain ? JAVA_CHAIN : ""), "Main.java": main, "Solution.java": `import java.util.*; class Solution { ${code}\n}\n` },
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
