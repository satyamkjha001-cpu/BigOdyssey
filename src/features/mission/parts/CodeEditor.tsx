// A small code editor: line numbers, indenting, and a shortcut to run.
"use client";
import { useRef } from "react";

type Props = { id: string; indent: number; value: string; onChange: (v: string) => void; onRun: () => void };

/** `indent` is how many spaces Tab adds. */
export default function CodeEditor({ id, indent, value, onChange, onRun }: Props) {
  const escaped = useRef(false);
  const lines = value.split("\n").length;
  const keys = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); return onRun(); }
    if (e.key === "Escape") { escaped.current = true; return; }
    const insert = (text: string) => { e.preventDefault(); document.execCommand("insertText", false, text); };
    // Escape, then Tab, leaves the editor for people who navigate by keyboard.
    if (e.key === "Tab" && !e.shiftKey && !escaped.current) insert(" ".repeat(indent));
    if (e.key === "Enter") {
      const line = value.slice(value.lastIndexOf("\n", el.selectionStart - 1) + 1, el.selectionStart);
      insert("\n" + line.match(/^ */)![0] + (/[{([:]\s*$/.test(line) ? " ".repeat(indent) : ""));
    }
    escaped.current = false;
  };
  return (
    <div className="flex overflow-hidden rounded-xl bg-[#111a2b] text-[15px] leading-6 text-white">
      <div className="select-none py-3 pl-3 pr-2 text-right font-mono text-white/60" aria-hidden="true">{Array.from({ length: Math.max(lines, 10) }, (_, i) => <div key={i}>{i + 1}</div>)}</div>
      <textarea id={id} aria-label="Your code" className="block w-full resize-none overflow-x-auto whitespace-pre bg-transparent py-3 pr-3 font-mono text-base leading-6 outline-none focus:bg-white/5"
        wrap="off" rows={Math.max(lines, 10)} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={keys} />
    </div>
  );
}
