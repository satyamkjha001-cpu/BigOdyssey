// The Learn stage of a quest: one concept, explained without giving the solution away.
"use client";
import IdeaPanel from "../parts/IdeaPanel";
import type { Idea } from "@/content/missions";
import type { Onward } from "../show/Celebration";

export function QuestLearn({ idea, goal, onward, onClear }: { idea: Idea; goal: string; onward: Onward; onClear: () => void }) {
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto max-w-[1000px] px-4 py-6 sm:px-6">
        <h2 className="font-title text-4xl">An idea that helps</h2>
        <p className="mt-1 mb-4 max-w-[70ch]"><strong>Your mission:</strong> {goal}</p>
        <IdeaPanel idea={idea} />
        <button id="understood" className="btn btn-go mt-6" onClick={() => { onClear(); onward.onClick?.(); }}>Show me how it works</button>
      </div>
    </div>
  );
}
