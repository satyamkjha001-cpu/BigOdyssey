// Fetches the lessons of one land for a page.
"use client";
import { useEffect, useState } from "react";
import { lessonsNow, loadLessons, type Lessons } from "@/content/lessons";

/** Null while the lessons are on their way. */
export function useLessons(land: string): { lessons: Lessons | null; failed: boolean } {
  const [lessons, setLessons] = useState<Lessons | null>(() => lessonsNow(land) ?? null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadLessons(land).then((x) => live && setLessons(x), () => live && setFailed(true));
    return () => { live = false; };
  }, [land]);
  return { lessons, failed };
}

/** Shown when they never arrive, for example because the connection dropped or the game was just updated. */
export const LessonsFailed = () => (
  <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-nile px-6 text-center text-white">
    <h1 className="font-title text-4xl">This level didn&apos;t load</h1><p className="max-w-[46ch] text-lg">Check your connection. Your progress is safe.</p>
    <button className="btn btn-go" onClick={() => location.reload()}>Try again</button>
  </main>
);
