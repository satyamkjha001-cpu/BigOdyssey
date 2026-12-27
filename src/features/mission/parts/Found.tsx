// The banner over the world when a playable stage has been won.
"use client";
import { useEffect } from "react";
import { useSound } from "@/features/shared/useSound";
import { playSound } from "@/scenes/sound";
import type { Onward } from "../show/Celebration";

/** Says what was found, and leads straight to the next stage. */
export default function Found({ title, onward, onStay }: { title: string; onward: Onward; onStay: () => void }) {
  const sound = useSound();
  useEffect(() => { if (sound) playSound("won"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div id="found" className="found absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#101a33]/70 px-4 text-center text-white" role="status">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/show/chest-open.webp" alt="" className="pixels h-[clamp(56px,14dvh,130px)]" />
      <p className="font-title text-[clamp(30px,5vw,56px)] leading-none text-[#ffd76a]">{title}</p>
      <div className="mt-1 flex flex-wrap justify-center gap-3">
        <button id="found-next" className="btn btn-go" onClick={onward.onClick}>{onward.label}</button>
        <button id="found-stay" className="btn" onClick={onStay}>Stay here</button>
      </div>
    </div>
  );
}
