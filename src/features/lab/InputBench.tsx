// The boxes in which a player types their own data. Each lab has the boxes its algorithm needs.
"use client";
import { useState } from "react";
import { checkInput, textsOf } from "@/game/labs/input";
import type { Run } from "@/game/labs/film";
import type { Input, Lab } from "@/game/labs/types";

type Props = { lab: Lab; first: Input; /** On the button that uses the input. */ go: string; examples?: boolean; onRun: (input: Input, run: Run) => void };
export default function InputBench({ lab, first, go, examples = true, onRun }: Props) {
  const [texts, setTexts] = useState(() => textsOf(lab, first));
  const [errors, setErrors] = useState<(string | null)[]>([]);
  const [rule, setRule] = useState("");
  const use = (t: string[]) => {
    const r = checkInput(lab, t);
    if ("errors" in r) { setErrors(r.errors); setRule(r.rule ?? ""); return; }
    setErrors([]); setRule("");
    onRun(r.input, r.run);
  };
  return (
    <form id="bench" className="bg-nile p-4 text-white" onSubmit={(e) => { e.preventDefault(); use(texts); }}>
      <div className="flex flex-wrap items-start gap-x-5 gap-y-3">
        {lab.fields.map((f, i) => (
          <label key={f.label} className={i ? "w-40" : "min-w-0 flex-1 basis-64"}>
            <span className="block font-bold">{f.label}</span>
            <input id={`input-${i}`} value={texts[i]} maxLength={200} spellCheck={false} autoComplete="off" inputMode={f.kind === "number" ? "numeric" : undefined} aria-invalid={!!errors[i]} aria-describedby={`input-help-${i}`}
              onChange={(e) => setTexts(texts.map((t, k) => (k === i ? e.target.value : t)))} className={`mt-1 min-h-11 w-full border-4 bg-white px-3 font-mono text-[16px] text-ink ${errors[i] ? "border-[#ff8a6a]" : "border-[#0b1220]"}`} />
            <span id={`input-help-${i}`} className={`mt-1 block text-[14px] ${errors[i] ? "font-bold text-[#ffb3a3]" : ""}`} aria-live="polite">{errors[i] ?? f.help}</span>
          </label>
        ))}
      </div>
      {rule && <p id="input-rule" role="alert" className="mt-2 font-bold text-[#ffb3a3]">{rule}</p>}
      <div className="mt-3 flex flex-wrap gap-3">
        <button id="use-input" className="btn btn-go" type="submit">{go}</button>
        {examples && lab.tries.map((t, i) => <button key={i} id={`try-${i}`} type="button" className="btn" onClick={() => { const next = textsOf(lab, t); setTexts(next); use(next); }}>Example {i + 1}</button>)}
      </div>
    </form>
  );
}
