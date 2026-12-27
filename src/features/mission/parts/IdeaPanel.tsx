// The concept behind a mission: which one, why, when, what it costs, and how it compares.
import type { Idea } from "@/content/missions";

export default function IdeaPanel({ idea }: { idea: Idea }) {
  return (
    <section id="idea" className="border-4 border-[#0b1220] bg-nile p-4 text-white sm:p-5">
      <p className="font-bold text-[#8fe3e0]">Pip suggests</p>
      <h3 className="font-title text-4xl leading-tight">{idea.name}</h3>
      <p className="mt-1 max-w-[70ch] text-lg">{idea.what}</p>
      <div className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-2">
        <div><h4 className="font-bold text-[#ffd76a]">When to use it</h4><p>{idea.when}</p></div>
        <div><h4 className="font-bold text-[#ffd76a]">Compared with other ways</h4><p>{idea.versus}</p></div>
      </div>
      <dl className="mt-4 flex flex-wrap gap-3">
        {[["Time", idea.time], ["Space", idea.space]].map(([k, v]) => <div key={k} className="bg-black/30 px-3 py-2"><dt className="text-[15px] font-bold">{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </section>
  );
}
