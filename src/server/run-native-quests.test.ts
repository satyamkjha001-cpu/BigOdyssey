// The quests' Python answers, run for real. A file of its own, so that it runs beside the other native tests.
import { describe, expect, it } from "vitest";
import { starterFor } from "@/game/judge/languages";
import { givesNode } from "@/game/judge/nodes";
import type { Task } from "@/game/judge/types";
import { MISSIONS } from "@/content/missions";
import { runNative } from "./run-native";

/** Java answers to the tree tasks. C++ comes from the same text, because only the spelling differs. Where more than that does, there are two. */
const TREES: Record<string, string | [java: string, cpp: string]> = {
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
  shortestLine: `static int shortestLine(TreeNode root) { if (root == null) return 0; int a = shortestLine(root.left()), b = shortestLine(root.right()); return a == 0 || b == 0 ? 1 + a + b : 1 + Math.min(a, b); }`,
  westToEast: `static void visit(TreeNode n, StringBuilder out) { if (n == null) return; visit(n.left(), out); if (out.length() > 0) out.append(" "); out.append(n.value()); visit(n.right(), out); }
static String westToEast(TreeNode root) { StringBuilder out = new StringBuilder(); visit(root, out); return out.toString(); }`,
  supportsNeeded: `static int bad; static int height(TreeNode n) { if (n == null) return 0; int a = height(n.left()), b = height(n.right()); if (Math.abs(a - b) > 1) bad++; return 1 + Math.max(a, b); }
static int supportsNeeded(TreeNode root) { bad = 0; height(root); return bad; }`,
  eastView: [`static int eastView(TreeNode root) { int sum = 0; List<TreeNode> now = new ArrayList<>(); if (root != null) now.add(root); while (!now.isEmpty()) { sum += now.get(now.size() - 1).value(); List<TreeNode> next = new ArrayList<>(); for (TreeNode n : now) { if (n.left() != null) next.add(n.left()); if (n.right() != null) next.add(n.right()); } now = next; } return sum; }`,
    `int eastView(TreeNode* root) { int sum = 0; vector<TreeNode*> now; if (root) now.push_back(root); while (!now.empty()) { sum += now.back()->value; vector<TreeNode*> next; for (TreeNode* n : now) { if (n->left) next.push_back(n->left); if (n->right) next.push_back(n->right); } now = next; } return sum; }`],
  nextFruit: [`static String nextFruit(TreeNode root, String target) { String best = ""; while (root != null) { String name = root.value(); if (target.compareTo(name) < 0) { best = name; root = root.left(); } else root = root.right(); } return best; }`,
    `string nextFruit(TreeNode* root, string target) { string best; while (root) { string name = root->value; if (target < name) { best = name; root = root->left; } else root = root->right; } return best; }`],
  mostHoney: [`static int[] best(TreeNode n) { if (n == null) return new int[2]; int[] a = best(n.left()), b = best(n.right()); return new int[]{n.value() + a[1] + b[1], Math.max(a[0], a[1]) + Math.max(b[0], b[1])}; }
static int mostHoney(TreeNode root) { int[] all = best(root); return Math.max(all[0], all[1]); }`,
    `pair<int, int> best(TreeNode* n) { if (!n) return {0, 0}; auto a = best(n->left), b = best(n->right); return {n->value + a.second + b.second, max(a.first, a.second) + max(b.first, b.second)}; }
int mostHoney(TreeNode* root) { auto all = best(root); return max(all.first, all.second); }`],
};
/** Java answers to the linked list tasks, with fresh nodes in front where that is the usual trick. */
const CHAINS: Record<string, string> = {
  countStones: `static int countStones(ListNode head) { int count = 0; for (ListNode n = head; n != null; n = n.next()) count++; return count; }`,
  takeOut: `static ListNode takeOut(ListNode head, int target) { ListNode front = new ListNode(0, head); ListNode n = front; while (n.next() != null && n.next().value() != target) n = n.next(); if (n.next() != null) n.setNext(n.next().next()); return front.next(); }`,
  reverseRiver: `static ListNode reverseRiver(ListNode head) { ListNode prev = null; while (head != null) { ListNode after = head.next(); head.setNext(prev); prev = head; head = after; } return prev; }`,
  hasLoop: `static int hasLoop(ListNode head) { ListNode slow = head; ListNode fast = head; while (fast != null && fast.next() != null) { slow = slow.next(); fast = fast.next().next(); if (slow == fast) return 1; } return 0; }`,
  loopStart: `static ListNode loopStart(ListNode head) { ListNode slow = head; ListNode fast = head; do { if (fast == null || fast.next() == null) return null; slow = slow.next(); fast = fast.next().next(); } while (slow != fast); slow = head; while (slow != fast) { slow = slow.next(); fast = fast.next(); } return slow; }`,
  stoneFromEnd: `static ListNode stoneFromEnd(ListNode head, int target) { ListNode scout = head; ListNode hero = head; for (int k = 0; k < target; k++) { if (scout == null) return null; scout = scout.next(); } while (scout != null) { scout = scout.next(); hero = hero.next(); } return hero; }`,
  countFalls: `static int countFalls(ListNode head) { int falls = 0; for (ListNode n = head; n != null && n.next() != null; n = n.next()) if (n.next().value() < n.value()) falls++; return falls; }`,
  beforeTheFlood: `static ListNode beforeTheFlood(ListNode head, int target) { ListNode front = new ListNode(0, head); ListNode n = front; while (n.next() != null) { if (n.next().value() >= target) n.setNext(n.next().next()); else n = n.next(); } return front.next(); }`,
  turnTheFirst: `static ListNode turnTheFirst(ListNode head, int target) { ListNode prev = null; ListNode n = head; for (int i = 0; i < target && n != null; i++) { ListNode after = n.next(); n.setNext(prev); prev = n; n = after; } if (head != null) head.setNext(n); return prev; }`,
  loopLength: `static int loopLength(ListNode head) { ListNode slow = head; ListNode fast = head; while (fast != null && fast.next() != null) { slow = slow.next(); fast = fast.next().next(); if (slow == fast) { int length = 1; for (ListNode n = slow.next(); n != slow; n = n.next()) length++; return length; } } return 0; }`,
  closeTheMouth: `static ListNode closeTheMouth(ListNode head) { ListNode slow = head; ListNode fast = head; do { if (fast == null || fast.next() == null) return head; slow = slow.next(); fast = fast.next().next(); } while (slow != fast); slow = head; while (slow != fast) { slow = slow.next(); fast = fast.next(); } ListNode last = slow; while (last.next() != slow) last = last.next(); last.setNext(null); return head; }`,
};
/** Java and C++ answers to the string tasks, each with a helper and some of the language's own string functions. */
const TEXTS: Record<string, [java: string, cpp: string]> = {
  gatesMatch: [`static int gatesMatch(String plan) { Deque<Character> open = new ArrayDeque<>(); for (char sign : plan.toCharArray()) { int at = ")]}".indexOf(sign); if (at < 0) open.push(sign); else if (open.isEmpty() || open.pop() != "([{".charAt(at)) return 0; } return open.isEmpty() ? 1 : 0; }`,
    `int gatesMatch(string plan) { map<char, char> partner = {{')', '('}, {']', '['}, {'}', '{'}}; stack<char> open; for (char sign : plan) { if (!partner.count(sign)) open.push(sign); else { if (open.empty() || open.top() != partner[sign]) return 0; open.pop(); } } return open.empty(); }`],
  isMirror: [`static int isMirror(String word) { for (int i = 0, j = word.length() - 1; i < j; i++, j--) if (word.charAt(i) != word.charAt(j)) return 0; return 1; }`,
    `int isMirror(string word) { for (int i = 0, j = (int)word.size() - 1; i < j; i++, j--) if (word[i] != word[j]) return 0; return 1; }`],
  lettersToChange: [`static int lettersToChange(String letters) { int[] counts = new int[26]; int i = 0, half = letters.length() / 2; for (char c : letters.toCharArray()) counts[c - 'a'] += i++ < half ? 1 : -1; int sum = 0; for (int c : counts) sum += Math.max(0, c); return sum; }`,
    `int lettersToChange(string letters) { unordered_map<char, int> counts; int i = 0, half = letters.size() / 2, sum = 0; for (char c : letters) counts[c] += i++ < half ? 1 : -1; for (auto& [c, k] : counts) sum += max(0, k); return sum; }`],
  countPhrase: [`static int countPhrase(String wall, String phrase) { int count = 0; for (int i = 0; i + phrase.length() <= wall.length(); i++) if (wall.substring(i, i + phrase.length()).equals(phrase)) count++; return count; }`,
    `int countPhrase(string wall, string phrase) { int count = 0; for (size_t i = 0; i + phrase.size() <= wall.size(); i++) if (wall.substr(i, phrase.size()) == phrase) count++; return count; }`],
  longestSolo: [`static int longestSolo(String song) { Map<Character, Integer> last = new HashMap<>(); int left = 0, best = 0; for (int i = 0; i < song.length(); i++) { char c = song.charAt(i); if (last.containsKey(c)) left = Math.max(left, last.get(c) + 1); last.put(c, i); best = Math.max(best, i - left + 1); } return best; }`,
    `int longestSolo(string song) { map<char, int> last; int left = 0, best = 0; for (int i = 0; i < (int)song.size(); i++) { char c = song.at(i); if (last.count(c)) left = max(left, last[c] + 1); last[c] = i; best = max(best, i - left + 1); } return best; }`],
  longestEcho: [`static int grow(String s, int i, int j) { while (i >= 0 && j < s.length() && s.charAt(i) == s.charAt(j)) { i--; j++; } return j - i - 1; }
static int longestEcho(String letters) { int best = 0; for (int i = 0; i < letters.length(); i++) best = Math.max(best, Math.max(grow(letters, i, i), grow(letters, i, i + 1))); return best; }`,
    `int grow(const string& s, int i, int j) { while (i >= 0 && j < (int)s.size() && s[i] == s[j]) { i--; j++; } return j - i - 1; }
int longestEcho(string letters) { int best = 0; for (int i = 0; i < (int)letters.size(); i++) best = max({best, grow(letters, i, i), grow(letters, i, i + 1)}); return best; }`],
  canBeSaved: [`static boolean mirror(String s, int a, int b) { while (a < b) if (s.charAt(a++) != s.charAt(b--)) return false; return true; }
static int canBeSaved(String letters) { int l = 0, r = letters.length() - 1; while (l < r && letters.charAt(l) == letters.charAt(r)) { l++; r--; } return mirror(letters, l + 1, r) || mirror(letters, l, r - 1) ? 1 : 0; }`,
    `bool mirror(const string& s, int a, int b) { while (a < b) if (s[a++] != s[b--]) return false; return true; }
int canBeSaved(string letters) { int l = 0, r = (int)letters.size() - 1; while (l < r && letters[l] == letters[r]) { l++; r--; } return mirror(letters, l + 1, r) || mirror(letters, l, r - 1) ? 1 : 0; }`],
  wrongGate: [`static int wrongGate(String plan) { Deque<Integer> open = new ArrayDeque<>(); char[] all = plan.toCharArray(); for (int i = 0; i < all.length; i++) { int at = ")]}".indexOf(all[i]); if (at < 0) open.push(i); else if (open.isEmpty() || all[open.pop()] != "([{".charAt(at)) return i; } return open.isEmpty() ? -1 : open.peekLast(); }`,
    `int wrongGate(string plan) { map<char, char> partner = {{')', '('}, {']', '['}, {'}', '{'}}; vector<pair<int, char>> open; for (int i = 0; i < (int)plan.size(); i++) { char sign = plan[i]; if (!partner.count(sign)) { open.push_back({i, sign}); continue; } if (open.empty() || open.back().second != partner[sign]) return i; open.pop_back(); } return open.empty() ? -1 : open[0].first; }`],
  lettersToRepaint: [`static int lettersToRepaint(String word) { int repaint = 0; for (int i = 0, j = word.length() - 1; i < j; i++, j--) if (word.charAt(i) != word.charAt(j)) repaint++; return repaint; }`,
    `int lettersToRepaint(string word) { int repaint = 0; for (int i = 0, j = (int)word.size() - 1; i < j; i++, j--) if (word[i] != word[j]) repaint++; return repaint; }`],
  lettersToDrop: [`static int lettersToDrop(String letters) { int[] counts = new int[26]; for (char c : letters.toCharArray()) counts[c - 'a']++; int alone = 0; for (int c : counts) alone += c % 2; return Math.max(0, alone - 1); }`,
    `int lettersToDrop(string letters) { map<char, int> counts; for (char c : letters) counts[c]++; int alone = 0; for (auto& [c, k] : counts) alone += k % 2; return max(0, alone - 1); }`],
  copiesToCut: [`static int copiesToCut(String wall, String phrase) { int count = 0; for (int i = 0; i + phrase.length() <= wall.length(); ) if (wall.substring(i, i + phrase.length()).equals(phrase)) { count++; i += phrase.length(); } else i++; return count; }`,
    `int copiesToCut(string wall, string phrase) { int count = 0; for (size_t i = 0; i + phrase.size() <= wall.size(); ) if (wall.substr(i, phrase.size()) == phrase) { count++; i += phrase.size(); } else i++; return count; }`],
  longestDuet: [`static int longestDuet(String song) { Map<Character, Integer> inside = new HashMap<>(); int left = 0, best = 0; for (int i = 0; i < song.length(); i++) { inside.merge(song.charAt(i), 1, Integer::sum); while (inside.size() > 2) { char gone = song.charAt(left++); if (inside.merge(gone, -1, Integer::sum) == 0) inside.remove(gone); } best = Math.max(best, i - left + 1); } return best; }`,
    `int longestDuet(string song) { map<char, int> inside; int left = 0, best = 0; for (int i = 0; i < (int)song.size(); i++) { char c = song[i]; inside[c]++; while (inside.size() > 2) { char gone = song[left++]; if (--inside[gone] == 0) inside.erase(gone); } best = max(best, i - left + 1); } return best; }`],
  countEchoes: [`static int grow(String s, int i, int j) { int found = 0; while (i >= 0 && j < s.length() && s.charAt(i) == s.charAt(j)) { found++; i--; j++; } return found; }
static int countEchoes(String letters) { int count = 0; for (int i = 0; i < letters.length(); i++) count += grow(letters, i, i) + grow(letters, i, i + 1); return count; }`,
    `int grow(const string& s, int i, int j) { int found = 0; while (i >= 0 && j < (int)s.size() && s[i] == s[j]) { found++; i--; j++; } return found; }
int countEchoes(string letters) { int count = 0; for (int i = 0; i < (int)letters.size(); i++) count += grow(letters, i, i) + grow(letters, i, i + 1); return count; }`],
};
/** Java and C++ answers to the tasks of Trie Grove that work with words. */
const PLANT_J = "TrieNode root = new TrieNode(); for (int i = 0; i < words.length(); i++) { TrieNode n = root; for (char c : words.get(i).toCharArray()) { n = n.next.computeIfAbsent(c, k -> new TrieNode()); n.count++; } }";
const PLANT_C = "TrieNode* root = new TrieNode(); for (int i = 0; i < words.size(); i++) { TrieNode* n = root; for (char c : words[i]) { if (!n->next[c]) n->next[c] = new TrieNode(); n = n->next[c]; n->count++; } }";
const TRIES: Record<string, [java: string, cpp: string]> = {
  countBranches: [`static int size(TrieNode n) { int all = n.next.size(); for (TrieNode x : n.next.values()) all += size(x); return all; }
static int countBranches(Row words) { ${PLANT_J} return size(root); }`,
    `int size(TrieNode* n) { int all = n->next.size(); for (auto& [c, x] : n->next) all += size(x); return all; }
int countBranches(Row& words) { ${PLANT_C} return size(root); }`],
  countNames: [`static int countNames(Row words, String start) { ${PLANT_J} TrieNode n = root; for (char c : start.toCharArray()) { n = n.next.get(c); if (n == null) return 0; } return n.count; }`,
    `int countNames(Row& words, string start) { ${PLANT_C} TrieNode* n = root; for (char c : start) { n = n->next[c]; if (!n) return 0; } return n->count; }`],
  sharedLetters: [`static int sharedLetters(Row words) { String shared = words.get(0); for (int i = 1; i < words.length(); i++) { String word = words.get(i); while (!word.startsWith(shared)) shared = shared.substring(0, shared.length() - 1); } return shared.length(); }`,
    `int sharedLetters(Row& words) { string shared = words[0]; for (int i = 1; i < words.size(); i++) { string word = words[i]; while (word.substr(0, shared.size()) != shared) shared.pop_back(); } return shared.size(); }`],
  countFits: [`static int fits(TrieNode n, String p, int k) { if (n == null) return 0; if (k == p.length()) return n.ends(); if (p.charAt(k) != '?') return fits(n.next().get(p.charAt(k)), p, k + 1); int sum = 0; for (TrieNode x : n.next().values()) sum += fits(x, p, k + 1); return sum; }
static int countFits(TrieNode root, String pattern) { return fits(root, pattern, 0); }`,
    `int fits(TrieNode* n, const string& p, int k) { if (!n) return 0; if (k == p.size()) return n->ends; if (p[k] != '?') return fits(n->next[p[k]], p, k + 1); int sum = 0; for (auto& [c, x] : n->next) sum += fits(x, p, k + 1); return sum; }
int countFits(TrieNode* root, string pattern) { return fits(root, pattern, 0); }`],
  lettersNeeded: [`static int lettersNeeded(Row words, String name) { ${PLANT_J} TrieNode n = root; for (int k = 0; k < name.length(); k++) { n = n.next.get(name.charAt(k)); if (n.count == 1) return k + 1; } return -1; }`,
    `int lettersNeeded(Row& words, string name) { ${PLANT_C} TrieNode* n = root; for (int k = 0; k < name.size(); k++) { n = n->next[name[k]]; if (n->count == 1) return k + 1; } return -1; }`],
  lanternsNeeded: [`static int forks(TrieNode n) { int all = n.next.size() > 1 ? 1 : 0; for (TrieNode x : n.next.values()) all += forks(x); return all; }
static int lanternsNeeded(Row words) { ${PLANT_J} return forks(root); }`,
    `int forks(TrieNode* n) { int all = n->next.size() > 1; for (auto& [c, x] : n->next) all += forks(x); return all; }
int lanternsNeeded(Row& words) { ${PLANT_C} return forks(root); }`],
  lettersThatFit: [`static int lettersThatFit(Row words, String typed) { ${PLANT_J} TrieNode n = root; int fit = 0; for (char c : typed.toCharArray()) { n = n.next.get(c); if (n == null) break; fit++; } return fit; }`,
    `int lettersThatFit(Row& words, string typed) { ${PLANT_C} TrieNode* n = root; int fit = 0; for (char c : typed) { n = n->next[c]; if (!n) break; fit++; } return fit; }`],
  closestNames: [`static int closestNames(Row words) { List<String> names = new ArrayList<>(); for (int i = 0; i < words.length(); i++) names.add(words.get(i)); Collections.sort(names); int best = 0; for (int i = 1; i < names.size(); i++) { String a = names.get(i - 1), b = names.get(i); int k = 0; while (k < Math.min(a.length(), b.length()) && a.charAt(k) == b.charAt(k)) k++; best = Math.max(best, k); } return best; }`,
    `int closestNames(Row& words) { vector<string> names; for (int i = 0; i < words.size(); i++) names.push_back(words[i]); sort(names.begin(), names.end()); int best = 0; for (size_t i = 1; i < names.size(); i++) { const string &a = names[i - 1], &b = names[i]; int k = 0; while (k < (int)min(a.size(), b.size()) && a[k] == b[k]) k++; best = max(best, k); } return best; }`],
  countNearly: [`static int near(TrieNode n, String w, int k, int wrong) { if (k == w.length()) return n.ends(); int sum = 0; for (var way : n.next().entrySet()) { int now = wrong + (way.getKey() == w.charAt(k) ? 0 : 1); if (now <= 1) sum += near(way.getValue(), w, k + 1, now); } return sum; }
static int countNearly(TrieNode root, String carved) { return near(root, carved, 0, 0); }`,
    `int near(TrieNode* n, const string& w, int k, int wrong) { if (k == (int)w.size()) return n->ends; int sum = 0; for (auto& [c, x] : n->next) { int now = wrong + (c != w[k]); if (now <= 1) sum += near(x, w, k + 1, now); } return sum; }
int countNearly(TrieNode* root, string carved) { return near(root, carved, 0, 0); }`],
};
/** Java and C++ answers to the tasks that read lists of signs and numbers as strings. */
const NOTES: Record<string, [java: string, cpp: string]> = {
  topShield: [`static int topShield(Row log) { Deque<Integer> tower = new ArrayDeque<>(); for (int i = 0; i < log.length(); i++) { String line = log.get(i); if (!line.equals("take")) tower.push(Integer.parseInt(line)); else tower.poll(); } return tower.isEmpty() ? -1 : tower.peek(); }`,
    `int topShield(Row& log) { stack<int> tower; for (int i = 0; i < log.size(); i++) { string line = log[i]; if (line != "take") tower.push(stoi(line)); else if (!tower.empty()) tower.pop(); } return tower.empty() ? -1 : tower.top(); }`],
  readNote: [`static int readNote(Row note) { Deque<Integer> waiting = new ArrayDeque<>(); for (int i = 0; i < note.length(); i++) { String part = note.get(i); switch (part) { case "+" -> waiting.push(waiting.pop() + waiting.pop()); case "*" -> waiting.push(waiting.pop() * waiting.pop()); default -> waiting.push(Integer.parseInt(part)); } } return waiting.pop(); }`,
    `int readNote(Row& note) { vector<int> waiting; for (int i = 0; i < note.size(); i++) { string part = note[i]; if (part != "+" && part != "*") { waiting.push_back(stoi(part)); continue; } int b = waiting.back(); waiting.pop_back(); waiting.back() = part == "+" ? waiting.back() + b : waiting.back() * b; } return waiting[0]; }`],
  highestTower: [`static int highestTower(Row log) { int height = 0, highest = 0; for (int i = 0; i < log.length(); i++) { height = log.get(i).equals("take") ? Math.max(0, height - 1) : height + 1; highest = Math.max(highest, height); } return highest; }`,
    `int highestTower(Row& log) { int height = 0, highest = 0; for (int i = 0; i < log.size(); i++) { string line = log[i]; height = line == "take" ? max(0, height - 1) : height + 1; highest = max(highest, height); } return highest; }`],
  readLosses: [`static int readLosses(Row note) { Deque<Integer> waiting = new ArrayDeque<>(); for (int i = 0; i < note.length(); i++) { String part = note.get(i); if (part.equals("+")) waiting.push(waiting.pop() + waiting.pop()); else if (part.equals("-")) { int b = waiting.pop(), a = waiting.pop(); waiting.push(a - b); } else waiting.push(Integer.parseInt(part)); } return waiting.pop(); }`,
    `int readLosses(Row& note) { vector<int> waiting; for (int i = 0; i < note.size(); i++) { string part = note[i]; if (part != "+" && part != "-") { waiting.push_back(stoi(part)); continue; } int b = waiting.back(); waiting.pop_back(); waiting.back() += part == "+" ? b : -b; } return waiting[0]; }`],
};
/** Java and C++ answers to the graph tasks. */
const GRAPHS: Record<string, [java: string, cpp: string]> = {
  countNeighbours: [`static int countNeighbours(Row roads, int town) { Set<Integer> near = new HashSet<>(); for (int i = 0; i < roads.length(); i++) { int[] road = roads.get(i); if (road[0] == town) near.add(road[1]); if (road[1] == town) near.add(road[0]); } return near.size(); }`,
    `int countNeighbours(Row& roads, int town) { set<int> near; for (int i = 0; i < roads.size(); i++) { auto [a, b] = roads[i]; if (a == town) near.insert(b); if (b == town) near.insert(a); } return near.size(); }`],
  fewestRoads: [`static int fewestRoads(List<List<Integer>> near, int goal) { Map<Integer, Integer> far = new HashMap<>(Map.of(0, 0)); Deque<Integer> queue = new ArrayDeque<>(List.of(0)); while (!queue.isEmpty()) { int town = queue.poll(); if (town == goal) return far.get(town); for (int next : near.get(town)) if (far.putIfAbsent(next, far.get(town) + 1) == null) queue.add(next); } return -1; }`,
    `int fewestRoads(Graph& near, int goal) { vector<int> far(near.size(), -1); far[0] = 0; queue<int> line; line.push(0); while (!line.empty()) { int town = line.front(); line.pop(); if (town == goal) return far[town]; for (int next : near[town]) if (far[next] < 0) { far[next] = far[town] + 1; line.push(next); } } return -1; }`],
  countGroups: [`static void visit(List<List<Integer>> near, boolean[] seen, int town) { if (seen[town]) return; seen[town] = true; for (int next : near.get(town)) visit(near, seen, next); }
static int countGroups(List<List<Integer>> near) { boolean[] seen = new boolean[near.size()]; int groups = 0; for (int t = 0; t < near.size(); t++) if (!seen[t]) { groups++; visit(near, seen, t); } return groups; }`,
    `void visit(Graph& near, vector<bool>& seen, int town) { if (seen[town]) return; seen[town] = true; for (int next : near[town]) visit(near, seen, next); }
int countGroups(Graph& near) { vector<bool> seen(near.size()); int groups = 0; for (int t = 0; t < near.size(); t++) if (!seen[t]) { groups++; visit(near, seen, t); } return groups; }`],
  lowestToll: [`static int lowestToll(List<List<int[]>> near, int goal) { PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]); heap.add(new int[]{0, 0}); Set<Integer> done = new HashSet<>(); while (!heap.isEmpty()) { int[] top = heap.poll(); if (top[1] == goal) return top[0]; if (!done.add(top[1])) continue; for (int[] road : near.get(top[1])) heap.add(new int[]{top[0] + road[1], road[0]}); } return -1; }`,
    `int lowestToll(Graph& near, int goal) { priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap; heap.push({0, 0}); set<int> done; while (!heap.empty()) { auto [paid, town] = heap.top(); heap.pop(); if (town == goal) return paid; if (!done.insert(town).second) continue; for (auto [next, price] : near[town]) heap.push({paid + price, next}); } return -1; }`],
  permitsSigned: [`static int permitsSigned(List<List<Integer>> frees) { int[] waits = new int[frees.size()]; for (List<Integer> list : frees) for (int p : list) waits[p]++; List<Integer> ready = new ArrayList<>(); for (int p = 0; p < waits.length; p++) if (waits[p] == 0) ready.add(p); for (int i = 0; i < ready.size(); i++) for (int p : frees.get(ready.get(i))) if (--waits[p] == 0) ready.add(p); return ready.size(); }`,
    `int permitsSigned(Graph& frees) { vector<int> waits(frees.size()), ready; for (auto& list : frees) for (int p : list) waits[p]++; for (int p = 0; p < (int)waits.size(); p++) if (!waits[p]) ready.push_back(p); for (size_t i = 0; i < ready.size(); i++) for (int p : frees[ready[i]]) if (--waits[p] == 0) ready.push_back(p); return ready.size(); }`],
  farthestTown: [`static int farthestTown(List<List<Integer>> near) { int[] far = new int[near.size()]; Arrays.fill(far, -1); far[0] = 0; List<Integer> line = new ArrayList<>(List.of(0)); int last = 0; for (int i = 0; i < line.size(); i++) { int town = line.get(i); last = far[town]; near.get(town).forEach(next -> { if (far[next] < 0) { far[next] = far[town] + 1; line.add(next); } }); } return last; }`,
    `struct Graph2 { int x; }; int farthestTown(Graph& near) { map<int, int> far{{0, 0}}; vector<int> line{0}; int last = 0; for (size_t i = 0; i < line.size(); i++) { int town = line[i]; last = far[town]; const vector<int>& list = near[town]; for (size_t k = 0; k < list.size(); k++) if (!far.count(list[k])) { far[list[k]] = last + 1; line.push_back(list[k]); } } return last; }`],
  busiestTown: [`static int busiestTown(Row roads) { TreeMap<Integer, Set<Integer>> near = new TreeMap<>(); for (int i = 0; i < roads.length(); i++) { int[] road = roads.get(i); near.computeIfAbsent(road[0], k -> new HashSet<>()).add(road[1]); near.computeIfAbsent(road[1], k -> new HashSet<>()).add(road[0]); } int best = -1, most = 0; for (var town : near.entrySet()) if (town.getValue().size() > most) { best = town.getKey(); most = town.getValue().size(); } return best; }`,
    `int busiestTown(Row& roads) { map<int, set<int>> near; for (int i = 0; i < roads.size(); i++) { auto [a, b] = roads[i]; near[a].insert(b); near[b].insert(a); } int best = -1; size_t most = 0; for (auto& [town, all] : near) if (all.size() > most) { best = town; most = all.size(); } return best; }`],
  shortestWays: [`static int shortestWays(List<List<Integer>> near, int goal) { int[] far = new int[near.size()], ways = new int[near.size()]; Arrays.fill(far, -1); far[0] = 0; ways[0] = 1; Deque<Integer> queue = new ArrayDeque<>(List.of(0)); while (!queue.isEmpty()) { int town = queue.poll(); for (int next : near.get(town)) { if (far[next] < 0) { far[next] = far[town] + 1; queue.add(next); } if (far[next] == far[town] + 1) ways[next] += ways[town]; } } return ways[goal]; }`,
    `int shortestWays(Graph& near, int goal) { vector<int> far(near.size(), -1), ways(near.size()); far[0] = 0; ways[0] = 1; queue<int> line; line.push(0); while (!line.empty()) { int town = line.front(); line.pop(); for (int next : near[town]) { if (far[next] < 0) { far[next] = far[town] + 1; line.push(next); } if (far[next] == far[town] + 1) ways[next] += ways[town]; } } return ways[goal]; }`],
  largestGroup: [`static int visit(List<List<Integer>> near, boolean[] seen, int town) { if (seen[town]) return 0; seen[town] = true; int size = 1; for (int next : near.get(town)) size += visit(near, seen, next); return size; }
static int largestGroup(List<List<Integer>> near) { boolean[] seen = new boolean[near.size()]; int best = 0; for (int t = 0; t < seen.length; t++) best = Math.max(best, visit(near, seen, t)); return best; }`,
    `int visit(Graph& near, vector<bool>& seen, int town) { if (seen[town]) return 0; seen[town] = true; int size = 1; for (int next : near[town]) size += visit(near, seen, next); return size; }
int largestGroup(Graph& near) { vector<bool> seen(near.size()); int best = 0; for (int t = 0; t < (int)seen.size(); t++) best = max(best, visit(near, seen, t)); return best; }`],
  lowestPass: [`static int lowestPass(List<List<int[]>> near, int goal) { PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]); heap.add(new int[]{0, 0}); Set<Integer> done = new HashSet<>(); while (!heap.isEmpty()) { int[] top = heap.poll(); if (top[1] == goal) return top[0]; if (!done.add(top[1])) continue; for (int[] road : near.get(top[1])) heap.add(new int[]{Math.max(top[0], road[1]), road[0]}); } return -1; }`,
    `int lowestPass(Graph& near, int goal) { priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap; heap.push({0, 0}); set<int> done; while (!heap.empty()) { auto [paid, town] = heap.top(); heap.pop(); if (town == goal) return paid; if (!done.insert(town).second) continue; for (auto [next, price] : near[town]) heap.push({max(paid, price), next}); } return -1; }`],
  daysToSign: [`static int daysToSign(List<List<Integer>> frees) { int[] waits = new int[frees.size()]; for (List<Integer> list : frees) for (int p : list) waits[p]++; List<Integer> ready = new ArrayList<>(); for (int p = 0; p < waits.length; p++) if (waits[p] == 0) ready.add(p); int days = 0, signed = 0; while (!ready.isEmpty()) { days++; signed += ready.size(); List<Integer> later = new ArrayList<>(); for (int r : ready) for (int p : frees.get(r)) if (--waits[p] == 0) later.add(p); ready = later; } return signed == waits.length ? days : -1; }`,
    `int daysToSign(Graph& frees) { vector<int> waits(frees.size()), ready; for (auto& list : frees) for (int p : list) waits[p]++; for (int p = 0; p < (int)waits.size(); p++) if (!waits[p]) ready.push_back(p); int days = 0, done = 0; while (!ready.empty()) { days++; done += ready.size(); vector<int> later; for (int r : ready) for (int p : frees[r]) if (--waits[p] == 0) later.push_back(p); ready = later; } return done == (int)waits.size() ? days : -1; }`],
};
const chainInCpp = (java: string) => java.replace(/\.setNext\((.*?)\);/g, "->next = $1;").replaceAll(".next()", "->next").replaceAll(".value()", "->value").replace(/(?<!new )ListNode (?=\w)/g, "ListNode* ").replaceAll("static ", "").replaceAll("null", "nullptr");
const inCpp = (java: string) => java
  .replace("StringBuilder out = new StringBuilder();", "string out;").replace("StringBuilder out", "string& out").replace("out.append(\" \")", "out += \" \"").replace(/out\.append\((.*?\(\))\)/, "out += $1").replace("out.toString()", "out")
  .replace("java.util.List<TreeNode> now = new java.util.ArrayList<>()", "vector<TreeNode*> now").replace("java.util.List<TreeNode> next = new java.util.ArrayList<>()", "vector<TreeNode*> next")
  .replaceAll(".add(", ".push_back(").replace("now.isEmpty()", "now.empty()").replace("now.size()", "(int)now.size()").replaceAll("Math.", "").replaceAll("static ", "").replaceAll("boolean", "bool")
  .replace(/TreeNode (?=\w)/g, "TreeNode* ").replace(/\b(n|root)\.(left|right|value)\(\)/g, "$1->$2").replaceAll("null", "nullptr").replaceAll("String ", "string ").replace("target.compareTo(root->value)", "target.compare(root->value)");

