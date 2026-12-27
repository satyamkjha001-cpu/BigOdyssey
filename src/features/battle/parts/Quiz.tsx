// A few questions in a row, each counted towards one skill.
"use client";
import { useState } from "react";
import type { Skill } from "@/content/bosses";
import { FORMATS, type Ask } from "@/game/lessons/asks";
import { Question } from "@/features/mission/stages/Challenge";

export type Answered = (skill: Skill, right: boolean) => void;
type Props = { asks: { ask: Ask; skill: Skill }[]; onAnswer: Answered; /** On the last button. */ then: string; onDone: () => void };

export default function Quiz({ asks, onAnswer, then, onDone }: Props) {
  const [k, setK] = useState(0);
  const { ask, skill } = asks[k], last = k === asks.length - 1;
  // The explanation appears below the answers, which may be off the screen.
  const reply = (right: boolean) => { onAnswer(skill, right); setTimeout(() => document.getElementById("feedback")?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60); };
  return <Question key={k} ask={ask} title={asks.length > 1 ? `Question ${k + 1} of ${asks.length}: ${FORMATS[ask.format]}` : FORMATS[ask.format]} number={k + 1} last={last} then={last ? then : "Next question"} onSlip={() => reply(false)} onSolve={() => reply(true)} onNext={() => (last ? onDone() : setK(k + 1))} />;
}
