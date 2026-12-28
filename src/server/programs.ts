import { amountOf, givesNode, givesWords, isTold, nearIn, placesOf, roadsOf, secondOf, textOf, wordsIn, onNodes } from "@/game/judge/nodes";
import { sizeOf, type Task } from "@/game/judge/types";

/**
 * Turns a student's function into a full program. The program reports to a results file, not to
 * stdout, so printing is harmless. Each line is: D, test, steps, slow, kind, value, path.
 * The row counts every read and stops the test once the limit is used.
 */
export type Program = { files: Record<string, string>; compile?: string[]; run: string[]; userFile: RegExp };
export type NativeLanguage = "python" | "java" | "cpp";

/** The first input is a list of words, or a trie grown from one. */
const hasWords = (task: Task) => !!task.words && !task.tree;
const spec = (task: Task) =>
  task.tests.map((t) => ({
    list: hasWords(task) ? wordsIn(t.list, task.signs) : task.graph ? (task.graph === "roads" ? roadsOf(task, t.list) : []) : Array.isArray(t.list) && !task.tree && !task.text ? t.list : [], n: task.graph ? amountOf(task, t.list, t.target) : sizeOf(t.list), start: Array.isArray(t.list) ? 0 : t.list.start, step: Array.isArray(t.list) ? 0 : t.list.step, turn: Array.isArray(t.list) ? 0 : t.list.turn ?? 0,
    formula: !Array.isArray(t.list) && !hasWords(task), target: isTold(task, t.target) ? secondOf(task, t.list, t.target) : null, expected: t.expected, limit: task.limit(amountOf(task, t.list, t.target)),
    near: task.graph === "near" ? nearIn(task, t.list, t.target) : [],
    places: task.tree ? placesOf(task, t.list) : [], text: task.text ? textOf(t.list, task.signs) : "",
  }));
/** Words are plain letters, spaces, digits and signs without a backslash, so the quotes of JSON are right in every language. */
const literal = (v: number | string) => JSON.stringify(v);
/** The same for a value or a pair of numbers. */
const item = (v: number | string | number[], pair: string) => (Array.isArray(v) ? `${pair}{${v.join(",")}}` : literal(v));
/** What Java and C++ call the values, the second input and the result. */
const kinds = (task: Task, text: string, pair: string) => ({ value: task.words ? text : "int", item: hasWords(task) ? text : task.graph === "roads" ? pair : "int", second: task.words || task.phrase ? text : "int", none: task.words || task.phrase ? '""' : "0", gives: givesWords(task) ? text : "long", big: givesWords(task) ? text : "long long" });

/** A call whose returned node is turned into what the tests expect. */
const told = (task: Task, on: string, call: string) => (givesNode(task) ? `${on}${task.gives === "list" ? "whole" : "one"}(${call})` : call);

/** The runs of these tasks count looks at nodes or letters, not reads of a row. */
const onLooks = (task: Task) => onNodes(task) || !!task.text;

