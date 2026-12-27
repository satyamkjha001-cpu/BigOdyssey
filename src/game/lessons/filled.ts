// Builds complete programs from the Fill in stage, so the tests can run every choice.
import { starterFor, type Language } from "@/game/judge/languages";
import { gapsIn } from "./gaps";
import type { Mission } from "@/content/missions";
import { codeIn } from "./trace-code";

/** For tests: the finished function, then one version for each wrong line. */
export function filled(lesson: NonNullable<Mission["lesson"]>, language: Language): { label: string; code: string; wrong: boolean }[] {
  const head = starterFor(lesson.task, language).split("\n")[0];
  const build = (lines: string[]) => [head, ...lines.map((l) => `    ${l}`), ...(language === "python" ? [] : ["}"]), ""].join("\n");
  const { code } = codeIn(lesson.trace, language);
  const wrong = gapsIn(lesson.trace, language).flatMap((g) => g.options.filter((o) => o.why).map((o) => ({ label: o.code.trim(), code: build(code.map((l, i) => (i === g.line ? o.code : l))), wrong: true })));
  return [{ label: "every right line", code: build(code), wrong: false }, ...wrong];
}