const inTree = (fn: string, lang: "java" | "cpp") => { const all = TREES[fn]; return typeof all === "string" ? (lang === "java" ? all : inCpp(all)) : all[lang === "java" ? 0 : 1]; };

const own = MISSIONS.flatMap((x) => [x.quest?.task, x.twist?.task, x.boss?.task]).filter((t): t is Task => !!t?.python);

describe.skipIf(process.platform !== "darwin").concurrent("quests as real programs", { timeout: 40_000 }, () => {
  it.each(own.map((t) => [t.fn, t] as const))("python accepts the model answer to %s", async (_, t) => {
    const r = await runNative("python", t, t.python!);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict])).toEqual(t.tests.map((x) => [x.name, "pass"]));
  });
  // Java and C++ get the same starting code from one template, so one task of each shape covers them all.
  const shapes = [...new Map(own.map((t) => [`${t.params.length} ${t.gives} ${!!t.tree} ${!!t.chain} ${!!t.text} ${t.trie} ${t.graph} ${!!t.priced} ${!!t.words} ${!!t.signs} ${typeof t.tests[0].expected}`, t])).values()];
  it.each((["java", "cpp"] as const).flatMap((l) => shapes.map((t) => [l, t.fn, t] as const)))("%s can be written for %s", async (lang, _, t) => {
    const r = await runNative(lang, t, starterFor(t, lang).replace(/\n\s*\n\}/, `\n    return ${givesNode(t) ? (lang === "java" ? "null" : "nullptr") : typeof t.tests[0].expected === "string" ? '""' : 0};\n}`));
    expect(r.syntax).toBeUndefined();
    expect(r.unavailable).toBeUndefined();
  });
  const trees = own.filter((t) => t.tree);
  it("has a Java answer to every tree task", () => { expect(trees.map((t) => t.fn).filter((f) => !TREES[f])).toEqual([]); });
  it.each((["java", "cpp"] as const).flatMap((l) => trees.map((t) => [l, t.fn, t] as const)))("%s walks real nodes in %s", async (lang, fn, t) => {
    const r = await runNative(lang, t, inTree(fn, lang));
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict, x.message])).toEqual(t.tests.map((x) => [x.name, "pass", undefined]));
  });
  const chains = own.filter((t) => t.chain);
  it("has a Java answer to every linked list task", () => { expect(chains.map((t) => t.fn).filter((f) => !CHAINS[f])).toEqual([]); });
  it.each((["java", "cpp"] as const).flatMap((l) => chains.map((t) => [l, t.fn, t] as const)))("%s turns real links in %s", async (lang, fn, t) => {
    const r = await runNative(lang, t, lang === "java" ? CHAINS[fn] : chainInCpp(CHAINS[fn]));
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict, x.message])).toEqual(t.tests.map((x) => [x.name, "pass", undefined]));
  });
  const texts = own.filter((t) => t.text);
  it("has Java and C++ answers to every string task", () => { expect(texts.map((t) => t.fn).filter((f) => !TEXTS[f])).toEqual([]); });
  it.each((["java", "cpp"] as const).flatMap((l) => texts.map((t) => [l, t.fn, t] as const)))("%s reads real strings in %s", async (lang, fn, t) => {
    const r = await runNative(lang, t, TEXTS[fn][lang === "java" ? 0 : 1]);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict, x.message])).toEqual(t.tests.map((x) => [x.name, "pass", undefined]));
    expect(r.tests.every((x) => !x.size || x.path.length > 0)).toBe(true);
  });
  const grove = own.filter((t) => t.words && !t.signs && !t.tree);
  it("has Java and C++ answers to every task with a list of words", () => { expect(grove.map((t) => t.fn).filter((f) => !TRIES[f])).toEqual([]); });
  it.each((["java", "cpp"] as const).flatMap((l) => grove.map((t) => [l, t.fn, t] as const)))("%s reads real words in %s", async (lang, fn, t) => {
    const r = await runNative(lang, t, TRIES[fn][lang === "java" ? 0 : 1]);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict, x.message])).toEqual(t.tests.map((x) => [x.name, "pass", undefined]));
  });
  const wild = () => grove.find((x) => x.fn === "countFits")!;
  it("numbers and counts the nodes of a planted trie alike in every language", async () => {
    const all = await Promise.all([runNative("python", wild(), wild().python!), runNative("java", wild(), TRIES.countFits[0])]);
    for (const r of all) { expect(r.tests[0]).toMatchObject({ steps: 6, path: [0, 1, 2, 3, 4, 5] }); expect(r.tests.map((x) => x.steps)).toEqual(all[0].tests.map((x) => x.steps)); }
    const cpp = await runNative("cpp", wild(), TRIES.countFits[1]);
    expect(cpp.tests.map((x) => x.steps)).toEqual(all[0].tests.map((x) => x.steps));
  });
  it.each([
    ["java", "countBranches", "static class TrieNode { TrieNode[] kids = new TrieNode[26]; }\nstatic int countBranches(Row words) { TrieNode root = new TrieNode(); int all = 0; for (int i = 0; i < words.length(); i++) { TrieNode n = root; for (char c : words.get(i).toCharArray()) { if (n.kids[c - 'a'] == null) { n.kids[c - 'a'] = new TrieNode(); all++; } n = n.kids[c - 'a']; } } return all; }"],
    ["cpp", "countBranches", "struct TrieNode { TrieNode* kids[26] = {}; };\nint countBranches(Row& words) { TrieNode root; int all = 0; for (int i = 0; i < words.size(); i++) { TrieNode* n = &root; for (char c : words[i]) { if (!n->kids[c - 'a']) { n->kids[c - 'a'] = new TrieNode(); all++; } n = n->kids[c - 'a']; } } return all; }"],
    ["cpp", "countFits", "int fits(TrieNode* n, string p) { if (p.empty()) return n->ends; int sum = 0; map<char, TrieNode*> kids = n->next; for (auto it = n->next.begin(); it != n->next.end(); ++it) if (p[0] == '?' || p[0] == it->first) sum += fits(it->second, p.substr(1)); return n->next.count('!') || n->next.find('!') != n->next.end() || kids.size() != n->next.size() ? -5 : sum; }\nint countFits(TrieNode* root, string pattern) { return fits(root, pattern); }"],
  ] as const)("%s allows other ways to write %s", async (l, fn, code) => {
    const t = grove.find((x) => x.fn === fn)!, r = await runNative(l, t, code);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict, x.message])).toEqual(t.tests.map((x) => [x.name, "pass", undefined]));
  });
  it("protects a planted trie, and reports a missing branch", async () => {
    for (const [l, code, verdict] of [
      ["python", "def countFits(root, pattern):\n    root.next['z'] = None", "error"], ["python", "def countFits(root, pattern):\n    root.count = 2\n    return 2", "error"], ["python", "def countFits(root, pattern):\n    return root.next.get('z').ends", "error"],
      ["java", "static int countFits(TrieNode root, String pattern) { root.next().put('z', null); return 2; }", "error"], ["java", "static int countFits(TrieNode root, String pattern) { return root.next().get('z').ends(); }", "error"],
      ["cpp", "int countFits(TrieNode* root, string pattern) { return root->next['z']->ends; }", "error"],
      ["cpp", "int countFits(TrieNode* root, string pattern) { for (;;) { root->next['c']->ends; root->ends; } }", "slow"],
    ] as const) { const r = await runNative(l, wild(), code); expect([code, r.syntax, r.tests.at(-1)?.verdict]).toEqual([code, undefined, verdict]); }
  });
  const notes = own.filter((t) => t.words && t.signs);
  it("has Java and C++ answers to every task with signs in a list", () => { expect(notes.map((t) => t.fn).sort()).toEqual(Object.keys(NOTES).sort()); });
  it.each((["java", "cpp"] as const).flatMap((l) => notes.map((t) => [l, t.fn, t] as const)))("%s reads real strings in %s", async (lang, fn, t) => {
    const [r, py] = await Promise.all([runNative(lang, t, NOTES[fn][lang === "java" ? 0 : 1]), runNative("python", t, t.python!)]);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict, x.steps])).toEqual(t.tests.map((x, i) => [x.name, "pass", py.tests[i].steps]));
  });
  const maps = own.filter((t) => t.graph);
  it("has Java and C++ answers to every graph task", () => { expect(maps.map((t) => t.fn).filter((f) => !GRAPHS[f])).toEqual([]); });
  it.each((["java", "cpp"] as const).flatMap((l) => maps.map((t) => [l, t.fn, t] as const)))("%s walks real lists of neighbours in %s", async (lang, fn, t) => {
    const [r, py] = await Promise.all([runNative(lang, t, GRAPHS[fn][lang === "java" ? 0 : 1]), runNative("python", t, t.python!)]);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict, x.message])).toEqual(t.tests.map((x) => [x.name, "pass", undefined]));
    if (!t.priced) expect(r.tests.map((x) => x.steps)).toEqual(py.tests.map((x) => x.steps));
  });
  it("protects the lists of neighbours, and reports a missing one", async () => {
    const t = maps.find((x) => x.fn === "fewestRoads")!, end = "static int fewestRoads(List<List<Integer>> near, int goal)";
    for (const [l, code, verdict] of [
      ["python", "def fewestRoads(near, goal):\n    near[0].append(5)", "error"], ["python", "def fewestRoads(near, goal):\n    near[0] = []", "error"], ["python", "def fewestRoads(near, goal):\n    return near[99]", "error"],
      ["java", `${end} { near.get(0).add(5); return 3; }`, "error"], ["java", `${end} { return near.get(99).size(); }`, "error"], ["java", `${end} { for (;;) { near.get(0); near.get(1); } }`, "slow"],
      ["cpp", "int fewestRoads(Graph& near, int goal) { return near[99].size(); }", "error"], ["cpp", "int fewestRoads(Graph& near, int goal) { for (;;) { near[0]; near[1]; } }", "slow"],
    ] as const) { const r = await runNative(l, t, code); expect([code, r.syntax, r.tests.at(-1)?.verdict]).toEqual([code, undefined, verdict]); }
  });
  const mirror = () => texts.find((x) => x.fn === "isMirror")!;
  it.each([
    ["python", "def isMirror(word):\n    i, j = 0, len(word) - 1\n    while i < j:\n        if word[i] != word[j]: return 0\n        i += 1; j -= 1\n    return 1"], ["java", TEXTS.isMirror[0]], ["cpp", TEXTS.isMirror[1]],
  ] as const)("%s counts each letter that is read", async (l, code) => {
    const r = await runNative(l, mirror(), code);
    expect(r.tests.map((x) => x.steps)).toEqual([4, 2, 4, 4, 0, 900]);
    expect(r.tests[0].path).toEqual([0, 4, 1, 3]);
  });
  it.each([
    ["python", "def isMirror(word):\n    return int(isinstance(word, str) and word == word[::-1])"],
    ["python", "def isMirror(word):\n    return int(word == ''.join(reversed(word)))"],
    ["java", "static int isMirror(String word) { return new StringBuilder(word).reverse().toString().equals(word) ? 1 : 0; }"],
    ["java", "static int isMirror(String word) { switch (word.length()) { case 0: return 1; case 7: return 9; } long a = 3L; Object o = word; String s = (String) o; for (int i = 0; i < 300; i++) a += i; java.util.function.IntPredicate same = i -> s.charAt(i) == s.charAt(s.length() - 1 - i); return java.util.stream.IntStream.range(0, s.length() / 2).allMatch(same) ? 1 : 0; }"],
    ["cpp", "int isMirror(string word) { string back = word; reverse(back.begin(), back.end()); return back == word; }"],
    ["cpp", "int isMirror(string word) { return word == string(word.rbegin(), word.rend()) ? 1 : 0; }"],
    ["cpp", "int isMirror(string word) { unordered_set<string> seen; string s; for (char c : word) s = c + s; seen.insert(s); vector<string> all = {s, \"x\"}; string t = s + \"!\"; t.pop_back(); return seen.count(word) && all[0] == t; }"],
  ] as const)("%s allows the language's own ways: %s", async (l, code) => {
    const r = await runNative(l, mirror(), code);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.verdict, x.message])).toEqual(mirror().tests.map(() => ["pass", undefined]));
    expect(r.tests[0].path.length).toBeGreaterThan(0);
  });
  it.each([
    ["python", "def isMirror(word):\n    for a in word:\n        for b in word: pass\n    return int(word == word[::-1])"],
    ["java", "static int isMirror(String word) { for (int i = 0; i < word.length(); i++) for (int j = 0; j < word.length(); j++) if (word.charAt(j) == '!') return 5; return new StringBuilder(word).reverse().toString().equals(word) ? 1 : 0; }"],
    ["cpp", "int isMirror(string word) { for (size_t i = 0; i < word.size(); i++) for (char c : word) if (c == '!') return 5; return word == string(word.rbegin(), word.rend()); }"],
  ] as const)("%s runs out of steps when every letter is read again and again", async (l, code) => {
    const r = await runNative(l, mirror(), code);
    expect(["slow"]).toContain(r.tests.at(-1)?.verdict);
  });
  it("reports a place outside a string in every language", async () => {
    for (const [l, code] of [["python", "def isMirror(word):\n    return word[len(word)]"], ["java", "static int isMirror(String word) { return word.charAt(word.length()); }"], ["cpp", "int isMirror(string word) { return word[word.size() + 1]; }"]] as const) {
      const r = await runNative(l, mirror(), code);
      expect([l, r.syntax, r.tests.at(-1)?.verdict]).toEqual([l, undefined, "error"]);
    }
  });
  it("shows a list that was tied into a circle, and a walk that never ends", async () => {
    const t = chains.find((x) => x.fn === "reverseRiver")!;
    for (const [l, circle, endless] of [
      ["python", "def reverseRiver(head):\n    head.next = head\n    return head", "def reverseRiver(head):\n    head.next = head\n    while head: head = head.next"],
      ["java", "static ListNode reverseRiver(ListNode head) { head.setNext(head); return head; }", "static ListNode reverseRiver(ListNode head) { ListNode a = head.next(); a.setNext(head); while (head != null) head = head.next(); return head; }"],
      ["cpp", "ListNode* reverseRiver(ListNode* head) { head->next = head; return head; }", "ListNode* reverseRiver(ListNode* head) { ListNode* a = head->next; a->next = head; while (head) head = head->next; return head; }"],
    ] as const) {
      expect([l, (await runNative(l, t, circle)).tests[0]]).toMatchObject([l, { verdict: "wrong", got: "0 -> 0 -> ..." }]);
      expect([l, (await runNative(l, t, endless)).tests[0].verdict]).toEqual([l, l === "python" ? "endless" : "slow"]);
    }
  });
  it("reports a missing node in every language", async () => {
    const t = trees.find((x) => x.fn === "generations")!;
    for (const [l, code] of [["python", "def generations(root):\n    return root.left.left.left.left.value"], ["java", "static int generations(TreeNode root) { return root.left().left().left().value().length(); }"], ["cpp", "int generations(TreeNode* root) { return root->left->left->left->value.size(); }"]] as const) {
      const r = await runNative(l, t, code);
      expect([l, r.syntax, r.tests.at(-1)?.verdict]).toEqual([l, undefined, "error"]);
    }
  });
});