function python(task: Task, code: string): Program {
  const main = `import json, sys, traceback, types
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
        return t["start"] + t["step"] * ((k + t["turn"]) % t["n"]) if t["formula"] else tuple(t["list"][k]) if isinstance(t["list"][k], list) else t["list"][k]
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
        self.read(i)
    def read(self, i):
        if self.steps >= self.limit:
            self.slow = True
            raise Stop()
        self.steps += 1; self.path.append(i)
class Text(str):
    """A real string that notes which letters are read. What comes out of it is plain text again."""
    def __getitem__(self, i):
        if isinstance(i, slice):
            for k in range(*i.indices(len(self))): self.looks.read(k)
        elif isinstance(i, int) and -len(self) <= i < len(self): self.looks.read(i % len(self))
        return str.__getitem__(self, i)
    def __iter__(self):
        for i in range(len(self)): yield self[i]
    def __str__(self): return "".join(self)
def whole(name):
    act = getattr(str, name)
    def call(self, *a, **k):
        for i in range(len(self)): self.looks.read(i)
        return act(self, *a, **k)
    return call
for name in dir(str):
    if name[0] != "_" and name != "maketrans" or name == "__contains__": setattr(Text, name, whole(name))
Text.__name__ = Text.__qualname__ = "str"
def text(looks, t): out = Text(t); out.looks = looks; return out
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
class Fixed(list):
    """A list of neighbours that can only be read."""
def fixed(self, *a, **k): raise TypeError("These lists can't be changed. Only read from them.")
for name in ("append", "extend", "insert", "remove", "pop", "clear", "sort", "reverse", "__setitem__", "__delitem__", "__iadd__", "__imul__"): setattr(Fixed, name, fixed)
class Near:
    """The lists of neighbours. Opening one is a step."""
    def __init__(self, looks, near): self._looks = looks; self._near = [Fixed(tuple(x) if isinstance(x, list) else x for x in one) for one in near]
    def __len__(self): return len(self._near)
    def __getitem__(self, i):
        if isinstance(i, slice): return [self[k] for k in range(*i.indices(len(self)))]
        if not isinstance(i, int): raise TypeError("An index must be a whole number, not " + type(i).__name__)
        if not -len(self) <= i < len(self): raise IndexError(f"There is no list {i}. They go from 0 to {len(self) - 1}")
        self._looks.at(i % len(self)); return self._near[i]
    def __iter__(self):
        for i in range(len(self)): yield self[i]
    __setitem__ = __delitem__ = fixed
class ${task.trie === "root" ? "Growing" : "TrieNode"}:
    """The class to build a trie with."""
    def __init__(self): self.next = {}; self.count = 0; self.ends = 0
class Planted:
    """A node of a trie that is planted already."""
    __slots__ = ("_n",)
    def __init__(self, *n): object.__setattr__(self, "_n", n)
    def __setattr__(self, k, v): raise TypeError("This trie can't be changed. Only read from it.")
    @property
    def next(self): self._n[0].at(self._n[1]); return self._n[2]
    @property
    def count(self): self._n[0].at(self._n[1]); return self._n[3]
    @property
    def ends(self): self._n[0].at(self._n[1]); return self._n[4]
Planted.__name__ = Planted.__qualname__ = "TrieNode"
def plant(looks, words):
    all = [[{}, len(words), 0]]
    for word in words:
        i = 0
        for c in word:
            if c not in all[i][0]: all[i][0][c] = len(all); all.append([{}, 0, 0])
            i = all[i][0][c]; all[i][1] += 1
        all[i][2] += 1
    def node(i): return Planted(looks, i, types.MappingProxyType({c: node(k) for c, k in all[i][0].items()}), all[i][1], all[i][2])
    return node(0)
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
space = {"__name__": "solution"${task.chain ? ', "ListNode": ListNode' : task.trie === "build" ? ', "TrieNode": TrieNode' : ""}}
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
    row = ${onLooks(task) ? "Looks(t)" : "Row(t)"}; kind = "ok"; got = None
    first = ${task.text ? 'text(row, t["text"])' : task.chain ? 'chain(row, t["list"])' : task.tree ? 'grow(row, t["places"])' : task.trie === "root" ? 'plant(row, t["list"])' : task.graph === "near" ? 'Near(row, t["near"])' : "row"}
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
    read(i);
  }
  void read(int i) {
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

/**
 * The player's code lives in a namespace whose own string is a std::string that notes which letters are read.
 * A copy reads every letter once and is an ordinary string from then on.
 */
const CPP_TEXT = `${CPP_LOOKS}namespace play {
class string : public std::string {
  Looks* looks_ = nullptr;
  using Base = std::string;
  void some(size_t a, size_t b) const { if (looks_) for (size_t i = a; i < b && i < size(); i++) looks_->read((int)i); }
  void see(size_t i) const { if (i > size()) throw std::out_of_range("Index " + std::to_string((long long)i) + " is outside this string of " + std::to_string(size())); some(i, i + 1); }
  const string& all() const { some(0, size()); return *this; }
public:
  using std::basic_string<char>::basic_string;
  string() = default;
  string(const Base& s) : Base(s) {}
  string(Base&& s) : Base(std::move(s)) {}
  string(const string& s) : Base(static_cast<const Base&>(s.all())) {}
  string(string&& s) : Base(std::move(static_cast<Base&>(s))), looks_(s.looks_) {}
  string(Looks* looks, const char* s) : Base(s), looks_(looks) {}
  string& operator=(const string& s) { s.all(); Base::operator=(static_cast<const Base&>(s)); looks_ = nullptr; return *this; }
  string& operator=(string&& s) { Base::operator=(std::move(static_cast<Base&>(s))); looks_ = s.looks_; return *this; }
  char& operator[](size_t i) { see(i); return Base::operator[](i); }
  const char& operator[](size_t i) const { see(i); return Base::operator[](i); }
  char& at(size_t i) { see(i); return Base::at(i); }
  const char& at(size_t i) const { see(i); return Base::at(i); }
  char& front() { see(0); return Base::front(); }
  char& back() { see(size() - 1); return Base::back(); }
  auto begin() { all(); return Base::begin(); }
  auto begin() const { all(); return Base::begin(); }
  auto rbegin() { all(); return Base::rbegin(); }
  auto rbegin() const { all(); return Base::rbegin(); }
  string substr(size_t from = 0, size_t count = npos) const { some(from, count > size() ? size() : from + count); return string(Base::substr(from, count)); }
  template <class... A> size_t find(A&&... a) const { all(); return Base::find(std::forward<A>(a)...); }
};
}
template <> struct std::hash<play::string> { size_t operator()(const play::string& s) const { return std::hash<std::string>()(s); } };
`;
const CPP_BUILD = "struct TrieNode { std::map<char, TrieNode*> next; int count = 0; int ends = 0; };\n";
/** A trie that is planted already. Asking for a branch that isn't there gives nullptr, and grows nothing. */
const CPP_PLANTED = `${CPP_LOOKS}class TrieNode;
class Branches : public std::map<char, TrieNode*> {
public:
  TrieNode* operator[](char c) const { auto it = find(c); return it == end() ? nullptr : it->second; }
};
class TrieNode {
  Looks* looks_; int at_; Branches next_; int count_ = 0, ends_ = 0;
  TrieNode(Looks* looks, int at) : looks_(looks), at_(at) {}
  static const TrieNode* see(const TrieNode* n) { if (!n) throw std::runtime_error("You read from a nullptr. Check that the node is there first."); n->looks_->at(n->at_); return n; }
public:
  const Branches& readNext() const { return see(this)->next_; }
  int readCount() const { return see(this)->count_; }
  int readEnds() const { return see(this)->ends_; }
  __declspec(property(get = readNext)) Branches next;
  __declspec(property(get = readCount)) int count;
  __declspec(property(get = readEnds)) int ends;
  static TrieNode* plant(Looks* looks, const std::vector<std::string>& words) {
    int all = 0; TrieNode* root = new TrieNode(looks, all++); root->count_ = (int)words.size();
    for (const std::string& word : words) {
      TrieNode* n = root;
      for (char c : word) { if (!n->next_.count(c)) n->next_.insert({c, new TrieNode(looks, all++)}); n = n->next_.at(c); n->count_++; }
      n->ends_++;
    }
    return root;
  }
};
`;
/** Lists of neighbours. Opening one is a step. */
const cppNear = (entry: string) => `${CPP_LOOKS}class Graph {
  using List = std::vector<${entry}>;
  Looks* looks_; std::vector<List> near_;
public:
  struct Walk {
    const Graph* graph; size_t i;
    const List& operator*() const { return (*graph)[i]; }
    Walk& operator++() { i++; return *this; }
    bool operator!=(const Walk& other) const { return i != other.i; }
  };
  Graph(Looks* looks, const std::vector<std::vector<int>>& near) : looks_(looks) {
    for (auto& one : near) { List list; ${entry === "int" ? "list = one;" : "for (size_t i = 0; i + 1 < one.size(); i += 2) list.push_back({one[i], one[i + 1]});"} near_.push_back(list); }
  }
  Graph(const Graph&) = delete;
  int size() const { return (int)near_.size(); }
  bool empty() const { return near_.empty(); }
  const List& operator[](long long i) const {
    if (i < 0 || i >= size()) throw std::out_of_range("There is no list " + std::to_string(i) + ". They go from 0 to " + std::to_string(size() - 1));
    looks_->at((int)i); return near_[i];
  }
  const List& at(long long i) const { return (*this)[i]; }
  Walk begin() const { return {this, 0}; }
  Walk end() const { return {this, near_.size()}; }
};
`;
/** The player's code gets a namespace of its own, for its own string or for a class such as TrieNode or Graph that the player writes. */
const inside = (task: Task) => !!task.text || !!task.trie || !!task.graph;
/** Everything has to be included before the namespace opens. */
const CPP_MORE = ["array", "bitset", "cctype", "cstring", "deque", "iostream", "list", "numeric", "optional", "queue", "sstream", "stack", "string_view", "tuple", "utility"].map((h) => `#include <${h}>\n`).join("");

function cpp(task: Task, code: string): Program {
  const k = kinds(task, "std::string", "std::pair<int,int>"), near = (t: ReturnType<typeof spec>[number]) => (task.graph === "near" ? `,std::vector<std::vector<int>>{${t.near.map((x) => `std::vector<int>{${x.flat().join(",")}}`).join(",")}}` : ""), places = (t: ReturnType<typeof spec>[number]) => (task.tree ? `,{${t.places.map((v) => (v === null ? `{false,${k.none}}` : `{true,${literal(v)}}`)).join(",")}}` : task.text ? `,${literal(t.text)}` : "");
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
${inside(task) ? CPP_MORE : ""}struct Stop {};
class Row {
  std::vector<${k.item}> list_; int n_, start_, step_, turn_, limit_; bool formula_;
public:
  int steps = 0; bool slow = false; std::vector<int> path;
  Row(std::vector<${k.item}> list, int n, int start, int step, int turn, bool formula, int limit) : list_(list), n_(n), start_(start), step_(step), turn_(turn), limit_(limit), formula_(formula) {}
  Row(const Row&) = delete;
  int size() const { return n_; }
  int length() const { return n_; }
  bool empty() const { return n_ == 0; }
  ${k.item} operator[](long long i) {
    if (i < 0 || i >= n_) throw std::out_of_range("Index " + std::to_string(i) + " is outside this row of " + std::to_string(n_));
    if (steps >= limit_) { slow = true; throw Stop{}; }
    steps++; path.push_back((int)i);
    return ${k.item !== "int" ? "" : "formula_ ? start_ + step_ * (((int)i + turn_) % n_) : "}list_[i];
  }
};
${task.tree ? cppTree(k.value) : task.chain ? CPP_CHAIN : task.text ? CPP_TEXT : task.trie ? (task.trie === "root" ? CPP_PLANTED : CPP_BUILD) : task.graph === "near" ? cppNear(task.priced ? "std::pair<int,int>" : "int") : ""}using namespace std;
${inside(task) ? "namespace play {\n" : ""}#line 1 "solution.cpp"
${code}
#line 1 "main.cpp"
${inside(task) ? "}\n" : ""}int main() {
  std::ofstream out("results.txt");
  struct Test { std::vector<${k.item}> list; int n, start, step, turn; bool formula; ${k.second} target; ${k.big} expected; int limit;${task.tree ? " std::vector<Place> places;" : task.text ? " const char* text;" : task.graph === "near" ? " std::vector<std::vector<int>> near;" : ""} };
  std::vector<Test> tests = {${spec(task).map((t) => `{{${t.list.map((v) => item(v, "std::pair<int,int>")).join(",")}},${t.n},${t.start},${t.step},${t.turn},${t.formula},${t.target === null ? k.none : literal(t.target)},${literal(t.expected)},${t.limit}${places(t)}${near(t)}}`).join(",\n")}};
  for (int i = 0; i < (int)tests.size(); i++) {
    Test& t = tests[i];
    out << "S\\t" << i << std::endl;
    ${onLooks(task) ? "Looks row(t.limit);" : "Row row(t.list, t.n, t.start, t.step, t.turn, t.formula, t.limit);"}
${task.graph === "near" ? "    Graph graph(&row, t.near);\n" : ""}    std::string kind = "ok", message; ${k.big} got = ${givesWords(task) ? '""' : "0"};
    try { got = ${told(task, "ListNode::", `${inside(task) ? "play::" : ""}${task.fn}(${task.text ? "play::string(&row, t.text)" : task.tree ? "grow(&row, t.places)" : task.chain ? "ListNode::chain(&row, t.list)" : task.trie === "root" ? "TrieNode::plant(&row, t.list)" : task.graph === "near" ? "graph" : "row"}${task.params.length > 1 ? ", t.target" : ""})`)}; }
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
    if (i != last) read(i);
  }
  void read(int i) {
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

const JAVA_BUILD = "class TrieNode { final java.util.Map<Character, TrieNode> next = new java.util.HashMap<>(); int count = 0, ends = 0; }\n";
const JAVA_PLANTED = `${JAVA_LOOKS}class TrieNode {
  private final Looks looks; private final int at; private final java.util.Map<Character, TrieNode> next = new java.util.LinkedHashMap<>(); private int count = 0, ends = 0;
  private TrieNode(Looks looks, int at) { this.looks = looks; this.at = at; }
  public java.util.Map<Character, TrieNode> next() { looks.at(at); return java.util.Collections.unmodifiableMap(next); }
  public int count() { looks.at(at); return count; }
  public int ends() { looks.at(at); return ends; }
  static TrieNode plant(Looks looks, String[] words) {
    int all = 0; TrieNode root = new TrieNode(looks, all++); root.count = words.length;
    for (String word : words) {
      TrieNode n = root;
      for (char c : word.toCharArray()) { if (!n.next.containsKey(c)) n.next.put(c, new TrieNode(looks, all++)); n = n.next.get(c); n.count++; }
      n.ends++;
    }
    return root;
  }
}
`;

/** The player sees a List<List<Integer>>, or a List<List<int[]>> with prices. */
const JAVA_NEAR = `${JAVA_LOOKS}class Near<T> extends java.util.AbstractList<java.util.List<T>> {
  private final Looks looks; private final java.util.List<java.util.List<T>> all = new java.util.ArrayList<>();
  private Near(Looks looks) { this.looks = looks; }
  public int size() { return all.size(); }
  public java.util.List<T> get(int i) {
    if (i < 0 || i >= all.size()) throw new IndexOutOfBoundsException("There is no list " + i + ". They go from 0 to " + (all.size() - 1));
    looks.at(i); return all.get(i);
  }
  static Near<Integer> plain(Looks looks, int[][] near) {
    Near<Integer> out = new Near<>(looks);
    for (int[] one : near) { java.util.List<Integer> list = new java.util.ArrayList<>(); for (int x : one) list.add(x); out.all.add(java.util.Collections.unmodifiableList(list)); }
    return out;
  }
  static Near<int[]> priced(Looks looks, int[][] near) {
    Near<int[]> out = new Near<>(looks);
    for (int[] one : near) { java.util.List<int[]> list = new java.util.ArrayList<>(); for (int i = 0; i < one.length; i += 2) list.add(new int[]{one[i], one[i + 1]}); out.all.add(java.util.Collections.unmodifiableList(list)); }
    return out;
  }
}
`;

/** The methods of String that are counted when they are called on the string of the test, and which letters each one reads. */
const JAVA_READS: [head: string, call: string, reads: string][] = [
  ["char charAt(String s, int i)", "charAt(i)", "some(s, i, i + 1)"], ["int codePointAt(String s, int i)", "codePointAt(i)", "some(s, i, i + 1)"],
  ["String substring(String s, int a)", "substring(a)", "some(s, a, s.length())"], ["String substring(String s, int a, int b)", "substring(a, b)", "some(s, a, b)"],
  ["char[] toCharArray(String s)", "toCharArray()", "all(s)"], ["java.util.stream.IntStream chars(String s)", "chars()", "all(s)"], ["String[] split(String s, String by)", "split(by)", "all(s)"],
  ["int indexOf(String s, int c)", "indexOf(c)", "all(s)"], ["int indexOf(String s, String x)", "indexOf(x)", "all(s)"], ["int lastIndexOf(String s, int c)", "lastIndexOf(c)", "all(s)"], ["boolean contains(String s, CharSequence x)", "contains(x)", "all(s)"],
];
/**
 * Java's String is final, so it can't be watched from inside. Instead, the calls in the player's compiled class are pointed at Watch:
 * "invokevirtual String.charAt(int)" becomes "invokestatic Watch.charAt(String, int)". Both take three bytes, so nothing else moves.
 */
const JAVA_TEXT = `${JAVA_LOOKS}class Watch {
  static String text; static Looks looks;
  static void some(String s, int a, int b) { if (s == text) for (int i = Math.max(0, a); i < b && i < s.length(); i++) looks.read(i); }
  static void all(String s) { some(s, 0, s.length()); }
${JAVA_READS.map(([head, call, reads]) => `  static ${head} { ${reads}; return s.${call}; }`).join("\n")}
  static void install() throws IOException {
    for (File f : new File(".").listFiles((d, n) -> n.startsWith("Solution") && n.endsWith(".class"))) { byte[] b = java.nio.file.Files.readAllBytes(f.toPath()); java.nio.file.Files.write(f.toPath(), patch(b)); }
  }
  static int u2(byte[] b, int i) { return (b[i] & 255) << 8 | b[i + 1] & 255; }
  static int i4(byte[] b, int i) { return u2(b, i) << 16 | u2(b, i + 2); }
  static byte[] patch(byte[] b) throws IOException {
    java.util.Set<String> known = new java.util.HashSet<>();
    for (java.lang.reflect.Method m : Watch.class.getDeclaredMethods()) known.add(m.getName() + java.lang.invoke.MethodType.methodType(m.getReturnType(), m.getParameterTypes()).toMethodDescriptorString());
    int count = u2(b, 8), end = 10, next = count; int[] at = new int[count];
    for (int i = 1; i < count; i++) {
      at[i] = end; int tag = b[end];
      end += tag == 1 ? 3 + u2(b, end + 1) : tag == 15 ? 4 : tag == 7 || tag == 8 || tag == 16 || tag == 19 || tag == 20 ? 3 : tag == 5 || tag == 6 ? 9 : 5;
      if (tag == 5 || tag == 6) i++;
    }
    ByteArrayOutputStream more = new ByteArrayOutputStream(); DataOutputStream add = new DataOutputStream(more);
    java.util.Map<Integer, Integer> to = new java.util.HashMap<>();
    add.writeByte(1); add.writeUTF("Watch"); add.writeByte(7); add.writeShort(next); int owner = next + 1; next += 2;
    for (int i = 1; i < count; i++) {
      if (at[i] == 0 || b[at[i]] != 10 || !utf(b, at[u2(b, at[u2(b, at[i] + 1)] + 1)]).equals("java/lang/String")) continue;
      int pair = at[u2(b, at[i] + 3)]; String name = utf(b, at[u2(b, pair + 1)]), type = "(Ljava/lang/String;" + utf(b, at[u2(b, pair + 3)]).substring(1);
      if (!known.contains(name + type)) continue;
      add.writeByte(1); add.writeUTF(type); add.writeByte(12); add.writeShort(u2(b, pair + 1)); add.writeShort(next); add.writeByte(10); add.writeShort(owner); add.writeShort(next + 1);
      to.put(i, next + 2); next += 3;
    }
    int p = end + 6; p += 2 + 2 * u2(b, p);
    for (int part = 0; part < 2; part++) {
      int members = u2(b, p); p += 2;
      for (int m = 0; m < members; m++) {
        int attributes = u2(b, p + 6); p += 8;
        for (int a = 0; a < attributes; a++) { if (utf(b, at[u2(b, p)]).equals("Code")) turn(b, p + 14, i4(b, p + 10), to); p += 6 + i4(b, p + 2); }
      }
    }
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    out.write(b, 0, 8); out.write(next >> 8); out.write(next); out.write(b, 10, end - 10); more.writeTo(out); out.write(b, end, b.length - end);
    return out.toByteArray();
  }
  static String utf(byte[] b, int i) { return new String(b, i + 3, u2(b, i + 1), java.nio.charset.StandardCharsets.UTF_8); }
  /** Walks over the instructions of one method. */
  static void turn(byte[] b, int from, int length, java.util.Map<Integer, Integer> to) {
    for (int p = from; p < from + length; ) {
      int op = b[p] & 255;
      if (op == 182 && to.containsKey(u2(b, p + 1))) { int k = to.get(u2(b, p + 1)); b[p] = (byte) 184; b[p + 1] = (byte) (k >> 8); b[p + 2] = (byte) k; }
      if (op == 170 || op == 171) { int q = p + 4 - (p - from) % 4; p = op == 170 ? q + 12 + 4 * (i4(b, q + 8) - i4(b, q + 4) + 1) : q + 8 + 8 * i4(b, q + 4); }
      else if (op == 196) p += (b[p + 1] & 255) == 132 ? 6 : 4;
      else p += op == 16 || op == 18 || op >= 21 && op <= 25 || op >= 54 && op <= 58 || op == 169 || op == 188 ? 2
        : op == 17 || op == 19 || op == 20 || op == 132 || op >= 153 && op <= 168 || op >= 178 && op <= 184 || op == 187 || op == 189 || op == 192 || op == 193 || op == 198 || op == 199 ? 3
        : op == 185 || op == 186 || op == 200 || op == 201 ? 5 : op == 197 ? 4 : 1;
    }
  }
}
`;

function java(task: Task, code: string): Program {
  const k = kinds(task, "String", "int[]"), boxed = task.words ? "String" : "Integer";
  const row = `class Row {
  static class Stop extends Error { Stop() { super(null, null, false, false); } }
  private final ${k.item}[] list; private final int n, start, step, turn, limit; private final boolean formula;
  int steps = 0; boolean slow = false; final StringBuilder path = new StringBuilder();
  Row(${k.item}[] list, int n, int start, int step, int turn, boolean formula, int limit) { this.list = list; this.n = n; this.start = start; this.step = step; this.turn = turn; this.formula = formula; this.limit = limit; }
  public int length() { return n; }
  public int size() { return n; }
  public ${k.item} get(int i) {
    if (i < 0 || i >= n) throw new IndexOutOfBoundsException("Index " + i + " is outside this row of " + n);
    if (steps >= limit) { slow = true; throw new Stop(); }
    path.append(steps++ == 0 ? "" : ",").append(i);
    return ${k.item !== "int" ? "" : "formula ? start + step * ((i + turn) % n) : "}list[i];
  }
}
`;
  const main = `import java.io.*;
class Main {
  record Test(${k.item}[] list, int n, int start, int step, int turn, boolean formula, ${k.second} target, ${k.gives} expected, int limit${task.tree ? `, ${boxed}[] places` : task.text ? ", String text" : task.graph === "near" ? ", int[][] near" : ""}) {}
  public static void main(String[] a) throws Exception {
    PrintWriter out = new PrintWriter(new FileWriter("results.txt"), true);
    Test[] tests = {${spec(task).map((t) => `new Test(new ${k.item}[]{${t.list.map((v) => item(v, "")).join(",")}},${t.n},${t.start},${t.step},${t.turn},${t.formula},${t.target === null ? k.none : literal(t.target)},${literal(t.expected)}${givesWords(task) ? "" : "L"},${t.limit}${task.tree ? `,new ${boxed}[]{${t.places.map((v) => (v === null ? "null" : literal(v))).join(",")}}` : task.text ? `,${literal(t.text)}` : task.graph === "near" ? `,new int[][]{${t.near.map((x) => `{${x.flat().join(",")}}`).join(",")}}` : ""})`).join(",\n")}};
${task.text ? "    Watch.install();\n" : ""}    for (int i = 0; i < tests.length; i++) {
      Test t = tests[i];
      out.println("S\\t" + i);
      ${task.text ? "Looks row = Watch.looks = new Looks(t.limit()); Watch.text = new String(t.text());" : onLooks(task) ? "Looks row = new Looks(t.limit());" : "Row row = new Row(t.list(), t.n(), t.start(), t.step(), t.turn(), t.formula(), t.limit());"}
      String kind = "ok", message = ""; ${k.gives} got = ${givesWords(task) ? '""' : "0"};
      try { got = ${told(task, "ListNode.", `Solution.${task.fn}(${task.text ? "Watch.text" : task.tree ? "TreeNode.grow(row, t.places(), 0)" : task.chain ? "ListNode.chain(row, t.list())" : task.trie === "root" ? "TrieNode.plant(row, t.list())" : task.graph === "near" ? `Near.${task.priced ? "priced" : "plain"}(row, t.near())` : "row"}${task.params.length > 1 ? ", t.target()" : ""})`)}; }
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
    files: { "Row.java": (task.text ? "import java.io.*;\n" : "") + row + (task.tree ? javaTree(k.value) : task.chain ? JAVA_CHAIN : task.text ? JAVA_TEXT : task.trie ? (task.trie === "root" ? JAVA_PLANTED : JAVA_BUILD) : task.graph === "near" ? JAVA_NEAR : ""), "Main.java": main, "Solution.java": `import java.util.*; class Solution { ${code}\n}\n` },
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
