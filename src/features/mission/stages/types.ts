// What every stage receives from the mission page.
import type { Onward } from "../show/Celebration";
import type { Mission } from "@/content/missions";

export type Lesson = NonNullable<Mission["lesson"]>;
export type StageProps = { mission: Mission; lesson: Lesson; cleared: boolean; onward: Onward; onClear: () => void };
