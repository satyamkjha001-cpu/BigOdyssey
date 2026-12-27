// Everything Pip the owl says. Change the words here, and the game follows.
import type { Kingdom, Stage } from "./curriculum";
import type { Mission } from "./missions";
import { STORIES } from "./stories";

/** The first meeting, on the world map. `next` is the land to go to. */
export const welcomeLines = (hero: string, next: string) => [
  `Hello, ${hero}! I'm Pip. I looked after the maps of Isolde Marr, the greatest explorer who ever lived.`,
  "Isolde locked her treasure in the last citadel. You have to find the fifteen seals that open it. One is hidden in each land on this map.",
  "Every land teaches one idea in coding. You'll see it, learn it, play it, and then write it yourself. I'll be with you the whole way.",
  `Your next stop is ${next}. I've marked it on the map for you.`,
];

/** Arriving in a land: a greeting, its story, and what has to be done there. */
export function arrivalLines(hero: string, land: Kingdom, open: boolean) {
  const { beats, seal } = STORIES[land.slug];
  const task = open ? `So this is your task, ${hero}. Learn about ${land.topic.toLowerCase().replace("big o", "Big O")}, clear every level, and win ${seal.replace(/^The /, "the ")}.` : `This land isn't open to us yet, ${hero}. Look around, and we'll come back when the road leads here.`;
  return [`Here we are, ${hero}! Welcome to ${land.name}. Stay close and I'll tell you about it.`, ...beats, task];
}

/** What to do in one stage of a mission. `place` is where it happens. */
export function stageLines(stage: Stage, hero: string, place: string, { story, lesson, quest, boss }: Mission): string[] {
  switch (stage) {
    case "story": return [`We are in ${place}, ${hero}, and somebody needs help.`, "Read what happened, then take the mission. The story tells you what the code has to do."];
    case "example": return ["Watch the idea at work, one step at a time.", "Now and then I'll stop and ask what happens next. Look at the picture before you answer."];
    case "challenge": return [`Time to show what you know, ${hero}.`, "If an answer is wrong, I'll tell you why and you can try again. Get every one right first time for bonus XP."];
    case "explore": return [
      `Hello, ${hero}! We are in ${place}. ${story}`,
      `${lesson!.exploreGoal} You read a ${lesson!.thing} just by walking up to it.`,
      `Hold an arrow key, or the arrow buttons below. If a ${lesson!.thing} is in your way, keep walking and you'll climb over it.`,
    ];
    case "learn": return lesson
      ? [`Good work out there, ${hero}. Now let me show you the idea behind it.`, `Read the cards, then answer ${lesson.quiz.length} short questions. There is no clock here, so take your time.`]
      : [`This is the idea I would use, ${hero}. See when it helps and what it costs.`];
    case "interact": return lesson!.interact === "desert"
      ? ["Now it's real. A thousand tombs, and the sand is rising.", "Each tomb you open tells you whether to look left or right. Find the right one before the sand buries you."]
      : [`Your turn to be the computer, ${hero}. ${lesson!.interactGoal}`, "At each stop I'll ask you what to do next. If a move wastes time, you'll be told why."];
    case "visualise": return ["Now watch the same moves next to the code.", "Go one step at a time, and look at which line runs when your hero moves."];
    case "fill": return [`Some lines have fallen out of the code, ${hero}. Put each one back where it belongs.`];
    case "code": return [`This time you write it all. ${(lesson ?? quest)!.task!.brief}`, "Press Run and we'll watch your code on the big screen. Every element it reads costs one step, so don't waste any."];
    case "boss": return [`${lesson ? "" : `${story} `}Careful, ${hero}. That is ${boss!.name}! Hear what it says: "${boss!.taunt}"`, `Your task: ${boss!.task.brief}`, "Every test you pass lands a hit. Pass them all and the battle is won."];
  }
}
