// The quests' Python answers, run for real. A file of its own, so that it runs beside the other native tests.
import { describe, expect, it } from "vitest";
import { starterFor } from "@/game/judge/languages";
import type { Task } from "@/game/judge/types";
import { MISSIONS } from "@/content/missions";
import { runNative } from "./run-native";

/** Java answers to the tree tasks. C++ comes from the same text, because only the spelling differs. */
const TREES: Record<string, string> = {
  generations: `static int generations(TreeNode root) { if (root == null) return 0; return 1 + Math.max(generations(root.left()), generations(root.right())); }`,
  leafNames: `static void visit(TreeNode n, StringBuilder out) { if (n == null) return; if (n.left() == null && n.right() == null) { if (out.length() > 0) out.append(" "); out.append(n.value()); } visit(n.left(), out); visit(n.right(), out); }
static String leafNames(TreeNode root) { StringBuilder out = new StringBuilder(); visit(root, out); return out.toString(); }`,
  widestFloor: `static int widestFloor(TreeNode root) { java.util.List<TreeNode> now = new java.util.ArrayList<>(); if (root != null) now.add(root); int best = 0; while (!now.isEmpty()) { best = Math.max(best, now.size()); java.util.List<TreeNode> next = new java.util.ArrayList<>(); for (TreeNode n : now) { if (n.left() != null) next.add(n.left()); if (n.right() != null) next.add(n.right()); } now = next; } return best; }`,
  fruitDepth: `static int fruitDepth(TreeNode root, String target) { int looks = 0; while (root != null) { looks++; int c = target.compareTo(root.value()); if (c == 0) return looks; root = c < 0 ? root.left() : root.right(); } return -1; }`,
  isBalanced: `static int height(TreeNode n) { if (n == null) return 0; int a = height(n.left()), b = height(n.right()); if (a < 0 || b < 0 || Math.abs(a - b) > 1) return -1; return 1 + Math.max(a, b); }
static int isBalanced(TreeNode root) { return height(root) < 0 ? 0 : 1; }`,
  heaviestPath: `static int best; static int gain(TreeNode n) { if (n == null) return 0; int a = gain(n.left()), b = gain(n.right()); best = Math.max(best, n.value() + a + b); return n.value() + Math.max(a, b); }
static int heaviestPath(TreeNode root) { best = 0; gain(root); return best; }`,
  poisonPath: `static boolean walk(TreeNode n, int need) { if (n == null) return false; int rest = need - n.value(); if (n.left() == null && n.right() == null) return rest == 0; return walk(n.left(), rest) || walk(n.right(), rest); }
static int poisonPath(TreeNode root, int target) { return walk(root, target) ? 1 : 0; }`,
};
const inCpp = (java: string) => java
  .replace("StringBuilder out = new StringBuilder();", "string out;").replace("StringBuilder out", "string& out").replace("out.append(\" \")", "out += \" \"").replace(/out\.append\((.*?\(\))\)/, "out += $1").replace("out.toString()", "out")
  .replace("java.util.List<TreeNode> now = new java.util.ArrayList<>()", "vector<TreeNode*> now").replace("java.util.List<TreeNode> next = new java.util.ArrayList<>()", "vector<TreeNode*> next")
  .replaceAll(".add(", ".push_back(").replace("now.isEmpty()", "now.empty()").replace("now.size()", "(int)now.size()").replaceAll("Math.", "").replaceAll("static ", "").replaceAll("boolean", "bool")
  .replace(/TreeNode (?=\w)/g, "TreeNode* ").replace(/\b(n|root)\.(left|right|value)\(\)/g, "$1->$2").replaceAll("null", "nullptr").replaceAll("String ", "string ").replace("target.compareTo(root->value)", "target.compare(root->value)");

const own = MISSIONS.flatMap((x) => [x.quest?.task, x.boss?.task]).filter((t): t is Task => !!t?.python);

describe.skipIf(process.platform !== "darwin").concurrent("quests as real programs", { timeout: 40_000 }, () => {
  it.each(own.map((t) => [t.fn, t] as const))("python accepts the model answer to %s", async (_, t) => {
    const r = await runNative("python", t, t.python!);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict])).toEqual(t.tests.map((x) => [x.name, "pass"]));
  });
  // Java and C++ get the same starting code from one template, so one task of each shape covers them all.
  const shapes = [...new Map(own.map((t) => [`${t.params.length} ${t.gives} ${!!t.tree} ${!!t.words} ${typeof t.tests[0].expected}`, t])).values()];
  it.each((["java", "cpp"] as const).flatMap((l) => shapes.map((t) => [l, t.fn, t] as const)))("%s can be written for %s", async (lang, _, t) => {
    const r = await runNative(lang, t, starterFor(t, lang).replace(/\n\s*\n\}/, `\n    return ${typeof t.tests[0].expected === "string" ? '""' : 0};\n}`));
    expect(r.syntax).toBeUndefined();
    expect(r.unavailable).toBeUndefined();
  });
  const trees = own.filter((t) => t.tree);
  it("has a Java answer to every tree task", () => { expect(trees.map((t) => t.fn).filter((f) => !TREES[f])).toEqual([]); });
  it.each((["java", "cpp"] as const).flatMap((l) => trees.map((t) => [l, t.fn, t] as const)))("%s walks real nodes in %s", async (lang, fn, t) => {
    const r = await runNative(lang, t, lang === "java" ? TREES[fn] : inCpp(TREES[fn]));
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict, x.message])).toEqual(t.tests.map((x) => [x.name, "pass", undefined]));
  });
  it("reports a missing node in every language", async () => {
    const t = trees.find((x) => x.fn === "generations")!;
    for (const [l, code] of [["python", "def generations(root):\n    return root.left.left.left.left.value"], ["java", "static int generations(TreeNode root) { return root.left().left().left().value().length(); }"], ["cpp", "int generations(TreeNode* root) { return root->left->left->left->value.size(); }"]] as const) {
      const r = await runNative(l, t, code);
      expect([l, r.syntax, r.tests.at(-1)?.verdict]).toEqual([l, undefined, "error"]);
    }
  });
});
