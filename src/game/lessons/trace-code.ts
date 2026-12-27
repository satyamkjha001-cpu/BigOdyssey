// Each algorithm written in Python, Java and C++, matched line by line to the JavaScript version.
import type { Language } from "@/game/judge/languages";
import type { Algorithm } from "./trace";

type Version = { code: string[]; /** Maps a line of the JavaScript version to a line here. */ line: Record<number, number> };
const same = (...lines: number[]) => Object.fromEntries(lines.map((l) => [l, l]));

const VERSIONS: Record<string, Partial<Record<Language, Version>>> = {
  Traversal: {
    python: { code: ["for i in range(len(stones)):", "    if stones[i] == target:", "        return i", "return -1"], line: { 0: 0, 1: 1, 2: 2, 5: 3 } },
    java: { code: ["for (int i = 0; i < stones.length(); i++) {", "    if (stones.get(i) == target) {", "        return i;", "    }", "}", "return -1;"], line: same(0, 1, 2, 5) },
    cpp: { code: ["for (int i = 0; i < stones.size(); i++) {", "    if (stones[i] == target) {", "        return i;", "    }", "}", "return -1;"], line: same(0, 1, 2, 5) },
  },
  "Best so far": {
    python: { code: ["best = towers[0]", "for i in range(1, len(towers)):", "    if towers[i] > best:", "        best = towers[i]", "return best"], line: { 0: 0, 1: 1, 2: 2, 3: 3, 6: 4 } },
    java: { code: ["int best = towers.get(0);", "for (int i = 1; i < towers.length(); i++) {", "    if (towers.get(i) > best) {", "        best = towers.get(i);", "    }", "}", "return best;"], line: same(0, 1, 2, 3, 6) },
    cpp: { code: ["int best = towers[0];", "for (int i = 1; i < towers.size(); i++) {", "    if (towers[i] > best) {", "        best = towers[i];", "    }", "}", "return best;"], line: same(0, 1, 2, 3, 6) },
  },
  "Binary search": {
    python: { code: ["lo, hi = 0, len(tombs) - 1", "while lo <= hi:", "    mid = (lo + hi) // 2", "    if tombs[mid] == target: return mid", "    if tombs[mid] < target: lo = mid + 1", "    else: hi = mid - 1", "return -1"], line: { ...same(0, 1, 2, 3, 4, 5), 7: 6 } },
    java: { code: ["int lo = 0, hi = tombs.length() - 1;", "while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (tombs.get(mid) == target) return mid;", "    if (tombs.get(mid) < target) lo = mid + 1;", "    else hi = mid - 1;", "}", "return -1;"], line: same(0, 1, 2, 3, 4, 5, 7) },
    cpp: { code: ["int lo = 0, hi = tombs.size() - 1;", "while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (tombs[mid] == target) return mid;", "    if (tombs[mid] < target) lo = mid + 1;", "    else hi = mid - 1;", "}", "return -1;"], line: same(0, 1, 2, 3, 4, 5, 7) },
  },
  "First match": {
    python: { code: ["lo, hi, first = 0, len(wells) - 1, -1", "while lo <= hi:", "    mid = (lo + hi) // 2", "    if wells[mid] == target: first = mid", "    if wells[mid] < target: lo = mid + 1", "    else: hi = mid - 1", "return first"], line: { ...same(0, 1, 2, 3, 4, 5), 7: 6 } },
    java: { code: ["int lo = 0, hi = wells.length() - 1, first = -1;", "while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (wells.get(mid) == target) first = mid;", "    if (wells.get(mid) < target) lo = mid + 1;", "    else hi = mid - 1;", "}", "return first;"], line: same(0, 1, 2, 3, 4, 5, 7) },
    cpp: { code: ["int lo = 0, hi = wells.size() - 1, first = -1;", "while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (wells[mid] == target) first = mid;", "    if (wells[mid] < target) lo = mid + 1;", "    else hi = mid - 1;", "}", "return first;"], line: same(0, 1, 2, 3, 4, 5, 7) },
  },
  "Turned search": {
    python: { code: ["lo, hi = 0, len(dunes) - 1", "while lo <= hi:", "    mid = (lo + hi) // 2", "    if dunes[mid] == target: return mid", "    if dunes[lo] <= dunes[mid]:", "        if dunes[lo] <= target < dunes[mid]: hi = mid - 1", "        else: lo = mid + 1", "    else:", "        if dunes[mid] < target <= dunes[hi]: lo = mid + 1", "        else: hi = mid - 1", "return -1"], line: { ...same(0, 1, 2, 3, 4, 5, 6, 8, 9), 12: 10 } },
    java: { code: ["int lo = 0, hi = dunes.length() - 1;", "while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (dunes.get(mid) == target) return mid;", "    if (dunes.get(lo) <= dunes.get(mid)) {", "        if (dunes.get(lo) <= target && target < dunes.get(mid)) hi = mid - 1;", "        else lo = mid + 1;", "    } else {", "        if (dunes.get(mid) < target && target <= dunes.get(hi)) lo = mid + 1;", "        else hi = mid - 1;", "    }", "}", "return -1;"], line: same(0, 1, 2, 3, 4, 5, 6, 8, 9, 12) },
    cpp: { code: ["int lo = 0, hi = dunes.size() - 1;", "while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (dunes[mid] == target) return mid;", "    if (dunes[lo] <= dunes[mid]) {", "        if (dunes[lo] <= target && target < dunes[mid]) hi = mid - 1;", "        else lo = mid + 1;", "    } else {", "        if (dunes[mid] < target && target <= dunes[hi]) lo = mid + 1;", "        else hi = mid - 1;", "    }", "}", "return -1;"], line: same(0, 1, 2, 3, 4, 5, 6, 8, 9, 12) },
  },
  "Largest that works": {
    python: { code: ["lo, hi, best = 0, len(days) - 1, 0", "while lo <= hi:", "    mid = (lo + hi) // 2", "    if days[mid] >= target:", "        best = mid", "        lo = mid + 1", "    else: hi = mid - 1", "return best"], line: { ...same(0, 1, 2, 3, 4, 5, 6), 8: 7 } },
    java: { code: ["int lo = 0, hi = days.length() - 1, best = 0;", "while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (days.get(mid) >= target) {", "        best = mid;", "        lo = mid + 1;", "    } else hi = mid - 1;", "}", "return best;"], line: same(0, 1, 2, 3, 4, 5, 6, 8) },
    cpp: { code: ["int lo = 0, hi = days.size() - 1, best = 0;", "while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (days[mid] >= target) {", "        best = mid;", "        lo = mid + 1;", "    } else hi = mid - 1;", "}", "return best;"], line: same(0, 1, 2, 3, 4, 5, 6, 8) },
  },
};

/** The algorithm's code in a language, and which of its lines a step highlights. */
export function codeIn(a: Algorithm, language: Language): { code: string[]; lineOf: (line: number) => number } {
  const v = VERSIONS[a.name]?.[language];
  return v ? { code: v.code, lineOf: (l) => v.line[l] } : { code: a.code, lineOf: (l) => l };
}
